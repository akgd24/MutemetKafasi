import PhotosUI
import SwiftUI

struct DesignsView: View {
    @Environment(AppModel.self) private var model
    @State private var editing: WidgetDesign?
    @State private var isNew = false
    @State private var group: TemplateGroup?

    private let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text("Kendi widget'ını tasarla; iPhone'da ve CarPlay'de görünür.")
                        .font(.subheadline).foregroundStyle(K.muted)
                    if !model.designs.isEmpty {
                        SectionLabel("Widget'larım")
                        LazyVGrid(columns: columns, spacing: 12) {
                            ForEach(model.designs) { d in
                                Button { isNew = false; editing = d } label: { thumb(d, active: d.id == model.activeDesign?.id) }
                                    .buttonStyle(.plain)
                            }
                        }
                    }
                    SectionLabel("Şablonlar")
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            chip("Tümü", on: group == nil) { group = nil }
                            ForEach(TemplateGroup.allCases) { g in chip(g.label, on: group == g) { group = g } }
                        }
                    }
                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(DesignTemplates.all.filter { group == nil || $0.group == group }) { t in
                            Button { isNew = true; editing = t.build() } label: {
                                VStack(alignment: .leading, spacing: 6) {
                                    DesignView(design: t.build(), weather: model.weather, car: model.activeCar)
                                        .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
                                    Text(t.name).font(.subheadline).foregroundStyle(K.text)
                                }
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .padding(16)
            }
            .background(K.bg.ignoresSafeArea())
            .navigationTitle("Widget")
            .fullScreenCover(item: $editing) { d in
                DesignEditorView(design: d, isNew: isNew).environment(model).tint(model.accent.color)
            }
        }
    }

    private func thumb(_ d: WidgetDesign, active: Bool) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            DesignView(design: d, weather: model.weather, car: model.activeCar)
                .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
                .overlay(alignment: .topLeading) {
                    if active {
                        Text("Widget'ta").font(.caption2.weight(.semibold)).foregroundStyle(K.onAccent)
                            .padding(.horizontal, 8).padding(.vertical, 3)
                            .background(model.accent.color, in: RoundedRectangle(cornerRadius: 8)).padding(8)
                    }
                }
            Text(d.name).font(.subheadline).foregroundStyle(K.text).lineLimit(1)
        }
    }

    private func chip(_ label: LocalizedStringKey, on: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label).font(.subheadline.weight(on ? .semibold : .regular))
                .foregroundStyle(on ? K.onAccent : K.muted)
                .padding(.horizontal, 14).padding(.vertical, 8)
                .background(on ? model.accent.color : K.surfaceHi, in: RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(.plain)
    }
}

