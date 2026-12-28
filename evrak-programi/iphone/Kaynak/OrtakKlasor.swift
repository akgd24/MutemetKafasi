import UIKit
import UniformTypeIdentifiers

/// Dosyalar uygulamasından seçilen ortak klasör. Yalnızca o klasörde ve yalnızca Mühürdar'ın dosya adlarıyla çalışır.
final class OrtakKlasor: NSObject, UIDocumentPickerDelegate {
    static let ortak = OrtakKlasor()
    private static let isaret = "ortakKlasor"; private static let ayarAdi = "muhurdar-ortak.json"
    private var kok: URL?; private var secilen: ((URL?) -> Void)?
    var secici: (() async -> URL?)? // sınamada seçim penceresinin yerine geçer

    @MainActor func sec(_ e: Ekran?) async throws -> String? {
        let u: URL?
        if let secici { u = await secici() } else {
            u = await withCheckedContinuation { c in
                secilen = { c.resume(returning: $0) }
                let v = UIDocumentPickerViewController(forOpeningContentTypes: [.folder]); v.delegate = self; e?.sun(v)
            }
        }
        guard let u else { return nil }
        birak(); _ = u.startAccessingSecurityScopedResource(); kok = u
        UserDefaults.standard.set(try u.bookmarkData(), forKey: Self.isaret); return u.path
    }
    func documentPicker(_ c: UIDocumentPickerViewController, didPickDocumentsAt l: [URL]) { secilen?(l.first); secilen = nil }
    func documentPickerWasCancelled(_ c: UIDocumentPickerViewController) { secilen?(nil); secilen = nil }
    private func birak() { kok?.stopAccessingSecurityScopedResource(); kok = nil }

    func ac() throws {
        if kok != nil { return }
        guard let d = UserDefaults.standard.data(forKey: Self.isaret) else { throw Hata("Ortak klasör bu telefonda seçilmemiş. Ayrılıp klasöre yeniden katılın.") }
        var eski = false; let u: URL
        do { u = try URL(resolvingBookmarkData: d, bookmarkDataIsStale: &eski) } catch { throw Hata("Klasör bulunamadı. Dosyalar uygulamasında sunucu bağlantısını açın.") }
        _ = u.startAccessingSecurityScopedResource(); kok = u; if eski, let y = try? u.bookmarkData() { UserDefaults.standard.set(y, forKey: Self.isaret) }
    }
    /// Klasörün kendisi ya da içindeki Muhurdar-Ortak.
    func bak() throws -> (yol: String, ayar: String?) {
        guard let k = kok else { throw Hata("Önce ortak klasörü seçin.") }
        for y in [k, k.appendingPathComponent("Muhurdar-Ortak")] {
            if let b = try dosya(y.appendingPathComponent(Self.ayarAdi)) {
                if y != k { kok = y; UserDefaults.standard.set(try y.bookmarkData(), forKey: Self.isaret); _ = y.startAccessingSecurityScopedResource() }
                return (y.path, String(data: b, encoding: .utf8))
            }
        }
        return (k.path, nil)
    }
    private func veri() throws -> URL { guard let k = kok else { throw Hata("Ortak klasör seçilmedi") }; return k.appendingPathComponent("veri", isDirectory: true) }
    private func denetle(_ ad: String) throws -> URL {
        guard ad.range(of: #"^[kdn]-[A-Za-z0-9_-]{1,40}\.[0-9]{1,9}\.mhr$"#, options: .regularExpression) != nil else { throw Hata("Geçersiz dosya adı") }
        return try veri().appendingPathComponent(ad)
    }
    /// Yoksa nil; ulaşılamıyorsa hata.
    private func dosya(_ y: URL) throws -> Data? {
        var h: NSError?; var s: Result<Data, Error>?
        NSFileCoordinator().coordinate(readingItemAt: y, options: [.withoutChanges], error: &h) { u in s = Result { try Data(contentsOf: u) } }
        do { if let h { throw h }; return try s?.get() } catch let e as NSError {
            if e.domain == NSCocoaErrorDomain, [NSFileReadNoSuchFileError, NSFileNoSuchFileError].contains(e.code) { return nil }; throw Hata("Klasör okunamadı: \(e.localizedDescription)")
        }
    }
    func liste() throws -> [String] {
        guard let k = kok, try dosya(k.appendingPathComponent(Self.ayarAdi)) != nil else { throw Hata("Ortak klasör bulunamadı. Ağ bağlantısını ve Dosyalar uygulamasını kontrol edin.") }
        var h: NSError?; var s: Result<[String], Error>?
        NSFileCoordinator().coordinate(readingItemAt: try veri(), options: [], error: &h) { u in s = Result { try FileManager.default.contentsOfDirectory(atPath: u.path) } }
        if let h { throw h }
        // iCloud Drive henüz inmemiş dosyayı ".ad.icloud" olarak gösterir; okununca iner.
        return try (s?.get() ?? []).map { $0.hasPrefix(".") && $0.hasSuffix(".icloud") ? String($0.dropFirst().dropLast(7)) : $0 }.filter { (try? denetle($0)) != nil }
    }
    func oku(_ ad: String) throws -> Data? { try dosya(try denetle(ad)) }
    func zaman(_ ad: String) -> Double { ((try? denetle(ad).resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate)?.timeIntervalSince1970 ?? 0) * 1000 }
    /// Yoksa oluşturur; varsa dokunmadan false döner.
    func yaz(_ ad: String, _ d: Data) throws -> Bool {
        let y = try denetle(ad); var h: NSError?; var s: Result<Bool, Error>?
        NSFileCoordinator().coordinate(writingItemAt: y, options: [], error: &h) { u in
            s = Result { do { try d.write(to: u, options: .withoutOverwriting); return true } catch let e as NSError where e.domain == NSCocoaErrorDomain && e.code == NSFileWriteFileExistsError { return false } }
        }
        if let h { throw h }; return try s?.get() ?? false
    }
    func sil(_ ad: String) { guard let y = try? denetle(ad) else { return }; var h: NSError?; NSFileCoordinator().coordinate(writingItemAt: y, options: .forDeleting, error: &h) { u in try? FileManager.default.removeItem(at: u) } }
}
