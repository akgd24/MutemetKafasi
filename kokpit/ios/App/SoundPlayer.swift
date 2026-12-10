import AVFoundation
import SwiftUI

/// Kokpit için sentezlenmiş, telifsiz sesler (App/Sounds/snd_*.m4a).
enum BuiltinSound: String, CaseIterable, Identifiable {
    case ignition, chime, warp, cockpit, arcade, goodbye
    var id: String { rawValue }
    var label: LocalizedStringKey {
        switch self {
        case .ignition: "Kontak"
        case .chime: "Karşılama çanı"
        case .warp: "Warp"
        case .cockpit: "Kokpit ikazı"
        case .arcade: "Arcade"
        case .goodbye: "Hoşça kal"
        }
    }
    var url: URL? { Bundle.main.url(forResource: "snd_\(rawValue)", withExtension: "m4a") }
}

/// Ses seçimlerini çalar; CarPlay bağlıysa ses aracın hoparlöründen gelir.
@MainActor
enum SoundPlayer {
    private static var player: AVAudioPlayer?
    private static let speech = AVSpeechSynthesizer()

    static func play(_ choice: SoundChoice) {
        stop()
        try? AVAudioSession.sharedInstance().setCategory(.playback, options: [.duckOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        switch choice {
        case .none: break
        case .builtin(let id):
            if let url = BuiltinSound(rawValue: id)?.url { start(url) }
        case .custom(let file, _):
            start(SharedStore.folder.appending(path: file))
        case .speech(let text):
            guard !text.isEmpty else { return }
            let u = AVSpeechUtterance(string: text)
            u.voice = AVSpeechSynthesisVoice(language: "tr-TR") ?? AVSpeechSynthesisVoice(language: Locale.current.identifier)
            speech.speak(u)
        }
    }

    private static func start(_ url: URL) {
        player = try? AVAudioPlayer(contentsOf: url)
        player?.play()
    }

    static func stop() {
        player?.stop(); player = nil
        speech.stopSpeaking(at: .immediate)
    }

    /// Seçilen ses dosyasını paylaşılan klasöre kopyalar (en fazla 5 MB).
    static func importFile(_ url: URL) -> SoundChoice? {
        let ok = url.startAccessingSecurityScopedResource()
        defer { if ok { url.stopAccessingSecurityScopedResource() } }
        guard let data = try? Data(contentsOf: url), data.count <= 5 * 1024 * 1024 else { return nil }
        let name = "sound-\(Int(Date.now.timeIntervalSince1970)).\(url.pathExtension.isEmpty ? "m4a" : url.pathExtension)"
        guard (try? data.write(to: SharedStore.folder.appending(path: name))) != nil else { return nil }
        return .custom(file: name, name: url.lastPathComponent)
    }
}
