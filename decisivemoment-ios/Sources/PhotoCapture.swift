import AVFoundation
import Photos
import UIKit

struct CapturedPhoto {
    var data: Data
    var isRaw: Bool
    /// Position inside its bracket group; a RAW and its processed twin share it.
    var sequence: Int
    var group: UUID

    /// Small JPEG as a data URL for the interface.
    func thumbnail() -> String? {
        guard let image = UIImage(data: data),
              let small = image.preparingThumbnail(of: CGSize(width: 160, height: 160 * image.size.height / max(image.size.width, 1))),
              let jpeg = small.jpegData(compressionQuality: 0.7) else { return nil }
        return "data:image/jpeg;base64," + jpeg.base64EncodedString()
    }
}

final class PhotoCapture: NSObject, AVCapturePhotoCaptureDelegate {
    var onShutter: (() -> Void)?
    private var photos: [CapturedPhoto] = []
    private var firstError: String?
    private let group = UUID()
    private let completion: ([CapturedPhoto], String?) -> Void

    init(completion: @escaping ([CapturedPhoto], String?) -> Void) {
        self.completion = completion
    }

    func photoOutput(_ output: AVCapturePhotoOutput, willCapturePhotoFor resolvedSettings: AVCaptureResolvedPhotoSettings) {
        onShutter?()
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: Error?) {
        if let e = error { firstError = firstError ?? e.localizedDescription; return }
        guard let data = photo.fileDataRepresentation() else { return }
        photos.append(CapturedPhoto(data: data, isRaw: photo.isRawPhoto, sequence: photo.sequenceCount, group: group))
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishCaptureFor resolvedSettings: AVCaptureResolvedPhotoSettings,
                     error: Error?) {
        completion(photos, firstError ?? error?.localizedDescription ?? (photos.isEmpty ? "No image data" : nil))
    }
}

enum PhotoSaver {
    static func save(_ photos: [CapturedPhoto], completion: @escaping (Int, String?) -> Void) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            guard status == .authorized || status == .limited else {
                completion(0, "Photos access is off. Turn it on in Settings.")
                return
            }
            var count = 0
            PHPhotoLibrary.shared().performChanges({
                for p in photos where !p.isRaw {
                    let r = PHAssetCreationRequest.forAsset()
                    r.addResource(with: .photo, data: p.data, options: nil)
                    if let raw = photos.first(where: { $0.isRaw && $0.group == p.group && $0.sequence == p.sequence }) {
                        r.addResource(with: .alternatePhoto, data: raw.data, options: nil)
                    }
                    count += 1
                }
                if count == 0 {
                    for p in photos {
                        PHAssetCreationRequest.forAsset().addResource(with: .photo, data: p.data, options: nil)
                        count += 1
                    }
                }
            }, completionHandler: { ok, error in
                completion(count, ok ? nil : (error?.localizedDescription ?? "Could not save"))
            })
        }
    }
}
