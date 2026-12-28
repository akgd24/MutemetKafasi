import XCTest

/// Ekrana dokunarak: ilk açılış, bildirim izni, uygulama kapalıyken gelen gerçek bildirim.
final class ArayuzSinama: XCTestCase {
    private let ana = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    private func resim(_ ad: String) { if let k = ProcessInfo.processInfo.environment["CIKTI"] { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: k).appendingPathComponent("\(ad).png")) } }

    func testBildirim() {
        continueAfterFailure = false; let u = XCUIApplication(); u.launch()
        let basla = u.webViews.buttons["Başla"]; XCTAssertTrue(basla.waitForExistence(timeout: 60)); resim("1-giris"); basla.tap()
        let izin = ana.alerts.buttons.matching(NSPredicate(format: "label IN {'Allow', 'İzin Ver'}")).firstMatch; XCTAssertTrue(izin.waitForExistence(timeout: 30), "izin penceresi gelmedi"); resim("izin"); izin.tap()
        let menu = u.webViews.links["Bildirimler"]; XCTAssertTrue(menu.waitForExistence(timeout: 15)); menu.tap()
        let deneme = u.webViews.buttons["Deneme bildirimi gönder"]; XCTAssertTrue(deneme.waitForExistence(timeout: 15)); deneme.tap(); sleep(1)
        XCUIDevice.shared.press(.home); let b = ana.staticTexts["Deneme bildirimi"].firstMatch; let serit = ana.otherElements["NotificationShortLookView"].firstMatch
        let son = Date().addingTimeInterval(25); while Date() < son, !b.exists, !serit.exists { usleep(200_000) }
        resim("6-iphone-bildirimi"); XCTAssertTrue(b.exists || serit.exists, "bildirim gelmedi"); (serit.exists ? serit : b).tap()
        XCTAssertTrue(u.wait(for: .runningForeground, timeout: 15)); u.terminate(); u.launch(); XCTAssertTrue(menu.waitForExistence(timeout: 30), "yeniden açılınca kayıtlar yok"); resim("masa-bos")
    }
}
