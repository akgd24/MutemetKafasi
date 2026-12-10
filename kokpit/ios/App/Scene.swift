import SwiftUI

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
