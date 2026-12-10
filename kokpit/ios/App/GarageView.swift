import PhotosUI
import SwiftUI
import UniformTypeIdentifiers

struct GarageView: View {
    @Environment(AppModel.self) private var model
    @State private var editing: CarProfile?
    @State private var isNew = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 12) {
                    ForEach(model.cars) { car in
                        CarCardView(car: car, active: car.id == model.activeCar?.id,
                                    onActivate: { model.setActiveCar(car.id) },
                                    onEdit: { isNew = false; editing = car })
                    }
                    Button {
                        isNew = true; editing = CarProfile(name: "")
                    } label: {
                        Label("Araç ekle", systemImage: "plus")
                            .font(.system(size: 15, weight: .semibold)).foregroundStyle(K.text)
                            .frame(maxWidth: .infinity).padding(18)
                            .overlay(RoundedRectangle(cornerRadius: 22).strokeBorder(K.outline))
                    }
                    .buttonStyle(.plain)
                }
                .padding(16)
            }
            .background(K.bg.ignoresSafeArea())
            .navigationTitle("Garaj")
            .sheet(item: $editing) { car in
                CarEditorView(car: car, canDelete: !isNew && model.cars.count > 1)
                    .environment(model)
            }
        }
    }
}

private struct CarCardView: View {
    @Environment(AppModel.self) private var model
    let car: CarProfile
    let active: Bool
    let onActivate: () -> Void
    let onEdit: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                VStack(alignment: .leading) {
                    Text(car.name).font(.system(size: 20, weight: .semibold)).foregroundStyle(.white)
                    if active { Text("Etkin araç").font(.footnote).foregroundStyle(model.accent.color) }
                }
                Spacer()
                Button("Düzenle", action: onEdit)
                    .font(.footnote.weight(.semibold)).foregroundStyle(.white)
                    .padding(.horizontal, 14).padding(.vertical, 8)
                    .background(.white.opacity(0.2), in: RoundedRectangle(cornerRadius: 12))
            }
            CarPhotoView(file: car.photo).frame(height: 130)
            if !car.plate.isEmpty { PlateView(text: car.plate, height: 34).frame(maxWidth: .infinity) }
        }
        .padding(18)
        .background(LinearGradient(colors: [Color(hex: 0x1B2A4A), Color(hex: 0x070A12)], startPoint: .topLeading, endPoint: .bottomTrailing),
                    in: RoundedRectangle(cornerRadius: 28, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 28, style: .continuous)
            .strokeBorder(active ? model.accent.color : K.outline, lineWidth: active ? 2 : 1))
        .contentShape(Rectangle())
        .onTapGesture(perform: onActivate)
    }
}

struct CarPhotoView: View {
    let file: String?
    var body: some View {
        if let img = SharedStore.image(named: file) {
            Image(uiImage: img).resizable().scaledToFit().frame(maxWidth: .infinity)
        } else {
            Image(systemName: "car.side.fill").resizable().scaledToFit().frame(maxWidth: .infinity)
                .foregroundStyle(.white.opacity(0.4)).padding(24)
        }
    }
}

