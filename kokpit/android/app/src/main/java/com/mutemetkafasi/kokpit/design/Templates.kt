package com.mutemetkafasi.kokpit.design

import com.mutemetkafasi.kokpit.data.ElementType
import com.mutemetkafasi.kokpit.data.WBackground
import com.mutemetkafasi.kokpit.data.WElement
import com.mutemetkafasi.kokpit.data.WidgetDesign
import java.time.LocalDate
import java.time.MonthDay

/** Şablon kategorileri. */
enum class TemplateGroup { VEHICLE, CLOCK, COUNTDOWN, HOLIDAY, PHOTO }

class WidgetTemplate(val group: TemplateGroup, val nameRes: Int, val build: () -> WidgetDesign)

/**
 * Hazır şablonlar. Seçilen şablon kopyalanır; kullanıcı her şeyini değiştirebilir.
 * Bayramlar tarihi her yıl aynı olan günlerden seçildi (dini bayramların tarihi her yıl değiştiği için
 * kullanıcının kendi tarihini girdiği "Geri sayım" şablonu önerilir).
 */
object Templates {
    private const val WHITE = 0xFFFFFFFF.toInt()
    private const val GOLD = 0xFFFFD27A.toInt()
    private const val AMBER = 0xFFFFB547.toInt()

    private fun nextDay(md: MonthDay): Long {
        val today = LocalDate.now()
        var d = md.atYear(today.year)
        if (d.isBefore(today)) d = d.plusYears(1)
        return d.toEpochDay()
    }

    private fun el(t: ElementType, x: Float, y: Float, size: Float, color: Int = WHITE, font: Int = 0, text: String = "",
                   day: Long? = null, yearly: Boolean = false) =
        WElement(type = t, x = x, y = y, size = size, color = color, font = font, text = text, targetDay = day, yearly = yearly)

