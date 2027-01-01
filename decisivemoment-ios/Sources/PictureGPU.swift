import AVFoundation
import CoreImage
import Metal

/// Metal and Core Image work shared by long exposure and the graduated filter.
/// Pictures are 64-bit half-float pixel buffers in linear Display P3. Use one object from one queue.
final class PictureGPU {
    let device: MTLDevice
    let context: CIContext
    let linear: CGColorSpace
    private let commands: MTLCommandQueue
    private var steps: [String: MTLComputePipelineState] = [:]
    private var cache: CVMetalTextureCache?

    /// Same layout as `Grad` in the shader.
    struct Grad {
        var x: Float = 0, y: Float = 0, dx: Float = 0, dy: Float = -1
        var width: Float = 1, stops: Float = 0, aspect: Float = 0.75, rotated: Float = 0
        var low: Float = 0, high: Float = 0, protect: Float = 0, unused: Float = 0
    }
    static let grid = 96

    init?() {
        guard let device = MTLCreateSystemDefaultDevice(), let commands = device.makeCommandQueue(),
              let library = try? device.makeLibrary(source: pictureShader, options: nil),
              let linear = CGColorSpace(name: CGColorSpace.extendedLinearDisplayP3) else { return nil }
        for name in ["add", "average", "merge", "survey", "finish"] {
            guard let f = library.makeFunction(name: name),
                  let p = try? device.makeComputePipelineState(function: f) else { return nil }
            steps[name] = p
        }
        self.device = device
        self.commands = commands
        self.linear = linear
        context = CIContext(mtlDevice: device, options: [.cacheIntermediates: false])
        CVMetalTextureCacheCreate(kCFAllocatorDefault, nil, device, nil, &cache)
    }

    func picture(_ w: Int, _ h: Int) -> CVPixelBuffer? {
        let options: [String: Any] = [kCVPixelBufferMetalCompatibilityKey as String: true,
                                      kCVPixelBufferIOSurfacePropertiesKey as String: [String: Any]()]
        var out: CVPixelBuffer?
        CVPixelBufferCreate(kCFAllocatorDefault, w, h, kCVPixelFormatType_64RGBAHalf, options as CFDictionary, &out)
        return out
    }

    func draw(_ image: CIImage, into target: CVPixelBuffer) {
        let area = CGRect(x: 0, y: 0, width: CVPixelBufferGetWidth(target), height: CVPixelBufferGetHeight(target))
        // Clear first, so parts the picture does not cover have alpha 0.
        context.render(image.composited(over: CIImage(color: .clear)).cropped(to: area), to: target,
                       bounds: area, colorSpace: linear)
    }

    func image(_ picture: CVPixelBuffer) -> CIImage { CIImage(cvPixelBuffer: picture, options: [.colorSpace: linear]) }

    func clear(_ buffer: MTLBuffer, length: Int) -> Bool {
        guard let c = commands.makeCommandBuffer(), let blit = c.makeBlitCommandEncoder() else { return false }
        blit.fill(buffer: buffer, range: 0..<length, value: 0)
        blit.endEncoding()
        c.commit()
        return true
    }

    func run(_ name: String, _ pictures: [CVPixelBuffer], buffer: MTLBuffer? = nil, values: [Float] = [],
             size: (Int, Int)? = nil) -> Bool {
        guard let step = steps[name], let cache = cache, let first = pictures.first,
              let c = commands.makeCommandBuffer(), let e = c.makeComputeCommandEncoder() else { return false }
        e.setComputePipelineState(step)
        var keep: [CVMetalTexture] = []
        for (i, p) in pictures.enumerated() {
            var wrapped: CVMetalTexture?
            CVMetalTextureCacheCreateTextureFromImage(kCFAllocatorDefault, cache, p, nil, .rgba16Float,
                                                      CVPixelBufferGetWidth(p), CVPixelBufferGetHeight(p), 0, &wrapped)
            guard let w = wrapped else { e.endEncoding(); return false }
            keep.append(w)
            e.setTexture(CVMetalTextureGetTexture(w), index: i)
        }
        if let b = buffer { e.setBuffer(b, offset: 0, index: 0) }
        if !values.isEmpty { e.setBytes(values, length: values.count * MemoryLayout<Float>.size, index: 1) }
        let tw = step.threadExecutionWidth
        let area = size ?? (CVPixelBufferGetWidth(first), CVPixelBufferGetHeight(first))
        e.dispatchThreads(MTLSize(width: area.0, height: area.1, depth: 1),
                          threadsPerThreadgroup: MTLSize(width: tw, height: step.maxTotalThreadsPerThreadgroup / tw, depth: 1))
        e.endEncoding()
        c.commit()
        c.waitUntilCompleted()
        return c.status == .completed && !keep.isEmpty
    }

