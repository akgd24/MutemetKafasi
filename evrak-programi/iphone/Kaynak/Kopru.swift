import CryptoKit
import QuickLook
import QuickLookThumbnailing
import UIKit
import VisionKit
import WebKit

struct Hata: LocalizedError { let errorDescription: String?; init(_ s: String) { errorDescription = s } }

/// Sayfadan gelen istekler. Yalnızca uygulamanın kendi sayfasından kabul edilir.
final class Kopru: NSObject, WKScriptMessageHandlerWithReply {
    private weak var ekran: Ekran?
    private let klasor = OrtakKlasor.ortak
    private var acikSunum: AnyObject? // pencere kapanana dek yaşar
    init(_ e: Ekran) { ekran = e }

    @MainActor
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) async -> (Any?, String?) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "muhurdar", m.frameInfo.securityOrigin.host == "uygulama", let g = m.body as? [String: Any], let is_ = g["is"] as? String, let x = g["x"] as? [Any] else { return (nil, "İzin yok") }
        do { return (try await yap(is_, x) ?? NSNull(), nil) } catch { return (nil, error.localizedDescription) }
    }

    @MainActor
    private func yap(_ is_: String, _ x: [Any]) async throws -> Any? {
        func metin(_ i: Int) throws -> String { guard i < x.count, let s = x[i] as? String else { throw Hata("Eksik bilgi") }; return s }
        func veri(_ i: Int) throws -> Data { guard let d = Data(base64Encoded: try metin(i)) else { throw Hata("Bozuk veri") }; return d }
        switch is_ {
        case "koru": return try Kasa.sar(try metin(0))
        case "coz": return try Kasa.ac(try metin(0))
        case "plan": await Bildirim.kur(x.first as? [[String: Any]] ?? [], ses: x.count > 1 ? x[1] as? Bool ?? true : true); return nil
        case "acildi": ekran?.acildi(); await Bildirim.izinIste(); return nil
        case "deneme": await Bildirim.deneme(); return nil
        case "izin": return await Bildirim.izinVar()
        case "ayarlar": if let u = URL(string: UIApplication.openNotificationSettingsURLString) { await UIApplication.shared.open(u) }; return nil
        case "yuzKilidi": if let v = x.first as? Bool { return await Kilit.degistir(v) }; return Kilit.acik
        case "kaydet": return try await paylas(try metin(0), try veri(1))
        case "goster": try await goster(try metin(0), try veri(1)); return nil
        case "kapak": return try await kapak(try metin(0), try veri(1))
        case "tara": return try await tara()
        case "ortak.sec": return try await klasor.sec(ekran)
        case "ortak.bak": let b = try await arkada { try self.klasor.bak() }; return ["yol": b.yol, "ayar": b.ayar as Any? ?? NSNull()]
        case "ortak.ac": try await arkada { try self.klasor.ac() }; return nil
        case "ortak.liste": return try await arkada { try self.klasor.liste().map { ["ad": $0] } }
        case "ortak.oku": let ad = try metin(0); return try await arkada { try self.klasor.oku(ad)?.base64EncodedString() }
        case "ortak.zaman": let ad = try metin(0); return try await arkada { self.klasor.zaman(ad) }
        case "ortak.yaz": let ad = try metin(0); let d = try veri(1); return try await arkada { try self.klasor.yaz(ad, d) }
        case "ortak.sil": let ad = try metin(0); try await arkada { self.klasor.sil(ad) }; return nil
        default: throw Hata("Bilinmeyen iş")
        }
    }
    /// Ağdaki klasör yavaş olabilir; ekran donmasın.
    private func arkada<T>(_ f: @escaping () throws -> T) async throws -> T {
        try await withCheckedThrowingContinuation { c in DispatchQueue.global(qos: .userInitiated).async { c.resume(with: Result { try f() }) } }
    }

    @MainActor private func paylas(_ ad: String, _ d: Data) async throws -> Bool {
        let y = try Gecici.yaz(ad, d); defer { Gecici.sil(y) }
        return await withCheckedContinuation { c in
            let v = UIActivityViewController(activityItems: [y], applicationActivities: nil); v.completionWithItemsHandler = { _, oldu, _, _ in c.resume(returning: oldu) }
            v.popoverPresentationController?.sourceView = ekran?.view; ekran?.sun(v)
        }
    }
    @MainActor private func goster(_ ad: String, _ d: Data) async throws {
        let y = try Gecici.yaz(ad, d); defer { Gecici.sil(y); acikSunum = nil }
        await withCheckedContinuation { (c: CheckedContinuation<Void, Never>) in let g = Gosterici(y) { c.resume() }; acikSunum = g; ekran?.sun(g.pencere) }
    }
    private func kapak(_ ad: String, _ d: Data) async throws -> String? {
        let y = try Gecici.yaz(ad, d); defer { Gecici.sil(y) }
        let i = QLThumbnailGenerator.Request(fileAt: y, size: CGSize(width: 700, height: 1000), scale: 2, representationTypes: .thumbnail)
        return try? await QLThumbnailGenerator.shared.generateBestRepresentation(for: i).uiImage.pngData()?.base64EncodedString()
    }
    /// PDF döner; vazgeçilirse nil, tarayıcı yoksa false.
    @MainActor private func tara() async throws -> Any? {
        guard VNDocumentCameraViewController.isSupported else { return false }
        defer { acikSunum = nil }
        let s: [UIImage]? = try await withCheckedThrowingContinuation { c in let t = Tarayici { c.resume(with: $0) }; acikSunum = t; ekran?.sun(t.pencere) }
        guard let s, !s.isEmpty else { return nil }
        return try await arkada { Tarayici.pdf(s).base64EncodedString() }
    }
}

