import UserNotifications

/// Bildirimleri iOS'un kendi listesine kurar: uygulama kapalıyken ve internet yokken de gelir.
enum Bildirim {
    private static let m = UNUserNotificationCenter.current()
    static func izinVar() async -> Bool { [.authorized, .provisional, .ephemeral].contains(await m.notificationSettings().authorizationStatus) }
    private static var bekleyen: (liste: [[String: Any]], ses: Bool)?
    @MainActor static func izinIste() async {
        guard await m.notificationSettings().authorizationStatus == .notDetermined else { return }
        _ = try? await m.requestAuthorization(options: [.alert, .sound, .badge])
        if await izinVar(), let b = bekleyen { await kur(b.liste, ses: b.ses) }
    }
    private static var sira = 0
    @MainActor static func kur(_ liste: [[String: Any]], ses: Bool) async {
        bekleyen = (liste, ses); sira += 1; let benim = sira // yeni liste gelirse eskisi bırakılır
        m.removePendingNotificationRequests(withIdentifiers: await m.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix("p-") })
        if liste.isEmpty { m.removeAllDeliveredNotifications() }
        for (i, x) in liste.prefix(60).enumerated() {
            guard benim == sira else { return }
            guard let z = x["z"] as? String, let t = zaman(z), let b = x["b"] as? String else { continue }
            let c = UNMutableNotificationContent(); c.title = b; c.body = x["a"] as? String ?? ""; c.sound = ses ? .default : nil; c.userInfo = ["h": x["h"] as? String ?? "masa"]; c.threadIdentifier = x["k"] as? String ?? "ozet"
            try? await m.add(UNNotificationRequest(identifier: "p-\(i)", content: c, trigger: UNCalendarNotificationTrigger(dateMatching: t, repeats: false)))
        }
    }
    /// "2027-01-05T09:00", telefonun saatiyle.
    static func zaman(_ z: String) -> DateComponents? {
        let s = z.split(whereSeparator: { "-T:".contains($0) }).compactMap { Int($0) }; guard s.count == 5 else { return nil }
        return DateComponents(year: s[0], month: s[1], day: s[2], hour: s[3], minute: s[4])
    }
    @MainActor static func deneme() async {
        await izinIste(); let c = UNMutableNotificationContent(); c.title = "Deneme bildirimi"; c.body = "Bildirimler çalışıyor."; c.sound = .default; c.userInfo = ["h": "bildirimler"]
        try? await m.add(UNNotificationRequest(identifier: "deneme", content: c, trigger: UNTimeIntervalNotificationTrigger(timeInterval: 5, repeats: false)))
    }
}
