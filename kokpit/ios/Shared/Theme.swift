import SwiftUI
import UIKit

/// Kokpit tasarım dili — Android sürümüyle aynı palet.
/// Renkler görünüme (gündüz/gece) göre kendiliğinden değişir.
enum K {
    static let bg = Color(day: 0xE9EDF2, night: 0x0A0C10)
    static let surface = Color(day: 0xFFFFFF, night: 0x13161C)
    static let surfaceHi = Color(day: 0xF1F4F8, night: 0x1B1F27)
    static let outline = Color(day: 0xD9DFE7, night: 0x262B35)
    static let text = Color(day: 0x10141A, night: 0xF2F4F7)
    static let muted = Color(day: 0x5A6474, night: 0x8A93A3)
    static let faint = Color(day: 0x9BA4B2, night: 0x4A5261)
    /// Vurgu dolgusu üzerindeki yazı.
    static let onAccent = Color(day: 0xFFFFFF, night: 0x0A0C10)
}

/// Gündüz / gece görünümü.
enum ThemeMode: String, CaseIterable, Identifiable {
    case auto, day, night
    var id: String { rawValue }
    var label: LocalizedStringKey {
        switch self {
        case .auto: "Otomatik"
        case .day: "Gündüz"
        case .night: "Gece"
        }
    }
}

enum Accent: String, CaseIterable, Codable, Identifiable {
    case amber, mint, ice, rose, lavender, lime, coral, snow
    var id: String { rawValue }
    var hex: UInt32 {
        switch self {
        case .amber: 0xFFB547
        case .mint: 0x3EE0A1
        case .ice: 0x6CC6FF
        case .rose: 0xFF6B8B
        case .lavender: 0xB79CFF
        case .lime: 0xC6F432
        case .coral: 0xFF8A5B
        case .snow: 0xE6EBF2
        }
    }
    /// Gündüz görünümünde açık zeminde okunsun diye koyulaştırılır.
    var color: Color {
        Color(UIColor { trait in
            let base = UIColor(Color(hex: hex))
            guard trait.userInterfaceStyle != .dark else { return base }
            var h: CGFloat = 0, s: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
            base.getHue(&h, saturation: &s, brightness: &b, alpha: &a)
            return UIColor(hue: h, saturation: min(1, s * 1.15 + 0.1), brightness: min(b, 0.72), alpha: a)
        })
    }
    var label: LocalizedStringKey {
        switch self {
        case .amber: "Kehribar"
        case .mint: "Nane"
        case .ice: "Buz"
        case .rose: "Gül"
        case .lavender: "Lavanta"
        case .lime: "Limon"
        case .coral: "Mercan"
        case .snow: "Kar"
        }
    }
}

extension Color {
    init(day: UInt32, night: UInt32) {
        self.init(UIColor { $0.userInterfaceStyle == .dark ? UIColor(Color(hex: night)) : UIColor(Color(hex: day)) })
    }

    init(hex: UInt32) {
        self.init(
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255
        )
    }
}

extension Font {
    static func numeral(_ size: CGFloat, weight: Font.Weight = .semibold) -> Font {
        .system(size: size, weight: weight, design: .default).monospacedDigit()
    }
}
