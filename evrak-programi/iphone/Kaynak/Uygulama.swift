import UIKit
import UserNotifications

@main
final class Uygulama: UIResponder, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        Gecici.temizle() // önceki oturumdan kalan açık kopyalar
        return true
    }
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler tamam: @escaping (UNNotificationPresentationOptions) -> Void) { tamam([.banner, .list, .sound]) }
    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler tamam: @escaping () -> Void) {
        let hedef = response.notification.request.content.userInfo["h"] as? String ?? "masa"
        DispatchQueue.main.async { Ekran.ortak.olay("git", hedef); tamam() }
    }
}

final class Sahne: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var kilit: Kilit?
    private var arkaplan: Date?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let s = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: s); w.rootViewController = Ekran.ortak; w.makeKeyAndVisible(); window = w
        kilit = Kilit(sahne: s)
        al(options.urlContexts)
    }
    func scene(_ scene: UIScene, openURLContexts adresler: Set<UIOpenURLContext>) { al(adresler) }
    func sceneWillResignActive(_ scene: UIScene) { kilit?.ort() }
    func sceneDidBecomeActive(_ scene: UIScene) { kilit?.ac() }
    func sceneDidEnterBackground(_ scene: UIScene) { arkaplan = Date(); kilit?.kilitle() }
    func sceneWillEnterForeground(_ scene: UIScene) {
        if let a = arkaplan, Date().timeIntervalSince(a) > 120 { Ekran.ortak.olay("kilitle", NSNull()) }
        arkaplan = nil
    }
    /// Başka uygulamadan "Mühürdar'da aç" ile gelen dosyalar.
    private func al(_ adresler: Set<UIOpenURLContext>) { Ekran.ortak.gelen(adresler.map(\.url).filter(\.isFileURL)) }
}

/// Paylaşma ve görüntüleme için kısa süreliğine yazılan açık kopyalar.
enum Gecici {
    private static let kok = FileManager.default.temporaryDirectory.appendingPathComponent("acik", isDirectory: true)
    static func temizle() {
        try? FileManager.default.removeItem(at: kok)
        if let b = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first { try? FileManager.default.removeItem(at: b.appendingPathComponent("Inbox")) }
    }
    static func yaz(_ ad: String, _ veri: Data) throws -> URL {
        let k = kok.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try FileManager.default.createDirectory(at: k, withIntermediateDirectories: true)
        let temiz = ad.components(separatedBy: CharacterSet(charactersIn: "/\\:\0")).joined(separator: " ")
        let y = k.appendingPathComponent(temiz.isEmpty || temiz.hasPrefix(".") ? "evrak" + temiz : temiz)
        try veri.write(to: y, options: [.atomic, .completeFileProtection]); return y
    }
    static func sil(_ y: URL) { try? FileManager.default.removeItem(at: y.deletingLastPathComponent()) }
}
