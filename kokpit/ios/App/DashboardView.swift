import SwiftUI

struct DashboardView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var customizing = false

    private var backgroundScene: LiveScene? { model.sceneBackground ? model.scene : nil }

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                HeaderView(onCustomize: { customizing = true })
                // Sahne arka plandaysa üst kartta ikinci kez gösterilmez.
                CarMediaCard(scene: backgroundScene == nil ? model.scene : nil, onPickScene: { customizing = true })
                ClockCard(weather: model.weather)
                if !model.hasLocation { LocationCard() }
                WeatherCard()
                DriveCard()
                CarCard()
                CustomizeEntryCard { customizing = true }
                Text("Hava durumu verisi: Open-Meteo.com (CC BY 4.0)")
                    .font(.caption).foregroundStyle(K.faint).padding(.top, 8)
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 24)
        }
        .background {
            ZStack {
                K.bg
                if let scene = backgroundScene {
                    SceneView(scene: scene, playing: !reduceMotion)
                    K.bg.opacity(model.sceneDim)
                }
            }
            .ignoresSafeArea()
        }
        .sheet(isPresented: $customizing) {
            CustomizeView()
                .environment(model)
                .preferredColorScheme(model.colorScheme())
                .tint(model.accent.color)
        }
        .task {
            if model.hasLocation { await model.refreshIfStale() } else { model.requestPermission() }
        }
    }
}

// MARK: - Ortak parçalar

struct KCard<Content: View>: View {
    @Environment(AppModel.self) private var model
    @ViewBuilder var content: Content
    var body: some View {
        // Arka planda sahne oynarken kartlar yarı saydam olur.
        let translucent = model.sceneBackground && model.scene != nil
        VStack(alignment: .leading, spacing: 0) { content }
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(K.surface.opacity(translucent ? 0.8 : 1), in: RoundedRectangle(cornerRadius: 28, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 28, style: .continuous).strokeBorder(K.outline, lineWidth: 1))
    }
}

struct SectionLabel<Trailing: View>: View {
    @Environment(AppModel.self) private var model
    let text: String
    @ViewBuilder var trailing: Trailing

    var body: some View {
        HStack(spacing: 8) {
            Circle().fill(model.accent.color).frame(width: 6, height: 6)
            Text(text.uppercased()).font(.caption.weight(.medium)).tracking(1.4).foregroundStyle(K.muted)
            Spacer()
            trailing
        }
    }
}

extension SectionLabel where Trailing == EmptyView {
    init(_ text: String) { self.init(text: text) { EmptyView() } }
}

struct Stat: View {
    let label: String
    let value: String
    var unit: String? = nil
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label).font(.caption).foregroundStyle(K.muted)
            HStack(alignment: .firstTextBaseline, spacing: 3) {
                Text(value).font(.numeral(22)).foregroundStyle(K.text)
                if let unit { Text(unit).font(.caption).foregroundStyle(K.muted) }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

// MARK: - Başlık ve saat

struct HeaderView: View {
    @Environment(AppModel.self) private var model
    var onCustomize: () -> Void = {}
    var body: some View {
        TimelineView(.everyMinute) { ctx in
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("KOKPİT").font(.caption.weight(.medium)).tracking(4).foregroundStyle(model.accent.color)
                    Text(greeting(ctx.date)).font(.system(size: 26, weight: .semibold)).foregroundStyle(K.text)
                }
                Spacer()
                Button(action: onCustomize) {
                    Image(systemName: "slider.vertical.3")
                        .font(.system(size: 18, weight: .medium)).foregroundStyle(model.accent.color)
                        .frame(width: 44, height: 44).background(K.surfaceHi, in: Circle())
                }
                .accessibilityLabel("Kişiselleştir")
            }
            .padding(.horizontal, 4).padding(.vertical, 8)
        }
    }

    private func greeting(_ d: Date) -> LocalizedStringKey {
        switch Calendar.current.component(.hour, from: d) {
        case 5...11: "Günaydın"
        case 12...17: "İyi günler"
        case 18...22: "İyi akşamlar"
        default: "İyi geceler"
        }
    }
}

struct ClockCard: View {
    @Environment(AppModel.self) private var model
    let weather: WeatherSnapshot?

