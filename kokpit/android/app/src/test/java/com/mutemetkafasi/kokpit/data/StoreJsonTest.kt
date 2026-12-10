package com.mutemetkafasi.kokpit.data

import com.mutemetkafasi.kokpit.design.Templates
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Test

class StoreJsonTest {
    @Test
    fun garageRoundTrip() {
        val g = Garage(
            listOf(
                CarProfile(name = "Clio", plate = "34 ABC 123", carBtAddress = "AA:BB", carBtName = "MEDIA-NAV",
                    startSound = SoundChoice.Speech("Hoş geldin"), stopSound = SoundChoice.Builtin("goodbye")),
                CarProfile(name = "Motor", startSound = SoundChoice.Custom("/x/y.m4a", "korna.m4a"), autoPark = false),
            ),
            activeId = null,
        )
        val back = GarageStore.parse(GarageStore.serialize(g.copy(activeId = g.cars[1].id)))
        assertNotNull(back)
        assertEquals(g.cars, back!!.cars)
        assertEquals("Motor", back.active?.name)
    }

    @Test
    fun designsAndTemplatesRoundTrip() {
        val designs = Templates.all.map { it.build() }
        val s = DesignStore.State(designs, designs[3].id)
        val back = DesignStore.parse(DesignStore.serialize(s))!!
        assertEquals(designs, back.designs)
        assertEquals(designs[3].id, back.active?.id)
    }

    @Test
    fun parkSpotRoundTrip() {
        val p = ParkSpot(41.0, 29.0, 8f, 123L, "id", "Clio", "B2 kat", "Kadıköy", auto = true)
        assertEquals(p, ParkSpot.from(p.toJson()))
    }
}
