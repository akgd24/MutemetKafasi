import SwiftUI

enum TemplateGroup: String, CaseIterable, Identifiable {
    case vehicle, clock, countdown, holiday, photo
    var id: String { rawValue }
    var label: LocalizedStringKey {
        switch self {
        case .vehicle: "Araç"
        case .clock: "Saat"
        case .countdown: "Geri sayım"
        case .holiday: "Özel günler"
        case .photo: "Fotoğraf"
        }
    }
}

struct DesignTemplate: Identifiable {
    let id: String
    let group: TemplateGroup
    let name: LocalizedStringKey
    let build: () -> WidgetDesign
}

/// Hazır şablonlar (Android sürümüyle aynı). Bayramlar tarihi her yıl aynı olan günlerden seçildi.
enum DesignTemplates {
    private static let white: UInt32 = 0xFFFFFF, gold: UInt32 = 0xFFD27A, amber: UInt32 = 0xFFB547, soft: UInt32 = 0xC9D0DA

    private static func next(month: Int, day: Int) -> Date {
        let cal = Calendar.current
        let today = cal.startOfDay(for: .now)
        var c = cal.dateComponents([.year], from: today); c.month = month; c.day = day
        var d = cal.date(from: c)!
        if d < today { d = cal.date(byAdding: .year, value: 1, to: d)! }
        return d
    }

    private static func el(_ t: ElementType, _ x: Double, _ y: Double, _ size: Double, color: UInt32 = white, font: Int = 0,
                           text: String = "", target: Date? = nil, yearly: Bool = false) -> WElement {
        WElement(type: t, x: x, y: y, size: size, color: color, font: font, text: text, target: target, yearly: yearly)
    }

    static let all: [DesignTemplate] = [
        DesignTemplate(id: "car", group: .vehicle, name: "Aracım") {
            WidgetDesign(name: "Aracım", background: WBackground(gradient: 0), elements: [
                el(.text, 0.27, 0.13, 0.07, text: "Aracım"), el(.clock, 0.72, 0.14, 0.10, font: 2),
                el(.location, 0.72, 0.26, 0.045, color: soft), el(.vehicle, 0.5, 0.60, 0.34), el(.plate, 0.5, 0.88, 0.09),
            ])
        },
        DesignTemplate(id: "night", group: .vehicle, name: "Gece sürüşü") {
            WidgetDesign(name: "Gece sürüşü", background: WBackground(scene: "aurora", dim: 0.35), elements: [
                el(.clock, 0.5, 0.18, 0.16, font: 3), el(.date, 0.5, 0.32, 0.045, color: soft), el(.vehicle, 0.5, 0.70, 0.32),
            ])
        },
        DesignTemplate(id: "bigclock", group: .clock, name: "Büyük saat") {
            WidgetDesign(name: "Büyük saat", background: WBackground(scene: "sunset", dim: 0.3), elements: [
                el(.clock, 0.5, 0.45, 0.24, font: 2), el(.date, 0.5, 0.66, 0.055),
            ])
        },
        DesignTemplate(id: "weather", group: .clock, name: "Hava") {
            WidgetDesign(name: "Hava", background: WBackground(scene: "sky", dim: 0.2), elements: [
                el(.location, 0.5, 0.2, 0.055), el(.weather, 0.5, 0.46, 0.2), el(.clock, 0.5, 0.76, 0.09, font: 3),
            ])
        },
        DesignTemplate(id: "minimal", group: .clock, name: "Sade") {
            WidgetDesign(name: "Sade", background: WBackground(gradient: 4), elements: [
                el(.clock, 0.5, 0.42, 0.2, color: amber), el(.date, 0.5, 0.62, 0.05, color: 0x8A93A3),
            ])
        },
        DesignTemplate(id: "countdown", group: .countdown, name: "Geri sayım") {
            WidgetDesign(name: "Geri sayım", background: WBackground(gradient: 1), elements: [
                el(.text, 0.5, 0.2, 0.07, text: "Tatile"),
                el(.countdown, 0.5, 0.52, 0.24, target: Calendar.current.date(byAdding: .day, value: 42, to: .now)),
                el(.sticker, 0.84, 0.84, 0.1, text: "🏖️"),
            ])
        },
        DesignTemplate(id: "anniversary", group: .countdown, name: "Yıl dönümü") {
            WidgetDesign(name: "Yıl dönümü", background: WBackground(gradient: 6), elements: [
                el(.text, 0.5, 0.2, 0.075, color: 0xFFC2CF, font: 1, text: "Birlikte"),
                el(.countdown, 0.5, 0.52, 0.22, font: 1, text: "gündür", target: Calendar.current.date(byAdding: .day, value: -499, to: .now)),
                el(.sticker, 0.16, 0.84, 0.09, text: "💞"),
            ])
        },
        DesignTemplate(id: "newyear", group: .holiday, name: "Yılbaşı") {
            WidgetDesign(name: "Yılbaşı", background: WBackground(gradient: 0), elements: [
                el(.text, 0.5, 0.17, 0.06, color: gold, font: 1, text: "Yeni yıla"),
                el(.countdown, 0.5, 0.48, 0.24, color: gold, target: next(month: 1, day: 1), yearly: true),
                el(.sticker, 0.18, 0.82, 0.1, text: "🎄"), el(.sticker, 0.82, 0.82, 0.1, text: "✨"),
            ])
        },
        DesignTemplate(id: "republic", group: .holiday, name: "Cumhuriyet Bayramı") {
            WidgetDesign(name: "29 Ekim", background: WBackground(gradient: 6), elements: [
                el(.sticker, 0.5, 0.2, 0.12, text: "🇹🇷"), el(.text, 0.5, 0.4, 0.065, font: 1, text: "Cumhuriyet Bayramı"),
                el(.countdown, 0.5, 0.66, 0.18, target: next(month: 10, day: 29), yearly: true),
            ])
        },
        DesignTemplate(id: "children", group: .holiday, name: "23 Nisan") {
            WidgetDesign(name: "23 Nisan", background: WBackground(gradient: 2), elements: [
                el(.sticker, 0.5, 0.2, 0.12, text: "🎈"), el(.text, 0.5, 0.4, 0.055, font: 1, text: "Ulusal Egemenlik ve Çocuk Bayramı"),
                el(.countdown, 0.5, 0.66, 0.18, target: next(month: 4, day: 23), yearly: true),
            ])
        },
        DesignTemplate(id: "valentine", group: .holiday, name: "Sevgililer Günü") {
            WidgetDesign(name: "14 Şubat", background: WBackground(gradient: 6), elements: [
                el(.sticker, 0.5, 0.2, 0.12, text: "❤️"), el(.text, 0.5, 0.4, 0.07, font: 1, text: "Sevgililer Günü"),
                el(.countdown, 0.5, 0.66, 0.18, font: 1, target: next(month: 2, day: 14), yearly: true),
            ])
        },
        DesignTemplate(id: "photo", group: .photo, name: "Fotoğraf") {
            WidgetDesign(name: "Fotoğraf", background: WBackground(scene: "fire", dim: 0.15), elements: [
                el(.clock, 0.25, 0.12, 0.08), el(.text, 0.5, 0.88, 0.06, font: 1, text: "İyi yolculuklar"),
            ])
        },
    ]
}
