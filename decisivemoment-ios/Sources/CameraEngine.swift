import AVFoundation
import CoreMotion
import UIKit

struct ExposureRequest {
    var aperture: Double?   // nil = auto
    var seconds: Double?
    var iso: Double?
    var bias: Double = 0
    /// Set when the chosen shutter time is longer than one frame can be.
    var long: Double?
    var brighter = false
}

enum FileFormat: String {
    case heif, jpeg, raw, rawheif
    var wantsRaw: Bool { self == .raw || self == .rawheif }
}

/// Owns the capture session. Everything runs on `queue`; callbacks arrive on the main thread.
final class CameraEngine: NSObject, AVCaptureVideoDataOutputSampleBufferDelegate {
    let session = AVCaptureSession()
    var onCaps: (([String: Any]) -> Void)?
    var onState: (([String: Any]) -> Void)?
    var onEvent: (([String: Any]) -> Void)?
    /// Progress picture of a long exposure; nil removes it.
    var onProgress: ((CGImage?) -> Void)?

    private let queue = DispatchQueue(label: "camera.session")
    private let videoQueue = DispatchQueue(label: "camera.histogram")
    private let photoOutput = AVCapturePhotoOutput()
    private let videoOutput = AVCaptureVideoDataOutput()
    private let motion = CMMotionManager()
    private var devices: [AVCaptureDevice] = []
    private var device: AVCaptureDevice?
    private var input: AVCaptureDeviceInput?
    private var rotation: AVCaptureDevice.RotationCoordinator?
    private var timer: DispatchSourceTimer?
    private var configured = false

    private var exposure = ExposureRequest()
    private var softwareAE = false
    private var busy = false
    private var activeCapture: PhotoCapture?
    private var zoomAfterRaw: Double?

    private let histLock = NSLock()
    private var histogram = [Int](repeating: 0, count: 48)
    private var frameCount = 0

    private let gpu = PictureGPU()
    private var grad: GradFilter?
    private var gradJob: (shots: [ExposureShot], filter: GradFilter, angle: Double, jpeg: Bool)?
    private let workQueue = DispatchQueue(label: "camera.pictures", qos: .userInitiated)

    // Long exposure. `longRun` is used on videoQueue only.
    private var longRun: LongExposure?
    private var longStop = false
    private var longToken = 0
    private var longFormat = FileFormat.heif

    // MARK: Start and stop

    func start() {
        AVCaptureDevice.requestAccess(for: .video) { granted in
            guard granted else { self.event(["kind": "denied"]); return }
            self.queue.async {
                if !self.configured { self.configure() }
                if self.configured && !self.session.isRunning { self.session.startRunning() }
                self.sendCaps()
            }
        }
        motion.deviceMotionUpdateInterval = 0.1
        motion.startDeviceMotionUpdates()
        _ = NotificationCenter.default.addObserver(forName: AVCaptureSession.runtimeErrorNotification,
                                               object: session, queue: nil) { [weak self] _ in
            guard let self = self else { return }
            self.queue.async { if !self.session.isRunning { self.session.startRunning() } }
        }
    }

    private func configure() {
        // Physical cameras only: virtual multi-lens devices do not accept custom exposure.
        let back = AVCaptureDevice.DiscoverySession(
            deviceTypes: [.builtInUltraWideCamera, .builtInWideAngleCamera, .builtInTelephotoCamera],
            mediaType: .video, position: .back).devices
        let front = AVCaptureDevice.DiscoverySession(
            deviceTypes: [.builtInWideAngleCamera], mediaType: .video, position: .front).devices
        devices = back.sorted { $0.activeFormat.videoFieldOfView > $1.activeFormat.videoFieldOfView } + front
        guard let first = devices.first(where: { $0.deviceType == .builtInWideAngleCamera }) ?? devices.first else {
            event(["kind": "error", "text": "No camera"])
            return
        }
        session.beginConfiguration()
        session.sessionPreset = .photo
        if session.canAddOutput(photoOutput) { session.addOutput(photoOutput) }
        videoOutput.alwaysDiscardsLateVideoFrames = true
        videoOutput.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarFullRange]
        videoOutput.setSampleBufferDelegate(self, queue: videoQueue)
        if session.canAddOutput(videoOutput) { session.addOutput(videoOutput) }
        useDevice(first)
        session.commitConfiguration()
        configured = device != nil

