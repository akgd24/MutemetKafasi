import SwiftUI
import WidgetKit

/// iOS 26 ve sonrasında systemSmall widget'lar CarPlay panosunda da gösterilir;
/// ek bir CarPlay yetkisi (entitlement) gerekmez.
@main
struct KokpitWidgetBundle: WidgetBundle {
    var body: some Widget {
        DesignWidget()
        ClockWidget()
        WeatherWidget()
        TripWidget()
    }
}

// MARK: - Zaman çizelgesi

struct KokpitEntry: TimelineEntry {
    let date: Date
    let weather: WeatherSnapshot?
    let trip: TripSummary?
    let accent: Accent
    let imperial: Bool

    static let preview = KokpitEntry(date: .now, weather: .preview, trip: .preview, accent: .amber, imperial: false)
}

struct KokpitProvider: TimelineProvider {
    func placeholder(in context: Context) -> KokpitEntry { .preview }

    func getSnapshot(in context: Context, completion: @escaping (KokpitEntry) -> Void) {
        completion(context.isPreview ? .preview : current(weather: SharedStore.weather))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<KokpitEntry>) -> Void) {
        Task {
            var weather = SharedStore.weather
            let imperial = SharedStore.imperial
            // Önbellek 30 dakikadan eskiyse widget kendi başına yeniler (son bilinen koordinatla).
            if let c = SharedStore.lastCoordinate,
               weather == nil || weather!.imperial != imperial || Date.now.timeIntervalSince(weather!.fetchedAt) > 30 * 60,
               let fresh = try? await WeatherAPI.fetch(lat: c.lat, lon: c.lon, place: c.place, imperial: imperial) {
                SharedStore.weather = fresh
                weather = fresh
            }
            let entry = current(weather: weather)
            completion(Timeline(entries: [entry], policy: .after(.now.addingTimeInterval(30 * 60))))
        }
    }

    private func current(weather: WeatherSnapshot?) -> KokpitEntry {
        KokpitEntry(date: .now, weather: weather, trip: SharedStore.lastTrip,
                    accent: SharedStore.accent, imperial: SharedStore.imperial)
    }
}

// MARK: - Saat

struct ClockWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KokpitClock", provider: KokpitProvider()) { e in
            ClockWidgetView(entry: e).containerBackground(K.surface, for: .widget)
        }
        .configurationDisplayName("Kokpit · Saat")
        .description("Büyük saat ve tarih")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

struct ClockWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: KokpitEntry

    var body: some View {
        if family == .accessoryRectangular {
            VStack(alignment: .leading) {
                Text(entry.date, style: .time).font(.numeral(28))
                Text(entry.date, format: .dateTime.weekday(.wide).day().month())
                    .font(.caption)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        } else {
            VStack(alignment: .leading, spacing: 4) {
                Spacer(minLength: 0)
                Text(entry.date, style: .time)
                    .font(.numeral(family == .systemSmall ? 44 : 60))
                    .minimumScaleFactor(0.6).lineLimit(1)
                    .foregroundStyle(K.text)
                Text(entry.date, format: .dateTime.weekday(.wide).day().month(.wide))
                    .font(.subheadline).foregroundStyle(entry.accent.color)
                    .widgetAccentable()
                if let w = entry.weather {
                    HStack(spacing: 12) {
                        Label(w.sunrise, systemImage: "sunrise")
                        Label(w.sunset, systemImage: "sunset")
                    }
                    .font(.caption.monospacedDigit()).foregroundStyle(K.muted)
                    .padding(.top, 4)
                }
                Spacer(minLength: 0)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

// MARK: - Hava

struct WeatherWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KokpitWeather", provider: KokpitProvider()) { e in
            WeatherWidgetView(entry: e).containerBackground(K.surface, for: .widget)
        }
        .configurationDisplayName("Kokpit · Hava")
        .description("Sıcaklık, durum ve saatlik tahmin")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}

struct WeatherWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: KokpitEntry

    var body: some View {
        if let w = entry.weather {
            switch family {
            case .accessoryCircular:
                VStack(spacing: 0) {
                    Image(systemName: w.sky.symbol)
                    Text(Fmt.temp(w.temp)).font(.numeral(18))
                }
            default:
                VStack(alignment: .leading, spacing: 0) {
                    HStack {
                        Text(w.place.isEmpty ? String(localized: "Hava") : w.place)
                            .font(.caption).foregroundStyle(K.muted).lineLimit(1)
                        Spacer()
                        Image(systemName: w.sky.symbol).font(.system(size: 20, weight: .medium))
                            .foregroundStyle(entry.accent.color).widgetAccentable()
                    }
                    Spacer(minLength: 0)
                    HStack(alignment: .bottom) {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(Fmt.temp(w.temp)).font(.numeral(42)).foregroundStyle(K.text)
                            Text("\(w.sky.label)  ↑\(Fmt.temp(w.high)) ↓\(Fmt.temp(w.low))")
                                .font(.caption).foregroundStyle(K.muted).lineLimit(1).minimumScaleFactor(0.8)
                        }
                        if family == .systemMedium {
                            Spacer(minLength: 12)
                            HStack(spacing: 10) {
                                ForEach(w.hours.prefix(5), id: \.self) { h in
                                    VStack(spacing: 4) {
                                        Text(String(format: "%02d", h.hour)).font(.caption2).foregroundStyle(K.muted)
                                        Image(systemName: Sky.from(wmo: h.code, isDay: (7...18).contains(h.hour)).symbol)
                                            .font(.system(size: 14)).frame(height: 16)
                                        Text(Fmt.temp(h.temp)).font(.numeral(13))
                                    }
                                    .foregroundStyle(K.text)
                                }
                            }
                        }
                    }
                }
            }
        } else {
            Text("Hava durumu için Kokpit'i bir kez aç.")
                .font(.footnote).foregroundStyle(K.muted)
        }
    }
}

