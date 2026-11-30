import SwiftUI

/// Uygulamayla gelen canlı sahneler: gerçek video, kesintisiz döngü.
/// Hepsi Wikimedia Commons'tan, kamu malı veya CC0 lisanslı.
enum LiveScene: String, CaseIterable, Identifiable {
    case fire, sky, sunset, birds, fish, aurora
    var id: String { rawValue }

    var label: LocalizedStringKey {
        switch self {
        case .fire: "Kamp ateşi"
        case .sky: "Gökyüzü"
        case .sunset: "Gün batımı"
        case .birds: "Kuş sürüsü"
        case .fish: "Akvaryum"
        case .aurora: "Kuzey ışıkları"
        }
    }

    var credit: String {
        switch self {
        case .fire: "Mostafameraji · CC0"
        case .sky: "Extemporalist · CC0"
        case .sunset: "National Park Service, Joshua Tree · Public domain"
        case .birds: "U.S. Fish and Wildlife Service, Pacific Region · Public domain"
        case .fish: "Chandroshni · CC0"
        case .aurora: "Christer Olsen · CC0"
        }
    }

    var videoURL: URL? { Bundle.main.url(forResource: "scene_\(rawValue)", withExtension: "mp4") }
    var poster: UIImage? {
        Bundle.main.path(forResource: "poster_\(rawValue)", ofType: "jpg").flatMap(UIImage.init(contentsOfFile:))
    }
}

/// Afiş karesinin üstünde döngüde oynayan sahne; video gelene kadar siyah ekran görünmez.
struct SceneView: View {
    let scene: LiveScene
    var playing = true

    var body: some View {
        ZStack {
            if let p = scene.poster {
                Image(uiImage: p).resizable().scaledToFill()
            }
            if let url = scene.videoURL {
                LoopingVideoView(url: url, playing: playing)
            }
        }
        .clipped()
    }
}
