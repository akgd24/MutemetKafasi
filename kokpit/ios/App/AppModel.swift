import CoreLocation
import Foundation
import Observation
import SwiftUI

struct TripState {
    var active = false
    var speed: Double = 0          // m/s
    var distance: Double = 0       // m
    var maxSpeed: Double = 0
    var startedAt: Date = .now
    var course: Double?
}

@MainActor
@Observable
final class AppModel: NSObject, CLLocationManagerDelegate {
    var weather: WeatherSnapshot? = SharedStore.weather
    var lastTrip: TripSummary? = SharedStore.lastTrip
    var trip = TripState()
    var loading = false
    var failed = false
    var authorization: CLAuthorizationStatus = .notDetermined

    var accent: Accent = SharedStore.accent {
        didSet { SharedStore.accent = accent; SharedStore.reloadWidgets() }
    }
    // MARK: Araçlar, widget tasarımları, park

    var cars: [CarProfile] = SharedStore.cars
    var activeCarId: String? = SharedStore.activeCarId
    var designs: [WidgetDesign] = SharedStore.designs
    var activeDesignId: String? = SharedStore.activeDesignId
    var parkSpot: ParkSpot? = SharedStore.parkSpot

    var activeCar: CarProfile? { cars.first { $0.id == activeCarId } ?? cars.first }
    var activeDesign: WidgetDesign? { designs.first { $0.id == activeDesignId } ?? designs.first }

    /// Kestirmeler eylemleri depoyu değiştirmiş olabilir; ekrana dönünce yeniden oku.
    func reloadShared() {
        cars = SharedStore.cars; activeCarId = SharedStore.activeCarId
        designs = SharedStore.designs; activeDesignId = SharedStore.activeDesignId
        parkSpot = SharedStore.parkSpot
    }

    func ensureDefaultCar() {
        guard cars.isEmpty else { return }
        upsertCar(CarProfile(name: String(localized: "Aracım")))
    }

    func upsertCar(_ c: CarProfile) {
        if let i = cars.firstIndex(where: { $0.id == c.id }) { cars[i] = c } else { cars.append(c) }
        if activeCarId == nil { activeCarId = c.id }
        SharedStore.cars = cars; SharedStore.activeCarId = activeCarId
        SharedStore.reloadWidgets()
    }

    func removeCar(_ id: String) {
        if let f = cars.first(where: { $0.id == id })?.photo { try? FileManager.default.removeItem(at: SharedStore.folder.appending(path: f)) }
        cars.removeAll { $0.id == id }
        if activeCarId == id { activeCarId = cars.first?.id }
        SharedStore.cars = cars; SharedStore.activeCarId = activeCarId
        SharedStore.reloadWidgets()
    }

    func setActiveCar(_ id: String) {
        activeCarId = id; SharedStore.activeCarId = id; SharedStore.reloadWidgets()
    }

    func saveDesign(_ d: WidgetDesign, active: Bool) {
        if let i = designs.firstIndex(where: { $0.id == d.id }) { designs[i] = d } else { designs.append(d) }
        if active || activeDesignId == nil { activeDesignId = d.id }
        SharedStore.designs = designs; SharedStore.activeDesignId = activeDesignId
        SharedStore.reloadWidgets()
    }

    func removeDesign(_ id: String) {
        designs.removeAll { $0.id == id }
        if activeDesignId == id { activeDesignId = designs.first?.id }
        SharedStore.designs = designs; SharedStore.activeDesignId = activeDesignId
        SharedStore.reloadWidgets()
    }

    func setParkNote(_ note: String) {
        guard var s = parkSpot else { return }
        s.note = String(note.prefix(80)); parkSpot = s; SharedStore.parkSpot = s
    }

    func clearPark() { parkSpot = nil; SharedStore.parkSpot = nil }

    var theme: ThemeMode = SharedStore.theme {
        didSet { SharedStore.theme = theme }
    }
    var scene: LiveScene? = LiveScene(rawValue: SharedStore.scene ?? "") {
        didSet { SharedStore.scene = scene?.rawValue }
    }
    var sceneBackground: Bool = SharedStore.sceneBackground {
        didSet { SharedStore.sceneBackground = sceneBackground }
    }
    var sceneDim: Double = SharedStore.sceneDim {
        didSet { SharedStore.sceneDim = sceneDim }
    }