    var body: some View {
        KCard {
            TimelineView(.periodic(from: .now, by: 1)) { ctx in
                VStack(alignment: .leading, spacing: 0) {
                    HStack(alignment: .lastTextBaseline, spacing: 6) {
                        Text(ctx.date, format: .dateTime.hour(.twoDigits(amPM: .omitted)).minute(.twoDigits))
                            .font(.numeral(84)).tracking(-2).foregroundStyle(K.text)
                        Text(ctx.date, format: .dateTime.second(.twoDigits))
                            .font(.numeral(22)).foregroundStyle(model.accent.color)
                    }
                    Text(ctx.date, format: .dateTime.weekday(.wide).day().month(.wide))
                        .font(.system(size: 17)).foregroundStyle(K.muted)
                }
            }
            if let w = weather {
                HStack(spacing: 10) {
                    Pill(symbol: "sunrise", text: w.sunrise)
                    Pill(symbol: "sunset", text: w.sunset)
                }
                .padding(.top, 16)
            }
        }
    }
}

struct Pill: View {
    @Environment(AppModel.self) private var model
    let symbol: String
    let text: String
    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: symbol).foregroundStyle(model.accent.color)
            Text(text).font(.numeral(16)).foregroundStyle(K.text)
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(K.surfaceHi, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

// MARK: - Konum

struct LocationCard: View {
    @Environment(AppModel.self) private var model
    var body: some View {
        KCard {
            SectionLabel("Konum izni")
            Text("Bulunduğun yerin hava durumunu ve sürüş hızını gösterebilmek için konumuna ihtiyaç var. Konumun cihazında kalır; yalnızca hava durumu için yaklaşık koordinat Open-Meteo'ya gönderilir.")
                .font(.system(size: 15)).foregroundStyle(K.muted).padding(.vertical, 12)
            Button("İzin ver") { model.requestPermission() }
                .buttonStyle(.borderedProminent).foregroundStyle(K.onAccent)
        }
    }
}

// MARK: - Hava

struct WeatherCard: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        let accent = model.accent.color
        KCard {
            SectionLabel(text: String(localized: "Hava") + (model.weather.map { $0.place.isEmpty ? "" : " · \($0.place)" } ?? "")) {
                if model.loading { ProgressView().controlSize(.small) }
                else { Image(systemName: "arrow.clockwise").foregroundStyle(K.faint) }
            }
            if let w = model.weather {
                HStack {
                    Text(Fmt.temp(w.temp)).font(.numeral(72)).foregroundStyle(K.text)
                    Spacer()
                    Image(systemName: w.sky.symbol).font(.system(size: 36, weight: .medium)).foregroundStyle(accent)
                        .frame(width: 76, height: 76).background(accent.opacity(0.12), in: Circle())
                }
                .padding(.top, 8)
                Text("\(w.sky.label)  ·  ↑ \(Fmt.temp(w.high))  ↓ \(Fmt.temp(w.low))")
                    .font(.system(size: 16)).foregroundStyle(K.muted)
                HStack {
                    Stat(label: String(localized: "Hissedilen"), value: Fmt.temp(w.feelsLike))
                    Stat(label: String(localized: "Nem"), value: w.humidity.formatted(.percent.scale(1)))
                    Stat(label: String(localized: "Rüzgâr"), value: "\(Int(w.wind))", unit: Fmt.speedUnit(model.imperial))
                }
                .padding(.top, 16)
                if !w.hours.isEmpty {
                    HStack {
                        ForEach(w.hours, id: \.self) { h in
                            VStack(spacing: 6) {
                                Text(String(format: "%02d", h.hour)).font(.caption).foregroundStyle(K.muted)
                                Image(systemName: Sky.from(wmo: h.code, isDay: (7...18).contains(h.hour)).symbol)
                                    .foregroundStyle(K.text).frame(height: 20)
                                Text(Fmt.temp(h.temp)).font(.numeral(15)).foregroundStyle(K.text)
                            }
                            .frame(maxWidth: .infinity)
                        }
                    }
                    .padding(.vertical, 12)
                    .background(K.surfaceHi, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .padding(.top, 16)
                }
            } else {
                Text(model.failed && !model.loading ? "Hava durumu alınamadı. Yenilemek için karta dokun." : "Hava durumu alınıyor…")
                    .font(.system(size: 15)).foregroundStyle(K.muted).padding(.top, 14)
            }
        }
        .contentShape(Rectangle())
        .onTapGesture { Task { await model.refresh() } }
    }
}

