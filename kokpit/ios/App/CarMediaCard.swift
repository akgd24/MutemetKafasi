import AVFoundation
import ImageIO
import PhotosUI
import SwiftUI
import UniformTypeIdentifiers

/// "Aracım" kartı: fotoğraf, GIF ya da kısa video seçilir; kartın içinde sessiz ve döngüde oynar.
struct CarMediaCard: View {
    @Environment(AppModel.self) private var model
    var scene: LiveScene? = nil
    var onPickScene: () -> Void = {}
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var selection: PhotosPickerItem?
    @State private var media = CarMediaStore.current()
    @State private var busy = false
    @State private var pulse = false
    @State private var failed = false

    var body: some View {
        let accent = model.accent.color
        ZStack(alignment: .bottom) {
            if busy {
                ProgressView().frame(maxWidth: .infinity, maxHeight: .infinity)
            } else if let media {
                Group {
                    switch media.kind {
                    case .video: LoopingVideoView(url: media.url, playing: !reduceMotion)
                    case .image: AnimatedImageView(url: media.url, animating: !reduceMotion)
                    }
                }
                .id(media.url)
                LinearGradient(colors: [.clear, Color(hex: 0x0A0C10).opacity(0.85)], startPoint: .top, endPoint: .bottom)
                    .frame(height: 110)
                HStack(spacing: 8) {
                    Text("ARACIM").font(.caption.weight(.medium)).tracking(1.4).foregroundStyle(Color(hex: 0xF2F4F7))
                    Spacer()
                    PhotosPicker(selection: $selection, matching: .any(of: [.images, .videos])) {
                        chip("Değiştir")
                    }
                    Button { CarMediaStore.clear(); self.media = nil } label: { chip("Kaldır") }
                }
                .padding(16)
            } else if let scene {
                SceneView(scene: scene, playing: !reduceMotion)
                LinearGradient(colors: [.clear, Color(hex: 0x0A0C10).opacity(0.85)], startPoint: .top, endPoint: .bottom)
                    .frame(height: 110)
                HStack(spacing: 8) {
                    VStack(alignment: .leading, spacing: 1) {
                        Text("SAHNE").font(.caption.weight(.medium)).tracking(1.4).foregroundStyle(Color(hex: 0xC9D0DA))
                        Text(scene.label).font(.system(size: 18, weight: .semibold)).foregroundStyle(Color(hex: 0xF2F4F7))
                    }
                    Spacer()
                    Button(action: onPickScene) { chip("Sahne") }
                    PhotosPicker(selection: $selection, matching: .any(of: [.images, .videos])) { chip("Kendi videon") }
                }
                .padding(16)
            } else {
                VStack(spacing: 6) {
                    PhotosPicker(selection: $selection, matching: .any(of: [.images, .videos])) {
                        VStack(spacing: 6) {
                            Image(systemName: "photo").font(.system(size: 26)).foregroundStyle(accent)
                                .frame(width: 64, height: 64)
                                .background(accent.opacity(pulse ? 0.28 : 0.10), in: Circle())
                                .padding(.bottom, 8)
                            Text("Aracını ekle").font(.system(size: 17, weight: .semibold)).foregroundStyle(K.text)
                            Text(failed ? "Dosya eklenemedi. 60 MB'tan küçük bir dosya seç."
                                        : "Fotoğraf, GIF ya da kısa video seç; burada döngüde oynar.")
                                .font(.footnote).foregroundStyle(K.muted).multilineTextAlignment(.center)
                        }
                    }
                    .buttonStyle(.plain)
                    Button(action: onPickScene) {
                        Text("ya da canlı sahne seç").font(.footnote.weight(.semibold)).foregroundStyle(accent)
                            .padding(.horizontal, 14).padding(.vertical, 8)
                            .background(accent.opacity(0.12), in: RoundedRectangle(cornerRadius: 12))
                    }
                    .buttonStyle(.plain)
                    .padding(.top, 8)
                }
                .padding(20)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .onAppear {
                    guard !reduceMotion else { return }
                    withAnimation(.easeInOut(duration: 1.6).repeatForever(autoreverses: true)) { pulse = true }
                }
            }
        }
        .aspectRatio(16 / 10, contentMode: .fit)
        .frame(maxWidth: .infinity)
        .background(K.surface)
        .clipShape(RoundedRectangle(cornerRadius: 28, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 28, style: .continuous).strokeBorder(K.outline, lineWidth: 1))
        .onChange(of: selection) { _, item in
            guard let item else { return }
            busy = true
            Task {
                let saved = await CarMediaStore.save(item)
                failed = saved == nil
                if let saved { media = saved }
                busy = false
                selection = nil
            }
        }
    }

    private func chip(_ text: LocalizedStringKey) -> some View {
        Text(text).font(.footnote.weight(.semibold)).foregroundStyle(Color(hex: 0xF2F4F7))
            .padding(.horizontal, 12).padding(.vertical, 7)
            .background(Color(hex: 0x0A0C10).opacity(0.6), in: RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color.white.opacity(0.25)))
    }
}