// MARK: - Sürüş

struct TripWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KokpitTrip", provider: KokpitProvider()) { e in
            TripWidgetView(entry: e).containerBackground(K.surface, for: .widget)
        }
        .configurationDisplayName("Kokpit · Son yolculuk")
        .description("Son yolculuğun mesafesi, süresi ve ortalama hızı")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct TripWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: KokpitEntry

    var body: some View {
        let imp = entry.imperial
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Son yolculuk").font(.caption).foregroundStyle(K.muted)
                Spacer()
                Image(systemName: "gauge.with.dots.needle.67percent")
                    .foregroundStyle(entry.accent.color).widgetAccentable()
            }
            Spacer(minLength: 0)
            if let t = entry.trip {
                HStack(alignment: .lastTextBaseline, spacing: 4) {
                    Text(Fmt.distance(t.distanceMeters, imperial: imp)).font(.numeral(42)).foregroundStyle(K.text)
                    Text(Fmt.distanceUnit(imp)).font(.subheadline).foregroundStyle(K.muted)
                }
                if family == .systemMedium {
                    HStack {
                        mini("Süre", Fmt.duration(t.duration))
                        mini("Ortalama", "\(Fmt.speed(t.avgSpeed, imperial: imp)) \(Fmt.speedUnit(imp))")
                        mini("En yüksek", "\(Fmt.speed(t.maxSpeed, imperial: imp)) \(Fmt.speedUnit(imp))")
                    }
                    .padding(.top, 4)
                } else {
                    Text(Fmt.duration(t.duration)).font(.caption).foregroundStyle(K.muted)
                }
            } else {
                Text("Henüz yolculuk yok. Kokpit'te sürüşü başlat.")
                    .font(.footnote).foregroundStyle(K.muted)
            }
        }
    }

    private func mini(_ label: LocalizedStringKey, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(label).font(.caption2).foregroundStyle(K.muted)
            Text(value).font(.footnote.monospacedDigit()).foregroundStyle(K.text)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

#Preview(as: .systemSmall) { WeatherWidget() } timeline: { KokpitEntry.preview }
#Preview(as: .systemMedium) { TripWidget() } timeline: { KokpitEntry.preview }

// MARK: - Kendi tasarımın (CarPlay'de de görünür)

struct DesignEntry: TimelineEntry {
    let date: Date
    let design: WidgetDesign?
    let weather: WeatherSnapshot?
    let car: CarProfile?
}

struct DesignProvider: TimelineProvider {
    func placeholder(in context: Context) -> DesignEntry {
        DesignEntry(date: .now, design: DesignTemplates.all.first?.build(), weather: .preview, car: nil)
    }
    func getSnapshot(in context: Context, completion: @escaping (DesignEntry) -> Void) {
        completion(entry())
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<DesignEntry>) -> Void) {
        // Saat sistem tarafından canlı çizilir; gün değişince geri sayım için yenile.
        let midnight = Calendar.current.startOfDay(for: .now.addingTimeInterval(86_400))
        completion(Timeline(entries: [entry()], policy: .after(min(midnight, .now.addingTimeInterval(30 * 60)))))
    }
    private func entry() -> DesignEntry {
        DesignEntry(date: .now, design: SharedStore.activeDesign ?? DesignTemplates.all.first?.build(),
                    weather: SharedStore.weather, car: SharedStore.activeCar)
    }
}

struct DesignWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "KokpitDesign", provider: DesignProvider()) { e in
            Group {
                if let d = e.design {
                    DesignView(design: d, weather: e.weather, car: e.car, date: e.date)
                } else {
                    Text("Kokpit'te bir widget tasarla.").font(.footnote).foregroundStyle(K.muted)
                }
            }
            .containerBackground(for: .widget) { Color.black }
        }
        .configurationDisplayName("Kokpit · Widget'ım")
        .description("Kokpit'te tasarladığın widget")
        .supportedFamilies([.systemSmall, .systemLarge])
        .contentMarginsDisabled()
    }
}
