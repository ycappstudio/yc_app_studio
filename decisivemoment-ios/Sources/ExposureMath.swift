import Foundation

/// Pure exposure arithmetic. No camera code, so it can be tested anywhere.
struct ExposureLimits {
    var minISO: Double
    var maxISO: Double
    var minSeconds: Double
    var maxSeconds: Double

    func iso(_ v: Double) -> Double { min(max(v, minISO), maxISO) }
    func seconds(_ v: Double) -> Double { min(max(v, minSeconds), maxSeconds) }
}

struct ExposureShot {
    var seconds: Double
    var iso: Double
    /// EV difference from the base that this frame really achieves after clamping.
    var ev: Double
}

struct LongPlan {
    var seconds: Double
    var iso: Double
    /// seconds x ISO the finished picture should correspond to.
    var target: Double
    var brighter = false

    /// Factor for the plain sum of `frames` frames.
    func gain(frames: Int) -> Double { target / (Double(max(frames, 1)) * seconds * iso) }
}

enum BracketAxis: String {
    case shutter, iso
}

enum ExposureMath {
    /// Frames from darkest to brightest, centred on the base exposure.
    /// The chosen axis moves first. If it hits a hardware limit, the other axis takes the rest.
    static func bracket(seconds: Double, iso: Double, count: Int, step: Double,
                        axis: BracketAxis, limits: ExposureLimits) -> [ExposureShot] {
        let half = count / 2
        return (-half...half).map { i in
            let factor = pow(2, Double(i) * step)
            var t = seconds
            var g = iso
            switch axis {
            case .shutter:
                t = limits.seconds(seconds * factor)
                g = limits.iso(iso * factor * seconds / t)
            case .iso:
                g = limits.iso(iso * factor)
                t = limits.seconds(seconds * factor * iso / g)
            }
            return ExposureShot(seconds: t, iso: g, ev: log2(t * g / (seconds * iso)))
        }
    }

    /// One step of a software auto-exposure loop. `offset` is how many EV the picture is too bright.
    static func corrected(_ value: Double, offset: Double) -> Double {
        if abs(offset) < 0.08 { return value }
        let move = min(max(-offset * 0.5, -1), 1)
        return value * pow(2, move)
    }

    /// How to build one long exposure from short frames.
    /// `normal` is seconds x ISO for the brightness the user sees now.
    /// `brighter` behaves like a real exposure of `total` seconds; otherwise brightness stays the same.
    /// `headroom` stops are kept free in every frame so a graduated filter has real highlights to work with.
    static func longPlan(total: Double, normal: Double, lockedISO: Double?, brighter: Bool, headroom: Double = 0,
                         limits: ExposureLimits) -> LongPlan {
        let fill = lockedISO ?? limits.iso(normal / total)
        let target = brighter ? total * fill : normal
        // Without extra light each frame may already be bright enough, so keep it as long as it can be.
        let wanted = (brighter ? min(limits.maxSeconds, total)
            : min(limits.seconds(normal / fill), total)) * fill * pow(2, -headroom)
        // Headroom comes from ISO first, because long frames leave smaller gaps.
        let full = brighter ? min(limits.maxSeconds, total) : min(limits.seconds(normal / fill), total)
        let iso = limits.iso(min(fill, wanted / full))
        let seconds = min(limits.seconds(wanted / iso), total)
        return LongPlan(seconds: seconds, iso: iso, target: target, brighter: brighter)
    }

    static func chunks(_ shots: [ExposureShot], size: Int) -> [[ExposureShot]] {
        guard size > 0 else { return [] }
        return stride(from: 0, to: shots.count, by: size).map {
            Array(shots[$0..<min($0 + size, shots.count)])
        }
    }
}

/// A graduated filter as the user placed it on the upright 3:4 picture. x and y run 0...1, y downwards.
struct GradFilter {
    var stops: Double
    /// Degrees clockwise. 0 darkens the top.
    var angle: Double
    var x: Double
    var y: Double
    /// Width of the transition, in picture heights.
    var width: Double
    var protect: Bool

    var mirrored: GradFilter {
        var g = self
        g.x = 1 - x
        g.angle = -angle
        return g
    }

    /// 0 where the glass is clear, 1 where it is fully dark.
    func density(_ u: Double, _ v: Double, aspect: Double) -> Double {
        let a = angle * .pi / 180
        let s = (u - x) * aspect * sin(a) - (v - y) * cos(a)
        let t = min(max(s / width + 0.5, 0), 1)
        return t * t * (3 - 2 * t)
    }

    /// Exposure steps to photograph: the ground first, then darker frames for the sky.
    static func frames(stops: Double) -> [Double] {
        stops < 0.1 ? [0] : stops <= 2.7 ? [0, -stops] : [0, -stops / 2, -stops]
    }
}
