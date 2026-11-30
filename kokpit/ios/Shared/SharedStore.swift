import Foundation
import WidgetKit

struct TripSummary: Codable, Hashable {
    var distanceMeters: Double
    var duration: TimeInterval
    var maxSpeed: Double   // m/s
    var endedAt: Date
    var avgSpeed: Double { duration > 0 ? distanceMeters / duration : 0 }

    static let preview = TripSummary(distanceMeters: 42_300, duration: 47 * 60, maxSpeed: 33, endedAt: .now)
}

/// Uygulama ile widget uzantısı arasında App Group üzerinden paylaşılan veri.
enum SharedStore {
    static let group = "group.com.mutemetkafasi.kokpit"
    static var defaults: UserDefaults { UserDefaults(suiteName: group) ?? .standard }

    private static func load<T: Decodable>(_ key: String) -> T? {
        guard let d = defaults.data(forKey: key) else { return nil }
        return try? JSONDecoder().decode(T.self, from: d)
    }
    private static func save<T: Encodable>(_ v: T, _ key: String) {
        defaults.set(try? JSONEncoder().encode(v), forKey: key)
    }

    static var weather: WeatherSnapshot? {
        get { load("weather") }
        set { save(newValue, "weather") }
    }
    static var lastTrip: TripSummary? {
        get { load("lastTrip") }
        set { save(newValue, "lastTrip") }
    }
    static var accent: Accent {
        get { Accent(rawValue: defaults.string(forKey: "accent") ?? "") ?? .amber }
        set { defaults.set(newValue.rawValue, forKey: "accent") }
    }
    static var theme: ThemeMode {
        get { ThemeMode(rawValue: defaults.string(forKey: "theme") ?? "") ?? .auto }
        set { defaults.set(newValue.rawValue, forKey: "theme") }
    }
    static var scene: String? {
        get { defaults.string(forKey: "scene") }
        set { defaults.set(newValue, forKey: "scene") }
    }
    static var sceneBackground: Bool {
        get { defaults.bool(forKey: "sceneBackground") }
        set { defaults.set(newValue, forKey: "sceneBackground") }
    }
    static var sceneDim: Double {
        get { defaults.object(forKey: "sceneDim") as? Double ?? 0.55 }
        set { defaults.set(newValue, forKey: "sceneDim") }
    }
    static var imperial: Bool {
        get { defaults.bool(forKey: "imperial") }
        set { defaults.set(newValue, forKey: "imperial") }
    }
    /// Widget'ın konum izni olmadan hava durumunu tazeleyebilmesi için son koordinat.
    static var lastCoordinate: (lat: Double, lon: Double, place: String)? {
        get {
            guard defaults.object(forKey: "lat") != nil else { return nil }
            return (defaults.double(forKey: "lat"), defaults.double(forKey: "lon"), defaults.string(forKey: "place") ?? "")
        }
        set {
            defaults.set(newValue?.lat, forKey: "lat")
            defaults.set(newValue?.lon, forKey: "lon")
            defaults.set(newValue?.place, forKey: "place")
        }
    }

    static func reloadWidgets() { WidgetCenter.shared.reloadAllTimelines() }
}
