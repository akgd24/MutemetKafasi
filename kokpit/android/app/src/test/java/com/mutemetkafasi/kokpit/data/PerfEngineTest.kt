package com.mutemetkafasi.kokpit.data

import android.location.Location
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36], application = android.app.Application::class)
class PerfEngineTest {
    private var lat = 41.0

    /** t sn anında, v km/sa hızda, bir önceki okumadan d metre ileride bir GPS okuması. */
    private fun fix(t: Double, kmh: Double, meters: Double = 0.0): Location = Location("gps").apply {
        lat += meters / 111_320.0
        latitude = lat; longitude = 29.0
        speed = (kmh / 3.6).toFloat()
        elapsedRealtimeNanos = (t * 1e9).toLong()
        accuracy = 5f
    }

    @Test
    fun zeroTo100WithOneHertzGps() {
        // Sabit ivme: 0 → 100 km/sa tam 8,0 sn'de; GPS saniyede bir ve 0,4 sn kaymalı okur.
        PerfEngine.select(PerfTest.ZERO_100); PerfEngine.arm()
        val a = 100.0 / 8.0
        var result: PerfResult? = null
        assertNull(PerfEngine.onFix(fix(0.0, 0.0), "Test"))
        var t = 0.4
        while (t < 12 && result == null) {
            result = PerfEngine.onFix(fix(t, a * t, 20.0), "Test")
            t += 1.0
        }
        assertNotNull(result)
        // Kalkış 2 km/sa'dan sayıldığı için beklenen süre 8,0 − 2/12,5 = 7,84 sn
        assertEquals(7.84, result!!.seconds, 0.02)
    }

    @Test
    fun braking100To0Distance() {
        PerfEngine.select(PerfTest.BRAKE_100_0); PerfEngine.arm()
        // 110'dan 100'e iner, sonra 8 m/s² ile durur. 100 km/sa = 27,78 m/s → teorik mesafe v²/2a = 48,2 m
        PerfEngine.onFix(fix(0.0, 110.0), null)
        val v0 = 27.78; val dec = 8.0
        var t = 0.0; var result: PerfResult? = null
        var prevS = 0.0
        // 100'ü t=0,5 sn'de geçecek şekilde zamanlama
        PerfEngine.onFix(fix(0.0, 104.0, 15.0), null)
        while (result == null && t < 6) {
            t += 0.5
            val tt = t - 0.5
            val v = maxOf(0.0, v0 - dec * tt)
            val s = if (v > 0) v0 * tt - dec * tt * tt / 2 else v0 * v0 / (2 * dec)
            result = PerfEngine.onFix(fix(t, v * 3.6, s - prevS), null)
            prevS = s
        }
        assertNotNull(result)
        assertEquals(48.2, result!!.meters!!, 3.0)
    }

    @Test
    fun scorePenalisesHarshEvents() {
        val base = TripRecord(startedAt = 0, endedAt = 1, distanceMeters = 20_000.0, durationMs = 20 * 60_000L, maxSpeedMs = 25f, points = emptyList())
        assertEquals(100, base.score)
        val rough = base.copy(harshAccel = 3, harshBrake = 2)
        assertEquals(100 - (3 * 4 + 2 * 6) / 2, rough.score)
    }
}
