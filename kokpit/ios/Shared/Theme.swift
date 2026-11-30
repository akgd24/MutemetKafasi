import SwiftUI

/// Kokpit tasarım dili — Android sürümüyle aynı palet.
enum K {
    static let bg = Color(hex: 0x0A0C10)
    static let surface = Color(hex: 0x13161C)
    static let surfaceHi = Color(hex: 0x1B1F27)
    static let outline = Color(hex: 0x262B35)
    static let text = Color(hex: 0xF2F4F7)
    static let muted = Color(hex: 0x8A93A3)
    static let faint = Color(hex: 0x4A5261)
}

enum Accent: String, CaseIterable, Codable, Identifiable {
    case amber, mint, ice, rose
    var id: String { rawValue }
    var color: Color {
        switch self {
        case .amber: Color(hex: 0xFFB547)
        case .mint: Color(hex: 0x3EE0A1)
        case .ice: Color(hex: 0x6CC6FF)
        case .rose: Color(hex: 0xFF6B8B)
        }
    }
    var label: LocalizedStringKey {
        switch self {
        case .amber: "Kehribar"
        case .mint: "Nane"
        case .ice: "Buz"
        case .rose: "Gül"
        }
    }
}

extension Color {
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
