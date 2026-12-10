import SwiftUI
import UIKit

/// Tasarımı kare bir alana çizer. Uygulamadaki editör, iPhone widget'ı ve CarPlay aynı görünümü kullanır.
/// Saat ve tarih `Text(date, style:)` ile çizildiği için widget'ta da canlı akar.
struct DesignView: View {
    let design: WidgetDesign
    var weather: WeatherSnapshot? = nil
    var car: CarProfile? = nil
    var date: Date = .now
    /// Editörde seçili öğe (kesik çizgiyle çevrilir).
    var selectedId: String? = nil

    var body: some View {
        GeometryReader { geo in
            let s = min(geo.size.width, geo.size.height)
            ZStack {
                background(s)
                ForEach(design.elements) { e in
                    element(e, s)
                        .overlay {
                            if e.id == selectedId {
                                RoundedRectangle(cornerRadius: 8)
                                    .stroke(style: StrokeStyle(lineWidth: 2, dash: [7, 5]))
                                    .foregroundStyle(Color.accentColor)
                                    .padding(-8)
                            }
                        }
                        .position(x: e.x * s, y: e.y * s)
                }
            }
            .frame(width: s, height: s)
            .clipped()
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .aspectRatio(1, contentMode: .fit)
    }

    // MARK: Arka plan

    @ViewBuilder
    private func background(_ s: CGFloat) -> some View {
        let (top, bottom) = DesignGradients[min(max(design.background.gradient, 0), DesignGradients.count - 1)]
        let image = SharedStore.image(named: design.background.photo)
            ?? design.background.scene.flatMap { LiveScene(rawValue: $0.lowercased())?.poster }
        ZStack {
            LinearGradient(colors: [Color(hex: top), Color(hex: bottom)], startPoint: .topLeading, endPoint: .bottomTrailing)
            if let image {
                Image(uiImage: image).resizable().scaledToFill().frame(width: s, height: s).clipped()
                Color.black.opacity(design.background.dim)
            } else {
                RadialGradient(colors: [.white.opacity(0.18), .clear], center: UnitPoint(x: 0.3, y: 0.05), startRadius: 0, endRadius: s * 0.9)
            }
        }
    }

    // MARK: Öğeler

    private func font(_ e: WElement, _ px: CGFloat) -> Font {
        switch e.font % 4 {
        case 1: .system(size: px, weight: .bold, design: .serif).italic()
        case 2: .system(size: px, weight: .bold, design: .monospaced)
        case 3: .system(size: px, weight: .thin)
        default: .system(size: px, weight: .black)
        }
    }

    @ViewBuilder
    private func element(_ e: WElement, _ s: CGFloat) -> some View {
        let h = e.size * s
        let color = Color(hex: e.color)
        switch e.type {
        case .clock:
            styled(Text(date, style: .time), e, h, color, s)
        case .date:
            styled(Text(date, format: .dateTime.weekday(.wide).day().month(.wide)), e, h, color, s)
        case .text:
            styled(Text(e.text.isEmpty ? "Kokpit" : e.text), e, h, color, s)
        case .location:
            HStack(spacing: h * 0.3) {
                Image(systemName: "mappin.and.ellipse").font(.system(size: h * 1.1))
                Text(weather?.place.isEmpty == false ? weather!.place : "—").font(font(e, h * 1.3))
            }
            .foregroundStyle(color).shadow(color: .black.opacity(0.45), radius: h * 0.08, y: h * 0.03)
            .lineLimit(1).minimumScaleFactor(0.4).frame(maxWidth: s * 0.92)
        case .weather:
            HStack(spacing: h * 0.3) {
                Image(systemName: weather?.sky.symbol ?? "cloud.sun").font(.system(size: h * 1.1))
                Text(weather.map { Fmt.temp($0.temp) } ?? "--°").font(font(e, h * 1.3))
            }
            .foregroundStyle(color).shadow(color: .black.opacity(0.45), radius: h * 0.08, y: h * 0.03)
        case .countdown:
            countdown(e, h, color, s)
        case .sticker:
            Text(e.text.isEmpty ? "⭐" : e.text).font(.system(size: h * 1.2))
        case .plate:
            PlateView(text: e.text.isEmpty ? (car?.plate.isEmpty == false ? car!.plate : "34 KKP 34") : e.text, height: h)
        case .vehicle:
            if let img = SharedStore.image(named: car?.photo) {
                Image(uiImage: img).resizable().scaledToFit().frame(height: h)
                    .background(alignment: .bottom) {
                        Ellipse().fill(.black.opacity(0.45)).frame(height: h * 0.12).blur(radius: h * 0.05).offset(y: h * 0.04)
                    }
            } else {
                Image(systemName: "car.side.fill").resizable().scaledToFit().frame(height: h)
                    .foregroundStyle(.white.opacity(0.8))
            }
        }
    }

    private func styled(_ t: Text, _ e: WElement, _ h: CGFloat, _ color: Color, _ s: CGFloat) -> some View {
        t.font(font(e, h * 1.3)).monospacedDigit().foregroundStyle(color)
            .lineLimit(1).minimumScaleFactor(0.3).frame(maxWidth: s * 0.92)
            .shadow(color: .black.opacity(0.45), radius: h * 0.08, y: h * 0.03)
    }

    private func countdown(_ e: WElement, _ h: CGFloat, _ color: Color, _ s: CGFloat) -> some View {
        let cal = Calendar.current
        let today = cal.startOfDay(for: date)
        var target = cal.startOfDay(for: e.target ?? cal.date(byAdding: .day, value: 100, to: today)!)
        if e.yearly { while target < today { target = cal.date(byAdding: .year, value: 1, to: target)! } }
        let days = cal.dateComponents([.day], from: today, to: target).day ?? 0
        let label = e.text.isEmpty ? (days > 0 ? String(localized: "gün kaldı") : days == 0 ? String(localized: "Bugün!") : String(localized: "gündür")) : e.text
        return VStack(spacing: h * 0.05) {
            styled(Text(days == 0 ? "🎉" : "\(abs(days))"), e, h, color, s)
            Text(label).font(.system(size: h * 0.34, weight: .black)).foregroundStyle(color.opacity(0.86))
                .lineLimit(1).minimumScaleFactor(0.4)
        }
    }
}

/// Türk tipi plaka: beyaz zemin, siyah çerçeve, solda mavi "TR" şeridi.
struct PlateView: View {
    let text: String
    let height: CGFloat

    var body: some View {
        HStack(spacing: 0) {
            ZStack(alignment: .bottom) {
                Color(hex: 0x003399)
                Text("TR").font(.system(size: height * 0.26, weight: .bold)).foregroundStyle(.white).padding(.bottom, height * 0.1)
            }
            .frame(width: height * 0.42)
            Text(text.uppercased(with: Locale(identifier: "en_US_POSIX")))
                .font(.system(size: height * 0.62, weight: .bold, design: .default).width(.condensed))
                .foregroundStyle(.black).lineLimit(1).minimumScaleFactor(0.5)
                .padding(.horizontal, height * 0.3)
        }
        .frame(height: height)
        .frame(minWidth: height * 3.2)
        .background(.white)
        .clipShape(RoundedRectangle(cornerRadius: height * 0.12))
        .overlay(RoundedRectangle(cornerRadius: height * 0.1).strokeBorder(.black, lineWidth: height * 0.05).padding(height * 0.04))
        .shadow(color: .black.opacity(0.4), radius: height * 0.12, y: height * 0.05)
    }
}