final class Gosterici: NSObject, QLPreviewControllerDataSource, QLPreviewControllerDelegate {
    let pencere = QLPreviewController(); private let y: URL; private var bitti: (() -> Void)?
    init(_ y: URL, _ bitti: @escaping () -> Void) { self.y = y; self.bitti = bitti; super.init(); pencere.dataSource = self; pencere.delegate = self }
    func numberOfPreviewItems(in controller: QLPreviewController) -> Int { 1 }
    func previewController(_ controller: QLPreviewController, previewItemAt index: Int) -> QLPreviewItem { y as NSURL }
    func previewControllerDidDismiss(_ controller: QLPreviewController) { bitti?(); bitti = nil }
}

final class Tarayici: NSObject, VNDocumentCameraViewControllerDelegate {
    let pencere = VNDocumentCameraViewController(); private var bitti: ((Result<[UIImage]?, Error>) -> Void)?
    init(_ bitti: @escaping (Result<[UIImage]?, Error>) -> Void) { self.bitti = bitti; super.init(); pencere.delegate = self }
    private func son(_ r: Result<[UIImage]?, Error>) { pencere.dismiss(animated: true); bitti?(r); bitti = nil }
    func documentCameraViewController(_ c: VNDocumentCameraViewController, didFinishWith t: VNDocumentCameraScan) { son(.success((0..<t.pageCount).map(t.imageOfPage))) }
    func documentCameraViewControllerDidCancel(_ c: VNDocumentCameraViewController) { son(.success(nil)) }
    func documentCameraViewController(_ c: VNDocumentCameraViewController, didFailWithError error: Error) { son(.failure(Hata("Kamera açılamadı. iPhone Ayarlar > Mühürdar bölümünden kamera iznini kontrol edin."))) }
    /// Sayfalar A4 genişliğinde, JPEG olarak gömülür.
    static func pdf(_ s: [UIImage]) -> Data {
        UIGraphicsPDFRenderer(bounds: CGRect(x: 0, y: 0, width: 595, height: 842)).pdfData { c in
            for i in s {
                let boy = i.size.width * i.scale; let o = min(1, 1800 / boy); let b = CGSize(width: boy * o, height: i.size.height * i.scale * o)
                let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = true
                let j = UIGraphicsImageRenderer(size: b, format: f).jpegData(withCompressionQuality: 0.7) { _ in i.draw(in: CGRect(origin: .zero, size: b)) }
                let k = CGRect(x: 0, y: 0, width: 595, height: 595 * b.height / b.width); c.beginPage(withBounds: k, pageInfo: [:]); UIImage(data: j)?.draw(in: k)
            }
        }
    }
}

/// Veri anahtarını saran, bu telefondan çıkmayan ve yedeğe girmeyen anahtar (Anahtar Zinciri).
enum Kasa {
    private static let sorgu: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: "muhurdar", kSecAttrAccount as String: "kasa"]
    private static func anahtar(olustur: Bool) throws -> SymmetricKey {
        var r: CFTypeRef?; let d = SecItemCopyMatching(sorgu.merging([kSecReturnData as String: true]) { $1 } as CFDictionary, &r)
        if d == errSecSuccess, let v = r as? Data { return SymmetricKey(data: v) }
        guard d == errSecItemNotFound, olustur else { throw Hata("Anahtar Zinciri açılamadı (\(d))") }
        let k = SymmetricKey(size: .bits256); let v = k.withUnsafeBytes { Data($0) }
        let e = SecItemAdd(sorgu.merging([kSecValueData as String: v, kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly]) { $1 } as CFDictionary, nil)
        guard e == errSecSuccess else { throw Hata("Anahtar Zincirine yazılamadı (\(e))") }; return k
    }
    static func sar(_ m: String) throws -> String { try AES.GCM.seal(Data(m.utf8), using: anahtar(olustur: true)).combined!.base64EncodedString() }
    static func ac(_ s: String) throws -> String {
        guard let d = Data(base64Encoded: s) else { throw Hata("Bozuk anahtar") }
        guard let a = try? AES.GCM.open(AES.GCM.SealedBox(combined: d), using: anahtar(olustur: false)), let m = String(data: a, encoding: .utf8) else { throw Hata("Bu telefonun anahtarı bulunamadı") }; return m
    }
}
