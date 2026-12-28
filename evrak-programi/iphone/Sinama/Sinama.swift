import UserNotifications
import WebKit
import XCTest
@testable import Muhurdar

/// Uygulamanın içinde, gerçek sayfayla çalışır. Kişiler uydurmadır.
final class Sinama: XCTestCase {
    private var web: WKWebView { Ekran.ortak.web }
    override func setUp() { continueAfterFailure = false }

    private func js(_ s: String, _ a: [String: Any] = [:]) async throws -> Any? { try await web.callAsyncJavaScript(s, arguments: a, in: nil, contentWorld: .page) }
    private func bekle(_ ne: String, _ kosul: String, sn: Double = 40) async throws {
        let son = Date().addingTimeInterval(sn)
        while Date() < son { if (try? await js("return !!(\(kosul))")) as? Bool == true { return }; try await Task.sleep(nanoseconds: 200_000_000) }
        let y = try await js("return location.hash + ' ' + document.body.innerText.slice(0, 1500)") as? String ?? ""; await resim("hata"); XCTFail("\(ne) olmadı: \(y)")
    }
    private func git(_ h: String) async throws { _ = try await js("document.querySelectorAll('.not').forEach((x) => x.remove()); location.hash = h; await new Promise((ok) => setTimeout(ok, 400))", ["h": h]) }
    private func bas(_ yazi: String, _ kok: String = "document") async throws { _ = try await js("const d = [...\(kok).querySelectorAll('button,a,label')].find((x) => x.textContent.trim().startsWith(y)); if (!d) throw new Error('düğme yok: ' + y); d.click()", ["y": yazi]) }
    private func resim(_ ad: String) async {
        guard let k = ProcessInfo.processInfo.environment["CIKTI"], let i = try? await web.takeSnapshot(configuration: nil) else { return }
        try? i.pngData()?.write(to: URL(fileURLWithPath: k).appendingPathComponent("\(ad).png"))
    }

    func testHerSey() async throws {
        // Temiz başlangıç
        try await bekle("sayfa", "document.querySelector('nav') || document.querySelector('.giris button')")
        if try await js("return !!document.querySelector('nav')") as? Bool == true { try await git("#/ayarlar"); try await bas("Her şeyi sil"); try await bas("Hepsini sil", "document.querySelector('dialog')"); try await bekle("silme", "document.querySelector('.giris button')") }
        try await bas("Başla"); try await bekle("açılış", "document.querySelector('nav')")

        // İnternet kapalı, güvenli ortam açık
        let ag = try await js("const d = []; for (const u of ['https://example.com/', 'http://example.com/']) { try { await fetch(u, { mode: 'no-cors' }); d.push(u); } catch {} } await new Promise((ok) => { const i = new Image(); i.onload = () => { d.push('resim'); ok(); }; i.onerror = ok; i.src = 'https://www.apple.com/favicon.ico'; }); return d.length + ':' + isSecureContext") as? String
        XCTAssertEqual(ag, "0:true"); print("tamam  internet çıkışı kapalı")

        // Örnek kayıtlar ve iOS'a kurulan bildirimler
        try await bas("Örnek verilerle"); try await bekle("örnekler", "document.querySelectorAll('.olay').length >= 5 && document.querySelector('#is').hidden"); try await Task.sleep(nanoseconds: 3_000_000_000)
        await resim("2-masa"); let izin = await Bildirim.izinVar(); XCTAssertTrue(izin, "bildirim izni arayüz sınamasında verilmiş olmalı")
        let b = await UNUserNotificationCenter.current().pendingNotificationRequests(); XCTAssertGreaterThan(b.count, 15); XCTAssertLessThanOrEqual(b.count, 64)
        XCTAssertTrue(b.contains { $0.content.title.contains("Maaş haczi") }); XCTAssertTrue(b.allSatisfy { ($0.trigger as? UNCalendarNotificationTrigger)?.nextTriggerDate() != nil }); print("tamam  \(b.count) bildirim kuruldu")
        try await git("#/bildirimler"); await resim("4-bildirimler")
        try await bas("Bildirimde ad"); try await Task.sleep(nanoseconds: 3_000_000_000)
        let g = await UNUserNotificationCenter.current().pendingNotificationRequests(); XCTAssertFalse(g.isEmpty); XCTAssertFalse(g.contains { ($0.content.title + $0.content.body).contains("Mehmet") || $0.content.title.contains("haczi") }); print("tamam  gizli bildirimde ad yok")

        // Başka uygulamadan gelen dosyalar
        let k = try XCTUnwrap(Bundle(for: Sinama.self).url(forResource: "ornek", withExtension: nil)); let l = try FileManager.default.contentsOfDirectory(at: k, includingPropertiesForKeys: nil); XCTAssertEqual(l.count, 13)
        Ekran.ortak.gelen(l); try await bekle("13 dosya", "document.querySelector('#notlar').textContent.includes('13 evrak mühürlendi')", sn: 150); print("tamam  13 dosya alındı")
        try await git("#/evraklar"); await resim("evraklar")
        for a in ["taranmis", "yazi"] {
            try await git("#/evraklar"); let n = try await js("for (const x of [...document.querySelectorAll('tbody a')].map((y) => y.getAttribute('href'))) { location.hash = x; await new Promise((ok) => setTimeout(ok, 300)); if (document.querySelector('main').textContent.includes(a + '.pdf')) return document.querySelector('details.metin pre')?.textContent.length || 0; } return -1", ["a": a]) as? Int ?? -1
            XCTAssertGreaterThan(n, 20, "\(a).pdf okunmadı")
        }
        try await bekle("PDF kapağı", "document.querySelector('.kapak-resmi')?.naturalWidth > 100"); await resim("3-evrak"); print("tamam  PDF ve taranmış PDF okundu")

        // Diskte açık yazı yok
        let kutup = try XCTUnwrap(FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask).first)
        let web_ = try XCTUnwrap(FileManager.default.enumerator(at: kutup.appendingPathComponent("WebKit"), includingPropertiesForKeys: [.isRegularFileKey])?.allObjects as? [URL]).filter { (try? $0.resourceValues(forKeys: [.isRegularFileKey]).isRegularFile) == true }
        XCTAssertTrue(web_.contains { $0.pathExtension == "sqlite3" }, "depo bulunamadı"); for u in web_ { if let d = try? Data(contentsOf: u) { for s in ["Mehmet Deneme", "Maaş haczi"] { XCTAssertNil(d.range(of: Data(s.utf8)), u.path); XCTAssertNil(d.range(of: s.data(using: .utf16LittleEndian)!), u.path) } } }; print("tamam  diskte açık ad yok")

