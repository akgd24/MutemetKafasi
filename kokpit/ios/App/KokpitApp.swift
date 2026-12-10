import SwiftUI

@main
struct KokpitApp: App {
    @State private var model = AppModel()

    var body: some Scene {
        WindowGroup {
            TimelineView(.everyMinute) { ctx in
                TabView {
                    DashboardView().tabItem { Label("Pano", systemImage: "gauge.with.dots.needle.67percent") }
                    DesignsView().tabItem { Label("Widget", systemImage: "square.grid.2x2") }
                    ParkView().tabItem { Label("Park", systemImage: "parkingsign") }
                    GarageView().tabItem { Label("Garaj", systemImage: "car.2") }
                }
                .environment(model)
                .preferredColorScheme(model.colorScheme(at: ctx.date))
                .tint(model.accent.color)
                .onAppear { model.ensureDefaultCar() }
            }
        }
    }
}
