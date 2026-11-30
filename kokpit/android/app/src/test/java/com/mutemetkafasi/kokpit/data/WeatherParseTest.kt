package com.mutemetkafasi.kokpit.data

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Test
import java.util.Locale

class WeatherParseTest {
    // Open-Meteo yanıt biçimi (https://open-meteo.com/en/docs) — kısaltılmış örnek.
    private val sample = """
    {
      "current": {"time": "2026-11-30T14:45", "temperature_2m": 12.4, "apparent_temperature": 10.1,
                  "relative_humidity_2m": 71, "weather_code": 2, "wind_speed_10m": 14.8, "is_day": 1},
      "hourly": {
        "time": ["2026-11-30T13:00","2026-11-30T14:00","2026-11-30T15:00","2026-11-30T16:00",
                 "2026-11-30T17:00","2026-11-30T18:00","2026-11-30T19:00","2026-11-30T20:00"],
        "temperature_2m": [11.0, 12.0, 12.6, 12.1, 11.2, 10.0, 9.1, 8.4],
        "weather_code": [3, 2, 2, 61, 61, 3, 0, 0]
      },
      "daily": {"temperature_2m_max": [13.9], "temperature_2m_min": [7.2],
                "sunrise": ["2026-11-30T07:11"], "sunset": ["2026-11-30T16:39"]}
    }
    """.trimIndent()

    @Test
    fun parsesCurrentDailyAndNextSixHours() {
        val w = WeatherApi.parse(JSONObject(sample), "Kadıköy", imperial = false)
        assertEquals(12.4, w.temp, 0.001)
        assertEquals(Sky.PARTLY, w.sky)
        assertEquals("07:11", w.sunrise)
        assertEquals("16:39", w.sunset)
        assertEquals(listOf(15, 16, 17, 18, 19, 20), w.hours.map { it.hour })
        assertEquals(Sky.RAIN, Sky.fromWmo(w.hours[1].code))
    }

    @Test
    fun snapshotSurvivesJsonRoundTrip() {
        val w = WeatherApi.parse(JSONObject(sample), "Kadıköy", imperial = true)
        val back = WeatherSnapshot.fromJson(w.toJson())
        assertNotNull(back)
        assertEquals(w, back)
    }

    @Test
    fun formatsUnitsAndHeadings() {
        Locale.setDefault(Locale.forLanguageTag("tr-TR"))
        assertEquals(100, Fmt.speed(27.78f, imperial = false))
        assertEquals(62, Fmt.speed(27.78f, imperial = true))
        assertEquals("km/sa", Fmt.speedUnit(false))
        assertEquals("1,5", Fmt.distance(1500.0, false))
        assertEquals("42", Fmt.distance(42_000.0, false))
        assertEquals("1:05", Fmt.duration(65 * 60_000L))
        assertEquals("KD", Fmt.compass(44f))
        assertEquals("K", Fmt.compass(359f))
        Locale.setDefault(Locale.US)
        assertEquals("km/h", Fmt.speedUnit(false))
        assertEquals("SW", Fmt.compass(225f))
    }

    @Test
    fun parsesElm327Responses() {
        assertEquals(1726, Elm.parseRpm("41 0C 1A F8 \r\r"))
        assertEquals(1726, Elm.parseRpm("410C1AF8"))
        assertEquals(85, Elm.parseSpeed("41 0D 55"))
        assertEquals(null, Elm.parseRpm("NO DATA"))
        assertEquals(null, Elm.parseSpeed("SEARCHING...\rUNABLE TO CONNECT"))
        // Bazı adaptörler önce "SEARCHING..." yazar, sonra yanıtı verir.
        assertEquals(3000, Elm.parseRpm("SEARCHING...\r41 0C 2E E0"))
    }
}
