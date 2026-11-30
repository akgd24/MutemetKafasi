import Foundation

enum Sky: String, Codable {
    case clear, clearNight, partly, cloudy, fog, drizzle, rain, snow, storm

    static func from(wmo code: Int, isDay: Bool = true) -> Sky {
        switch code {
        case 0, 1: return isDay ? .clear : .clearNight
        case 2: return .partly
        case 3: return .cloudy
        case 45, 48: return .fog
        case 51, 53, 55, 56, 57: return .drizzle
        case 61, 63, 65, 66, 67, 80, 81, 82: return .rain
        case 71, 73, 75, 77, 85, 86: return .snow
        case 95, 96, 99: return .storm
        default: return .cloudy
        }
    }

    /// SF Symbols karşılığı (çok renkli değil, tek renk; vurgu rengiyle boyanır).
    var symbol: String {
        switch self {
        case .clear: "sun.max"
        case .clearNight: "moon"
        case .partly: "cloud.sun"
        case .cloudy: "cloud"
        case .fog: "cloud.fog"
        case .drizzle: "cloud.drizzle"
        case .rain: "cloud.rain"
        case .snow: "cloud.snow"
        case .storm: "cloud.bolt"
        }
    }

    var label: String {
        switch self {
        case .clear, .clearNight: String(localized: "Açık")
        case .partly: String(localized: "Parçalı bulutlu")
        case .cloudy: String(localized: "Bulutlu")
        case .fog: String(localized: "Sisli")
        case .drizzle: String(localized: "Çiseleme")
        case .rain: String(localized: "Yağmurlu")
        case .snow: String(localized: "Karlı")
        case .storm: String(localized: "Fırtına")
        }
    }
}

struct HourPoint: Codable, Hashable {
    var hour: Int
    var temp: Double
    var code: Int
}

struct WeatherSnapshot: Codable, Hashable {
    var place: String
    var temp: Double
    var feelsLike: Double
    var humidity: Int
    var wind: Double
    var code: Int
    var isDay: Bool
    var high: Double
    var low: Double
    var sunrise: String
    var sunset: String
    var hours: [HourPoint]
    var imperial: Bool
    var fetchedAt: Date

    var sky: Sky { .from(wmo: code, isDay: isDay) }

    static let preview = WeatherSnapshot(
        place: "Kadıköy", temp: 18, feelsLike: 17, humidity: 64, wind: 12, code: 2, isDay: true,
        high: 21, low: 13, sunrise: "07:11", sunset: "16:39",
        hours: [.init(hour: 15, temp: 18, code: 2), .init(hour: 16, temp: 17, code: 3),
                .init(hour: 17, temp: 16, code: 61), .init(hour: 18, temp: 15, code: 61),
                .init(hour: 19, temp: 14, code: 3), .init(hour: 20, temp: 13, code: 0)],
        imperial: false, fetchedAt: .now
    )
}

/// Open-Meteo istemcisi — API anahtarı gerekmez. Atıf: "Weather data by Open-Meteo.com" (CC BY 4.0).
enum WeatherAPI {
    private struct Response: Decodable {
        struct Current: Decodable {
            let time: String
            let temperature_2m: Double
            let apparent_temperature: Double
            let relative_humidity_2m: Int
            let weather_code: Int
            let wind_speed_10m: Double
            let is_day: Int
        }
        struct Hourly: Decodable {
            let time: [String]
            let temperature_2m: [Double]
            let weather_code: [Int]
        }
        struct Daily: Decodable {
            let temperature_2m_max: [Double]
            let temperature_2m_min: [Double]
            let sunrise: [String]
            let sunset: [String]
        }
        let current: Current
        let hourly: Hourly
        let daily: Daily
    }

    static func fetch(lat: Double, lon: Double, place: String, imperial: Bool) async throws -> WeatherSnapshot {
        var c = URLComponents(string: "https://api.open-meteo.com/v1/forecast")!
        c.queryItems = [
            .init(name: "latitude", value: String(format: "%.4f", lat)),
            .init(name: "longitude", value: String(format: "%.4f", lon)),
            .init(name: "current", value: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day"),
            .init(name: "hourly", value: "temperature_2m,weather_code"),
            .init(name: "daily", value: "temperature_2m_max,temperature_2m_min,sunrise,sunset"),
            .init(name: "timezone", value: "auto"),
            .init(name: "forecast_days", value: "2"),
        ]
        if imperial {
            c.queryItems! += [.init(name: "temperature_unit", value: "fahrenheit"), .init(name: "wind_speed_unit", value: "mph")]
        }
        let (data, response) = try await URLSession.shared.data(from: c.url!)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw URLError(.badServerResponse)
        }
        let r = try JSONDecoder().decode(Response.self, from: data)
        let nowKey = String(r.current.time.prefix(13))
        let start = r.hourly.time.firstIndex { $0.hasPrefix(nowKey) } ?? 0
        let hours: [HourPoint] = (1...6).compactMap { off in
            let i = start + off
            guard i < r.hourly.time.count, let h = Int(r.hourly.time[i].dropFirst(11).prefix(2)) else { return nil }
            return HourPoint(hour: h, temp: r.hourly.temperature_2m[i], code: r.hourly.weather_code[i])
        }
        return WeatherSnapshot(
            place: place,
            temp: r.current.temperature_2m,
            feelsLike: r.current.apparent_temperature,
            humidity: r.current.relative_humidity_2m,
            wind: r.current.wind_speed_10m,
            code: r.current.weather_code,
            isDay: r.current.is_day == 1,
            high: r.daily.temperature_2m_max.first ?? r.current.temperature_2m,
            low: r.daily.temperature_2m_min.first ?? r.current.temperature_2m,
            sunrise: String(r.daily.sunrise.first?.suffix(5) ?? "--:--"),
            sunset: String(r.daily.sunset.first?.suffix(5) ?? "--:--"),
            hours: hours,
            imperial: imperial,
            fetchedAt: .now
        )
    }
}
