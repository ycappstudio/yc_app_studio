import AVFoundation
import CoreImage
import ImageIO
import Metal

/// Adds video frames in linear light. Use from one queue only.
final class LongExposure {
    let plan: LongPlan
    let total: Double
    private let angle: Double
    private let filter: GradFilter?
    private(set) var frames = 0
    private var firstTime: Double?
    private var lastTime = 0.0
    private var skipUntil: Double?

    private let gpu: PictureGPU
    private var sum: MTLBuffer?
    private var frame: CVPixelBuffer?
    private var result: CVPixelBuffer?
    private var width = 0
    private var height = 0

    init(gpu: PictureGPU, plan: LongPlan, total: Double, angle: Double, filter: GradFilter?) {
        self.gpu = gpu
        self.plan = plan
        self.total = total
        self.angle = angle
        self.filter = filter
    }

    /// Seconds still to go.
    var left: Double {
        guard let f = firstTime else { return total }
        return max(0, total - (lastTime - f))
    }
    var isDone: Bool { frames > 0 && left <= plan.seconds * 0.5 }

    /// Returns false when memory or the GPU refuses.
    func addFrame(_ pixels: CVPixelBuffer, time: Double) -> Bool {
        // The first frames may still carry the previous exposure setting.
        if skipUntil == nil { skipUntil = time + plan.seconds * 1.5 + 0.2 }
        guard let s = skipUntil, time >= s else { return true }
        if sum == nil && !prepare(CVPixelBufferGetWidth(pixels), CVPixelBufferGetHeight(pixels)) { return false }
        guard let frame = frame, let sum = sum, CVPixelBufferGetWidth(pixels) == width,
              CVPixelBufferGetHeight(pixels) == height else { return false }
        gpu.draw(CIImage(cvPixelBuffer: pixels), into: frame)
        guard gpu.run("add", [frame], buffer: sum) else { return false }
        if firstTime == nil { firstTime = time - plan.seconds }
        lastTime = time
        frames += 1
        return true
    }

    private func prepare(_ w: Int, _ h: Int) -> Bool {
        width = w
        height = h
        frame = gpu.picture(w, h)
        result = gpu.picture(w, h)
        sum = gpu.device.makeBuffer(length: w * h * 12, options: .storageModePrivate)
        guard let sum = sum, frame != nil, result != nil else { return false }
        return gpu.clear(sum, length: w * h * 12)
    }

    private func image(extraGain: Double, filter: GradFilter?) -> CIImage? {
        guard let sum = sum, let frame = frame, let result = result, frames > 0,
              gpu.run("average", [frame], buffer: sum, values: [Float(plan.gain(frames: frames) * extraGain)]),
              gpu.finish(frame, into: result, filter: filter, rotated: true) else { return nil }
        return gpu.image(result).oriented(turn(angle))
    }

    /// Small picture of the progress so far. It gets brighter in step with the time already collected.
    /// The interface draws the graduated filter over it.
    func preview(height target: CGFloat) -> CGImage? {
        let share = plan.brighter ? min(1, (lastTime - (firstTime ?? lastTime)) / total) : 1
        guard let i = image(extraGain: max(share, 0.01), filter: nil) else { return nil }
        let k = target / max(i.extent.height, 1)
        let small = i.transformed(by: CGAffineTransform(scaleX: k, y: k))
        return gpu.context.createCGImage(small, from: small.extent)
    }

    func photo(jpeg: Bool) -> Data? {
        guard let i = image(extraGain: 1, filter: filter) else { return nil }
        let exif: [String: Any] = [
            kCGImagePropertyExifExposureTime as String: Double(frames) * plan.seconds,
            kCGImagePropertyExifISOSpeedRatings as String: [Int(plan.iso)],
        ]
        return gpu.encode(i.settingProperties([kCGImagePropertyExifDictionary as String: exif]), jpeg: jpeg)
    }
}

/// Clockwise degrees to an image orientation.
func turn(_ degrees: Double) -> CGImagePropertyOrientation {
    switch ((Int(degrees.rounded()) % 360) + 360) % 360 {
    case 90: return .right
    case 180: return .down
    case 270: return .left
    default: return .up
    }
}
