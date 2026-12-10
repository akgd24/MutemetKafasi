import CoreImage
import UIKit
import Vision

/// Araç fotoğrafının arka planını cihaz üzerinde siler (Vision, iOS 17+). Fotoğraf hiçbir yere gönderilmez.
/// Simülatörde ve desteklemeyen cihazlarda nil döner; o zaman fotoğraf olduğu gibi kullanılır.
enum Cutout {
    static func run(_ image: UIImage) async -> UIImage? {
        await Task.detached(priority: .userInitiated) { () -> UIImage? in
            guard let cg = normalized(image).cgImage else { return nil }
            let request = VNGenerateForegroundInstanceMaskRequest()
            let handler = VNImageRequestHandler(cgImage: cg, orientation: .up)
            do {
                try handler.perform([request])
                guard let obs = request.results?.first else { return nil }
                let buffer = try obs.generateMaskedImage(ofInstances: obs.allInstances, from: handler, croppedToInstancesExtent: true)
                let ci = CIImage(cvPixelBuffer: buffer)
                guard let out = CIContext().createCGImage(ci, from: ci.extent) else { return nil }
                return UIImage(cgImage: out)
            } catch {
                return nil
            }
        }.value
    }

    /// Fotoğrafı dik ve en fazla 1600 px olacak şekilde yeniden çizer.
    static func normalized(_ image: UIImage) -> UIImage {
        let longSide = max(image.size.width, image.size.height)
        let scale = min(1, 1600 / max(longSide, 1))
        let size = CGSize(width: image.size.width * scale, height: image.size.height * scale)
        let format = UIGraphicsImageRendererFormat(); format.scale = 1
        return UIGraphicsImageRenderer(size: size, format: format).image { _ in image.draw(in: CGRect(origin: .zero, size: size)) }
    }
}