    /// Otomatik modda gün doğumu/batımına göre; hava verisi yoksa sistem görünümü (nil).
    func colorScheme(at date: Date = .now) -> ColorScheme? {
        switch theme {
        case .day: return .light
        case .night: return .dark
        case .auto:
            guard let w = weather else { return nil }
            let f = DateFormatter(); f.dateFormat = "HH:mm"
            let now = f.string(from: date)
            // "HH:mm" dizgeleri sözlük sırasıyla da doğru karşılaştırılır.
            return (now < w.sunrise || now >= w.sunset) ? .dark : .light
        }
    }

    var imperial: Bool = SharedStore.imperial {
        didSet { SharedStore.imperial = imperial; Task { await refresh() } }
    }

    private let manager = CLLocationManager()
    private var lastFix: CLLocation?
    private var oneShot: CheckedContinuation<CLLocation?, Never>?

    var hasLocation: Bool { authorization == .authorizedWhenInUse || authorization == .authorizedAlways }

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        manager.activityType = .automotiveNavigation
        authorization = manager.authorizationStatus
    }

    func requestPermission() { manager.requestWhenInUseAuthorization() }

    // MARK: Hava durumu

    func refreshIfStale() async {
        guard let w = weather, w.imperial == imperial, Date.now.timeIntervalSince(w.fetchedAt) < 20 * 60 else {
            await refresh(); return
        }
    }

    func refresh() async {
        guard hasLocation else { return }
        loading = true
        defer { loading = false }
        guard let loc = await currentLocation() else { failed = true; return }
        let place = (try? await CLGeocoder().reverseGeocodeLocation(loc).first)
            .flatMap { $0?.subLocality ?? $0?.locality } ?? ""
        do {
            let w = try await WeatherAPI.fetch(lat: loc.coordinate.latitude, lon: loc.coordinate.longitude,
                                               place: place, imperial: imperial)
            weather = w
            failed = false
            SharedStore.weather = w
            SharedStore.lastCoordinate = (loc.coordinate.latitude, loc.coordinate.longitude, place)
            SharedStore.reloadWidgets()
        } catch {
            failed = true
        }
    }

    private func currentLocation() async -> CLLocation? {
        if let l = manager.location, Date.now.timeIntervalSince(l.timestamp) < 30 * 60 { return l }
        return await withCheckedContinuation { cont in
            oneShot?.resume(returning: nil)
            oneShot = cont
            manager.requestLocation()
        }
    }

    // MARK: Sürüş

    func toggleTrip() {
        if trip.active { stopTrip() } else { startTrip() }
    }

    func startTrip() {
        guard hasLocation else { requestPermission(); return }
        trip = TripState(active: true, startedAt: .now)
        lastFix = nil
        manager.allowsBackgroundLocationUpdates = true
        manager.showsBackgroundLocationIndicator = true
        manager.startUpdatingLocation()
    }

    func stopTrip() {
        manager.stopUpdatingLocation()
        manager.allowsBackgroundLocationUpdates = false
        let t = trip
        trip = TripState()
        guard t.distance >= 200 else { return }
        let summary = TripSummary(distanceMeters: t.distance, duration: Date.now.timeIntervalSince(t.startedAt),
                                  maxSpeed: t.maxSpeed, endedAt: .now)
        lastTrip = summary
        SharedStore.lastTrip = summary
        SharedStore.reloadWidgets()
    }

    // MARK: CLLocationManagerDelegate

    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            let was = self.hasLocation
            self.authorization = status
            if !was && self.hasLocation { await self.refresh() }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        Task { @MainActor in
            for loc in locations { self.handle(loc) }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        Task { @MainActor in
            self.oneShot?.resume(returning: nil)
            self.oneShot = nil
        }
    }

    private func handle(_ loc: CLLocation) {
        if let c = oneShot { oneShot = nil; c.resume(returning: loc) }
        guard trip.active else { return }
        if loc.horizontalAccuracy >= 0 && loc.horizontalAccuracy <= 35 {
            if let prev = lastFix {
                let d = loc.distance(from: prev)
                let dt = loc.timestamp.timeIntervalSince(prev.timestamp)
                // GPS sıçramalarını ele: 70 m/s üstü ölçüm hatasıdır.
                if dt > 0, d / dt < 70, d > 2 { trip.distance += d }
            }
            lastFix = loc
        }
        let speed = max(loc.speed, 0)
        trip.speed = speed
        trip.maxSpeed = max(trip.maxSpeed, speed)
        if loc.course >= 0, speed > 1.5 { trip.course = loc.course }
    }
}