// MARK: - Sürüş

struct DriveCard: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        let accent = model.accent.color
        let imp = model.imperial
        KCard {
            SectionLabel("Sürüş")
            Speedometer(
                value: Fmt.speed(model.trip.speed, imperial: imp),
                max: imp ? 120 : 200,
                unit: Fmt.speedUnit(imp),
                heading: model.trip.active ? Fmt.compass(model.trip.course) : nil
            )
            .frame(height: 250)
            .padding(.vertical, 8)
            if model.trip.active {
                TimelineView(.periodic(from: .now, by: 30)) { ctx in
                    HStack {
                        Stat(label: String(localized: "Mesafe"), value: Fmt.distance(model.trip.distance, imperial: imp), unit: Fmt.distanceUnit(imp))
                        Stat(label: String(localized: "Süre"), value: Fmt.duration(ctx.date.timeIntervalSince(model.trip.startedAt)))
                        Stat(label: String(localized: "En yüksek"), value: "\(Fmt.speed(model.trip.maxSpeed, imperial: imp))", unit: Fmt.speedUnit(imp))
                    }
                }
            } else if let t = model.lastTrip {
                Text("Son yolculuk").font(.footnote).foregroundStyle(K.muted).padding(.bottom, 6)
                HStack {
                    Stat(label: String(localized: "Mesafe"), value: Fmt.distance(t.distanceMeters, imperial: imp), unit: Fmt.distanceUnit(imp))
                    Stat(label: String(localized: "Süre"), value: Fmt.duration(t.duration))
                    Stat(label: String(localized: "Ortalama"), value: "\(Fmt.speed(t.avgSpeed, imperial: imp))", unit: Fmt.speedUnit(imp))
                }
            } else {
                Text("Henüz kayıtlı yolculuk yok. Sürüşü başlat; Kokpit mesafeyi ve hızı ölçsün.")
                    .font(.system(size: 14)).foregroundStyle(K.muted)
            }
            Button { model.toggleTrip() } label: {
                Label(model.trip.active ? "Sürüşü bitir" : "Sürüşü başlat",
                      systemImage: model.trip.active ? "stop.fill" : "play.fill")
                    .font(.system(size: 16, weight: .semibold))
                    .frame(maxWidth: .infinity, minHeight: 52)
                    .foregroundStyle(model.trip.active ? accent : K.onAccent)
                    .background(model.trip.active ? Color.clear : accent, in: Capsule())
                    .overlay(Capsule().strokeBorder(accent, lineWidth: model.trip.active ? 1 : 0))
            }
            .buttonStyle(.plain)
            .padding(.top, 16)
        }
    }
}

/// 240°'lik kadran: ibre yerine dolan yay, ortada büyük rakam.
struct Speedometer: View {
    @Environment(AppModel.self) private var model
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let value: Int
    let max: Double
    let unit: String
    let heading: String?
    /// Kontak animasyonu: göstergeler açılışta bir kez sonuna kadar gidip döner.
    @State private var sweep: Double = 0
    private static var swept = false

    var body: some View {
        let accent = model.accent.color
        let progress = Swift.max(min(Double(value) / max, 1), sweep)
        GeometryReader { geo in
            let stroke: CGFloat = 14
            let d = min(geo.size.width * 0.86, (geo.size.height - stroke) / 0.75)
            let center = CGPoint(x: geo.size.width / 2, y: stroke / 2 + d / 2)
            ZStack {
                ArcShape(start: 150, sweep: 240)
                    .stroke(K.outline, style: StrokeStyle(lineWidth: stroke, lineCap: .round))
                ArcShape(start: 150, sweep: 240 * progress)
                    .stroke(
                        AngularGradient(colors: [accent.opacity(0.35), accent], center: .center,
                                        startAngle: .degrees(150), endAngle: .degrees(150 + 240 * Swift.max(progress, 0.01))),
                        style: StrokeStyle(lineWidth: stroke, lineCap: .round))
                    .animation(.easeOut(duration: 0.6), value: progress)
                ForEach(0..<13) { i in
                    Capsule()
                        .fill(Double(i) / 12 <= progress ? accent : K.faint)
                        .frame(width: 2, height: i % 2 == 0 ? 9 : 4)
                        .offset(y: -(d / 2 - stroke * 1.25) + (i % 2 == 0 ? 4.5 : 2))
                        .rotationEffect(.degrees(Double(150 + i * 20) + 90))
                }
            }
            .frame(width: d, height: d)
            .position(center)
            VStack(spacing: 2) {
                Text("\(value)").font(.numeral(68)).foregroundStyle(K.text).contentTransition(.numericText())
                Text(unit).font(.system(size: 15)).foregroundStyle(K.muted)
                if let heading {
                    Text(heading).font(.system(size: 13, weight: .semibold)).foregroundStyle(accent)
                        .padding(.horizontal, 10).padding(.vertical, 3)
                        .background(accent.opacity(0.12), in: RoundedRectangle(cornerRadius: 8))
                        .padding(.top, 6)
                }
            }
            .position(x: center.x, y: center.y + 10)
        }
        .task {
            guard !reduceMotion, !Self.swept else { return }
            Self.swept = true
            try? await Task.sleep(for: .milliseconds(250))
            withAnimation(.easeInOut(duration: 0.7)) { sweep = 1 }
            try? await Task.sleep(for: .milliseconds(750))
            withAnimation(.easeInOut(duration: 0.8)) { sweep = 0 }
        }
    }
}

