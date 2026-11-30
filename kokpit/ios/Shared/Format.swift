import Foundation

enum Fmt {
    private static var tr: Bool { Locale.current.language.languageCode?.identifier == "tr" }

    static func speed(_ ms: Double, imperial: Bool) -> Int { Int((imperial ? ms * 2.23694 : ms * 3.6).rounded()) }
    static func speedUnit(_ imperial: Bool) -> String { imperial ? "mph" : (tr ? "km/sa" : "km/h") }
    static func distance(_ m: Double, imperial: Bool) -> String {
        let v = imperial ? m / 1609.344 : m / 1000
        return v < 10 ? v.formatted(.number.precision(.fractionLength(1))) : "\(Int(v.rounded()))"
    }
    static func distanceUnit(_ imperial: Bool) -> String { imperial ? "mi" : "km" }
    static func temp(_ t: Double) -> String { "\(Int(t.rounded()))°" }
    static func duration(_ s: TimeInterval) -> String {
        let total = Int(s) / 60
        return total >= 60 ? String(format: "%d:%02d", total / 60, total % 60) : (tr ? "\(total) dk" : "\(total) min")
    }
    static func compass(_ course: Double?) -> String {
        guard let c = course, c >= 0 else { return "—" }
        let dirs = tr ? ["K", "KD", "D", "GD", "G", "GB", "B", "KB"] : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
        return dirs[Int((c / 45).rounded()) % 8]
    }
}