    val all: List<WidgetTemplate> = listOf(
        WidgetTemplate(TemplateGroup.VEHICLE, com.mutemetkafasi.kokpit.R.string.tpl_my_car) {
            WidgetDesign(name = "Aracım", background = WBackground(gradient = 0), elements = listOf(
                el(ElementType.TEXT, 0.27f, 0.13f, 0.07f, text = "Aracım"),
                el(ElementType.CLOCK, 0.72f, 0.14f, 0.10f, font = 2),
                el(ElementType.LOCATION, 0.72f, 0.26f, 0.045f, color = 0xFFC9D0DA.toInt()),
                el(ElementType.VEHICLE, 0.5f, 0.60f, 0.34f),
                el(ElementType.PLATE, 0.5f, 0.88f, 0.09f),
            ))
        },
        WidgetTemplate(TemplateGroup.VEHICLE, com.mutemetkafasi.kokpit.R.string.tpl_night_drive) {
            WidgetDesign(name = "Gece sürüşü", background = WBackground(scene = "AURORA", dim = 0.35f), elements = listOf(
                el(ElementType.CLOCK, 0.5f, 0.18f, 0.16f, font = 3),
                el(ElementType.DATE, 0.5f, 0.32f, 0.045f, color = 0xFFC9D0DA.toInt()),
                el(ElementType.VEHICLE, 0.5f, 0.70f, 0.32f),
            ))
        },
        WidgetTemplate(TemplateGroup.CLOCK, com.mutemetkafasi.kokpit.R.string.tpl_big_clock) {
            WidgetDesign(name = "Büyük saat", background = WBackground(scene = "SUNSET", dim = 0.3f), elements = listOf(
                el(ElementType.CLOCK, 0.5f, 0.45f, 0.24f, font = 2),
                el(ElementType.DATE, 0.5f, 0.66f, 0.055f),
            ))
        },
        WidgetTemplate(TemplateGroup.CLOCK, com.mutemetkafasi.kokpit.R.string.tpl_weather) {
            WidgetDesign(name = "Hava", background = WBackground(scene = "SKY", dim = 0.2f), elements = listOf(
                el(ElementType.LOCATION, 0.5f, 0.2f, 0.055f),
                el(ElementType.WEATHER, 0.5f, 0.46f, 0.2f),
                el(ElementType.CLOCK, 0.5f, 0.76f, 0.09f, font = 3),
            ))
        },
        WidgetTemplate(TemplateGroup.CLOCK, com.mutemetkafasi.kokpit.R.string.tpl_minimal) {
            WidgetDesign(name = "Sade", background = WBackground(gradient = 4), elements = listOf(
                el(ElementType.CLOCK, 0.5f, 0.42f, 0.2f, color = AMBER, font = 0),
                el(ElementType.DATE, 0.5f, 0.62f, 0.05f, color = 0xFF8A93A3.toInt()),
            ))
        },
        WidgetTemplate(TemplateGroup.COUNTDOWN, com.mutemetkafasi.kokpit.R.string.tpl_countdown) {
            WidgetDesign(name = "Geri sayım", background = WBackground(gradient = 1), elements = listOf(
                el(ElementType.TEXT, 0.5f, 0.2f, 0.07f, text = "Tatile"),
                el(ElementType.COUNTDOWN, 0.5f, 0.52f, 0.24f, day = LocalDate.now().plusDays(42).toEpochDay()),
                el(ElementType.STICKER, 0.84f, 0.84f, 0.1f, text = "🏖️"),
            ))
        },
        WidgetTemplate(TemplateGroup.COUNTDOWN, com.mutemetkafasi.kokpit.R.string.tpl_anniversary) {
            WidgetDesign(name = "Yıl dönümü", background = WBackground(gradient = 6), elements = listOf(
                el(ElementType.TEXT, 0.5f, 0.2f, 0.075f, color = 0xFFFFC2CF.toInt(), font = 1, text = "Birlikte"),
                el(ElementType.COUNTDOWN, 0.5f, 0.52f, 0.22f, font = 1, text = "gündür",
                    day = LocalDate.now().minusDays(499).toEpochDay()),
                el(ElementType.STICKER, 0.16f, 0.84f, 0.09f, text = "💞"),
            ))
        },
        WidgetTemplate(TemplateGroup.HOLIDAY, com.mutemetkafasi.kokpit.R.string.tpl_new_year) {
            WidgetDesign(name = "Yılbaşı", background = WBackground(gradient = 0), elements = listOf(
                el(ElementType.TEXT, 0.5f, 0.17f, 0.06f, color = GOLD, font = 1, text = "Yeni yıla"),
                el(ElementType.COUNTDOWN, 0.5f, 0.48f, 0.24f, color = GOLD, day = nextDay(MonthDay.of(1, 1)), yearly = true),
                el(ElementType.STICKER, 0.18f, 0.82f, 0.1f, text = "🎄"),
                el(ElementType.STICKER, 0.82f, 0.82f, 0.1f, text = "✨"),
            ))
        },
        WidgetTemplate(TemplateGroup.HOLIDAY, com.mutemetkafasi.kokpit.R.string.tpl_republic_day) {
            WidgetDesign(name = "29 Ekim", background = WBackground(gradient = 6), elements = listOf(
                el(ElementType.STICKER, 0.5f, 0.2f, 0.12f, text = "🇹🇷"),
                el(ElementType.TEXT, 0.5f, 0.4f, 0.065f, font = 1, text = "Cumhuriyet Bayramı"),
                el(ElementType.COUNTDOWN, 0.5f, 0.66f, 0.18f, day = nextDay(MonthDay.of(10, 29)), yearly = true),
            ))
        },
        WidgetTemplate(TemplateGroup.HOLIDAY, com.mutemetkafasi.kokpit.R.string.tpl_childrens_day) {
            WidgetDesign(name = "23 Nisan", background = WBackground(gradient = 2), elements = listOf(
                el(ElementType.STICKER, 0.5f, 0.2f, 0.12f, text = "🎈"),
                el(ElementType.TEXT, 0.5f, 0.4f, 0.055f, font = 1, text = "Ulusal Egemenlik ve Çocuk Bayramı"),
                el(ElementType.COUNTDOWN, 0.5f, 0.66f, 0.18f, day = nextDay(MonthDay.of(4, 23)), yearly = true),
            ))
        },
        WidgetTemplate(TemplateGroup.HOLIDAY, com.mutemetkafasi.kokpit.R.string.tpl_valentine) {
            WidgetDesign(name = "14 Şubat", background = WBackground(gradient = 6), elements = listOf(
                el(ElementType.STICKER, 0.5f, 0.2f, 0.12f, text = "❤️"),
                el(ElementType.TEXT, 0.5f, 0.4f, 0.07f, font = 1, text = "Sevgililer Günü"),
                el(ElementType.COUNTDOWN, 0.5f, 0.66f, 0.18f, font = 1, day = nextDay(MonthDay.of(2, 14)), yearly = true),
            ))
        },
        WidgetTemplate(TemplateGroup.PHOTO, com.mutemetkafasi.kokpit.R.string.tpl_photo) {
            WidgetDesign(name = "Fotoğraf", background = WBackground(scene = "FIRE", dim = 0.15f), elements = listOf(
                el(ElementType.CLOCK, 0.25f, 0.12f, 0.08f, font = 0),
                el(ElementType.TEXT, 0.5f, 0.88f, 0.06f, font = 1, text = "İyi yolculuklar"),
            ))
        },
    )
}