struct ArcShape: Shape {
    var start: Double
    var sweep: Double
    var animatableData: Double {
        get { sweep }
        set { sweep = newValue }
    }
    func path(in rect: CGRect) -> Path {
        var p = Path()
        p.addArc(center: CGPoint(x: rect.midX, y: rect.midY), radius: rect.width / 2,
                 startAngle: .degrees(start), endAngle: .degrees(start + sweep), clockwise: false)
        return p
    }
}

// MARK: - Araç

struct CarCard: View {
    @Environment(AppModel.self) private var model
    var body: some View {
        let accent = model.accent.color
        KCard {
            SectionLabel("Arabada")
            HStack(spacing: 14) {
                Image(systemName: "car.fill").font(.system(size: 22)).foregroundStyle(accent)
                    .frame(width: 48, height: 48)
                    .background(accent.opacity(0.12), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                Text("CarPlay'de Kokpit").font(.system(size: 18, weight: .semibold)).foregroundStyle(K.text)
            }
            .padding(.top, 12)
            Text("iOS 26 ve sonrasında Kokpit widget'ları CarPlay panosunda da görünür. iPhone'unda bir widget ekle, ardından arabada CarPlay ekranını sola kaydırarak widget sayfasında Kokpit'i seç.")
                .font(.system(size: 15)).foregroundStyle(K.muted).padding(.top, 10)
            HStack(spacing: 10) {
                ForEach([("clock", "Saat"), ("cloud.sun", "Hava"), ("gauge.with.dots.needle.67percent", "Sürüş")], id: \.0) { item in
                    VStack(spacing: 6) {
                        Image(systemName: item.0).font(.system(size: 20)).foregroundStyle(K.text)
                        Text(LocalizedStringKey(item.1)).font(.footnote).foregroundStyle(K.text)
                    }
                    .frame(maxWidth: .infinity).padding(.vertical, 14)
                    .background(K.surfaceHi, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                }
            }
            .padding(.top, 18)
        }
    }
}

// MARK: - Kişiselleştir kısayolu

struct CustomizeEntryCard: View {
    @Environment(AppModel.self) private var model
    let onOpen: () -> Void

    var body: some View {
        Button(action: onOpen) {
            KCard {
                SectionLabel("Kişiselleştir")
                HStack(spacing: 14) {
                    ZStack {
                        K.surfaceHi
                        if let p = model.scene?.poster { Image(uiImage: p).resizable().scaledToFill() }
                    }
                    .frame(width: 72, height: 48)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    VStack(alignment: .leading, spacing: 2) {
                        Text(model.scene?.label ?? "Sahne yok").font(.system(size: 16, weight: .semibold)).foregroundStyle(K.text)
                        HStack(spacing: 0) {
                            Text(model.theme.label)
                            Text(" · ")
                            Text(model.accent.label)
                        }
                        .font(.footnote).foregroundStyle(K.muted)
                    }
                    Spacer()
                    Circle().fill(model.accent.color).frame(width: 14, height: 14)
                }
                .padding(.top, 14)
            }
        }
        .buttonStyle(.plain)
    }
}

#Preview {
    DashboardView().environment(AppModel()).preferredColorScheme(.dark)
}
