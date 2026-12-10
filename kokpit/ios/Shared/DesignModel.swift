import Foundation
import SwiftUI

// MARK: - Widget tasarımı (Android sürümüyle aynı model)

enum ElementType: String, Codable, CaseIterable, Identifiable {
    case vehicle, plate, text, clock, date, location, weather, countdown, sticker
    var id: String { rawValue }

    var label: LocalizedStringKey {
        switch self {
        case .vehicle: "Araç"
        case .plate: "Plaka"
        case .text: "Yazı"
        case .clock: "Saat"
        case .date: "Tarih"
        case .location: "Konum"
        case .weather: "Hava"
        case .countdown: "Geri sayım"
        case .sticker: "Sticker"
        }
    }

    var symbol: String {
        switch self {
        case .vehicle: "car.side"
        case .plate: "rectangle.and.text.magnifyingglass"
        case .text: "textformat"
        case .clock: "clock"
        case .date: "calendar"
        case .location: "mappin.and.ellipse"
        case .weather: "cloud.sun"
        case .countdown: "hourglass"
        case .sticker: "face.smiling"
        }
    }

    var isTextLike: Bool { [.text, .clock, .date, .location, .weather, .countdown].contains(self) }
}

struct WElement: Codable, Identifiable, Hashable {
    var id = UUID().uuidString
    var type: ElementType
    /// Öğenin merkezi, tuvale oranla (0...1).
    var x: Double = 0.5
    var y: Double = 0.5
    /// Yükseklik / tuval yüksekliği.
    var size: Double = 0.12
    var color: UInt32 = 0xFFFFFF
    /// 0 kalın, 1 zarif (italik serif), 2 dijital (mono), 3 ince.
    var font: Int = 0
    var text: String = ""
    /// Geri sayım hedefi.
    var target: Date? = nil
    var yearly: Bool = false

    static func make(_ t: ElementType) -> WElement {
        switch t {
        case .vehicle: WElement(type: t, y: 0.6, size: 0.32)
        case .plate: WElement(type: t, y: 0.85, size: 0.09)
        case .text: WElement(type: t, size: 0.07, text: "Kokpit")
        case .clock: WElement(type: t, y: 0.3, size: 0.14, font: 2)
        case .date: WElement(type: t, y: 0.42, size: 0.05)
        case .location: WElement(type: t, y: 0.15, size: 0.05)
        case .weather: WElement(type: t, size: 0.1)
        case .countdown: WElement(type: t, size: 0.2, target: Calendar.current.date(byAdding: .day, value: 30, to: .now))
        case .sticker: WElement(type: t, x: 0.8, y: 0.2, size: 0.12, text: "⭐")
        }
    }
}

struct WBackground: Codable, Hashable {
    var gradient: Int = 0
    var scene: String? = nil
    /// App Group klasöründeki dosya adı.
    var photo: String? = nil
    var dim: Double = 0.25
}

struct WidgetDesign: Codable, Identifiable, Hashable {
    var id = UUID().uuidString
    var name: String
    var background = WBackground()
    var elements: [WElement] = []
}

/// Arka plan renk geçişleri (üst, alt) — Android ile aynı sıra.
let DesignGradients: [(UInt32, UInt32)] = [
    (0x1B2A4A, 0x070A12), (0x3B1E54, 0x0C0716), (0xFF8A5B, 0x5B1A3A), (0x0F4C5C, 0x061A20),
    (0x2E2E2E, 0x0A0A0A), (0xE9EEF5, 0xBFCAD8), (0x7A1E2C, 0x1E070B), (0x1E5631, 0x07170D),
]

// MARK: - Araç profili, sesler, park yeri

enum SoundChoice: Codable, Hashable {
    case none
    case builtin(String)
    case speech(String)
    case custom(file: String, name: String)
}

struct CarProfile: Codable, Identifiable, Hashable {
    var id = UUID().uuidString
    var name: String
    var plate: String = ""
    /// App Group klasöründeki kesilmiş PNG'nin adı.
    var photo: String? = nil
    var startSound: SoundChoice = .builtin("ignition")
    var stopSound: SoundChoice = .none
}

struct ParkSpot: Codable, Hashable {
    var lat: Double
    var lon: Double
    var savedAt: Date
    var carName: String?
    var note: String = ""
    var address: String = ""
    var auto: Bool = false
}

// MARK: - Paylaşılan depo (uygulama + widget + Kestirmeler eylemleri)

extension SharedStore {
    private static func load<T: Decodable>(_ key: String) -> T? {
        guard let d = defaults.data(forKey: key) else { return nil }
        return try? JSONDecoder().decode(T.self, from: d)
    }
    private static func store<T: Encodable>(_ v: T?, _ key: String) {
        defaults.set(v.flatMap { try? JSONEncoder().encode($0) }, forKey: key)
    }

    static var designs: [WidgetDesign] {
        get { load("designs") ?? [] }
        set { store(newValue, "designs") }
    }
    static var activeDesignId: String? {
        get { defaults.string(forKey: "activeDesign") }
        set { defaults.set(newValue, forKey: "activeDesign") }
    }
    static var activeDesign: WidgetDesign? {
        designs.first { $0.id == activeDesignId } ?? designs.first
    }

    static var cars: [CarProfile] {
        get { load("cars") ?? [] }
        set { store(newValue, "cars") }
    }
    static var activeCarId: String? {
        get { defaults.string(forKey: "activeCar") }
        set { defaults.set(newValue, forKey: "activeCar") }
    }
    static var activeCar: CarProfile? { cars.first { $0.id == activeCarId } ?? cars.first }

    static var parkSpot: ParkSpot? {
        get { load("park") }
        set { store(newValue, "park") }
    }

    /// Fotoğrafların durduğu, widget'ın da okuyabildiği klasör.
    static var folder: URL {
        let base = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) ?? URL.documentsDirectory
        let d = base.appending(path: "media", directoryHint: .isDirectory)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    static func image(named name: String?) -> UIImage? {
        guard let name else { return nil }
        return UIImage(contentsOfFile: folder.appending(path: name).path)
    }
}
