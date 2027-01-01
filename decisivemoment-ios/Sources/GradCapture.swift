import AVFoundation
import CoreImage
import ImageIO
import Vision
import simd

/// Builds one graduated-filter photo from a ground exposure and darker sky exposures.
enum GradCapture {
    /// `shots` and `photos` are in the same order, ground exposure first. Photos arrive upright (90 degrees).
    static func build(_ photos: [CapturedPhoto], shots: [ExposureShot], filter: GradFilter, angle: Double,
                      jpeg: Bool, gpu: PictureGPU) -> Data? {
        var images = photos.compactMap { CIImage(data: $0.data, options: [.applyOrientationProperty: true]) }
        guard images.count == photos.count, images.count == shots.count, let base = images.first else { return nil }
        let w = Int(base.extent.width), h = Int(base.extent.height)
        let sw = 360, sh = 480
        let ground = gpu.sample(base, sw, sh)
        var factors: [Float] = []
        for i in 1..<max(images.count, 1) where i < images.count {
            let nominal = Float(pow(2, -shots[i].ev))
            images[i] = align(images[i], to: base, ground: ground, factor: nominal, gpu: gpu, sw, sh)
            factors.append(measured(gpu.sample(images[i].cropped(to: base.extent), sw, sh), ground, nominal: nominal))
        }
        guard let a = gpu.picture(w, h), let b = gpu.picture(w, h), let out = gpu.picture(w, h) else { return nil }
        gpu.draw(base, into: a)
        var source = a
        if images.count > 1 {
            guard let merged = gpu.picture(w, h) else { return nil }
            gpu.draw(images[1], into: b)
            var c = b
            if images.count > 2 {
                guard let third = gpu.picture(w, h) else { return nil }
                gpu.draw(images[2], into: third)
                c = third
            }
            guard gpu.run("merge", [a, b, c, merged], values: [factors[0], factors.last ?? factors[0]]) else { return nil }
            source = merged
        }
        guard gpu.finish(source, into: out, filter: filter, rotated: false) else { return nil }
        var info = base.properties
        info[kCGImagePropertyOrientation as String] = 1
        if var tiff = info[kCGImagePropertyTIFFDictionary as String] as? [String: Any] {
            tiff[kCGImagePropertyTIFFOrientation as String] = 1
            info[kCGImagePropertyTIFFDictionary as String] = tiff
        }
        return gpu.encode(gpu.image(out).oriented(turn(angle - 90)).settingProperties(info), jpeg: jpeg)
    }

    /// The true brightness ratio between two frames, measured on tones that are safe in both.
    static func measured(_ dark: [Float], _ ground: [Float], nominal: Float) -> Float {
        var r: [Float] = []
        for i in 0..<min(dark.count, ground.count) where ground[i] > 0.08 && ground[i] < 0.55 && dark[i] > 0.004 {
            r.append(ground[i] / dark[i])
        }
        guard r.count > 400 else { return nominal }
        r.sort()
        return min(max(r[r.count / 2], nominal / 2), nominal * 2)
    }

    /// Average mismatch over tones that are safe in both frames.
    static func mismatch(_ dark: [Float], _ ground: [Float], factor: Float) -> Float {
        var sum: Float = 0
        var n: Float = 0
        for i in 0..<min(dark.count, ground.count) where ground[i] > 0.02 && ground[i] < 0.55 {
            sum += abs(dark[i] * factor - ground[i])
            n += 1
        }
        return n > 400 ? sum / n : .greatestFiniteMagnitude
    }

    /// Hand-held frames shift a little. Tries the found warp both ways and keeps it only if it helps.
    private static func align(_ image: CIImage, to base: CIImage, ground: [Float], factor: Float,
                              gpu: PictureGPU, _ sw: Int, _ sh: Int) -> CIImage {
        let brighter = image.applyingFilter("CIExposureAdjust", parameters: [kCIInputEVKey: log2(factor)])
        let request = VNHomographicImageRegistrationRequest(targetedCIImage: brighter, options: [:])
        let handler = VNImageRequestHandler(ciImage: base, options: [:])
        guard (try? handler.perform([request])) != nil,
              let found = request.results?.first?.warpTransform else { return image }
        var best = image
        var least = mismatch(gpu.sample(image.cropped(to: base.extent), sw, sh), ground, factor: factor) * 0.98
        for m in [found, found.inverse] {
            guard let moved = warp(image, m) else { continue }
            let full = moved.composited(over: image).cropped(to: base.extent)
            let e = mismatch(gpu.sample(full, sw, sh), ground, factor: factor)
            if e < least {
                least = e
                best = moved.cropped(to: base.extent)
            }
        }
        return best
    }

    private static func warp(_ image: CIImage, _ m: simd_float3x3) -> CIImage? {
        let e = image.extent
        let limit = 0.06 * max(e.width, e.height)
        func corner(_ x: CGFloat, _ y: CGFloat) -> CIVector? {
            let p = m * SIMD3<Float>(Float(x), Float(y), 1)
            guard p.z.isFinite, abs(p.z) > 0.0001 else { return nil }
            let q = CGPoint(x: CGFloat(p.x / p.z), y: CGFloat(p.y / p.z))
            // A large movement means the match failed.
            guard abs(q.x - x) < limit, abs(q.y - y) < limit else { return nil }
            return CIVector(x: q.x, y: q.y)
        }
        guard let bl = corner(e.minX, e.minY), let br = corner(e.maxX, e.minY),
              let tl = corner(e.minX, e.maxY), let tr = corner(e.maxX, e.maxY) else { return nil }
        return image.applyingFilter("CIPerspectiveTransform", parameters: [
            "inputTopLeft": tl, "inputTopRight": tr, "inputBottomLeft": bl, "inputBottomRight": br,
        ])
    }
}
