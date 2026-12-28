import UIKit
import WebKit

/// Mühürdar'ın ekranı. Sayfa uygulamanın içinden gelir; internetteki hiçbir adrese bağlanılamaz.
final class Ekran: UIViewController, WKURLSchemeHandler, WKNavigationDelegate, WKUIDelegate {
    static let ortak = Ekran()
    static let adres = URL(string: "muhurdar://uygulama/")!
    private(set) var web: WKWebView!
    private var hazir = false
    private var bekleyenHedef: String?
    private var bekleyenDosyalar: [URL] = []

    override func viewDidLoad() {
        super.viewDidLoad(); view.backgroundColor = UIColor(named: "Zemin")
        let a = WKWebViewConfiguration(); a.setURLSchemeHandler(self, forURLScheme: "muhurdar"); a.allowsInlineMediaPlayback = true; a.dataDetectorTypes = []
        let betik = try! String(contentsOf: Bundle.main.url(forResource: "kopru", withExtension: "js")!, encoding: .utf8)
        a.userContentController.addUserScript(WKUserScript(source: betik, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        a.userContentController.addScriptMessageHandler(Kopru(self), contentWorld: .page, name: "kopru")
        web = WKWebView(frame: view.bounds, configuration: a); web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self; web.uiDelegate = self; web.allowsLinkPreview = false; web.isOpaque = false; web.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never; web.scrollView.keyboardDismissMode = .interactive
        view.addSubview(web)
        // Ağ kuralı kurulmadan sayfa açılmaz.
        let kural = #"[{"trigger":{"url-filter":"^(https?|wss?|ftp)://"},"action":{"type":"block"}}]"#
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "ag-yok", encodedContentRuleList: kural) { [weak self] l, h in
            guard let self, let l else { fatalError("Ağ kuralı kurulamadı: \(String(describing: h))") }
            self.web.configuration.userContentController.add(l); self.web.load(URLRequest(url: Ekran.adres))
        }
    }

    /* ---------- Sayfaya haber verme ---------- */
    func olay(_ ad: String, _ x: Any) {
        if ad == "git", !hazir { bekleyenHedef = x as? String; return }
        guard web != nil else { return }
        web.callAsyncJavaScript("window.muhurdarOlay?.(ad, x)", arguments: ["ad": ad, "x": x], in: nil, in: .page)
    }
    /// Sayfa kilidi açıp hazır olunca bekleyen bildirim ve dosyalar verilir.
    func acildi() {
        hazir = true
        if let h = bekleyenHedef { bekleyenHedef = nil; olay("git", h) }
        gelen([])
    }
    func gelen(_ yeni: [URL]) {
        bekleyenDosyalar += yeni; guard hazir, !bekleyenDosyalar.isEmpty else { return }
        let l = bekleyenDosyalar; bekleyenDosyalar = []
        DispatchQueue.global(qos: .userInitiated).async {
            let d: [[String]] = l.compactMap { u in
                let izin = u.startAccessingSecurityScopedResource(); defer { if izin { u.stopAccessingSecurityScopedResource() } }
                guard let b = try? Data(contentsOf: u) else { return nil }
                if u.path.contains("/Inbox/") { try? FileManager.default.removeItem(at: u) } // iOS'un bıraktığı açık kopya
                return [u.lastPathComponent, b.base64EncodedString()]
            }
            DispatchQueue.main.async { if !d.isEmpty { self.olay("gelen", d) } }
        }
    }
    /// En üstteki pencereden sunar.
    func sun(_ v: UIViewController) {
        var u: UIViewController = self; while let p = u.presentedViewController, !p.isBeingDismissed { u = p }
        u.present(v, animated: true)
    }

    /* ---------- Sayfa ---------- */
    func webView(_ webView: WKWebView, start is_: WKURLSchemeTask) {
        guard let u = is_.request.url, u.host == "uygulama", u.path == "/" || u.path.isEmpty, let d = Bundle.main.url(forResource: "Muhurdar", withExtension: "html"), let b = try? Data(contentsOf: d) else { is_.didFailWithError(URLError(.fileDoesNotExist)); return }
        is_.didReceive(HTTPURLResponse(url: u, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "text/html; charset=utf-8", "Content-Length": "\(b.count)", "Cache-Control": "no-store"])!)
        is_.didReceive(b); is_.didFinish()
    }
    func webView(_ webView: WKWebView, stop is_: WKURLSchemeTask) {}
    func webView(_ webView: WKWebView, didStartProvisionalNavigation n: WKNavigation!) { hazir = false }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { hazir = false; webView.load(URLRequest(url: Ekran.adres)) }
    func webView(_ webView: WKWebView, decidePolicyFor e: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = e.request.url else { return decisionHandler(.cancel) }
        if u.scheme == "muhurdar" || (e.targetFrame?.isMainFrame == false && ["blob", "about", "data"].contains(u.scheme ?? "")) { return decisionHandler(.allow) }
        decisionHandler(.cancel); if e.navigationType == .linkActivated { disari(u) }
    }
    func webView(_ webView: WKWebView, createWebViewWith c: WKWebViewConfiguration, for e: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { if let u = e.request.url { disari(u) }; return nil }
    /// Evrakın kaynak adresi gibi bağlantılar yalnızca onayla ve Safari'de açılır.
    private func disari(_ u: URL) {
        guard ["http", "https"].contains(u.scheme?.lowercased() ?? "") else { return }
        let a = UIAlertController(title: "Bu bağlantı internette açılacak.", message: String(u.absoluteString.prefix(300)), preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Vazgeç", style: .cancel)); a.addAction(UIAlertAction(title: "Safari'de aç", style: .default) { _ in UIApplication.shared.open(u) }); sun(a)
    }
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) { decisionHandler(.deny) } // tarama iPhone'un kendi tarayıcısıyla yapılır
}
