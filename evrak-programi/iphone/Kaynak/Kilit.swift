import LocalAuthentication
import UIKit

/// Uygulama öne gelirken Face ID, Touch ID ya da telefon parolası sorar; uygulama değiştiricide evrakları örter.
final class Kilit {
    private static let ad = "yuzKilidi"
    /// Kullanıcı kapatmadıkça, telefonda parola varsa açıktır.
    static var acik: Bool { (UserDefaults.standard.object(forKey: ad) as? Bool ?? true) && LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil) }
    static func dogrula(_ neden: String) async -> Bool {
        let c = LAContext(); c.localizedCancelTitle = "Vazgeç"
        return (try? await c.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: neden)) ?? false
    }
    /// Açmak da kapatmak da kimlik doğrulaması ister. Son durumu döner.
    @MainActor static func degistir(_ v: Bool) async -> Bool {
        if v != acik, LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil), await dogrula(v ? "Kilidi açık tutmak için" : "Kilidi kapatmak için") { UserDefaults.standard.set(v, forKey: ad) }
        return acik
    }

    private let pencere: UIWindow
    private let dugme = UIButton(configuration: .filled())
    private var kilitli = true
    private var soruluyor = false
    private var soruldu = false

    init(sahne: UIWindowScene) {
        pencere = UIWindow(windowScene: sahne); pencere.windowLevel = .alert + 1
        let v = UIViewController(); v.view.backgroundColor = UIColor(named: "Patlican")
        let yazi = UILabel(); yazi.text = "Mühürdar"; yazi.textColor = .white; yazi.font = .systemFont(ofSize: 34, weight: .bold)
        dugme.configuration?.title = "Kilidi aç"; dugme.configuration?.baseBackgroundColor = UIColor(red: 0.77, green: 0.06, blue: 0.48, alpha: 1); dugme.configuration?.buttonSize = .large
        let s = UIStackView(arrangedSubviews: [yazi, dugme]); s.axis = .vertical; s.spacing = 28; s.alignment = .center; s.translatesAutoresizingMaskIntoConstraints = false
        v.view.addSubview(s); NSLayoutConstraint.activate([s.centerXAnchor.constraint(equalTo: v.view.centerXAnchor), s.centerYAnchor.constraint(equalTo: v.view.centerYAnchor)])
        pencere.rootViewController = v; dugme.addAction(UIAction { [weak self] _ in self?.sor() }, for: .touchUpInside)
        ort()
    }
    func ort() { dugme.isHidden = true; pencere.isHidden = false }
    func kilitle() { kilitli = true; soruldu = false; ort() }
    func ac() {
        if soruluyor { return }
        if !kilitli || !Kilit.acik { kilitli = false; pencere.isHidden = true; return }
        if soruldu { dugme.isHidden = false } else { sor() } // vazgeçilirse yeniden yeniden sorulmaz
    }
    private func sor() {
        soruluyor = true; soruldu = true
        Task { @MainActor in
            let oldu = await Kilit.dogrula("Evraklarınızı açmak için")
            soruluyor = false
            if oldu { kilitli = false; pencere.isHidden = true } else { dugme.isHidden = false }
        }
    }
}
