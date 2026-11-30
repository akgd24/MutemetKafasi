package com.mutemetkafasi.kokpit.data

import android.content.Context
import android.net.Uri
import com.mutemetkafasi.kokpit.R

/**
 * Uygulamayla gelen canlı sahneler: gerçek video görüntüleri, kesintisiz döngü.
 * Hepsi Wikimedia Commons'tan, kamu malı (Public domain) veya CC0 lisanslı;
 * atıf zorunlu değil ama "Sahne kaynakları" bölümünde yine de gösteriliyor.
 */
enum class Scene(
    val rawRes: Int,
    val posterRes: Int,
    val labelRes: Int,
    val author: String,
    val license: String,
    val source: String,
) {
    FIRE(R.raw.scene_fire, R.drawable.poster_fire, R.string.scene_fire,
        "Mostafameraji", "CC0", "commons.wikimedia.org/wiki/File:Fire_آتش_10.ogv"),
    SKY(R.raw.scene_sky, R.drawable.poster_sky, R.string.scene_sky,
        "Extemporalist", "CC0", "commons.wikimedia.org/wiki/File:Timelapse_of_Clouds_over_Bellevue_Canyon.webm"),
    SUNSET(R.raw.scene_sunset, R.drawable.poster_sunset, R.string.scene_sunset,
        "National Park Service, Joshua Tree", "Public domain",
        "commons.wikimedia.org/wiki/File:Timelapse_Joshua_Tree_Clouds_and_Sunset_Near_West_Entrance.webm"),
    BIRDS(R.raw.scene_birds, R.drawable.poster_birds, R.string.scene_birds,
        "U.S. Fish and Wildlife Service, Pacific Region", "Public domain",
        "commons.wikimedia.org/wiki/File:Sooty_Tern_(Onychoprion_fuscatus)_or_‘ewa‘ewa_in_Hawaiian_language,_arrive_at_Midway_Atoll_National_Wildlife_Refuge_on_March_5,_2025.webm"),
    FISH(R.raw.scene_fish, R.drawable.poster_fish, R.string.scene_fish,
        "Chandroshni", "CC0", "commons.wikimedia.org/wiki/File:The_artificial_aquatic_ecosystem.webm"),
    AURORA(R.raw.scene_aurora, R.drawable.poster_aurora, R.string.scene_aurora,
        "Christer Olsen", "CC0", "commons.wikimedia.org/wiki/File:Time-lapse_of_Aurora_Borealis_in_Norway.webm");

    fun uri(context: Context): Uri = Uri.parse("android.resource://${context.packageName}/$rawRes")

    companion object {
        fun of(name: String?): Scene? = name?.let { n -> entries.firstOrNull { it.name == n } }
    }
}
