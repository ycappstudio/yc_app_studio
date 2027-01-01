import Foundation
import ImageIO
import UIKit
import WebKit

/// Keeps copies of the photos taken since the app was opened, so the interface can show them full size.
enum ShotStore {
    static let scheme = "shot"
    private static let limit = 60
    static let folder: URL = {
        let f = FileManager.default.temporaryDirectory.appendingPathComponent("shots", isDirectory: true)
        try? FileManager.default.removeItem(at: f)
        try? FileManager.default.createDirectory(at: f, withIntermediateDirectories: true)
        return f
    }()
    private static var names: [String] = []

    /// Returns what the interface needs to list the photos. Call from one queue only.
    static func keep(_ photos: [CapturedPhoto]) -> [[String: Any]] {
        let finished = photos.filter { !$0.isRaw }
        return (finished.isEmpty ? photos : finished).compactMap { p in
            // RAW files cannot be shown directly, so they are developed first.
            guard let data = p.isRaw ? UIImage(data: p.data)?.jpegData(compressionQuality: 0.9) : p.data else { return nil }
            let name = UUID().uuidString
            guard (try? data.write(to: folder.appendingPathComponent(name))) != nil else { return nil }
            names.append(name)
            if names.count > limit { try? FileManager.default.removeItem(at: folder.appendingPathComponent(names.removeFirst())) }
            var shot: [String: Any] = ["src": "\(scheme)://photo/\(name)"]
            if let s = CGImageSourceCreateWithData(p.data as CFData, nil),
               let all = CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? [String: Any],
               let exif = all[kCGImagePropertyExifDictionary as String] as? [String: Any] {
                shot["t"] = (exif[kCGImagePropertyExifExposureTime as String] as? NSNumber)?.doubleValue
                shot["iso"] = (exif[kCGImagePropertyExifISOSpeedRatings as String] as? [NSNumber])?.first?.doubleValue
                shot["a"] = (exif[kCGImagePropertyExifFNumber as String] as? NSNumber)?.doubleValue
            }
            return shot
        }
    }
}

/// Hands those photos to the web view.
final class ShotServer: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url,
              let data = try? Data(contentsOf: ShotStore.folder.appendingPathComponent(url.lastPathComponent)) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let jpeg = data.first == 0xFF
        task.didReceive(URLResponse(url: url, mimeType: jpeg ? "image/jpeg" : "image/heic",
                                    expectedContentLength: data.count, textEncodingName: nil))
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