        let t = DispatchSource.makeTimerSource(queue: queue)
        t.schedule(deadline: .now() + 0.3, repeating: 0.1)
        t.setEventHandler { [weak self] in self?.tick() }
        t.resume()
        timer = t
    }

    private func useDevice(_ d: AVCaptureDevice) {
        guard let newInput = try? AVCaptureDeviceInput(device: d) else {
            event(["kind": "error", "text": "Camera unavailable"])
            return
        }
        let old = input
        if let old = old { session.removeInput(old) }
        guard session.canAddInput(newInput) else {
            if let old = old { session.addInput(old) }
            return
        }
        session.addInput(newInput)
        input = newInput
        device = d
        rotation = AVCaptureDevice.RotationCoordinator(device: d, previewLayer: nil)
    }

    // MARK: Commands from the interface

    func selectLens(_ id: String, zoom: Double) {
        queue.async {
            guard !self.busy, let d = self.devices.first(where: { $0.uniqueID == id }) else { return }
            self.session.beginConfiguration()
            self.useDevice(d)
            self.session.commitConfiguration()
            self.applyZoom(zoom)
            // Limits differ between lenses, so the interface sends its settings again after this.
            self.sendCaps()
        }
    }

    /// Zoom within the current lens; 1 is the whole view of that lens.
    func setZoom(_ factor: Double) {
        queue.async { if !self.busy { self.applyZoom(factor) } }
    }

    private func applyZoom(_ factor: Double) {
        withDevice { d in
            let top = min(d.maxAvailableVideoZoomFactor, d.activeFormat.videoMaxZoomFactor)
            d.videoZoomFactor = min(max(CGFloat(factor), d.minAvailableVideoZoomFactor), top)
        }
    }

    func setExposure(_ r: ExposureRequest) {
        queue.async {
            self.exposure = r
            if let t = r.seconds, let d = self.device, t > self.limits(d).maxSeconds * 1.05 {
                // Too long for one frame: keep the preview automatic and add frames at capture.
                self.exposure.long = min(t, 30)
                self.exposure.seconds = nil
            }
            if !self.busy { self.applyExposure() }
        }
    }

    func setGrad(_ g: GradFilter?) {
        queue.async { self.grad = (g?.stops ?? 0) > 0.05 ? g : nil }
    }

    /// nil returns to continuous autofocus. 0 is nearest, 1 is farthest.
    func setFocus(_ position: Double?) {
        queue.async {
            self.withDevice { d in
                if let p = position {
                    guard d.isLockingFocusWithCustomLensPositionSupported else { return }
                    d.setFocusModeLocked(lensPosition: Float(min(max(p, 0), 1)), completionHandler: nil)
                } else if d.isFocusModeSupported(.continuousAutoFocus) {
                    d.focusMode = .continuousAutoFocus
                }
            }
        }
    }

    func setWhiteBalance(_ kelvin: Double?, tint: Double) {
        queue.async {
            self.withDevice { d in
                if let k = kelvin {
                    guard d.isLockingWhiteBalanceWithCustomDeviceGainsSupported else { return }
                    let v = AVCaptureDevice.WhiteBalanceTemperatureAndTintValues(temperature: Float(k), tint: Float(tint))
                    let gains = self.legal(d.deviceWhiteBalanceGains(for: v), d)
                    d.setWhiteBalanceModeLocked(with: gains, completionHandler: nil)
                } else if d.isWhiteBalanceModeSupported(.continuousAutoWhiteBalance) {
                    d.whiteBalanceMode = .continuousAutoWhiteBalance
                }
            }
        }
    }

    /// `point` is already in camera coordinates (0...1).
    func pointOfInterest(_ point: CGPoint, focus: Bool) {
        queue.async {
            self.withDevice { d in
                if focus && d.isFocusPointOfInterestSupported && d.isFocusModeSupported(.autoFocus) {
                    d.focusPointOfInterest = point
                    d.focusMode = .autoFocus
                }
                if d.isExposurePointOfInterestSupported { d.exposurePointOfInterest = point }
            }
            if !self.busy { self.applyExposure() }
        }
    }

    // MARK: Exposure

    private func withDevice(_ body: (AVCaptureDevice) -> Void) {
        guard let d = device else { return }
        do { try d.lockForConfiguration() } catch { return }
        let problem = ObjCTry.run { body(d) }
        d.unlockForConfiguration()
        if let p = problem { event(["kind": "error", "text": p]) }
    }

    private func limits(_ d: AVCaptureDevice) -> ExposureLimits {
        let f = d.activeFormat
        return ExposureLimits(minISO: Double(f.minISO), maxISO: Double(f.maxISO),
                              minSeconds: f.minExposureDuration.seconds, maxSeconds: f.maxExposureDuration.seconds)
    }

    /// Returns the exact hardware limit at either end, so rounding can never leave the legal range.
    private func duration(_ seconds: Double, _ d: AVCaptureDevice) -> CMTime {
        let f = d.activeFormat
        if seconds <= f.minExposureDuration.seconds { return f.minExposureDuration }
        if seconds >= f.maxExposureDuration.seconds { return f.maxExposureDuration }
        return CMTime(seconds: seconds, preferredTimescale: 1_000_000_000)
    }

    private func gain(_ iso: Double, _ d: AVCaptureDevice) -> Float {
        min(max(Float(iso), d.activeFormat.minISO), d.activeFormat.maxISO)
    }

    private func apertureRange(_ d: AVCaptureDevice) -> (Double, Double) {
        #if IOS27_SDK
        if #available(iOS 27.0, *) {
            let f = d.activeFormat
            if f.minLensAperture < f.maxLensAperture {
                return (Double(f.minLensAperture), Double(f.maxLensAperture))
            }
        }
        #endif
        return (Double(d.lensAperture), Double(d.lensAperture))
    }

    private func applyExposure() {
        softwareAE = false
        withDevice { d in
            let bias = min(max(Float(self.exposure.bias), d.minExposureTargetBias), d.maxExposureTargetBias)
            d.setExposureTargetBias(bias, completionHandler: nil)
            let r = self.exposure
            if r.aperture == nil && r.seconds == nil && r.iso == nil {
                if d.isExposureModeSupported(.continuousAutoExposure) { d.exposureMode = .continuousAutoExposure }
                return
            }
            guard d.isExposureModeSupported(.custom) else { return }
            #if IOS27_SDK
            if #available(iOS 27.0, *) {
                // Let the system run aperture, shutter or ISO priority where it can.
                let f = d.activeFormat
                let a = r.aperture.map { min(max(Float($0), f.minLensAperture), f.maxLensAperture) }
                    ?? AVCaptureDevice.autoLensAperture
                let t = r.seconds.map { self.duration($0, d) } ?? AVCaptureDevice.autoExposureDuration
                let g = r.iso.map { self.gain($0, d) } ?? AVCaptureDevice.autoISO
                if f.supportsExposureModeCustom(lensAperture: a, duration: t, iso: g) {
                    d.setExposureModeCustom(lensAperture: a, duration: t, iso: g, completionHandler: nil)
                    return
                }
            }
            #endif
            if r.seconds == nil && r.iso == nil {
                if d.isExposureModeSupported(.continuousAutoExposure) { d.exposureMode = .continuousAutoExposure }
                return
            }
            self.setCustom(d, aperture: r.aperture, seconds: r.seconds ?? d.exposureDuration.seconds,
                           iso: r.iso ?? Double(d.iso))
            self.softwareAE = r.seconds == nil || r.iso == nil
        }
    }

    /// Locks every value. Call only while the device is locked for configuration.
    private func setCustom(_ d: AVCaptureDevice, aperture: Double?, seconds: Double, iso: Double) {
        #if IOS27_SDK
        if #available(iOS 27.0, *) {
            let f = d.activeFormat
            let a = aperture.map { min(max(Float($0), f.minLensAperture), f.maxLensAperture) }
                ?? AVCaptureDevice.currentLensAperture
            d.setExposureModeCustom(lensAperture: a, duration: duration(seconds, d), iso: gain(iso, d),
                                    completionHandler: nil)
            return
        }
        #endif
        d.setExposureModeCustom(duration: duration(seconds, d), iso: gain(iso, d), completionHandler: nil)
    }

    /// Shutter or ISO priority on systems that do not offer it.
    private func softwareStep(_ d: AVCaptureDevice) {
        let offset = Double(d.exposureTargetOffset)
        guard offset.isFinite else { return }
        let l = limits(d)
        var t = d.exposureDuration.seconds
        var g = Double(d.iso)
        if exposure.iso == nil {
            g = l.iso(ExposureMath.corrected(g, offset: offset))
            if abs(g / Double(d.iso) - 1) < 0.01 { return }
        } else {
            // Keep the preview usable: automatic shutter stops at 1/4 s.
            t = min(l.seconds(ExposureMath.corrected(t, offset: offset)), max(0.25, l.minSeconds))
            if abs(t / d.exposureDuration.seconds - 1) < 0.01 { return }
        }
        withDevice { self.setCustom($0, aperture: self.exposure.aperture,
                                    seconds: self.exposure.seconds ?? t, iso: self.exposure.iso ?? g) }
    }

    // MARK: Taking pictures

    func capture(count: Int, step: Double, axis: BracketAxis, format: FileFormat) {
        queue.async {
            guard !self.busy, let d = self.device, self.session.isRunning else { return }
            self.busy = true
            if let c = self.photoOutput.connection(with: .video), let angle = self.rotation?.videoRotationAngleForHorizonLevelCapture,
               c.isVideoRotationAngleSupported(angle) {
                c.videoRotationAngle = angle
            }
            if let total = self.exposure.long {
                self.startLong(d, total: total, format: format)
                return
            }
            if let g = self.grad {
                self.startGrad(d, filter: g, format: format)
                return
            }
            if format.wantsRaw && d.videoZoomFactor > 1 {
                // Bayer RAW exists only for the whole view of the lens.
                self.zoomAfterRaw = Double(d.videoZoomFactor)
                self.applyZoom(1)
            }
            if count <= 1 {
                self.shoot([[]], format: format, results: [])
                return
            }
            let size = self.photoOutput.maxBracketedCapturePhotoCount
            guard size > 0 else { self.finish(error: "Bracketing is not supported by this lens"); return }
            let base = (d.exposureDuration.seconds, Double(d.iso))
            let shots = ExposureMath.bracket(seconds: base.0, iso: base.1, count: count, step: step,
                                             axis: axis, limits: self.limits(d))
            // Hold the aperture still for the whole series, then shoot in groups the hardware accepts.
            self.withDevice { dev in
                self.setCustom(dev, aperture: self.exposure.aperture, seconds: base.0, iso: base.1)
            }
            self.queue.asyncAfter(deadline: .now() + 0.15) {
                self.shoot(ExposureMath.chunks(shots, size: size), format: format, results: [])
            }
        }
    }

    /// An empty group means one ordinary photo.
    private func shoot(_ groups: [[ExposureShot]], format: FileFormat, results: [CapturedPhoto]) {
        guard let group = groups.first else {
            if gradJob == nil { save(results) } else { finishGrad(results) }
            return
        }
        guard let d = device else { finish(error: "Camera unavailable"); return }

        let raw = format.wantsRaw ? photoOutput.availableRawPhotoPixelFormatTypes.first {
            AVCapturePhotoOutput.isBayerRAWPixelFormat($0)
        } : nil
        if format.wantsRaw && raw == nil { finish(error: "RAW is not available on this lens"); return }
        let hevc = format != .jpeg && photoOutput.availablePhotoCodecTypes.contains(.hevc)
        let processed: [String: Any]? = format == .raw ? nil
            : [AVVideoCodecKey: hevc ? AVVideoCodecType.hevc : AVVideoCodecType.jpeg]

        let done = PhotoCapture { [weak self] photos, error in
            guard let self = self else { return }
            self.queue.async {
                self.activeCapture = nil
                if let e = error, photos.isEmpty { self.finish(error: e); return }
                self.shoot(Array(groups.dropFirst()), format: format, results: results + photos)
            }
        }
        done.onShutter = { [weak self] in self?.event(["kind": "shutter"]) }
        activeCapture = done

        let problem = ObjCTry.run {
            let settings: AVCapturePhotoSettings
            if group.isEmpty {
                if let raw = raw {
                    settings = AVCapturePhotoSettings(rawPixelFormatType: raw, processedFormat: processed)
                } else {
                    settings = AVCapturePhotoSettings(format: processed)
                }
                // .speed is required for locked values to be used as they are, and for Bayer RAW.
                let manual = self.exposure.aperture != nil || self.exposure.seconds != nil || self.exposure.iso != nil
                settings.photoQualityPrioritization = manual || raw != nil ? .speed : .balanced
            } else {
                let frames: [AVCaptureBracketedStillImageSettings] = group.map {
                    AVCaptureManualExposureBracketedStillImageSettings.manualExposureSettings(
                        exposureDuration: self.duration($0.seconds, d), iso: self.gain($0.iso, d))
                }
                let b = AVCapturePhotoBracketSettings(rawPixelFormatType: raw ?? 0, processedFormat: processed,
                                                      bracketedSettings: frames)
                if self.photoOutput.isLensStabilizationDuringBracketedCaptureSupported {
                    b.isLensStabilizationEnabled = true
                }
                settings = b
            }
            self.photoOutput.capturePhoto(with: settings, delegate: done)
        }
        if let p = problem { activeCapture = nil; finish(error: p) }
    }

    // MARK: Graduated filter

    private func placed(_ g: GradFilter) -> GradFilter { device?.position == .front ? g.mirrored : g }

    private func startGrad(_ d: AVCaptureDevice, filter: GradFilter, format: FileFormat) {
        let size = photoOutput.maxBracketedCapturePhotoCount
        guard gpu != nil, size > 0 else { finish(error: "The graduated filter is not available on this lens"); return }
        let t = d.exposureDuration.seconds, iso = Double(d.iso)
        let l = limits(d)
        let shots: [ExposureShot] = GradFilter.frames(stops: filter.stops).map { ev in
            let seconds = l.seconds(t * pow(2, ev))
            let gain = l.iso(iso * pow(2, ev) * t / seconds)
            return ExposureShot(seconds: seconds, iso: gain, ev: log2(seconds * gain / (t * iso)))
        }
        // Photos come upright, like the picture on screen, so the filter lands where it was placed.
        let angle = Double(rotation?.videoRotationAngleForHorizonLevelCapture ?? 90)
        if let c = photoOutput.connection(with: .video), c.isVideoRotationAngleSupported(90) { c.videoRotationAngle = 90 }
        gradJob = (shots, placed(filter), angle, format == .jpeg)
        withDevice { self.setCustom($0, aperture: self.exposure.aperture, seconds: t, iso: iso) }
        queue.asyncAfter(deadline: .now() + 0.15) {
            self.shoot(ExposureMath.chunks(shots, size: size), format: format == .jpeg ? .jpeg : .heif, results: [])
        }
    }

    private func finishGrad(_ photos: [CapturedPhoto]) {
        guard let job = gradJob, let gpu = gpu else { finish(error: "The graduated filter failed"); return }
        gradJob = nil
        workQueue.async {
            let data = autoreleasepool {
                GradCapture.build(photos, shots: job.shots, filter: job.filter, angle: job.angle, jpeg: job.jpeg, gpu: gpu)
            }
            self.queue.async {
                // Never lose the moment: without a merge, keep the plain ground exposure.
                if data == nil { self.event(["kind": "error", "text": "The graduated filter failed"]) }
                let plain = photos.first.map { [$0] } ?? []
                self.save(data.map { [CapturedPhoto(data: $0, isRaw: false, sequence: 0, group: UUID())] } ?? plain)
            }
        }
    }

    // MARK: Long exposure

    private func longPlan(_ d: AVCaptureDevice, total: Double) -> LongPlan {
        ExposureMath.longPlan(total: total, normal: d.exposureDuration.seconds * Double(d.iso),
                              lockedISO: exposure.iso, brighter: exposure.brighter,
                              headroom: grad?.stops ?? 0, limits: limits(d))
    }

    private func startLong(_ d: AVCaptureDevice, total: Double, format: FileFormat) {
        guard let gpu = gpu else { finish(error: "Long exposure failed"); return }
        let plan = longPlan(d, total: total)
        let filter = grad.map { placed($0) }
        let angle = Double(rotation?.videoRotationAngleForHorizonLevelCapture ?? 90)
        setFullSizeFrames(true)
        withDevice { self.setCustom($0, aperture: self.exposure.aperture, seconds: plan.seconds, iso: plan.iso) }
        longToken += 1
        let token = longToken
        videoQueue.async {
            self.longStop = false
            self.longFormat = format
            self.longRun = LongExposure(gpu: gpu, plan: plan, total: total, angle: angle, filter: filter)
        }
        event(["kind": "shutter"])
        // Never stay busy if the camera stops sending frames.
        queue.asyncAfter(deadline: .now() + total + plan.seconds * 4 + 8) {
            guard self.longToken == token, self.busy else { return }
            self.videoQueue.async {
                guard let run = self.longRun else { return }
                self.longRun = nil
                self.endLong(run, format: format)
            }
        }
    }

    func stopLong() { videoQueue.async { self.longStop = true } }

    /// Runs on videoQueue.
    private func longFrame(_ run: LongExposure, _ pixels: CVPixelBuffer, _ time: Double) {
        let ok = run.addFrame(pixels, time: time)
        if !ok || run.isDone || (longStop && run.frames > 0) {
            longRun = nil
            endLong(ok ? run : nil, format: longFormat)
            return
        }
        // Progress picture at most a few times a second
        if run.frames > 0 && (run.plan.seconds > 0.2 || run.frames % 8 == 0) {
            let p = run.preview(height: 900)
            DispatchQueue.main.async { self.onProgress?(p) }
        }
        event(["kind": "progress", "left": run.left])
    }

    private func endLong(_ run: LongExposure?, format: FileFormat) {
        let data = run?.photo(jpeg: format == .jpeg)
        DispatchQueue.main.async { self.onProgress?(nil) }
        queue.async {
            self.setFullSizeFrames(false)
            guard let d = data else { self.finish(error: "Long exposure failed"); return }
            self.save([CapturedPhoto(data: d, isRaw: false, sequence: 0, group: UUID())])
        }
    }

    /// Frames are screen-sized for the histogram and full-sized while a long exposure runs.
    private func setFullSizeFrames(_ on: Bool) {
        session.beginConfiguration()
        let problem = ObjCTry.run {
            if on {
                self.videoOutput.automaticallyConfiguresOutputBufferDimensions = false
                self.videoOutput.deliversPreviewSizedOutputBuffers = false
            } else {
                self.videoOutput.automaticallyConfiguresOutputBufferDimensions = true
            }
        }
        session.commitConfiguration()
        if let p = problem { event(["kind": "error", "text": p]) }
    }

    private func save(_ photos: [CapturedPhoto]) {
        let thumb = photos.last(where: { !$0.isRaw })?.thumbnail() ?? photos.last?.thumbnail()
        let shots = ShotStore.keep(photos)
        PhotoSaver.save(photos) { count, error in
            self.queue.async {
                if let e = error { self.finish(error: e); return }
                self.finish(error: nil)
                var e: [String: Any] = ["kind": "saved", "count": count, "shots": shots]
                if let t = thumb { e["thumb"] = t }
                self.event(e)
            }
        }
    }

    private func finish(error: String?) {
        busy = false
        gradJob = nil
        if let z = zoomAfterRaw { zoomAfterRaw = nil; applyZoom(z) }
        applyExposure()
        if let e = error { event(["kind": "error", "text": e]) }
        event(["kind": "ready"])
    }

    // MARK: Reports to the interface

    private func event(_ e: [String: Any]) {
        DispatchQueue.main.async { self.onEvent?(e) }
    }

    private func sendCaps() {
        guard let d = device else { return }
        let wide = devices.first { $0.deviceType == .builtInWideAngleCamera && $0.position == .back }
        let l = limits(d)
        let a = apertureRange(d)
        let lenses: [[String: Any]] = devices.map {
            ["id": $0.uniqueID, "label": lensLabel($0, wide: wide), "z": Double(lensLabel($0, wide: wide)) ?? 1, "front": $0.position == .front]
        }
        let caps: [String: Any] = [
            "lenses": lenses, "lens": d.uniqueID,
            "minISO": l.minISO, "maxISO": l.maxISO, "minT": l.minSeconds, "maxT": l.maxSeconds,
            "minA": a.0, "maxA": a.1,
            "maxLong": d.isExposureModeSupported(.custom) && gpu != nil ? 30.0 : l.maxSeconds,
            "gnd": d.isExposureModeSupported(.custom) && gpu != nil,
            "manual": d.isExposureModeSupported(.custom),
            "mf": d.isLockingFocusWithCustomLensPositionSupported,
            "raw": photoOutput.availableRawPhotoPixelFormatTypes.contains { AVCapturePhotoOutput.isBayerRAWPixelFormat($0) },
        ]
        DispatchQueue.main.async { self.onCaps?(caps) }
    }

    private func lensLabel(_ d: AVCaptureDevice, wide: AVCaptureDevice?) -> String {
        guard d.position == .back, let w = wide else { return "" }
        func half(_ x: AVCaptureDevice) -> Double { tan(Double(x.activeFormat.videoFieldOfView) * .pi / 360) }
        let ratio = half(w) / half(d)
        return ratio < 0.8 ? "0.5" : String(Int(ratio.rounded()))
    }

    private func legal(_ g: AVCaptureDevice.WhiteBalanceGains, _ d: AVCaptureDevice) -> AVCaptureDevice.WhiteBalanceGains {
        let m = d.maxWhiteBalanceGain
        func c(_ v: Float) -> Float { min(max(v, 1), m) }
        return AVCaptureDevice.WhiteBalanceGains(redGain: c(g.redGain), greenGain: c(g.greenGain), blueGain: c(g.blueGain))
    }

    private func tick() {
        guard let d = device, session.isRunning else { return }
        if softwareAE && !busy { softwareStep(d) }
        let wb = d.temperatureAndTintValues(for: legal(d.deviceWhiteBalanceGains, d))
        histLock.lock()
        let h = histogram
        histLock.unlock()
        var s: [String: Any] = [
            "iso": Double(d.iso), "t": d.exposureDuration.seconds, "a": Double(d.lensAperture),
            "focus": Double(d.lensPosition), "k": Double(wb.temperature), "hist": h, "busy": busy,
        ]
        let offset = Double(d.exposureTargetOffset)
        if offset.isFinite {
            var shown = offset
            if let total = exposure.long, !busy {
                shown += log2(longPlan(d, total: total).target / max(d.exposureDuration.seconds * Double(d.iso), 1e-6))
            }
            s["offset"] = shown
        }
        if let g = motion.deviceMotion?.gravity, abs(g.z) < 0.9 {
            s["roll"] = atan2(g.x, -g.y) * 180 / .pi
        }
        DispatchQueue.main.async { self.onState?(s) }
    }

    func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer,
                       from connection: AVCaptureConnection) {
        if let run = longRun {
            if let pb = CMSampleBufferGetImageBuffer(sampleBuffer) {
                longFrame(run, pb, CMSampleBufferGetPresentationTimeStamp(sampleBuffer).seconds)
            }
            return
        }
        frameCount += 1
        guard frameCount % 4 == 0, let pb = CMSampleBufferGetImageBuffer(sampleBuffer),
              CVPixelBufferGetPlaneCount(pb) > 0 else { return }
        CVPixelBufferLockBaseAddress(pb, .readOnly)
        defer { CVPixelBufferUnlockBaseAddress(pb, .readOnly) }
        guard let base = CVPixelBufferGetBaseAddressOfPlane(pb, 0) else { return }
        // Plane 0 of the 8-bit bi-planar formats is brightness. Other formats are skipped.
        let type = CVPixelBufferGetPixelFormatType(pb)
        let full = type == kCVPixelFormatType_420YpCbCr8BiPlanarFullRange
        guard full || type == kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange else { return }
        let w = CVPixelBufferGetWidthOfPlane(pb, 0), h = CVPixelBufferGetHeightOfPlane(pb, 0)
        let row = CVPixelBufferGetBytesPerRowOfPlane(pb, 0)
        let p = base.assumingMemoryBound(to: UInt8.self)
        var bins = [Int](repeating: 0, count: 48)
        for y in stride(from: 0, to: h, by: 8) {
            for x in stride(from: 0, to: w, by: 8) {
                var v = Int(p[y * row + x])
                if !full { v = min(max((v - 16) * 255 / 219, 0), 255) }
                bins[v * 48 / 256] += 1
            }
        }
        histLock.lock()
        histogram = bins
        histLock.unlock()
    }
}