// MARK: - Depolama

enum CarMediaStore {
    enum Kind { case image, video }
    struct Media { let url: URL; let kind: Kind }

    private static let maxBytes = 60 * 1024 * 1024
    private static var dir: URL {
        let d = URL.applicationSupportDirectory.appending(path: "car_media", directoryHint: .isDirectory)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    static func current() -> Media? {
        guard let f = try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil).first
        else { return nil }
        return Media(url: f, kind: f.lastPathComponent.hasPrefix("video") ? .video : .image)
    }

    static func clear() {
        for f in (try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? [] {
            try? FileManager.default.removeItem(at: f)
        }
    }

    /// Seçilen öğeyi uygulamanın kendi klasörüne kopyalar (galeriden silinse de çalışır).
    static func save(_ item: PhotosPickerItem) async -> Media? {
        guard let data = try? await item.loadTransferable(type: Data.self), data.count <= maxBytes else { return nil }
        let isVideo = item.supportedContentTypes.contains { $0.conforms(to: .movie) }
        let ext = item.supportedContentTypes.first?.preferredFilenameExtension ?? (isVideo ? "mov" : "jpg")
        let url = dir.appending(path: "\(isVideo ? "video" : "image")-\(Int(Date.now.timeIntervalSince1970)).\(ext)")
        clear()
        do { try data.write(to: url) } catch { return nil }
        return Media(url: url, kind: isVideo ? .video : .image)
    }
}

// MARK: - GIF / hareketli görsel

struct AnimatedImageView: UIViewRepresentable {
    let url: URL
    let animating: Bool

    func makeUIView(context: Context) -> UIImageView {
        let v = UIImageView()
        v.contentMode = .scaleAspectFill
        v.clipsToBounds = true
        v.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)
        v.setContentCompressionResistancePriority(.defaultLow, for: .vertical)
        let url = url
        Task.detached(priority: .userInitiated) {
            let image = Self.load(url)
            await MainActor.run { v.image = image; animating ? v.startAnimating() : v.stopAnimating() }
        }
        return v
    }

    func updateUIView(_ v: UIImageView, context: Context) {
        animating ? v.startAnimating() : v.stopAnimating()
    }

    /// GIF/APNG/HEIC dizisini karelerine ayırır; tek kareliyse düz görsel döner.
    static func load(_ url: URL) -> UIImage? {
        guard let src = CGImageSourceCreateWithURL(url as CFURL, nil) else { return nil }
        let count = CGImageSourceGetCount(src)
        let opts: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceThumbnailMaxPixelSize: 1280,
            kCGImageSourceCreateThumbnailWithTransform: true,
        ]
        guard count > 1 else {
            return CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary).map(UIImage.init(cgImage:))
        }
        var frames: [UIImage] = []
        var duration = 0.0
        for i in 0..<min(count, 300) {
            guard let cg = CGImageSourceCreateThumbnailAtIndex(src, i, opts as CFDictionary) else { continue }
            frames.append(UIImage(cgImage: cg))
            let props = CGImageSourceCopyPropertiesAtIndex(src, i, nil) as? [CFString: Any]
            let gif = props?[kCGImagePropertyGIFDictionary] as? [CFString: Any]
            let png = props?[kCGImagePropertyPNGDictionary] as? [CFString: Any]
            let d = (gif?[kCGImagePropertyGIFUnclampedDelayTime] as? Double)
                ?? (gif?[kCGImagePropertyGIFDelayTime] as? Double)
                ?? (png?[kCGImagePropertyAPNGUnclampedDelayTime] as? Double)
                ?? 0.1
            duration += d < 0.02 ? 0.1 : d
        }
        return UIImage.animatedImage(with: frames, duration: duration)
    }
}

// MARK: - Video

struct LoopingVideoView: UIViewRepresentable {
    let url: URL
    let playing: Bool

    final class PlayerView: UIView {
        override class var layerClass: AnyClass { AVPlayerLayer.self }
        var playerLayer: AVPlayerLayer { layer as! AVPlayerLayer }
        var looper: AVPlayerLooper?
    }

    func makeUIView(context: Context) -> PlayerView {
        let v = PlayerView()
        let player = AVQueuePlayer()
        player.isMuted = true
        // Kullanıcının çaldığı müziği kesmesin.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, options: .mixWithOthers)
        v.looper = AVPlayerLooper(player: player, templateItem: AVPlayerItem(url: url))
        v.playerLayer.player = player
        v.playerLayer.videoGravity = .resizeAspectFill
        if playing { player.play() }
        return v
    }

    func updateUIView(_ v: PlayerView, context: Context) {
        playing ? v.playerLayer.player?.play() : v.playerLayer.player?.pause()
    }

    static func dismantleUIView(_ v: PlayerView, coordinator: ()) {
        v.playerLayer.player?.pause()
        v.looper = nil
    }
}