    /// Applies the filter and rolls off highlights. `rotated` means the picture is still in sensor
    /// orientation and becomes upright when turned 90 degrees clockwise.
    func finish(_ source: CVPixelBuffer, into target: CVPixelBuffer, filter: GradFilter?, rotated: Bool) -> Bool {
        let w = CVPixelBufferGetWidth(source), h = CVPixelBufferGetHeight(source)
        var g = Grad()
        let n = PictureGPU.grid
        guard let cells = device.makeBuffer(length: n * n * 4, options: .storageModeShared) else { return false }
        if let f = filter {
            let a = f.angle * .pi / 180
            let aspect = rotated ? Double(h) / Double(w) : Double(w) / Double(h)
            g = Grad(x: Float(f.x), y: Float(f.y), dx: Float(sin(a)), dy: Float(-cos(a)), width: Float(f.width),
                     stops: Float(f.stops), aspect: Float(aspect), rotated: rotated ? 1 : 0)
            if f.protect && f.stops > 0 {
                guard run("survey", [source], buffer: cells, size: (n, n)) else { return false }
                // How bright the sky is: the brighter part of the area the filter covers.
                let light = cells.contents().bindMemory(to: Float.self, capacity: n * n)
                var covered: [Float] = []
                for y in 0..<n {
                    for x in 0..<n {
                        let bu = (Double(x) + 0.5) / Double(n), bv = (Double(y) + 0.5) / Double(n)
                        let d = rotated ? f.density(1 - bv, bu, aspect: aspect) : f.density(bu, bv, aspect: aspect)
                        if d > 0.5 { covered.append(light[y * n + x]) }
                    }
                }
                if covered.count > 8 {
                    covered.sort()
                    let sky = covered[covered.count * 3 / 4]
                    g.low = sky - 2.4
                    g.high = sky - 1.2
                    g.protect = 1
                }
            }
        }
        let values = [g.x, g.y, g.dx, g.dy, g.width, g.stops, g.aspect, g.rotated, g.low, g.high, g.protect, g.unused]
        return run("finish", [source, target], buffer: cells, values: values)
    }

    /// Small brightness map for comparing pictures, in linear light.
    func sample(_ image: CIImage, _ w: Int, _ h: Int) -> [Float] {
        let e = image.extent
        let small = image.transformed(by: CGAffineTransform(translationX: -e.origin.x, y: -e.origin.y))
            .transformed(by: CGAffineTransform(scaleX: CGFloat(w) / e.width, y: CGFloat(h) / e.height))
        var px = [Float](repeating: 0, count: w * h * 4)
        px.withUnsafeMutableBytes {
            context.render(small, toBitmap: $0.baseAddress!, rowBytes: w * 16,
                           bounds: CGRect(x: 0, y: 0, width: w, height: h), format: .RGBAf, colorSpace: linear)
        }
        return (0..<w * h).map { max(px[$0 * 4], px[$0 * 4 + 1], px[$0 * 4 + 2]) }
    }

    func encode(_ image: CIImage, jpeg: Bool) -> Data? {
        guard let space = CGColorSpace(name: CGColorSpace.displayP3) else { return nil }
        return jpeg ? context.jpegRepresentation(of: image, colorSpace: space, options: [:])
            : context.heifRepresentation(of: image, format: .RGBA8, colorSpace: space, options: [:])
    }
}