struct CarEditorView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State var car: CarProfile
    let canDelete: Bool
    @State private var pick: PhotosPickerItem?
    @State private var cutting = false
    @State private var cutFailed = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    PhotosPicker(selection: $pick, matching: .images) {
                        ZStack {
                            LinearGradient(colors: [Color(hex: 0x1B2A4A), Color(hex: 0x070A12)], startPoint: .topLeading, endPoint: .bottomTrailing)
                            if cutting {
                                VStack { ProgressView(); Text("Arka plan siliniyor…").font(.footnote).foregroundStyle(.white) }
                            } else {
                                CarPhotoView(file: car.photo).padding(8)
                            }
                        }
                        .aspectRatio(16 / 9, contentMode: .fit)
                        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                    }
                    .buttonStyle(.plain)
                    .listRowInsets(EdgeInsets())
                } footer: {
                    Text(cutFailed
                         ? "Arka plan silinemedi; fotoğraf olduğu gibi kullanılıyor. Aracın yandan ve tamamen göründüğü bir fotoğraf daha iyi sonuç verir."
                         : "Aracının fotoğrafını seç; arka planı telefonunda otomatik silinir ve widget'larda kullanılır. Fotoğraf hiçbir yere gönderilmez.")
                }

                Section("Bilgiler") {
                    TextField("Araç adı", text: $car.name)
                    TextField("Plaka (ör. 34 KKP 34)", text: $car.plate)
                        .textInputAutocapitalization(.characters)
                }

                SoundSection(title: "Başlangıç sesi", footer: "Kestirmeler'de \"CarPlay bağlandığında\" otomasyonuna \"Başlangıç sesini çal\" eylemini ekle.",
                             choice: $car.startSound)
                SoundSection(title: "Bitiş sesi", footer: "\"CarPlay bağlantısı kesildiğinde\" otomasyonuna \"Bitiş sesini çal\" eylemini ekleyebilirsin.",
                             choice: $car.stopSound)

                if canDelete {
                    Section {
                        Button("Aracı sil", role: .destructive) { model.removeCar(car.id); dismiss() }
                    }
                }
            }
            .navigationTitle(car.name.isEmpty ? "Yeni araç" : car.name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Vazgeç") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Kaydet") {
                        if car.name.isEmpty { car.name = String(localized: "Aracım") }
                        model.upsertCar(car); dismiss()
                    }
                }
            }
            .onChange(of: pick) { _, item in
                guard let item else { return }
                cutting = true
                Task {
                    defer { cutting = false; pick = nil }
                    guard let data = try? await item.loadTransferable(type: Data.self), let img = UIImage(data: data) else { return }
                    let cut = await Cutout.run(img)
                    cutFailed = cut == nil
                    let final = cut ?? Cutout.normalized(img)
                    let name = "car-\(car.id)-\(Int(Date.now.timeIntervalSince1970)).png"
                    if let png = final.pngData(), (try? png.write(to: SharedStore.folder.appending(path: name))) != nil {
                        if let old = car.photo { try? FileManager.default.removeItem(at: SharedStore.folder.appending(path: old)) }
                        car.photo = name
                    }
                }
            }
        }
    }
}

/// Ses seçimi: yok, hazır sesler, sesli karşılama ya da kendi dosyan; her biri dinlenebilir.
private struct SoundSection: View {
    let title: LocalizedStringKey
    let footer: LocalizedStringKey
    @Binding var choice: SoundChoice
    @State private var speech = ""
    @State private var importing = false

    var body: some View {
        Section {
            row("Ses yok", selected: choice == .none) { choice = .none }
            ForEach(BuiltinSound.allCases) { s in
                row(s.label, selected: choice == .builtin(s.id), preview: .builtin(s.id)) { choice = .builtin(s.id) }
            }
            row("Sesli karşılama", selected: { if case .speech = choice { return true }; return false }(),
                preview: .speech(speech.isEmpty ? String(localized: "Hoş geldin, iyi yolculuklar") : speech)) {
                choice = .speech(speech)
            }
            if case .speech = choice {
                TextField("Hoş geldin, iyi yolculuklar", text: $speech)
                    .onChange(of: speech) { _, v in choice = .speech(v) }
            }
            row({ if case .custom(_, let n) = choice { return LocalizedStringKey("Kendi ses dosyan · \(n)") }; return "Kendi ses dosyan" }(),
                selected: { if case .custom = choice { return true }; return false }(),
                preview: { if case .custom = choice { return choice }; return nil }()) { importing = true }
        } header: { Text(title) } footer: { Text(footer) }
        .onAppear { if case .speech(let t) = choice { speech = t } }
        .fileImporter(isPresented: $importing, allowedContentTypes: [.audio]) { result in
            if case .success(let url) = result, let c = SoundPlayer.importFile(url) { choice = c; SoundPlayer.play(c) }
        }
    }

    private func row(_ label: LocalizedStringKey, selected: Bool, preview: SoundChoice? = nil, action: @escaping () -> Void) -> some View {
        HStack {
            Button(action: { action(); if let preview { SoundPlayer.play(preview) } }) {
                HStack {
                    Image(systemName: selected ? "largecircle.fill.circle" : "circle").foregroundStyle(selected ? Color.accentColor : K.faint)
                    Text(label).foregroundStyle(K.text)
                    Spacer()
                }
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            if let preview {
                Button { SoundPlayer.play(preview) } label: { Image(systemName: "play.fill") }
                    .buttonStyle(.borderless)
            }
        }
    }
}
