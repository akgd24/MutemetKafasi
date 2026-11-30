import SwiftUI

@main
struct KokpitApp: App {
    @State private var model = AppModel()

    var body: some Scene {
        WindowGroup {
            TimelineView(.everyMinute) { ctx in
                DashboardView()
                    .environment(model)
                    .preferredColorScheme(model.colorScheme(at: ctx.date))
                    .tint(model.accent.color)
            }
        }
    }
}
