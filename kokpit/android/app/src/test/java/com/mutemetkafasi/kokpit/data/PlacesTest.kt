package com.mutemetkafasi.kokpit.data

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], application = android.app.Application::class)
class PlacesTest {

    @Test
    fun parsesGoogleMapsShare() {
        val p = PlaceParser.fromShare("Moda Sahili\nCaferağa, Moda Cd., 34710 Kadıköy/İstanbul\nhttps://maps.app.goo.gl/AbC123")!!
        assertEquals("Moda Sahili", p.name)
        assertTrue(p.address.startsWith("Caferağa"))
        assertEquals("https://maps.app.goo.gl/AbC123", p.url)
        assertNull(p.lat)
        // Kısa bağlantı çözülemezse ad + adres aramaya yedek olur
        assertTrue(p.query!!.contains("Moda Sahili"))
    }

    @Test
    fun parsesCoordinatesFromLinks() {
        val w = PlaceParser.fromShare("Waze'de buluşalım: https://waze.com/ul?ll=41.0082,28.9784&navigate=yes")!!
        assertEquals(41.0082, w.lat!!, 1e-6); assertEquals(28.9784, w.lon!!, 1e-6)
        val g = PlaceParser.fromShare("https://www.google.com/maps/place/Galata/@41.0256,28.9742,17z")!!
        assertEquals(41.0256, g.lat!!, 1e-6)
        val y = PlaceParser.fromShare("https://yandex.com.tr/maps/?ll=29.0255%2C40.9876&z=16")
        assertNotNull(y)

        val geo = PlaceParser.fromUri("geo:40.99,29.02?q=40.99,29.02(Kadıköy İskele)")!!
        assertEquals("Kadıköy İskele", geo.name); assertEquals(29.02, geo.lon!!, 1e-6)
        val q = PlaceParser.fromUri("geo:0,0?q=Bağdat+Caddesi+İstanbul")!!
        assertNull(q.lat); assertEquals("Bağdat Caddesi İstanbul", q.query)
        val nav = PlaceParser.fromUri("google.navigation:q=39.92,32.85")!!
        assertEquals(39.92, nav.lat!!, 1e-6)
        assertNull(PlaceParser.fromUri("geo:0,0"))
    }

    @Test
    fun mergesNavigationsAndVisits() {
        val t0 = 1_000_000L
        var (list, a) = PlaceLogic.withNavigation(emptyList(), Place(name = "Ofis", lat = 41.0, lon = 29.0), t0)
        // 60 m ötesi aynı yer sayılır
        val (l2, b) = PlaceLogic.withNavigation(list, Place(name = "Ofis girişi", lat = 41.0005, lon = 29.0), t0 + 1)
        assertEquals(1, l2.size); assertEquals(a.id, b.id); assertEquals(2, b.navCount)
        list = PlaceLogic.setWork(l2, b.id)
        // Yolculuk 300 m ötede bitti → hedefe varıldı
        assertEquals(b.id, PlaceLogic.arrivedAt(list, 41.0027, 29.0, t0)?.id)
        // Çok eski navigasyon eşleşmez
        assertNull(PlaceLogic.arrivedAt(list, 41.0027, 29.0, t0 + 3 * 3600_000))
        // Ziyaret: yeni yer, sonra aynı yere ikinci varış
        val (l3, v) = PlaceLogic.withVisit(list, 40.9, 29.1, "Market", "Ataşehir", t0 + 5)
        val (l4, v2) = PlaceLogic.withVisit(l3, 40.9003, 29.1, "", "", t0 + 6)
        assertEquals(v.id, v2.id); assertEquals(2, v2.visitCount); assertEquals(2, l4.size)
        // Hızlı liste: iş önce
        assertEquals(b.id, PlaceLogic.quick(l4, 3).first().id)
        // Gezilen yere sonradan navigasyon: kullanıcının adı geçerli olur
        val (_, named) = PlaceLogic.withNavigation(l4, Place(name = "Migros", lat = 40.9001, lon = 29.1), t0 + 7)
        assertEquals("Migros", named.name); assertEquals(PlaceSource.SEARCH, named.source)
    }

    @Test
    fun keepsPinnedWhenTrimming() {
        val many = (0 until 120).map { Place(name = "p$it", lat = it.toDouble() / 10, lon = 0.0, lastNavAt = it.toLong()) }
        val list = PlaceLogic.trim(PlaceLogic.setHome(many, many.first().id))
        assertEquals(PlaceLogic.MAX, list.size)
        assertTrue(list.any { it.home })
    }

    @Test
    fun jsonRoundTripAndIntents() {
        val p = Place(name = "Ev", address = "Moda", lat = 40.98, lon = 29.02, home = true, navCount = 3, source = PlaceSource.SHARED)
        assertEquals(p, Place.from(JSONObject(p.toJson().toString())))
        assertEquals("google.navigation:q=40.98,29.02", Navigator.intent(NavApp.GOOGLE, p).dataString)
        assertTrue(Navigator.intent(NavApp.WAZE, p).dataString!!.contains("ll=40.98,29.02"))
        assertTrue(Navigator.intent(NavApp.YANDEX, p).dataString!!.contains("lat_to=40.98"))
        val q = Place(name = "Kızılay", query = "Kızılay Ankara")
        assertEquals("geo:0,0?q=K%C4%B1z%C4%B1lay%20Ankara", Navigator.carUri(q).toString())
        val tr = TripRecord(startedAt = 1, endedAt = 2, distanceMeters = 500.0, durationMs = 1, maxSpeedMs = 1f, points = emptyList(), dest = "Ofis")
        assertEquals("Ofis", TripRecord.from(tr.toJson()).dest)
    }
}
