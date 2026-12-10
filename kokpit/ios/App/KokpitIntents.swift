import AppIntents
import CoreLocation

/// Kestirmeler otomasyonu için eylemler. iPhone, uygulamaların CarPlay bağlantısını arka planda
/// algılamasına izin vermez; kullanıcı "CarPlay bağlandığında/bağlantı kesildiğinde" otomasyonuna bunları ekler.
struct PlayStartSoundIntent: AppIntent {
    static let title: LocalizedStringResource = "Başlangıç sesini çal"
    static let description = IntentDescription("Etkin aracın Kokpit'te seçili başlangıç sesini çalar.")

    @MainActor
    func perform() async throws -> some IntentResult {
        if let car = SharedStore.activeCar {
            SoundPlayer.play(car.startSound)
            try? await Task.sleep(for: .seconds(6))
        }
        return .result()
    }
}

struct PlayStopSoundIntent: AppIntent {
    static let title: LocalizedStringResource = "Bitiş sesini çal"

    @MainActor
    func perform() async throws -> some IntentResult {
        if let car = SharedStore.activeCar {
            SoundPlayer.play(car.stopSound)
            try? await Task.sleep(for: .seconds(5))
        }
        return .result()
    }
}

struct SaveParkingIntent: AppIntent {
    static let title: LocalizedStringResource = "Park yerini kaydet"
    static let description = IntentDescription("Bulunduğun konumu etkin aracın park yeri olarak kaydeder.")

    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard let loc = await ParkLocator.current() else {
            return .result(dialog: "Konum alınamadı.")
        }
        let place = (try? await CLGeocoder().reverseGeocodeLocation(loc))?.first
        SharedStore.parkSpot = ParkSpot(
            lat: loc.coordinate.latitude, lon: loc.coordinate.longitude, savedAt: .now,
            carName: SharedStore.activeCar?.name,
            address: [place?.thoroughfare, place?.subLocality ?? place?.locality].compactMap { $0 }.joined(separator: ", "),
            auto: true
        )
        return .result(dialog: "Park yeri kaydedildi.")
    }
}

struct KokpitShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: PlayStartSoundIntent(), phrases: ["\(.applicationName) başlangıç sesi"],
                    shortTitle: "Başlangıç sesi", systemImageName: "speaker.wave.2")
        AppShortcut(intent: SaveParkingIntent(), phrases: ["\(.applicationName) park yerini kaydet"],
                    shortTitle: "Park yerini kaydet", systemImageName: "parkingsign")
    }
}

/// Tek seferlik konum (en fazla 10 sn bekler).
enum ParkLocator {
    static func current() async -> CLLocation? {
        if #available(iOS 17.0, *) {
            let task = Task { () -> CLLocation? in
                for try await update in CLLocationUpdate.liveUpdates() {
                    if let l = update.location, l.horizontalAccuracy >= 0, l.horizontalAccuracy < 100 { return l }
                }
                return nil
            }
            let timeout = Task { try? await Task.sleep(for: .seconds(10)); task.cancel() }
            let result = try? await task.value
            timeout.cancel()
            return result ?? CLLocationManager().location
        }
        return CLLocationManager().location
    }
}