        // Bilgisayardaki programın ortak klasörü
        let kaynak = try XCTUnwrap(Bundle(for: Sinama.self).url(forResource: "ortak", withExtension: nil)); let h = FileManager.default.temporaryDirectory.appendingPathComponent("ortak-\(UUID().uuidString)"); try FileManager.default.copyItem(at: kaynak, to: h)
        OrtakKlasor.ortak.secici = { h }; try await git("#/ayarlar"); try await bas("Klasöre katıl"); try await bas("Klasör seç", "document.querySelector('dialog')"); try await bekle("klasör", "document.querySelector('dialog input').value")
        func katil(_ p: String) async throws { _ = try await js("const d = document.querySelector('dialog'); d.querySelectorAll('input')[1].value = 'Telefon'; d.querySelector('input[type=password]').value = p; d.querySelector('form').requestSubmit()", ["p": p]) }
        try await katil("yanlis parola"); try await bekle("yanlış parola uyarısı", "document.querySelector('dialog .uyari')?.textContent.includes('yanlış')"); try await katil("grup parolamiz 1")
        try await bekle("eşitleme", "document.querySelector('#ortak-durum')?.textContent.startsWith('Son eşitleme')"); try await git("#/kisiler"); try await bekle("bilgisayardaki kişi", "document.querySelector('main').textContent.includes('Şule Paylaşım')")
        try await git("#/evraklar"); try await bekle("bilgisayardaki evrak", "document.querySelector('main').textContent.includes('Ortak yazı')"); print("tamam  bilgisayarın kaydı telefona geldi")
        let v = h.appendingPathComponent("Muhurdar-Ortak/veri"); let adlar = try FileManager.default.contentsOfDirectory(atPath: v.path); XCTAssertGreaterThan(adlar.count, 25); for a in adlar { XCTAssertNil(try Data(contentsOf: v.appendingPathComponent(a)).range(of: Data("Konu".utf8))) }; print("tamam  telefonun evrakları klasöre şifreli yazıldı (\(adlar.count) dosya)")
        XCTAssertThrowsError(try OrtakKlasor.ortak.oku("../muhurdar-ortak.json")); try await git("#/ayarlar"); await resim("5-ayarlar")

        // Kişi ekranı, yeniden açılış
        try await git("#/kisiler"); try await bas("Mehmet Deneme"); try await Task.sleep(nanoseconds: 500_000_000); await resim("kisi")
        web.load(URLRequest(url: Ekran.adres)); try await Task.sleep(nanoseconds: 1_000_000_000); try await bekle("yeniden açılış", "document.querySelector('nav') && document.body.innerText.length > 100"); try await git("#/kisiler"); try await bekle("kalıcılık", "document.querySelector('main').textContent.includes('Mehmet Deneme')"); print("tamam  yeniden açılınca kayıtlar yerinde")
        print("hepsi tamam")
    }

    func testTarama() {
        let i = UIGraphicsImageRenderer(size: CGSize(width: 1200, height: 1600)).image { c in UIColor.white.setFill(); c.fill(CGRect(x: 0, y: 0, width: 1200, height: 1600)) }
        let d = Tarayici.pdf([i, i]); XCTAssertEqual(d.prefix(4), Data("%PDF".utf8)); XCTAssertEqual(CGPDFDocument(CGDataProvider(data: d as CFData)!)?.numberOfPages, 2); XCTAssertLessThan(d.count, 400_000)
    }
    func testKasa() throws { let s = try Kasa.sar("ğüşı"); XCTAssertEqual(try Kasa.ac(s), "ğüşı"); XCTAssertNotEqual(s, try Kasa.sar("ğüşı")); XCTAssertThrowsError(try Kasa.ac(Data("x".utf8).base64EncodedString())) }
}