let pictureShader = """
#include <metal_stdlib>
using namespace metal;

struct Grad { float x, y, dx, dy, width, stops, aspect, rotated, low, high, protect, unused; };
constant int N = 96;

static float peak(float3 c) { return max(c.x, max(c.y, c.z)); }
static float brightness(float3 c) { return log2(max(0.25f * c.x + 0.65f * c.y + 0.1f * c.z, 0.0002f)); }

// Long exposure: running sum, then average
kernel void add(texture2d<float, access::read> t [[texture(0)]], device packed_float3 *sum [[buffer(0)]],
                uint2 p [[thread_position_in_grid]]) {
    uint i = p.y * t.get_width() + p.x;
    sum[i] = packed_float3(float3(sum[i]) + max(t.read(p).xyz, float3(0.0f)));
}
kernel void average(texture2d<float, access::write> t [[texture(0)]], device const packed_float3 *sum [[buffer(0)]],
                    constant float *gain [[buffer(1)]], uint2 p [[thread_position_in_grid]]) {
    t.write(float4(float3(sum[p.y * t.get_width() + p.x]) * gain[0], 1.0f), p);
}

// Ground exposure first. Where a frame is close to clipping, the next darker one takes over.
kernel void merge(texture2d<float, access::read> a [[texture(0)]], texture2d<float, access::read> b [[texture(1)]],
                  texture2d<float, access::read> c [[texture(2)]], texture2d<float, access::write> o [[texture(3)]],
                  constant float *e [[buffer(1)]], uint2 p [[thread_position_in_grid]]) {
    float3 x = a.read(p).xyz;
    float4 y = b.read(p);
    float4 z = c.read(p);
    float k1 = smoothstep(0.60f, 0.90f, peak(x)) * step(0.99f, y.w);
    float k2 = smoothstep(0.60f, 0.90f, peak(y.xyz)) * step(0.99f, z.w);
    float3 dark = mix(y.xyz * e[0], z.xyz * e[1], k2);
    o.write(float4(max(mix(x, dark, k1), float3(0.0f)), 1.0f), p);
}

// Average brightness of each cell of a 96 x 96 grid
kernel void survey(texture2d<float, access::read> t [[texture(0)]], device float *cells [[buffer(0)]],
                   uint2 p [[thread_position_in_grid]]) {
    float s = 0.0f;
    for (int j = 0; j < 8; j++) {
        for (int i = 0; i < 8; i++) {
            uint2 q = uint2(uint((float(p.x) + (float(i) + 0.5f) / 8.0f) / float(N) * float(t.get_width())),
                            uint((float(p.y) + (float(j) + 0.5f) / 8.0f) / float(N) * float(t.get_height())));
            s += brightness(t.read(q).xyz);
        }
    }
    cells[int(p.y) * N + int(p.x)] = s / 64.0f;
}

kernel void finish(texture2d<float, access::read> t [[texture(0)]], texture2d<float, access::write> o [[texture(1)]],
                   device const float *cells [[buffer(0)]], constant Grad &g [[buffer(1)]],
                   uint2 p [[thread_position_in_grid]]) {
    float3 c = max(t.read(p).xyz, float3(0.0f));
    float bu = (float(p.x) + 0.5f) / float(t.get_width());
    float bv = (float(p.y) + 0.5f) / float(t.get_height());
    if (g.stops > 0.0f) {
        float u = g.rotated > 0.5f ? 1.0f - bv : bu;
        float v = g.rotated > 0.5f ? bu : bv;
        float s = (u - g.x) * g.aspect * g.dx + (v - g.y) * g.dy;
        float d = smoothstep(0.0f, 1.0f, s / g.width + 0.5f);
        if (g.protect > 0.5f && d > 0.0f) {
            // Cells that look like this pixel decide whether it is sky, so edges stay clean.
            float own = brightness(c);
            float cx = bu * float(N) - 0.5f;
            float cy = bv * float(N) - 0.5f;
            float total = 0.05f;
            float sky = 0.05f * smoothstep(g.low, g.high, own);
            for (int j = -2; j <= 2; j++) {
                for (int i = -2; i <= 2; i++) {
                    int x = clamp(int(floor(cx + 0.5f)) + i, 0, N - 1);
                    int y = clamp(int(floor(cy + 0.5f)) + j, 0, N - 1);
                    float l = cells[y * N + x];
                    float dx = float(x) - cx;
                    float dy = float(y) - cy;
                    float w = exp(-(dx * dx + dy * dy) / 4.0f - (l - own) * (l - own) / 0.7f);
                    total += w;
                    sky += w * smoothstep(g.low, g.high, l);
                }
            }
            d *= sky / total;
        }
        c = c * exp2(-g.stops * d);
    }
    float3 soft = 0.75f + 0.25f * (1.0f - exp(-(c - 0.75f) / 0.25f));
    c = mix(c, soft, step(0.75f, c));
    o.write(float4(c, 1.0f), p);
}
"""
