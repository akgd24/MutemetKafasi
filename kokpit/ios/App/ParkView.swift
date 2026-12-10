import CoreLocation
import MapKit
import SwiftUI

struct ParkView: View {
    @Environment(AppModel.self) private var model
    @State private var saving = false
    @State private var note = ""

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Aracını nereye park ettiğini unutma.").font(.subheadline).foregroundStyle(K.muted)
                    if let spot = model.parkSpot {
                        spotCard(spot)
                    } else {
                        KCard {
                            SectionLabel("Park yeri")
                            Text("Kayıtlı park yeri yok. Aracının yanındaysan buraya kaydet.")
                                .font(.subheadline).foregroundStyle(K.muted).padding(.vertical, 12)
                            primary(saving ? "Kaydediliyor…" : "Buraya park ettim", "parkingsign") { save() }
                        }
                    }
                    KCard {
                        SectionLabel("Otomatik kayıt")
                        Text("Kestirmeler → Otomasyon → \"CarPlay\" → \"Bağlantı kesildiğinde\" seç ve \"Park yerini kaydet\" eylemini ekle. Araçtan her inişinde park yerin kendiliğinden kaydedilir. Aynı şekilde \"Bağlandığında\" otomasyonuna \"Başlangıç sesini çal\" eylemini ekleyebilirsin.")
                            .font(.footnote).foregroundStyle(K.muted).padding(.top, 8)
                    }
                }
                .padding(16)
            }
            .background(K.bg.ignoresSafeArea())
            .navigationTitle("Park")
            .onAppear { model.reloadShared(); note = model.parkSpot?.note ?? "" }
        }
    }

    private func spotCard(_ spot: ParkSpot) -> some View {
        let coord = CLLocationCoordinate2D(latitude: spot.lat, longitude: spot.lon)
        return KCard {
            SectionLabel(text: String(localized: "Park yeri")) {
                Text(spot.auto ? "Otomatik" : "Elle").font(.caption2).foregroundStyle(K.muted)
                    .padding(.horizontal, 8).padding(.vertical, 3).background(K.surfaceHi, in: RoundedRectangle(cornerRadius: 6))
            }
            Map(initialPosition: .region(MKCoordinateRegion(center: coord, latitudinalMeters: 500, longitudinalMeters: 500))) {
                Marker(spot.carName ?? String(localized: "Aracım"), systemImage: "car.fill", coordinate: coord)
                    .tint(model.accent.color)
                UserAnnotation()
            }
            .frame(height: 220)
            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            .padding(.top, 12)
            HStack(alignment: .bottom) {
                VStack(alignment: .leading) {
                    Text("Uzaklık").font(.caption).foregroundStyle(K.muted)
                    Text(distanceText(to: coord)).font(.numeral(28)).foregroundStyle(K.text)
                }
                Spacer()
                VStack(alignment: .leading) {
                    Text("Park edileli").font(.caption).foregroundStyle(K.muted)
                    Text(spot.savedAt, style: .relative).font(.numeral(20)).foregroundStyle(K.text)
                }
            }
            .padding(.top, 10)
            if !spot.address.isEmpty || spot.carName != nil {
                Text([spot.carName, spot.address.isEmpty ? nil : spot.address].compactMap { $0 }.joined(separator: " · "))
                    .font(.subheadline).foregroundStyle(K.muted).padding(.top, 6)
            }
            TextField("Not ekle (ör. B2 katı, 14 numara)", text: $note)
                .textFieldStyle(.roundedBorder).padding(.top, 10)
                .onChange(of: note) { _, v in model.setParkNote(v) }
            primary("Aracıma götür", "figure.walk") {
                let item = MKMapItem(placemark: MKPlacemark(coordinate: coord))
                item.name = spot.carName ?? String(localized: "Aracım")
                item.openInMaps(launchOptions: [MKLaunchOptionsDirectionsModeKey: MKLaunchOptionsDirectionsModeWalking])
            }
            .padding(.top, 12)
            HStack(spacing: 10) {
                ShareLink(item: URL(string: "https://maps.apple.com/?ll=\(spot.lat),\(spot.lon)&q=\(spot.carName ?? "Kokpit")")!) {
                    Label("Paylaş", systemImage: "square.and.arrow.up").frame(maxWidth: .infinity).padding(.vertical, 12)
                        .background(K.surfaceHi, in: Capsule()).foregroundStyle(K.text)
                }
                Button { save() } label: {
                    Label("Burayı kaydet", systemImage: "mappin").frame(maxWidth: .infinity).padding(.vertical, 12)
                        .background(K.surfaceHi, in: Capsule()).foregroundStyle(K.text)
                }
                .buttonStyle(.plain)
            }
            .padding(.top, 10)
            Button("Park kaydını sil") { model.clearPark() }
                .font(.footnote).foregroundStyle(K.muted).frame(maxWidth: .infinity).padding(.top, 8)
        }
    }

    private func distanceText(to c: CLLocationCoordinate2D) -> String {
        guard let here = CLLocationManager().location else { return "—" }
        let m = here.distance(from: CLLocation(latitude: c.latitude, longitude: c.longitude))
        return Measurement(value: m, unit: UnitLength.meters).formatted(.measurement(width: .abbreviated, usage: .road))
    }

    private func primary(_ title: LocalizedStringKey, _ symbol: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Label(title, systemImage: symbol).font(.system(size: 15, weight: .semibold))
                .frame(maxWidth: .infinity, minHeight: 52).foregroundStyle(K.onAccent)
                .background(model.accent.color, in: Capsule())
        }
        .buttonStyle(.plain)
    }

    private func save() {
        saving = true
        Task {
            _ = try? await SaveParkingIntent().perform()
            model.reloadShared()
            if let s = model.parkSpot { var s2 = s; s2.auto = false; model.parkSpot = s2; SharedStore.parkSpot = s2 }
            saving = false
        }
    }
}
