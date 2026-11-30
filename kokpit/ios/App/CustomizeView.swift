import SwiftUI

/// Görünüm, vurgu rengi, canlı sahne, arka plan ve birimler.
struct CustomizeView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        @Bindable var model = model
        NavigationStack {
            ScrollView {
                VStack(spacing: 12) {
                    KCard {
                        SectionLabel("Görünüm")
                        Picker("Görünüm", selection: $model.theme) {
                            ForEach(ThemeMode.allCases) { Text($0.label).tag($0) }
                        }
                        .pickerStyle(.segmented).padding(.top, 12)
                        Text("Otomatik: gün doğumunda gündüz, gün batımında gece görünümüne geçer; tıpkı far sensörlü bir gösterge paneli gibi.")
                            .font(.footnote).foregroundStyle(K.muted).padding(.top, 10)
                    }

                    KCard {
                        SectionLabel("Vurgu rengi")
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 4), spacing: 14) {
                            ForEach(Accent.allCases) { a in
                                Button { model.accent = a } label: {
                                    VStack(spacing: 6) {
                                        Circle().fill(a.color).frame(width: 34, height: 34).padding(5)
                                            .overlay(Circle().strokeBorder(a == model.accent ? a.color : .clear, lineWidth: 2))
                                        Text(a.label).font(.caption)
                                            .foregroundStyle(a == model.accent ? K.text : K.muted)
                                    }
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.top, 12)
                    }

                    KCard {
                        SectionLabel("Canlı sahne")
                        Text("Gerçek video görüntüleri, kesintisiz döngüde. Üstteki kartta ya da tüm ekranın arka planında oynar.")
                            .font(.footnote).foregroundStyle(K.muted).padding(.top, 4)
                        LazyVGrid(columns: [GridItem(.flexible(), spacing: 10), GridItem(.flexible(), spacing: 10)], spacing: 12) {
                            SceneTile(scene: nil, selected: model.scene == nil) { model.scene = nil }
                            ForEach(LiveScene.allCases) { sc in
                                SceneTile(scene: sc, selected: model.scene == sc) { model.scene = sc }
                            }
                        }
                        .padding(.top, 14)
                    }

                    KCard {
                        SectionLabel("Arka plan")
                        Toggle(isOn: $model.sceneBackground) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Sahneyi arka planda oynat").foregroundStyle(model.scene == nil ? K.faint : K.text)
                                Text(model.scene == nil ? "Önce yukarıdan bir sahne seç." : "Kartlar yarı saydam olur, sahne arkada akar.")
                                    .font(.footnote).foregroundStyle(K.muted)
                            }
                        }
                        .disabled(model.scene == nil)
                        .padding(.top, 10)
                        if model.sceneBackground && model.scene != nil {
                            HStack {
                                Text("Karartma")
                                Spacer()
                                Text(model.sceneDim, format: .percent.precision(.fractionLength(0)))
                                    .monospacedDigit().foregroundStyle(K.muted)
                            }
                            .padding(.top, 14)
                            Slider(value: $model.sceneDim, in: 0.2...0.85)
                        }
                    }

                    KCard {
                        SectionLabel("Birimler")
                        Picker("Birimler", selection: $model.imperial) {
                            Text("Metrik (km, °C)").tag(false)
                            Text("İmperyal (mi, °F)").tag(true)
                        }
                        .pickerStyle(.segmented).padding(.top, 12)
                    }

                    VStack(alignment: .leading, spacing: 4) {
                        Text("SAHNE KAYNAKLARI").font(.caption.weight(.medium)).tracking(1.4).foregroundStyle(K.faint)
                        ForEach(LiveScene.allCases) { sc in
                            (Text(sc.label) + Text(": \(sc.credit) · Wikimedia Commons"))
                                .font(.caption2).foregroundStyle(K.faint)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(8)
                }
                .padding(.horizontal, 16).padding(.bottom, 32)
            }
            .background(K.bg.ignoresSafeArea())
            .navigationTitle("Kişiselleştir")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) { Button("Bitti") { dismiss() } }
            }
        }
    }
}

/// Seçili sahne canlı oynar; diğerleri afiş karesini gösterir (pil ve bellek için).
private struct SceneTile: View {
    @Environment(AppModel.self) private var model
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    let scene: LiveScene?
    let selected: Bool
    let action: () -> Void

    var body: some View {
        let accent = model.accent.color
        Button(action: action) {
            VStack(alignment: .leading, spacing: 6) {
                ZStack(alignment: .topTrailing) {
                    ZStack {
                        K.surfaceHi
                        if let scene {
                            if selected { SceneView(scene: scene, playing: !reduceMotion) }
                            else if let p = scene.poster { Image(uiImage: p).resizable().scaledToFill() }
                        } else {
                            Text("Sahne yok").font(.subheadline).foregroundStyle(K.muted)
                        }
                    }
                    .aspectRatio(16 / 10, contentMode: .fit)
                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .strokeBorder(selected ? accent : K.outline, lineWidth: selected ? 2 : 1)
                    )
                    if selected {
                        Image(systemName: "checkmark").font(.caption.weight(.bold)).foregroundStyle(K.onAccent)
                            .frame(width: 22, height: 22).background(accent, in: Circle()).padding(8)
                    }
                }
                Text(scene?.label ?? "Yok").font(.footnote.weight(selected ? .semibold : .regular))
                    .foregroundStyle(selected ? K.text : K.muted)
            }
        }
        .buttonStyle(.plain)
    }
}