struct DesignEditorView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss
    @State var design: WidgetDesign
    let isNew: Bool
    @State private var selected: String?
    @State private var tab = 1
    @State private var useOnWidget = true
    @State private var bgPick: PhotosPickerItem?
    @GestureState private var pinch: CGFloat = 1

    private static let colors: [UInt32] = [0xFFFFFF, 0x0A0C10, 0xFFB547, 0xFFD27A, 0x3EE0A1, 0x6CC6FF,
                                           0xFF6B8B, 0xB79CFF, 0xC6F432, 0xFF8A5B, 0xC9D0DA, 0xE53935]
    private static let stickers = ["🚗", "🏎️", "🚙", "🏍️", "⛽", "🛣️", "🗺️", "🏁", "⭐", "✨", "🔥", "❤️", "💞", "🎉", "🎄", "🎁",
                                   "🎈", "🎂", "🌙", "☀️", "⛅", "🌧️", "❄️", "🌊", "🏖️", "🏔️", "🌸", "🍂", "🐶", "🐱", "🇹🇷", "⚽"]

    private var selIndex: Int? { design.elements.firstIndex { $0.id == selected } }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 12) {
                    canvas
                    Text("Bir öğeye dokun, sürükleyerek taşı, iki parmakla büyüt.").font(.caption).foregroundStyle(K.faint)
                    Toggle("iPhone widget'ında ve CarPlay'de göster", isOn: $useOnWidget)
                    Picker("", selection: $tab) {
                        Text("Öğe").tag(0); Text("Ekle").tag(1); Text("Arka plan").tag(2)
                    }
                    .pickerStyle(.segmented)
                    switch tab {
                    case 0: elementPanel
                    case 2: backgroundPanel
                    default: addPanel
                    }
                }
                .padding(16)
            }
            .background(K.bg.ignoresSafeArea())
            .navigationTitle(design.name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Vazgeç") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Kaydet") { model.saveDesign(design, active: useOnWidget); dismiss() }.fontWeight(.semibold)
                }
                if !isNew {
                    ToolbarItem(placement: .bottomBar) {
                        Button("Widget'ı sil", role: .destructive) { model.removeDesign(design.id); dismiss() }
                    }
                }
            }
            .onAppear { useOnWidget = isNew ? model.designs.isEmpty : model.activeDesign?.id == design.id }
            .onChange(of: bgPick) { _, item in
                guard let item else { return }
                Task {
                    if let data = try? await item.loadTransferable(type: Data.self), let img = UIImage(data: data),
                       let jpg = Cutout.normalized(img).jpegData(compressionQuality: 0.88) {
                        let name = "bg-\(design.id)-\(Int(Date.now.timeIntervalSince1970)).jpg"
                        if (try? jpg.write(to: SharedStore.folder.appending(path: name))) != nil {
                            design.background.photo = name; design.background.scene = nil
                        }
                    }
                    bgPick = nil
                }
            }
        }
    }

    // MARK: Tuval

    private var canvas: some View {
        GeometryReader { geo in
            let s = geo.size.width
            ZStack {
                DesignView(design: design, weather: model.weather, car: model.activeCar, selectedId: selected)
                // Her öğenin üstünde dokunma/sürükleme alanı
                ForEach($design.elements) { $e in
                    Color.clear
                        .frame(width: hitWidth(e, s), height: max(44, e.size * s * 1.3))
                        .contentShape(Rectangle())
                        .position(x: e.x * s, y: e.y * s)
                        .onTapGesture { selected = e.id; tab = 0 }
                        .gesture(
                            DragGesture(minimumDistance: 2)
                                .onChanged { v in
                                    selected = e.id
                                    e.x = min(max(v.location.x / s, 0), 1)
                                    e.y = min(max(v.location.y / s, 0), 1)
                                }
                        )
                }
            }
            .contentShape(Rectangle())
            .simultaneousGesture(
                MagnificationGesture()
                    .updating($pinch) { v, st, _ in st = v }
                    .onEnded { v in
                        if let i = selIndex { design.elements[i].size = min(max(design.elements[i].size * v, 0.03), 0.8) }
                    }
            )
        }
        .aspectRatio(1, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: 26, style: .continuous))
    }

    private func hitWidth(_ e: WElement, _ s: CGFloat) -> CGFloat {
        switch e.type {
        case .vehicle: e.size * s * 2.2
        case .plate: e.size * s * 4
        case .sticker: max(44, e.size * s * 1.3)
        default: s * 0.7
        }
    }

    // MARK: Paneller

    private var addPanel: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: 3), spacing: 10) {
            ForEach(ElementType.allCases) { t in
                Button {
                    let e = WElement.make(t)
                    design.elements.append(e); selected = e.id; tab = 0
                } label: {
                    Label(t.label, systemImage: t.symbol).font(.footnote).foregroundStyle(K.text)
                        .frame(maxWidth: .infinity, alignment: .leading).padding(12)
                        .background(K.surface, in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(K.outline))
                }
                .buttonStyle(.plain)
            }
        }
    }

    @ViewBuilder
    private var elementPanel: some View {
        if let i = selIndex {
            let e = design.elements[i]
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Label(e.type.label, systemImage: e.type.symbol).font(.headline).foregroundStyle(K.text)
                    Spacer()
                    Button("Öne al") { let el = design.elements.remove(at: i); design.elements.append(el) }
                    Button("Sil", role: .destructive) { design.elements.remove(at: i); selected = nil }
                }
                if e.type == .vehicle && model.activeCar?.photo == nil {
                    Text("Araç fotoğrafı Garaj'daki etkin araçtan gelir. Fotoğraf eklemek için Garaj → Düzenle.")
                        .font(.footnote).foregroundStyle(K.muted)
                }
                if [.text, .plate, .countdown].contains(e.type) {
                    TextField(e.type == .plate ? "Plaka (boşsa aracın plakası)" : e.type == .countdown ? "Alt yazı (boşsa \"gün kaldı\")" : "Yazı",
                              text: $design.elements[i].text)
                        .textFieldStyle(.roundedBorder)
                }
                if e.type == .countdown {
                    DatePicker("Hedef tarih", selection: Binding(
                        get: { design.elements[i].target ?? .now }, set: { design.elements[i].target = $0 }
                    ), displayedComponents: .date)
                    Toggle("Her yıl tekrarla", isOn: $design.elements[i].yearly)
                }
                if e.type == .sticker {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 8)) {
                        ForEach(Self.stickers, id: \.self) { s in
                            Button { design.elements[i].text = s } label: {
                                Text(s).font(.title2).frame(maxWidth: .infinity).padding(.vertical, 4)
                                    .background(s == e.text ? K.surfaceHi : .clear, in: RoundedRectangle(cornerRadius: 8))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                Text("Boyut").font(.footnote).foregroundStyle(K.muted)
                Slider(value: $design.elements[i].size, in: 0.03...0.6)
                if e.type.isTextLike {
                    Text("Yazı biçimi").font(.footnote).foregroundStyle(K.muted)
                    Picker("Yazı biçimi", selection: $design.elements[i].font) {
                        Text("Kalın").tag(0); Text("Zarif").tag(1); Text("Dijital").tag(2); Text("İnce").tag(3)
                    }
                    .pickerStyle(.segmented)
                }
                if ![.vehicle, .plate, .sticker].contains(e.type) {
                    Text("Renk").font(.footnote).foregroundStyle(K.muted)
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            ForEach(Self.colors, id: \.self) { c in
                                Button { design.elements[i].color = c } label: {
                                    Circle().fill(Color(hex: c)).frame(width: 30, height: 30).padding(3)
                                        .overlay(Circle().strokeBorder(c == e.color ? Color.accentColor : K.outline, lineWidth: 2))
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
            }
        } else {
            Text("Düzenlemek için önizlemedeki bir öğeye dokun ya da \"Ekle\" sekmesinden yeni öğe ekle.")
                .font(.subheadline).foregroundStyle(K.muted)
        }
    }

    private var backgroundPanel: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Renk geçişi").font(.footnote).foregroundStyle(K.muted)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    ForEach(DesignGradients.indices, id: \.self) { i in
                        let on = design.background.photo == nil && design.background.scene == nil && design.background.gradient == i
                        Button { design.background = WBackground(gradient: i, dim: design.background.dim) } label: {
                            RoundedRectangle(cornerRadius: 14)
                                .fill(LinearGradient(colors: [Color(hex: DesignGradients[i].0), Color(hex: DesignGradients[i].1)],
                                                     startPoint: .topLeading, endPoint: .bottomTrailing))
                                .frame(width: 52, height: 52)
                                .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(on ? Color.accentColor : K.outline, lineWidth: on ? 3 : 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            Text("Sahne").font(.footnote).foregroundStyle(K.muted)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    ForEach(LiveScene.allCases) { sc in
                        let on = design.background.photo == nil && design.background.scene?.lowercased() == sc.rawValue
                        Button { design.background.scene = sc.rawValue; design.background.photo = nil } label: {
                            ZStack { if let p = sc.poster { Image(uiImage: p).resizable().scaledToFill() } }
                                .frame(width: 84, height: 56).clipShape(RoundedRectangle(cornerRadius: 12))
                                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(on ? Color.accentColor : K.outline, lineWidth: on ? 3 : 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            PhotosPicker(selection: $bgPick, matching: .images) {
                Label("Kendi fotoğrafın", systemImage: "photo").frame(maxWidth: .infinity, alignment: .leading).padding(14)
                    .background(K.surface, in: RoundedRectangle(cornerRadius: 14))
                    .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(design.background.photo != nil ? Color.accentColor : K.outline))
            }
            if design.background.photo != nil || design.background.scene != nil {
                Text("Karartma").font(.footnote).foregroundStyle(K.muted)
                Slider(value: $design.background.dim, in: 0...0.8)
            }
        }
    }
}
