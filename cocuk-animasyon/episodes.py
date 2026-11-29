"""Bulut ve Arkadaşları - 10 bölümün senaryoları.

Karakterler: Bulut (2 yaşında), Anne, Baba, Tavşan Zıpzıp, Ayıcık Pofuduk.
"""
from engine import Episode, P, row
from kit import (intro, outro, color_lesson, color_quiz, color_song, count_scene, number_intro,
                 song, howmany, tr_cap, SAYI, SAYI_B, RENK, HOME_CAST, ALL5)

BED = dict(kind="battaniye", x=330, y=440, s=330, c="#7fd1c3", id="bed", bob=0, silent=True)
TUCKED = {"x": 330, "y": 520, "s": 0.85}
POTTY = dict(kind="lazimlik", x=560, y=662, s=130, c="#5fc4ff", id="potty", layer="back", bob=0, silent=True)
STEP_COL = "#2f7de1"


def potty_steps(ep, teacher="anne", learner="bulut", extra_cast=None):
    """Lazımlık adımları: her adım ekranda numarayla gösterilir."""
    cast = {learner: 560, teacher: 900}
    cast.update(extra_cast or {})
    s = ep.shot("banyo", cast=cast, music="playful")
    s.say(teacher, "Lazımlığa gitmenin adımlarını birlikte öğrenelim!", act="wave", show=dict(POTTY), label=("ADIMLAR", "#ff6fb1"))
    s.say(teacher, "Bir: Çişin gelince söyle. Anne, çişim geldi!", label=("1", STEP_COL), act="talk", sfx="ding")
    s.say(learner, "Anne, çişim geldi!", act="wave")
    s.say(teacher, "İki: Şortunu aşağı indir.", label=("2", STEP_COL), sfx="ding")
    s.say(learner, "İndirdim!", act="pump")
    s.say(teacher, "Üç: Lazımlığa otur.", label=("3", STEP_COL), sfx="ding", acts={learner: "sit"})
    s.say(learner, "Oturdum!", act="sit_talk")
    s.say(teacher, "Dört: Çişini yap. Acele yok, bekleyebilirsin.", label=("4", STEP_COL), sfx="ding", acts={learner: "sit"})
    s.wait(2.0, acts={learner: "sit"}, sfx="water")
    s.say(learner, "Şırıl şırıl! Yaptım!", act="sit_talk", sfx="sparkle")
    s.say(teacher, "Beş: Kalk ve şortunu yukarı çek.", label=("5", STEP_COL), sfx="ding")
    s.say(teacher, "Altı: Ellerini yıka! Sabunla, köpük köpük!", label=("6", STEP_COL), sfx="ding",
          move={learner: 200}, show=P("kopuk", 200, 440, 160, None, id="bub", silent=True))
    s.say(learner, "Köpük köpük, tertemiz!", act="wash", sfx="water")
    s.say(teacher, "Aferin! Bütün adımları yaptın!", act="clap", fx="confetti", sfx="tada", hide=["bub"], label=("", None))
    return s


# =====================================================================  1
def ep1():
    """Kayıp kırmızı balon: renkler bir macera içinde öğrenilir."""
    ep = Episode(1, "Kırmızı Balon Nerede?", "kirmizi-balon-nerede")
    intro(ep)

    # --- Sabah, salon
    s = ep.shot("salon", cast={"bulut": 640, "anne": 300}, music="bedf")
    s.say("bulut", "Anne! Anne! Bugün bahçede oynayabilir miyiz?", act="jump")
    s.say("anne", "Tabii ki! Ama önce bir sürprizimiz var.", act="talk")
    s.say("bulut", "Sürpriz mi? Ne sürprizi?", act="think", emo={"bulut": "surprised"})
    s.say("anne", "Babana sor bakalım!", act="point_r")
    s = ep.shot("salon", cast={"bulut": 640, "anne": 300, "baba": {"x": 980, "enter": "r"}}, music="bedf")
    s.say("baba", "Tadaa! Üç tane balon!", act="cheer", sfx="tada",
          show=[P("balon", 1090, 190, 105, "kirmizi", id="r"), P("balon", 1170, 150, 105, "mavi", id="m"),
                P("balon", 1240, 195, 105, "sari", id="y")])
    s.say("bulut", "Vay be! Ne kadar güzel!", act="jump", emo={"bulut": "surprised"})
    s.say("baba", "Bu kırmızı balon.", hl=["r"], label=("KIRMIZI", "kirmizi"))
    s.say("baba", "Bu mavi balon.", hl=["m"], label=("MAVİ", "mavi"))
    s.say("baba", "Bu da sarı balon.", hl=["y"], label=("SARI", "sari"))
    s.say("bulut", "Ben kırmızıyı istiyorum!", act="pump", hl=["r"], label=("KIRMIZI", "kirmizi"))
    s.say("baba", "Al bakalım, kırmızı balon senin!", act="talk", hide=["r"],
          show=P("balon", 0, 0, 110, "kirmizi", id="rb", on="bulut", dx=70, dy=-320, silent=True))
    s.say("bulut", "Teşekkür ederim babacığım!", act="hug", fx="hearts", label=("", None))
    s.say("anne", "Mavi ve sarı balonu da arkadaşlarına götür.", act="talk")
    s.say("bulut", "Tamam! Zıpzıp'la Pofuduk çok sevinecek!", act="wave")

    # --- Bahçe: arkadaşlar
    s = ep.shot("bahce", cast={"bulut": {"x": 640, "enter": "l"}, "zipzip": 330, "pofuduk": 950}, music="bed")
    s.wait(0.2, show=P("balon", 0, 0, 110, "kirmizi", id="rb", on="bulut", dx=70, dy=-320, silent=True))
    s.say("zipzip", "Hop hop! Merhaba Bulut!", act="jump")
    s.say("pofuduk", "Merhaba Bulut! O elindeki ne?", act="wave")
    s.say("bulut", "Balon! Size de getirdim!", act="pump")
    s.say("bulut", "Zıpzıp, sana mavi balon!", act="point_l",
          show=P("balon", 0, 0, 100, "mavi", id="mb", on="zipzip", dx=60, dy=-330), label=("MAVİ", "mavi"))
    s.say("zipzip", "Mavi! En sevdiğim renk! Gökyüzü gibi!", act="jump", hl=["mb"])
    s.say("bulut", "Pofuduk, sana da sarı balon!", act="point_r",
          show=P("balon", 0, 0, 100, "sari", id="sb", on="pofuduk", dx=60, dy=-320), label=("SARI", "sari"))
    s.say("pofuduk", "Sarı! Tıpkı güneş gibi! Teşekkür ederim.", act="hug", hl=["sb"])
    s.say("bulut", "Benimki de kırmızı! Hadi koşalım!", act="cheer", hl=["rb"], label=("KIRMIZI", "kirmizi"))
    s.say("zipzip", "Hop, hop, hop!", act="jump", label=("", None))
    s.wait(0.6, sfx="whoosh", acts={"bulut": "cheer", "zipzip": "cheer", "pofuduk": "cheer"})
    s.say("pofuduk", "Eyvah! Rüzgâr esiyor!", act="idle", emo={"pofuduk": "surprised"})
    s.say("bulut", "Balonum! Kırmızı balonum uçuyor!", act="point_up", hide=["rb"], emo={"bulut": "surprised"}, sfx="whoosh")
    s.say("bulut", "Hayır! Gitme balonum!", act="wave2", emo={"bulut": "sad"})
    s.say("zipzip", "Üzülme Bulut! Hep birlikte buluruz!", act="hug")
    s.say("pofuduk", "Evet! Kırmızı balonu arayalım!", act="pump")
    s.say("bulut", "Hadi! Kırmızı balon nerede?", act="cheer", label=("KIRMIZI BALON NEREDE?", "kirmizi"))

    # --- Arama 1: elma ağacı
    s = ep.shot("bahce", cast={"bulut": 420, "zipzip": 640, "pofuduk": 860}, music="playful")
    s.say("zipzip", "Bakın! Ağaçta kırmızı bir şey var!", act="point_l", label=("", None))
    s.say("bulut", "Balonum mu?", act="jump", emo={"bulut": "surprised"})
    s.say("pofuduk", "Hayır, bu bir elma! Kırmızı bir elma.", act="talk",
          show=P("elma", 250, 330, 140, "kirmizi", id="el"), hl=["el"], label=("KIRMIZI", "kirmizi"))
    s.say("bulut", "Kırmızı ama balon değil!", act="shrug")
    s.say("zipzip", "Sen gördün mü kırmızı balonu? Nerede acaba?", act="think")
    s.wait(1.4, acts={"bulut": "think", "pofuduk": "think"})
    s.say("zipzip", "Belki çiçeklerin oradadır!", act="point_r", hide=["el"], label=("", None))

    # --- Arama 2: çiçekler
    s = ep.shot("bahce", cast={"bulut": {"x": 300, "enter": "l"}, "zipzip": {"x": 500, "enter": "l"}, "pofuduk": {"x": 700, "enter": "l"}}, music="playful")
    s.say("pofuduk", "Burada bir sürü çiçek var.", act="point_r",
          show=[P("cicek", 860, 470, 120, "kirmizi", id="c1"), P("cicek", 990, 450, 120, "mavi", id="c2"),
                P("cicek", 1120, 470, 120, "sari", id="c3")])
    s.say("bulut", "Kırmızı çiçek!", act="point_r", hl=["c1"], label=("KIRMIZI", "kirmizi"))
    s.say("zipzip", "Mavi çiçek!", act="point_r", hl=["c2"], label=("MAVİ", "mavi"))
    s.say("pofuduk", "Sarı çiçek!", act="point_r", hl=["c3"], label=("SARI", "sari"))
    s.say("bulut", "Ama kırmızı balon yok.", act="shrug", emo={"bulut": "sad"}, label=("", None))
    s.say("zipzip", "Bakın bakın! Bir kelebek! Mor bir kelebek!", act="point_up",
          show=P("kelebek", 640, 200, 110, "mor", id="kb"), label=("MOR", "mor"))
    s.say("pofuduk", "Kelebek bize yol gösteriyor! Parka doğru uçuyor!", act="point_r", hide=["kb"], label=("", None))
    s.say("bulut", "Hadi, kelebeğin peşinden!", act="cheer", sfx="boing")

    # --- Arama 3: park
    s = ep.shot("park", cast={"bulut": {"x": 380, "enter": "l"}, "zipzip": {"x": 560, "enter": "l"}, "pofuduk": {"x": 740, "enter": "l"}}, music="bedg")
    s.say("zipzip", "Burası park! Kaydırak, salıncak...", act="wave2")
    s.say("bulut", "Orada kırmızı bir şey var! Kaydırağın yanında!", act="point_r",
          show=P("araba", 1150, 600, 110, "kirmizi", id="ar"), emo={"bulut": "surprised"})
    s.say("pofuduk", "O kırmızı bir oyuncak araba. Düt düt!", act="talk", hl=["ar"], label=("KIRMIZI", "kirmizi"))
    s.say("bulut", "Of! Kırmızı balon nerede?", act="shrug", emo={"bulut": "sad"}, label=("", None))
    s.wait(0.8)
    s.say("zipzip", "Durun! Yukarı bakın! Ağacın tepesinde!", act="point_up", emo={"zipzip": "surprised"},
          show=P("balon", 1150, 150, 100, "kirmizi", id="ag", silent=True))
    s.say("bulut", "Balonum! Kırmızı balonum orada!", act="jump", hl=["ag"], label=("KIRMIZI", "kirmizi"), sfx="sparkle")
    s.say("pofuduk", "Ama çok yüksekte. Nasıl alacağız?", act="think", label=("", None))
    s.say("zipzip", "Ben tavşanım! Ben çok yükseğe zıplarım!", act="pump")
    s.say("bulut", "Hadi birlikte sayalım! Bir...", act="pump", label=("1", "#2f7de1"))
    s.say("pofuduk", "İki...", act="pump", label=("2", "#2f7de1"))
    s.say("zipzip", "Üüüç! Hop!", act="jump", label=("3", "#2f7de1"), move={"zipzip": 1080}, sfx="boing")
    s.say("zipzip", "Yakaladım!", act="cheer", hide=["ag"],
          show=P("balon", 0, 0, 100, "kirmizi", id="rb2", on="zipzip", dx=60, dy=-330, silent=True), label=("", None), sfx="sparkle")
    s.say("bulut", "Yaşasın! Zıpzıp, sen bir kahramansın!", act="jump", fx="confetti", sfx="tada")
    s.say("zipzip", "Al bakalım, kırmızı balonun!", act="talk", move={"zipzip": 560}, hide=["rb2"])
    s.say("bulut", "Teşekkür ederim! Bu sefer ipini sıkı tutacağım.", act="hug", fx="hearts",
          show=P("balon", 0, 0, 100, "kirmizi", id="rb3", on="bulut", dx=70, dy=-320, silent=True))
    s.say("pofuduk", "Arkadaşlar birbirine yardım eder!", act="clap")

    color_song(ep, ["kirmizi", "mavi", "sari"])

    # --- Eve dönüş: meyve oyunu
    s = ep.shot("mutfak", cast={"bulut": 220, "anne": 960, "baba": 1150}, music="bedf")
    s.say("anne", "Hoş geldiniz! Balon bulundu mu?", act="wave")
    s.say("bulut", "Bulundu! Zıpzıp zıpladı, hop diye yakaladı!", act="jump")
    s.say("baba", "Ne güzel! Şimdi size bir oyun: Ben bir meyve göstereceğim, siz rengini söyleyeceksiniz.", act="talk")
    for k, c, ad, etk in [("cilek", "kirmizi", "Kırmızı", "KIRMIZI"), ("muz", "sari", "Sarı", "SARI"),
                          ("uzum", "mavi", "Mavi", "MAVİ")]:
        s.say("baba", "Bu ne renk?", show=P(k, 640, 300, 150, c, id=k), hide="all", label=("", None))
        s.wait(1.4, acts={"bulut": "think"})
        s.say("bulut", f"{ad}!", act="jump", hl=[k], label=(etk, c), sfx="ding")
    s.say("anne", "Hepsini bildin! Sen bir renk ustasısın!", act="cheer", hide="all", label=("", None), fx="confetti", sfx="tada")
    s.say("bulut", "Kırmızı, mavi, sarı! Renkler çok güzel!", act="cheer")

    outro(ep, ["Kırmızı balonumu bulduk!", ("zipzip", "Hop hop! Ben yakaladım!"),
               ("pofuduk", "Gelecek bölümde sayıları öğreneceğiz!")])
    return ep


# =====================================================================  2
def ep2():
    ep = Episode(2, "Bir, İki, Üç Sayalım!", "bir-iki-uc-sayalim")
    intro(ep)
    s = ep.shot("mutfak", cast={"anne": 300, "bulut": 640, "baba": 980}, music="bedf")
    s.say("anne", "Kahvaltı zamanı! Bulut, bana yardım eder misin?", act="wave")
    s.say("bulut", "Ederim anneciğim!", act="jump")
    s.say("anne", "Masaya elma koyalım. Benimle sayar mısın?")
    s.say("hep", "Bir!", show=P("elma", 520, 300, 120, None, id="e1"), label=("1", "#2f7de1"), hl=["e1"], act="pump")
    s.say("hep", "İki!", show=P("elma", 640, 300, 120, None, id="e2"), label=("2", "#2f7de1"), hl=["e2"], act="pump")
    s.say("hep", "Üç!", show=P("elma", 760, 300, 120, None, id="e3"), label=("3", "#2f7de1"), hl=["e3"], act="pump")
    s.say("baba", "Üç elma! Annem, babam ve Bulut için!", act="clap", hl=["e1", "e2", "e3"], fx="hearts")
    s.say("bulut", "Bir, iki, üç! Saymak çok kolay!", act="jump", sfx="tada")

    s = ep.shot("bahce", cast={"zipzip": {"x": 300, "enter": "l"}, "bulut": 640, "pofuduk": {"x": 980, "enter": "r"}}, music="bed")
    s.say("zipzip", "Bulut! Biz de sayı öğrenmek istiyoruz!", act="jump")
    s.say("pofuduk", "Hadi birlikte sayalım!", act="wave")
    s.say("bulut", "Tamam! Önce bir sayısıyla başlayalım!", act="pump", label=("1 2 3 4 5", "#ff8c1a"))

    number_intro(ep, 1, "top", "kirmizi", teacher="baba")
    number_intro(ep, 2, "ordek", "sari", teacher="zipzip", scene="bahce")
    number_intro(ep, 3, "balik", "turuncu", teacher="pofuduk", scene="sahne")
    song(ep, "SAYI ŞARKISI", ["Bir, iki, üç!", "Hep birlikte sayalım!", "Bir, iki, üç!",
                              "Ellerimizi çırpalım!", ("hep", "Bir, iki, üç! Yaşasın!", {"act": "cheer"})],
         style="song", act="clap")
    number_intro(ep, 4, "yildiz", "sari", teacher="anne", scene="yatak")
    number_intro(ep, 5, "cicek", "pembe", teacher="baba", scene="bahce")

    s = ep.shot("sahne", cast={"bulut": 200, "anne": 1080}, music="bed")
    s.say("anne", "Bak Bulut, bir elimizde kaç parmak var?", act="wave", label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("anne", "Hadi birlikte sayalım!")
    for i in range(1, 6):
        s.say("hep", f"{SAYI_B[i]}!", label=(str(i), "#ff6fb1"), act="wave", pause=0.4,
              show=P("blok", 380 + i * 90, 330, 80, ["kirmizi", "turuncu", "sari", "yesil", "mavi"][i - 1], id=f"f{i}", label=str(i)), hl=[f"f{i}"])
    s.say("anne", "Beş parmak! Bir elimizde beş parmak var!", act="cheer", fx="confetti", sfx="tada", label=("5", "#ef3b3b"))
    s.say("bulut", "Öbür elimde de beş parmak var!", act="wave2")

    count_scene(ep, 5, "ordek", "sari", scene="bahce", counter="zipzip")
    howmany(ep, [("elma", 2, None), ("top", 4, "mavi"), ("yildiz", 3, "sari"), ("araba", 5, "kirmizi")], asker="baba")
    song(ep, "BEŞE KADAR", ["Bir, bir, bir! Tek bir top!", "İki, iki, iki! İki ördek!",
                             "Üç, üç, üç! Üç balık!", "Dört, dört, dört! Dört yıldız!",
                             "Beş, beş, beş! Beş çiçek!", ("hep", "Bir, iki, üç, dört, beş! Yaşasın!", {"act": "cheer"})],
         style="gsong", act="dance")
    count_scene(ep, 5, "balon", None, scene="park", counter="pofuduk")
    outro(ep, ["Bugün beşe kadar saydık!", ("zipzip", "Bir, iki, üç, dört, beş!"),
               ("pofuduk", "Bir sonraki bölümde lazımlık kahramanı olacağız!")])
    return ep


# =====================================================================  3
def ep3():
    ep = Episode(3, "Lazımlık Kahramanı", "lazimlik-kahramani")
    intro(ep)
    s = ep.shot("salon", cast={"anne": 300, "bulut": 640, "baba": 980}, music="bedf")
    s.say("bulut", "Anneciğim, bu kutunun içinde ne var?", act="point_r",
          show=P("hediye", 820, 330, 140, "mavi", id="g"), emo={"bulut": "surprised"})
    s.say("anne", "Bu senin için bir hediye! Hadi aç bakalım!", act="clap")
    s.say("bulut", "Bir, iki, üç... Açtım!", act="jump", hide=["g"], sfx="sparkle")
    s.say("bulut", "Ooo! Bu ne?", show=P("lazimlik", 820, 400, 150, "#5fc4ff", id="lz"), emo={"bulut": "surprised"})
    s.say("anne", "Bu bir lazımlık! Artık büyüyorsun. Çişini ve kakanı lazımlığa yapacaksın!", act="talk", label=("LAZIMLIK", "#2f7de1"))
    s.say("baba", "Bebek bezi bebekler için. Sen artık büyük bir çocuksun!", act="talk")
    s.say("bulut", "Ben büyük bir çocuğum! Ben lazımlık kahramanıyım!", act="cheer", fx="confetti", sfx="tada")

    s = ep.shot("salon", cast={"zipzip": {"x": 300, "enter": "l"}, "bulut": 640, "pofuduk": {"x": 980, "enter": "r"}}, music="bed")
    s.say("zipzip", "Lazımlık mı? Ben de görmek istiyorum!", act="jump", show=P("lazimlik", 640, 420, 120, "#5fc4ff", id="lz", layer="back", silent=True))
    s.say("pofuduk", "Çok güzelmiş. Üstünde bir yıldız var!", act="point_r")
    s.say("bulut", "Hadi banyoya gidelim! Annem bize öğretecek!", act="wave2")

    potty_steps(ep)
    song(ep, "ÇİŞ ŞARKISI", ["Çişim geldi, söylerim!", "Lazımlığa giderim!", "Otururum, yaparım,",
                            "Ellerimi yıkarım!", ("hep", "Ben bir lazımlık kahramanıyım!", {"act": "cheer"})],
         style="playful", act="dance")

    # Pofuduk deniyor
    s = ep.shot("banyo", cast={"pofuduk": 560, "zipzip": 860, "bulut": 400}, music="bed")
    s.say("pofuduk", "Ben de denemek istiyorum. Çişim geldi!", act="wave", show=dict(POTTY))
    s.say("zipzip", "Önce ne yapıyorduk? Hatırlıyor musun?", act="think")
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Lazımlığa oturuyoruz!", act="point_r")
    s.say("pofuduk", "Oturdum. Şimdi bekliyorum.", act="sit_talk", acts={"pofuduk": "sit"})
    s.wait(1.5, acts={"pofuduk": "sit"}, sfx="water")
    s.say("pofuduk", "Yaptım! Şırıl şırıl!", act="sit_talk", sfx="sparkle")
    s.say("hep", "Aferin Pofuduk!", act="clap", acts={"pofuduk": "sit"}, fx="confetti", sfx="clap")
    s.say("zipzip", "Şimdi ellerini yıkama zamanı!", act="point_up", move={"pofuduk": 200}, show=P("kopuk", 200, 450, 150, None, id="bb", silent=True))
    s.say("pofuduk", "Köpük köpük! Tertemiz oldu!", act="wash", sfx="water")

    # Bulut kendisi söylüyor
    s = ep.shot("salon", cast={"bulut": 640, "anne": 300, "zipzip": 980}, music="bedf")
    s.say("zipzip", "Bulut, hadi küplerle kule yapalım!", act="jump",
          show=row("blok", 3, y=520, s=80, c=["kirmizi", "mavi", "sari"], x0=760, x1=920))
    s.say("bulut", "Yapalım! Bir küp, iki küp...", act="hold")
    s.say("bulut", "Dur! Anne! Çişim geldi!", act="wave", emo={"bulut": "surprised"}, label=("ÇİŞİM GELDİ!", "#2f7de1"))
    s.say("anne", "Ne güzel söyledin Bulut! Hadi hemen lazımlığa gidelim!", act="clap", fx="hearts")
    s = ep.shot("banyo", cast={"bulut": 560, "anne": 900}, music="bed")
    s.say("bulut", "Şortumu indiriyorum ve oturuyorum.", act="sit_talk", acts={"bulut": "sit"}, show=dict(POTTY))
    s.wait(1.8, acts={"bulut": "sit"}, sfx="water")
    s.say("bulut", "Anne bak! Lazımlığa yaptım!", act="sit_talk", sfx="sparkle")
    s.say("anne", "Bravo Bulut! Seninle gurur duyuyorum!", act="cheer", fx="confetti", sfx="tada")
    s.say("anne", "Şimdi lazımlığı tuvalete boşaltalım ve sifonu çekelim.", act="point_r")
    s.wait(2.2, sfx="flush", acts={"bulut": "cheer"})
    s.say("bulut", "Hoşça kal çiş! Şırrr!", act="wave")
    s.say("anne", "Ve son olarak ellerimizi yıkıyoruz.", move={"bulut": 200}, show=P("kopuk", 200, 440, 150, None, id="bb", silent=True))
    s.say("bulut", "Köpük köpük, şırıl şırıl!", act="wash", sfx="water")

    # Ödül çizelgesi
    s = ep.shot("oyun", cast={"bulut": 200, "baba": 1080}, music="playful")
    s.say("baba", "Lazımlığa her gittiğinde, çizelgeye bir yıldız yapıştıracağız!", act="point_l", label=("ÇIKARTMA", "#ffd21f"))
    s.say("baba", "Bugün kaç kere lazımlığa gittin? Sayalım!", act="talk", label=("", None))
    for i in range(1, 4):
        s.say("hep", f"{SAYI_B[i]}!", show=P("cikartma", 450 + i * 95, 205, 80, None, id=f"st{i}"), hl=[f"st{i}"],
              label=(str(i), "#2f7de1"), act="pump", pause=0.4)
    s.say("baba", "Üç yıldız! Sen gerçek bir lazımlık kahramanısın!", act="cheer", fx="confetti", sfx="tada", label=("3", "#ef3b3b"))
    s.say("bulut", "Yaşasın! Ben lazımlık kahramanıyım!", act="jump")

    # Kaza
    s = ep.shot("bahce", cast={"zipzip": 640, "anne": 300, "bulut": 980}, music="bedf")
    s.say("zipzip", "Hop hop hop! Zıplamak çok eğlenceli!", act="jump")
    s.say("zipzip", "Eyvah! Oyun oynarken söylemeyi unuttum. Altıma kaçtı!", act="idle", emo={"zipzip": "sad"})
    s.say("anne", "Sorun değil Zıpzıp. Herkesin başına gelebilir.", act="hug", emo={"zipzip": "sad"})
    s.say("anne", "Hadi seni temizleyelim ve kuru kıyafetler giyelim.", act="talk")
    s.say("bulut", "Bir dahaki sefere söylersin Zıpzıp!", act="talk")
    s.say("zipzip", "Evet! Oyun oynarken bile, çişim gelince hemen söyleyeceğim!", act="cheer", fx="hearts")
    s.say("anne", "Unutmayın: Çişiniz gelince oyunu bırakın ve söyleyin!", act="point_up", label=("SÖYLE!", "#ff6fb1"))
    s.say("hep", "Anne, çişim geldi!", act="wave")

    song(ep, "ÇİŞ ŞARKISI", ["Çişim geldi, söylerim!", "Lazımlığa giderim!", "Otururum, yaparım,",
                            "Ellerimi yıkarım!", "Kaza olursa üzülmem,", "Bir dahakine söylerim!",
                            ("hep", "Ben bir lazımlık kahramanıyım!", {"act": "cheer"})],
         style="gsong", act="dance")
    outro(ep, ["Ben artık lazımlık kahramanıyım!", ("zipzip", "Çişin gelince söyle!"),
               ("pofuduk", "Bir sonraki bölümde gökkuşağı bahçesine gidiyoruz!")])
    return ep


# =====================================================================  4
def ep4():
    ep = Episode(4, "Gökkuşağı Bahçesi", "gokkusagi-bahcesi")
    intro(ep)
    s = ep.shot("bahce", cast={"anne": 250, "bulut": 640, "baba": 1030}, music="bed")
    s.say("bulut", "Anne, bak! Gökyüzünde renkli bir şey var!", act="point_up", emo={"bulut": "surprised"},
          show=P("gokkusagi", 640, 300, 420, None, id="gk", layer="back", anim="fade"))
    s.say("anne", "O bir gökkuşağı! Yağmurdan sonra güneş çıkınca olur.", act="point_up", label=("GÖKKUŞAĞI", "#9b4de0"))
    s.say("baba", "Gökkuşağında bir sürü renk var. Kırmızı, turuncu, sarı, yeşil, mavi, mor!")
    s.say("bulut", "Ben kırmızıyı, maviyi ve sarıyı biliyorum!", act="pump")
    s.say("anne", "Bugün yeni renkler öğreneceğiz! Gökkuşağı bahçesine hoş geldin!", act="wave2", fx="confetti", sfx="tada")

    color_lesson(ep, "yesil", ["yaprak", "kurbaga", "elma", "top"], helper="pofuduk")
    color_lesson(ep, "turuncu", ["portakal", "havuc", "balik", "top"], helper="zipzip", music="bedg")
    color_song(ep, ["yesil", "turuncu"], objkind="top", style="fsong")
    color_lesson(ep, "mor", ["uzum", "kelebek", "balon", "cicek"], helper="pofuduk")
    color_lesson(ep, "pembe", ["cicek", "kalp", "balon", "kelebek"], helper="zipzip", music="bedf")

    # meyve sepeti
    s = ep.shot("mutfak", cast={"bulut": 200, "anne": 1080}, music="playful")
    s.say("anne", "Haydi meyve tabağı hazırlayalım! Meyvelerin rengini söyle bakalım!", act="wave")
    fr = [("portakal", "turuncu", "Portakal"), ("uzum", "mor", "Üzüm"), ("elma", "yesil", "Yeşil elma"),
          ("cilek", "kirmizi", "Çilek"), ("muz", "sari", "Muz")]
    for i, (k, c, nm) in enumerate(fr):
        x = 400 + i * 120
        s.say("anne", f"{nm} ne renk?", show=P(k, x, 300, 110, c, id=f"m{i}"), label=("", None))
        s.wait(1.8, acts={"bulut": "think"})
        ad, etk = RENK[c]
        s.say("bulut", f"{tr_cap(ad)}!", act="jump", label=(etk, c), hl=[f"m{i}"], sfx="ding")
    s.say("anne", "Gökkuşağı gibi renkli bir tabak! Afiyet olsun!", act="cheer", fx="confetti", sfx="tada", label=("", None))
    s.say("bulut", "Meyveler çok lezzetli! Teşekkür ederim anne!", act="clap", fx="hearts")

    color_quiz(ep, ["yesil", "turuncu", "mor", "pembe"], "balon", asker="baba", scene="park")

    # sihirli boya karıştırma
    s = ep.shot("oyun", cast={"bulut": 200, "baba": 1080}, music="bedf")
    s.say("baba", "Sana bir sihir göstereyim mi? Renkleri karıştıracağız!", act="wave")
    s.say("baba", "Sarı ve mavi...", show=[P("balon", 500, 200, 100, "sari", id="a"), P("balon", 640, 200, 100, "mavi", id="b")])
    s.say("baba", "Karıştırınca... Yeşil oldu!", hide=["a", "b"], show=P("balon", 780, 230, 120, "yesil", id="c"),
          label=("YEŞİL", "yesil"), sfx="sparkle")
    s.say("bulut", "Vay! Sihir gibi!", act="jump", emo={"bulut": "surprised"})
    s.say("baba", "Kırmızı ve sarı...", show=[P("balon", 500, 200, 100, "kirmizi", id="d"), P("balon", 640, 200, 100, "sari", id="e")], label=("", None))
    s.say("baba", "Karıştırınca... Turuncu oldu!", hide=["d", "e"], show=P("balon", 900, 230, 120, "turuncu", id="f"),
          label=("TURUNCU", "turuncu"), sfx="sparkle")
    s.say("baba", "Kırmızı ve mavi karışınca da...", show=[P("balon", 500, 200, 100, "kirmizi", id="g"), P("balon", 640, 200, 100, "mavi", id="h")], label=("", None))
    s.say("baba", "Mor oluyor!", hide=["g", "h"], show=P("balon", 640, 400, 120, "mor", id="i"), label=("MOR", "mor"), sfx="sparkle")
    s.say("bulut", "Renkler sihirli!", act="cheer", fx="confetti", sfx="tada")

    song(ep, "GÖKKUŞAĞI", [("hep", "Kırmızı, turuncu, sarı!", {"label": ("KIRMIZI TURUNCU SARI", "#ef3b3b")}),
                         ("hep", "Yeşil, mavi, mor!", {"label": ("YEŞİL MAVİ MOR", "#3cbf4a")}),
                         "Gökkuşağı, gökkuşağı,", "Ne de güzel parlıyor!",
                         ("hep", "Pembe çiçek, yeşil yaprak,", {"show": [P("cicek", 330, 380, 100, "pembe", id="ci"), P("yaprak", 950, 380, 100, "yesil", id="ya")]}),
                         "Turuncu bir havuç!", "Renkler bizim arkadaşımız,", "Hadi gülümse, kocaman!"],
         style="fsong", cast={"zipzip": 170, "bulut": 640, "pofuduk": 1110})
    outro(ep, ["Bugün yeni renkler öğrendik!", ("zipzip", "Yeşil, turuncu, mor ve pembe!"),
               ("pofuduk", "Bir sonraki bölümde ona kadar sayacağız!")])
    return ep


# =====================================================================  5
def ep5():
    ep = Episode(5, "Ona Kadar Sayalım", "ona-kadar-sayalim")
    intro(ep)
    s = ep.shot("oyun", cast={"zipzip": 300, "bulut": 640, "pofuduk": 980}, music="bed")
    s.say("bulut", "Arkadaşlar, beşe kadar saymayı hatırlıyor musunuz?", act="wave")
    s.say("hep", "Evet! Bir, iki, üç, dört, beş!", act="pump", label=("1 2 3 4 5", "#2f7de1"))
    s.say("zipzip", "Peki beşten sonra ne geliyor?", act="think", label=("", None))
    s.say("pofuduk", "Bilmiyorum. Hadi Babaya soralım!", act="shrug")

    count_scene(ep, 5, "blok", "kirmizi", scene="oyun", counter="baba")
    number_intro(ep, 6, "yildiz", "sari", teacher="baba", scene="yatak")
    number_intro(ep, 7, "elma", "kirmizi", teacher="anne", scene="mutfak")
    number_intro(ep, 8, "balik", "mavi", teacher="zipzip", scene="sahne")
    song(ep, "SAYI ŞARKISI", ["Altı, yedi, sekiz!", "Sayıyoruz biz!", "Altı, yedi, sekiz!",
                            "El çırpıyoruz biz!", ("hep", "Yaşasın!", {"act": "cheer"})], style="song", act="clap")
    number_intro(ep, 9, "cicek", "mor", teacher="pofuduk", scene="bahce")
    number_intro(ep, 10, "balon", "pembe", teacher="anne", scene="park")

    s = ep.shot("sahne", cast={"bulut": 200, "baba": 1080}, music="bed")
    s.say("baba", "İki elimizde kaç parmak var? Hadi sayalım!", act="wave2", label=("", None))
    cols = ["kirmizi", "turuncu", "sari", "yesil", "mavi", "mor", "pembe", "kirmizi", "sari", "mavi"]
    for i in range(1, 11):
        x = 370 + ((i - 1) % 5) * 110
        y = 260 if i <= 5 else 400
        s.say("hep", f"{SAYI_B[i]}!", label=(str(i), "#ff6fb1"), act="wave", pause=0.35,
              show=P("blok", x, y, 90, cols[i - 1], id=f"f{i}", label=str(i)), hl=[f"f{i}"])
    s.say("baba", "On parmak! İki elimizde on parmak var!", act="cheer", fx="confetti", sfx="tada", label=("10", "#ef3b3b"))

    count_scene(ep, 10, "yildiz", "sari", scene="yatak", counter="anne")
    howmany(ep, [("ordek", 6, "sari"), ("balon", 8, "mavi"), ("elma", 7, "kirmizi")], asker="zipzip", scene="bahce")
    song(ep, "ONA KADAR", ["Bir, iki, üç, dört, beş!", "Altı, yedi, sekiz!", "Dokuz ve on!",
                         ("hep", "On parmak, on parmak!", {"act": "wave2"}), "Bir, iki, üç, dört, beş!", "Altı, yedi, sekiz!",
                         "Dokuz ve on!", ("hep", "Biz saymayı biliriz!", {"act": "cheer"})], style="gsong", act="dance")
    count_scene(ep, 10, "balon", "kirmizi", scene="park", counter="pofuduk")
    outro(ep, ["Bugün ona kadar saydık!", ("zipzip", "Bir, iki, üç... On!"),
               ("pofuduk", "Bir sonraki bölümde ellerimizi köpük köpük yıkayacağız!")])
    return ep


# =====================================================================  6
def ep6():
    ep = Episode(6, "Köpük Köpük Ellerimiz", "kopuk-kopuk-ellerimiz")
    intro(ep)
    s = ep.shot("bahce", cast={"zipzip": 300, "bulut": 640, "pofuduk": 980}, music="bed")
    s.say("bulut", "Toprakla oynamak çok eğlenceli!", act="hold")
    s.say("zipzip", "Bak! Ellerimiz kapkara oldu!", act="wave2", emo={"zipzip": "surprised"})
    s.say("pofuduk", "Ellerimizde mikroplar olabilir.", act="think")
    s.say("anne", "Çocuklar! Yemek zamanı! Önce ellerinizi yıkayın!")
    s.say("hep", "Tamam anne! Hadi banyoya!", act="cheer")

    s = ep.shot("banyo", cast={"bulut": 200, "anne": 560, "zipzip": 860}, music="playful")
    s.say("anne", "El yıkamanın adımlarını öğrenelim!", act="wave", label=("EL YIKAMA", "#2f7de1"))
    s.say("anne", "Bir: Suyu aç ve ellerini ıslat.", label=("1", STEP_COL), sfx="water", acts={"bulut": "wash"})
    s.say("anne", "İki: Sabunu al.", label=("2", STEP_COL), show=P("sabun", 260, 420, 100, None, id="sb"), sfx="ding")
    s.say("anne", "Üç: Köpürt, köpürt! Avuçlarını, parmaklarını, ellerinin üstünü ov!", label=("3", STEP_COL),
          show=P("kopuk", 200, 430, 160, None, id="kp", silent=True), acts={"bulut": "wash"}, sfx="ding")
    s.say("anne", "Birlikte sayarak ovalım!", label=("", None), acts={"bulut": "wash", "zipzip": "wash"})
    for i in range(1, 11):
        s.say("hep", f"{SAYI_B[i]}!", label=(str(i), "#36c2c9"), pause=0.25, acts={"bulut": "wash", "zipzip": "wash"})
    s.say("anne", "Dört: Suyla durula, köpükler gitsin!", label=("4", STEP_COL), hide=["kp"], sfx="water", acts={"bulut": "wash"})
    s.say("anne", "Beş: Havluyla kurula.", label=("5", STEP_COL), show=P("havlu", 200, 420, 110, "sari", id="hv"), sfx="ding")
    s.say("bulut", "Ellerim tertemiz oldu! Mis gibi kokuyor!", act="wave2", fx="hearts", label=("", None))

    song(ep, "EL YIKAMA", ["Yıka, yıka ellerini,", "Köpük köpük, mis gibi!", "Avucunu, parmağını,",
                         "Ov ov ov, tertemiz!", "Mikroplar gitsin, gitsin!", "Ellerimiz tertemiz!"],
         style="playful", act="wash", cast={"zipzip": 300, "bulut": 640, "pofuduk": 980})

    s = ep.shot("mutfak", cast={"anne": 250, "bulut": 640, "baba": 1030}, music="bedf")
    s.say("baba", "Elleri yıkanmış çocuklar, buyurun yemeğe!", act="wave")
    s.say("bulut", "Babacığım, ne zaman ellerimizi yıkarız?", act="think")
    s.say("baba", "Yemekten önce!", label=("YEMEKTEN ÖNCE", "#3cbf4a"), show=P("elma", 640, 300, 100, None, id="1"))
    s.say("anne", "Tuvaletten sonra!", label=("TUVALETTEN SONRA", "#2f7de1"), show=P("lazimlik", 460, 320, 100, "#5fc4ff", id="2"))
    s.say("baba", "Dışarıda oynadıktan sonra!", label=("OYUNDAN SONRA", "#ff8c1a"), show=P("top", 820, 300, 100, "kirmizi", id="3"))
    s.say("bulut", "Yemekten önce, tuvaletten sonra, oyundan sonra!", act="pump", label=("", None))
    s.say("anne", "Aferin! Hepsini hatırladın!", act="clap", fx="confetti", sfx="tada")

    # diş fırçalama
    s = ep.shot("banyo", cast={"bulut": 200, "baba": 560, "pofuduk": 900}, music="playful")
    s.say("baba", "Yemekten sonra dişlerimizi fırçalayalım!", act="wave", label=("DİŞ FIRÇALAMA", "#3cbf4a"))
    s.say("baba", "Diş fırçasına bezelye kadar diş macunu koyuyoruz.", show=P("dis_fircasi", 330, 380, 110, "mavi", id="df"))
    s.say("baba", "Yukarı, aşağı! Yukarı, aşağı!", acts={"bulut": "brush", "pofuduk": "brush"}, sfx="brush")
    s.say("hep", "Yukarı, aşağı! Yukarı, aşağı!", act="brush", sfx="brush")
    s.say("baba", "Şimdi daireler çizelim. Dön, dön, dön!", acts={"bulut": "brush", "pofuduk": "brush"}, sfx="brush")
    s.say("hep", "Dön, dön, dön!", act="brush", sfx="brush")
    s.say("baba", "Arkadaki dişleri de unutmayın. Şimdi tükürün ve ağzınızı çalkalayın!")
    s.say("pofuduk", "Dişlerim parlıyor!", act="cheer", label=("", None), fx="confetti", sfx="sparkle")
    s.say("baba", "Sabah ve akşam, günde iki kere fırçalıyoruz!", label=("2", "#ef3b3b"))
    s.say("hep", "Sabah ve akşam!", act="pump", label=("", None))

    song(ep, "DİŞ ŞARKISI", ["Fırçala, fırçala, dişlerini!", "Yukarı, aşağı, parlat hepsini!",
                           "Sabah bir kere, akşam bir kere,", "Gülümse kocaman, bembeyaz dişlerle!"],
         style="song", act="brush", cast={"zipzip": 300, "bulut": 640, "pofuduk": 980})

    # banyo zamanı
    s = ep.shot("banyo", cast={"bulut": 640, "anne": 300}, music="bedf")
    s.say("anne", "Akşam oldu. Banyo zamanı!", act="wave", label=("BANYO", "#36c2c9"))
    s.say("bulut", "Yaşasın! Ördeklerimle oynayacağım!", act="jump")
    duck_cols = ["sari", "kirmizi", "mavi", "yesil", "turuncu"]
    s.say("anne", "Küvette kaç ördek var? Sayalım!", label=("", None))
    for i in range(5):
        s.say("hep", f"{SAYI_B[i + 1]}!", show=P("ordek", 600 + i * 70, 350 - (i % 2) * 20, 70, duck_cols[i], id=f"d{i}"),
              hl=[f"d{i}"], label=(str(i + 1), "#2f7de1"), pause=0.35, act="pump")
    s.say("anne", "Beş ördek! Peki sarı ördek hangisi?", label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "İşte sarı ördek! Vak vak!", act="point_r", hl=["d0"], label=("SARI", "sari"), sfx="ding")
    s.say("anne", "Şimdi saçlarını köpükle yıkayalım. Gözlerini kapat!", show=P("kopuk", 640, 400, 200, None, id="kp", silent=True), label=("", None))
    s.say("bulut", "Köpük köpük! Bulut gibi oldum!", act="cheer", sfx="splash")
    s.say("anne", "Tertemiz oldun! Şimdi havluya sarılalım.", act="hug", hide=["kp"], fx="hearts")

    s = ep.shot("salon", cast=dict(ALL5), music="bed")
    s.say("anne", "Bugün neler öğrendik?", act="talk")
    s.say("zipzip", "Ellerimizi köpük köpük yıkamayı!", act="wash")
    s.say("pofuduk", "Dişlerimizi fırçalamayı!", act="brush")
    s.say("bulut", "Ve banyo yapmayı!", act="jump")
    s.say("baba", "Temiz çocuklar, sağlıklı çocuklar!", act="cheer", fx="confetti", sfx="tada")
    outro(ep, ["Ellerimiz tertemiz!", ("zipzip", "Köpük köpük, mis gibi!"),
               ("pofuduk", "Bir sonraki bölümde şekiller şehrine gidiyoruz!")])
    return ep


# =====================================================================  7
SHAPES = [("daire", "DAİRE", "daire", "kirmizi"), ("kare", "KARE", "kare", "mavi"),
          ("ucgen", "ÜÇGEN", "üçgen", "yesil"), ("yildizsekil", "YILDIZ", "yıldız", "sari"),
          ("kalp", "KALP", "kalp", "pembe")]


def shape_lesson(ep, kind, etk, ad, color, helper, examples):
    s = ep.shot("sahne", cast={"bulut": 200, helper: 1080}, music="bed")
    s.say(helper, "Bak Bulut, bu şeklin adı ne?", act="point_l", show=P(kind, 640, 320, 230, color, id="sh"), sfx="sparkle")
    s.wait(1.6, acts={"bulut": "think"})
    s.say(helper, f"Bu bir {ad}!", act="talk", label=(etk, color), hl=["sh"], sfx="ding")
    s.say("bulut", f"{tr_cap(ad)}! {tr_cap(ad)}!", act="jump", hl=["sh"])
    s.say(helper, f"Sen de söyle: {ad}!", act="point_up")
    s.wait(2.0, acts={"bulut": "clap", helper: "clap"})
    s.say("hep", f"{tr_cap(ad)}!", act="cheer", hl=["sh"], fx="confetti", sfx="tada")
    if examples:
        s2 = ep.shot("salon", cast={"bulut": 160, helper: 1120}, music="bed")
        s2.say("bulut", f"Etrafımızda {ad} şeklinde neler var?", act="think", label=(etk, color))
        for i, (k, c, nm) in enumerate(examples):
            s2.say(helper if i % 2 == 0 else "bulut", f"{nm} {ad} şeklinde!",
                   show=P(k, 420 + i * 220, 330, 150, c, id=f"x{i}"), hl=[f"x{i}"], act="point_l" if i % 2 == 0 else "point_r")
        s2.say("hep", f"Ne çok {ad} var!", act="cheer", fx="hearts")


def ep7():
    ep = Episode(7, "Şekiller Şehri", "sekiller-sehri")
    intro(ep)
    s = ep.shot("oyun", cast={"anne": 250, "bulut": 640, "baba": 1030}, music="bedf")
    s.say("baba", "Bulut, bugün şekiller şehrine gidiyoruz!", act="wave")
    s.say("bulut", "Şekiller şehri mi? Orada neler var?", act="think", emo={"bulut": "surprised"})
    s.say("anne", "Daireler, kareler, üçgenler, yıldızlar ve kalpler!", act="talk",
          show=[P(k, 420 + i * 110, 210, 90, c, id=f"t{i}") for i, (k, _, _, c) in enumerate(SHAPES)])
    s.say("bulut", "Hadi gidelim!", act="jump", fx="confetti", sfx="tada")

    shape_lesson(ep, "daire", "DAİRE", "daire", "kirmizi", "zipzip",
                 [("top", "mavi", "Top"), ("gunes", None, "Güneş"), ("portakal", None, "Portakal")])
    shape_lesson(ep, "kare", "KARE", "kare", "mavi", "pofuduk",
                 [("blok", "kirmizi", "Küp"), ("hediye", "yesil", "Hediye kutusu")])
    song(ep, "ŞEKİL ŞARKISI", [("hep", "Daire, daire, yuvarlak!", {"show": P("daire", 450, 260, 130, "kirmizi", id="a"), "label": ("DAİRE", "kirmizi")}),
                             "Top gibi yuvarlak!",
                             ("hep", "Kare, kare, dört köşe!", {"show": P("kare", 830, 260, 130, "mavi", id="b"), "label": ("KARE", "mavi")}),
                             "Kutu gibi dört köşe!"], style="song")
    shape_lesson(ep, "ucgen", "ÜÇGEN", "üçgen", "yesil", "zipzip", [])
    s = ep.shot("ciftlik", cast={"bulut": 200, "zipzip": 640}, music="bed")
    s.say("zipzip", "Bak Bulut! Ahırın çatısı üçgen şeklinde!", act="point_r", label=("ÜÇGEN", "yesil"))
    s.say("bulut", "Evet! Üç köşesi var! Bir, iki, üç!", act="pump", show=P("ucgen", 400, 280, 140, "yesil", id="u"), hl=["u"])
    shape_lesson(ep, "yildizsekil", "YILDIZ", "yıldız", "sari", "pofuduk", [])
    s = ep.shot("yatak", cast={"bulut": 300, "pofuduk": 980}, music="lullaby")
    s.say("pofuduk", "Geceleri gökyüzünde yıldızlar parlar!", act="point_up", label=("YILDIZ", "sari"))
    s.say("bulut", "Parla parla küçük yıldız!", act="wave", show=row("yildiz", 4, y=240, s=80, c="sari", x0=420, x1=860))
    shape_lesson(ep, "kalp", "KALP", "kalp", "pembe", "anne", [])
    s = ep.shot("salon", cast={"anne": 300, "bulut": 640, "baba": 980}, music="bedf")
    s.say("anne", "Kalp sevgiyi gösterir. Seni çok seviyorum Bulut!", act="hug", fx="hearts")
    s.say("bulut", "Ben de seni çok seviyorum anneciğim! Babacığım, seni de!", act="hug", fx="hearts")

    # Şekil eşleştirme oyunu
    s = ep.shot("oyun", cast={"bulut": 150, "baba": 1130}, music="playful")
    s.say("baba", "Hadi bir oyun oynayalım! Ben söyleyeceğim, sen bulacaksın!", act="wave", label=("BUL BAKALIM", "#9b4de0"),
          show=[P(k, 330 + i * 155, 330, 120, c, id=f"g{i}") for i, (k, _, _, c) in enumerate(SHAPES)])
    for i in (2, 0, 4, 1, 3):
        k, etk, ad, c = SHAPES[i]
        s.say("baba", f"{tr_cap(ad)} hangisi?", act="point_l", label=("", None))
        s.wait(2.2, acts={"bulut": "think"})
        s.say("bulut", f"İşte {ad}!", act="point_r", hl=[f"g{i}"], label=(etk, c), sfx="ding")
        s.say("baba", "Doğru! Bravo!", act="clap")
    s.say("baba", "Bütün şekilleri biliyorsun!", act="cheer", fx="confetti", sfx="tada", label=("", None))

    # Şekillerle ev yapalım
    s = ep.shot("sahne", cast={"zipzip": 170, "pofuduk": 1110}, music="bedg")
    s.say("zipzip", "Şekillerle bir ev yapalım! Önce kocaman bir kare.", act="wave",
          show=P("kare", 640, 400, 230, "mavi", id="e1", bob=0))
    s.say("pofuduk", "Üstüne bir üçgen, çatı olsun!", show=P("ucgen", 640, 225, 240, "kirmizi", id="e2", bob=0))
    s.say("zipzip", "Gökyüzüne yuvarlak bir güneş!", show=P("gunes", 1000, 180, 130, None, id="e3"))
    s.say("pofuduk", "Ve bir yıldız!", show=P("yildiz", 300, 170, 90, "sari", id="e4"))
    s.say("hep", "Şekillerden bir ev yaptık!", act="cheer", fx="confetti", sfx="tada", label=("EV", "#ef3b3b"))

    song(ep, "ŞEKİL ŞARKISI", [("hep", "Daire, daire, yuvarlak!", {"show": P("daire", 300, 250, 110, "kirmizi", id="a"), "label": ("DAİRE", "kirmizi")}),
                             ("hep", "Kare, kare, dört köşe!", {"show": P("kare", 470, 250, 110, "mavi", id="b"), "label": ("KARE", "mavi")}),
                             ("hep", "Üçgen, üçgen, üç köşe!", {"show": P("ucgen", 640, 250, 110, "yesil", id="c"), "label": ("ÜÇGEN", "yesil")}),
                             ("hep", "Yıldız, yıldız parlıyor!", {"show": P("yildizsekil", 810, 250, 110, "sari", id="d"), "label": ("YILDIZ", "sari")}),
                             ("hep", "Kalp, kalp, sevgi dolu!", {"show": P("kalp", 980, 250, 110, "pembe", id="e"), "label": ("KALP", "pembe")}),
                             ("hep", "Şekiller çok eğlenceli!", {"label": ("", None)})], style="gsong")
    outro(ep, ["Bugün şekilleri öğrendik!", ("zipzip", "Daire, kare, üçgen!"),
               ("pofuduk", "Yıldız ve kalp! Bir sonraki bölümde çiftliğe gidiyoruz!")])
    return ep


# =====================================================================  8
ANIMALS = [("inek", "İNEK", "inek", "Möö! Möö!", None), ("kedi", "KEDİ", "kedi", "Miyav! Miyav!", "#ffa04d"),
           ("kopek", "KÖPEK", "köpek", "Hav hav! Hav hav!", None), ("koyun", "KOYUN", "koyun", "Mee! Mee!", None),
           ("tavuk", "TAVUK", "tavuk", "Gıt gıt gıdak!", None), ("ordek", "ÖRDEK", "ördek", "Vak vak! Vak vak!", "sari"),
           ("kurbaga", "KURBAĞA", "kurbağa", "Vırak vırak!", None), ("ari", "ARI", "arı", "Vızzz! Vızzz!", None)]


def animal_scene(ep, a, guide, scene="ciftlik"):
    kind, etk, ad, sound, c = a
    s = ep.shot(scene, cast={"bulut": 180, guide: 1100}, music="bed")
    s.say(guide, "Bak, kim geldi?", act="point_l", show=P(kind, 640, 470, 200, c, id="an", bob=2), sfx="sparkle")
    s.wait(1.6, acts={"bulut": "think"})
    s.say("bulut", f"Bu bir {ad}!", act="jump", label=(etk, "#ff8c1a"), hl=["an"], sfx="ding")
    s.say(guide, f"{tr_cap(ad)} ne der?", act="talk")
    s.wait(1.8, acts={"bulut": "think"})
    s.say("hep", sound, act="cheer", hl=["an"])
    s.say(guide, "Sen de söyle bakalım!", act="point_up")
    s.wait(2.0, acts={"bulut": "clap", guide: "clap"})
    s.say("bulut", f"{sound}", act="jump", hl=["an"])
    return s


def ep8():
    ep = Episode(8, "Çiftlikte Bir Gün", "ciftlikte-bir-gun")
    intro(ep)
    s = ep.shot("salon", cast={"anne": 300, "bulut": 640, "baba": 980}, music="bedf")
    s.say("baba", "Bugün dedemin çiftliğine gidiyoruz!", act="wave")
    s.say("bulut", "Çiftlikte neler var babacığım?", act="think")
    s.say("anne", "Bir sürü hayvan var! Hadi gidip görelim!", act="point_r")
    s.say("bulut", "Yaşasın! Hayvanları çok seviyorum!", act="jump", fx="hearts", sfx="boing")

    s = ep.shot("ciftlik", cast={"zipzip": {"x": 300, "enter": "l"}, "bulut": {"x": 560, "enter": "l"}, "pofuduk": {"x": 760, "enter": "l"}}, music="bed")
    s.say("zipzip", "Çiftliğe geldik! Ne kadar büyük!", act="jump")
    s.say("pofuduk", "Şuradaki kırmızı ev ne?", act="point_r")
    s.say("bulut", "O bir ahır! Hayvanlar orada yaşıyor!", act="point_r")

    for i, a in enumerate(ANIMALS[:4]):
        animal_scene(ep, a, ["baba", "zipzip", "anne", "pofuduk"][i])
    song(ep, "ÇİFTLİK ŞARKISI", [("hep", "Çiftlikte bir inek var, möö möö!", {"show": P("inek", 330, 300, 130, None, id="a")}),
                               ("hep", "Çiftlikte bir kedi var, miyav miyav!", {"show": P("kedi", 640, 300, 120, "#ffa04d", id="b")}),
                               ("hep", "Çiftlikte bir köpek var, hav hav!", {"show": P("kopek", 950, 300, 120, None, id="c")}),
                               ("hep", "Möö, miyav, hav hav! Ne güzel bir çiftlik!", {"act": "cheer"})],
         style="fsong")
    for i, a in enumerate(ANIMALS[4:]):
        animal_scene(ep, a, ["anne", "baba", "zipzip", "pofuduk"][i], scene="bahce" if a[0] in ("kurbaga", "ari") else "ciftlik")

    # hayvan sayma
    count_scene(ep, 4, "tavuk", None, scene="ciftlik", counter="baba")
    count_scene(ep, 3, "koyun", None, scene="ciftlik", counter="zipzip")

    # Kim böyle der?
    s = ep.shot("ciftlik", cast={"bulut": 150, "anne": 1130}, music="playful")
    s.say("anne", "Şimdi bir oyun! Ben sesi çıkarayım, sen hayvanı bul!", act="wave", label=("KİM DER?", "#9b4de0"),
          show=[P(k, 330 + i * 155, 330, 120, c, id=f"q{i}") for i, (k, _, _, _, c) in enumerate(ANIMALS[:5])])
    for i in (2, 0, 4, 1, 3):
        kind, etk, ad, sound, c = ANIMALS[i]
        s.say("anne", f"{sound} Kim böyle der?", act="talk", label=("", None))
        s.wait(2.2, acts={"bulut": "think"})
        s.say("bulut", f"{tr_cap(ad)}!", act="point_r", hl=[f"q{i}"], label=(etk, "#ff8c1a"), sfx="ding")
        s.say("anne", "Doğru bildin!", act="clap")
    s.say("anne", "Bütün hayvanları biliyorsun! Aferin!", act="cheer", fx="confetti", sfx="tada", label=("", None))

    # renkler ve hayvanlar
    s = ep.shot("ciftlik", cast={"bulut": 180, "baba": 1100}, music="bedg")
    s.say("baba", "Hayvanların renkleri neler, biliyor musun?", act="talk")
    for k, c, txt, lab, word in [("koyun", None, "Koyun beyaz, pamuk gibi!", ("BEYAZ", "#ffffff"), "Beyaz"),
                                 ("ordek", "sari", "Ördek sarı!", ("SARI", "sari"), "Sarı"),
                                 ("kurbaga", "yesil", "Kurbağa yeşil!", ("YEŞİL", "yesil"), "Yeşil"),
                                 ("kedi", "#ffa04d", "Kedi turuncu!", ("TURUNCU", "turuncu"), "Turuncu")]:
        s.say("baba", txt, show=P(k, 640, 400, 160, c, id="rk"), hide="all", label=lab, hl=["rk"])
        s.say("bulut", word + "!", act="pump", hl=["rk"])
    s.say("baba", "Hayvanlar çok renkli!", act="cheer", fx="confetti", sfx="tada", label=("", None), hide="all")

    s = ep.shot("ciftlik", cast=dict(ALL5), music="bed")
    s.say("anne", "Hayvanlara hoşça kal diyelim!", act="wave")
    s.say("hep", "Hoşça kal inek! Hoşça kal kedi! Hoşça kal köpek!", act="wave2")
    s.say("baba", "Hayvanlara her zaman nazik davranırız. Onları severiz.", act="talk", fx="hearts")
    song(ep, "ÇİFTLİK ŞARKISI", ["Çiftlikte bir koyun var, mee mee!", "Çiftlikte bir tavuk var, gıt gıdak!",
                               "Gölde bir ördek var, vak vak!", "Bahçede bir arı var, vızz vızz!",
                               ("hep", "Ne güzel bir çiftlik, ne güzel hayvanlar!", {"act": "cheer"})], style="gsong")
    outro(ep, ["Çiftlikte çok eğlendik!", ("zipzip", "Möö! Miyav! Hav hav!"),
               ("pofuduk", "Bir sonraki bölümde büyük çocuk tuvaletini kullanacağız!")])
    return ep


# =====================================================================  9
def ep9():
    ep = Episode(9, "Büyük Çocuk Tuvaleti", "buyuk-cocuk-tuvaleti")
    intro(ep)
    s = ep.shot("salon", cast={"anne": 300, "bulut": 640, "baba": 980}, music="bedf")
    s.say("baba", "Bulut, lazımlığı çok güzel kullanıyorsun!", act="clap")
    s.say("anne", "Artık büyük tuvaleti de deneyebilirsin. Annem ve babam gibi!", act="talk")
    s.say("bulut", "Büyük tuvalet mi? Ama o çok yüksek!", act="think", emo={"bulut": "surprised"})
    s.say("baba", "Merak etme! Sana bir basamak ve küçük bir oturak aldık.", act="talk")
    s.say("bulut", "Hadi görelim!", act="jump", sfx="boing")

    s = ep.shot("banyo", cast={"bulut": 760, "baba": 380}, music="playful")
    s.say("baba", "Bu yeşil basamağa çıkıyoruz. Tutunarak, yavaşça.", act="point_r", label=("BASAMAK", "#3cbf4a"))
    s.say("baba", "Klozetin üstüne küçük oturağı koyduk. Düşmezsin!", act="talk", label=("", None))
    s.say("bulut", "Biraz korkuyorum babacığım.", act="idle", emo={"bulut": "sad"})
    s.say("baba", "Ben hep yanındayım. Elimi tutabilirsin.", act="hug", fx="hearts")
    s.say("bulut", "Tamam! Ben cesurum!", act="pump")

    s = ep.shot("banyo", cast={"bulut": 560, "anne": 860}, music="playful")
    s.say("anne", "Büyük tuvaletin adımlarını sayalım!", act="wave", label=("ADIMLAR", "#ff6fb1"))
    steps = ["Bir: Çişin gelince söyle!", "İki: Basamağa çık.", "Üç: Şortunu indir ve otur.",
             "Dört: Çişini ya da kakanı yap.", "Beş: Tuvalet kâğıdıyla sil. Annem yardım eder.",
             "Altı: Sifonu çek!", "Yedi: Ellerini sabunla yıka!"]
    for i, st in enumerate(steps):
        kw = dict(label=(str(i + 1), STEP_COL), sfx="ding")
        if i == 5:
            kw["sfx"] = "flush"
        s.say("anne", st, **kw)
        s.say("bulut", st.split(": ")[1], act="pump" if i != 2 else "sit_talk", pause=0.4,
              acts={"bulut": "sit"} if i in (2, 3) else None)
    s.say("anne", "Harika! Hepsini öğrendin!", act="cheer", fx="confetti", sfx="tada", label=("", None))

    s = ep.shot("banyo", cast={"bulut": 1080, "zipzip": 640, "pofuduk": 300}, music="bed")
    s.say("bulut", "Arkadaşlar, ben büyük tuvaleti kullandım!", act="cheer")
    s.say("zipzip", "Vay! Sifonu çekmek nasıl bir şey?", act="jump", emo={"zipzip": "surprised"})
    s.wait(2.2, sfx="flush", acts={"bulut": "point_r"})
    s.say("bulut", "Şırrrr! Hoşça kal çiş!", act="wave")
    s.say("pofuduk", "Biraz gürültülü ama çok eğlenceli!", act="clap")
    s.say("hep", "Hoşça kal çiş! Hoşça kal kaka!", act="wave2")

    song(ep, "TUVALET ŞARKISI", ["Basamağa çıkarım,", "Otururum, yaparım!", "Silerim, sifonu çekerim,",
                              "Ellerimi yıkarım!", ("hep", "Büyük çocuk oldum ben!", {"act": "cheer"})], style="gsong")

    # Dışarı çıkmadan önce
    s = ep.shot("salon", cast={"anne": 300, "bulut": 640, "zipzip": 980}, music="bedf")
    s.say("anne", "Parka gitmeden önce ne yapıyoruz?", act="talk", label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Tuvalete gidiyoruz!", act="pump", label=("ÖNCE TUVALET", "#2f7de1"))
    s.say("anne", "Evet! Uyumadan önce de tuvalete gideriz.", act="clap", show=P("ay", 640, 260, 120, None, id="ay"))
    s.say("zipzip", "Ve uzun bir yolculuktan önce de!", act="jump", show=P("araba", 840, 300, 120, "kirmizi", id="ar"))
    s.say("bulut", "Önce tuvalet, sonra oyun!", act="cheer", fx="confetti", sfx="tada", label=("", None))

    # Parkta çişi gelir
    s = ep.shot("park", cast={"bulut": 640, "baba": 300, "pofuduk": 980}, music="bed")
    s.say("pofuduk", "Kaydıraktan kayalım! Viiii!", act="cheer", sfx="whoosh")
    s.say("bulut", "Babacığım! Çişim geldi!", act="wave", label=("ÇİŞİM GELDİ!", "#2f7de1"), emo={"bulut": "surprised"})
    s.say("baba", "Söylediğin için aferin sana! Hemen tuvalete gidelim.", act="clap", fx="hearts")
    s.say("bulut", "Tuttum, söyledim! Ben büyük çocuğum!", act="pump", label=("", None))
    s.say("baba", "Parkın tuvaletinde de ellerimizi yıkadık. Şimdi oyuna devam!", act="cheer", sfx="tada")

    # Külot
    s = ep.shot("oyun", cast={"bulut": 200, "anne": 1080}, music="playful")
    s.say("anne", "Sana bir sürprizim var Bulut! Büyük çocuk külotları!", act="wave",
          show=row("kulot", 3, y=300, s=130, c=["#2f7de1", "#ef3b3b", "#3cbf4a"], x0=460, x1=820), label=("KÜLOT", "#ff6fb1"))
    s.say("bulut", "Ooo! Üstünde yıldızlar var!", act="jump", emo={"bulut": "surprised"})
    s.say("anne", "Hangi renk külotu giymek istersin?", act="talk", label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Mavi olanı!", act="point_r", hl=["kulot0"], label=("MAVİ", "mavi"), sfx="ding")
    s.say("anne", "Külotunu ıslatmamak için çişin gelince söylemeyi unutma!", act="talk", label=("", None))
    s.say("bulut", "Söz anneciğim! Külotumu kuru tutacağım!", act="cheer", fx="hearts")

    # Gece
    s = ep.shot("yatak", cast={"bulut": dict(TUCKED), "anne": 640, "baba": 980}, music="lullaby")
    s.say("anne", "Uyku vakti. Uyumadan önce son bir kez tuvalete gittin mi?", act="talk", show=dict(BED))
    s.say("bulut", "Gittim anne! Ellerimi de yıkadım!", act="wave2")
    s.say("baba", "Aferin! Gece kaza olursa da sorun değil. Yavaş yavaş öğreniyoruz.", act="hug", fx="hearts")
    s.say("bulut", "İyi geceler anneciğim, iyi geceler babacığım.", act="idle")
    s.say("anne", "İyi geceler, büyük çocuk!", act="hug")

    # sabah ödülleri
    s = ep.shot("oyun", cast={"bulut": 200, "baba": 1080}, music="playful")
    s.say("baba", "Bu hafta çizelgende kaç yıldız var? Sayalım!", act="point_l", label=("YILDIZLAR", "#ffd21f"))
    for i in range(1, 8):
        x = 360 + ((i - 1) % 4) * 140
        y = 200 if i <= 4 else 330
        s.say("hep", f"{SAYI_B[i]}!", show=P("cikartma", x, y, 95, None, id=f"st{i}"), hl=[f"st{i}"],
              label=(str(i), "#2f7de1"), act="pump", pause=0.35)
    s.say("baba", "Yedi yıldız! Haftanın her günü bir yıldız!", act="cheer", fx="confetti", sfx="tada", label=("7", "#ef3b3b"))
    s.say("bulut", "Ben tuvalet şampiyonuyum!", act="jump")

    song(ep, "TUVALET ŞARKISI", ["Çişim geldi, söylerim!", "Basamağa çıkarım,", "Otururum, yaparım!",
                              "Sifonu çekerim, şırrr!", "Ellerimi yıkarım!", ("hep", "Büyük çocuk oldum ben!", {"act": "cheer"})],
         style="song")
    outro(ep, ["Ben artık büyük çocuğum!", ("zipzip", "Önce tuvalet, sonra oyun!"),
               ("pofuduk", "Bir sonraki bölümde Bulut'un büyük şenliği var!")])
    return ep


# =====================================================================  10
def ep10():
    ep = Episode(10, "Bulut'un Büyük Şenliği", "bulutun-buyuk-senligi")
    intro(ep)
    s = ep.shot("salon", cast={"anne": 300, "bulut": 640, "baba": 980}, music="bedf")
    s.say("anne", "Günaydın doğum günü çocuğu!", act="wave", fx="confetti", sfx="tada")
    s.say("bulut", "Doğum günü mü? Benim doğum günüm mü?", act="jump", emo={"bulut": "surprised"})
    s.say("baba", "Evet! Bugün iki yaşına giriyorsun! Bir şenlik yapacağız!", act="cheer", label=("2", "#ff6fb1"))
    s.say("bulut", "Yaşasın! Şenlik! Arkadaşlarım da gelecek mi?", act="jump", label=("", None))
    s.say("anne", "Elbette! Hadi hazırlanalım!", act="clap")

    # süsleme - renkler
    s = ep.shot("salon", cast={"bulut": 200, "anne": 1080}, music="playful")
    s.say("anne", "Önce balonları asalım. Balonların renklerini söyle bakalım!", act="wave")
    for i, c in enumerate(["kirmizi", "mavi", "sari", "yesil", "turuncu", "mor", "pembe"]):
        ad, etk = RENK[c]
        s.say("bulut", f"{tr_cap(ad)}!", show=P("balon", 340 + i * 95, 230 + (i % 2) * 40, 100, c, id=f"b{i}"),
              hl=[f"b{i}"], label=(etk, c), act="pump", pause=0.45)
    s.say("anne", "Yedi renkli balon! Gökkuşağı gibi!", act="cheer", fx="confetti", sfx="tada", label=("7", "#ef3b3b"))

    s = ep.shot("salon", cast={"zipzip": {"x": 360, "enter": "l"}, "bulut": 640, "pofuduk": {"x": 920, "enter": "r"}}, music="bed")
    s.say("hep", "İyi ki doğdun Bulut!", act="cheer", fx="confetti", sfx="tada")
    s.say("zipzip", "Sana bir hediye getirdim!", act="jump", show=P("hediye", 470, 520, 110, "kirmizi", id="h1"))
    s.say("pofuduk", "Ben de! Sana bir kitap aldım!", act="wave", show=P("kitap", 800, 360, 120, "mor", id="h2"))
    s.say("bulut", "Teşekkür ederim arkadaşlar! Sizi çok seviyorum!", act="hug", fx="hearts")

    # Şenlikten önce tuvalet + el yıkama
    s = ep.shot("salon", cast=dict(ALL5), music="bedf")
    s.say("baba", "Pasta yemeden önce ne yapıyoruz?", act="talk")
    s.wait(2.0, acts={"bulut": "think", "zipzip": "think", "pofuduk": "think"})
    s.say("bulut", "Tuvalete gidiyoruz ve ellerimizi yıkıyoruz!", act="pump")
    s.say("anne", "Aferin! Hepiniz büyük çocuksunuz!", act="clap", fx="hearts")
    potty_steps(ep, teacher="anne", learner="bulut", extra_cast={"zipzip": 1180})

    # Pasta ve mumlar
    s = ep.shot("mutfak", cast={"anne": 220, "bulut": 640, "baba": 1060}, music="bed")
    s.say("baba", "İşte doğum günü pastası!", show=P("pasta", 640, 330, 220, None, id="pasta"), sfx="sparkle", act="point_l")
    s.say("anne", "Pastanın üstünde kaç mum var? Sayalım!", label=("", None))
    for i in range(1, 4):
        s.say("hep", f"{SAYI_B[i]}!", label=(str(i), "#2f7de1"), act="pump", hl=["pasta"], pause=0.4)
    s.say("anne", "Üç mum! İki yaşın için iki mum ve bir tane de şans mumu!", label=("3", "#ef3b3b"))
    s.say("baba", "Hadi bir dilek tut ve üfle!", act="talk", label=("", None))
    s.say("bulut", "Püüüf!", act="jump", sfx="whoosh", fx="confetti")
    s.say("herkes", "İyi ki doğdun Bulut! Yaşasın!", act="cheer", sfx="tada", fx="confetti")

    song(ep, "DOĞUM GÜNÜ", ["Bugün senin günün, Bulut!", "Hep birlikte kutlayalım!", "Balonlar, pasta, hediyeler,",
                          "Hadi el çırpalım!", "İyi ki doğdun, iyi ki varsın!",
                          ("herkes", "İyi ki doğdun Bulut!", {"act": "cheer"})], style="gsong",
         cast={"anne": 170, "zipzip": 420, "bulut": 640, "pofuduk": 860, "baba": 1110})

    # Büyük tekrar oyunu
    s = ep.shot("oyun", cast={"bulut": 150, "zipzip": 1130}, music="playful")
    s.say("zipzip", "Şenlik oyunu! Bakalım neler öğrendik!", act="jump", label=("BİLGİ OYUNU", "#9b4de0"))
    s.say("zipzip", "Bu ne renk?", show=P("elma", 640, 320, 170, "kirmizi", id="q1"), label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Kırmızı!", act="jump", label=("KIRMIZI", "kirmizi"), hl=["q1"], sfx="ding")
    s.say("zipzip", "Bu hangi şekil?", show=P("ucgen", 640, 320, 170, "yesil", id="q2"), hide=["q1"], label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Üçgen!", act="jump", label=("ÜÇGEN", "yesil"), hl=["q2"], sfx="ding")
    s.say("zipzip", "Burada kaç tane yıldız var?", show=row("yildiz", 4, y=320, s=110, c="sari", x0=460, x1=820),
          hide=["q2"], label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Bir, iki, üç, dört! Dört yıldız!", act="pump", label=("4", "#2f7de1"), sfx="ding")
    s.say("zipzip", "Bu hayvan ne der?", show=P("kedi", 640, 330, 170, "#ffa04d", id="q4"), hide="all", label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Miyav! Miyav!", act="jump", label=("KEDİ", "#ff8c1a"), hl=["q4"], sfx="ding")
    s.say("zipzip", "Çişin gelince ne yaparsın?", hide="all", label=("", None))
    s.wait(2.0, acts={"bulut": "think"})
    s.say("bulut", "Anneme söylerim ve tuvalete giderim!", act="pump", label=("SÖYLERİM!", "#2f7de1"), sfx="ding")
    s.say("zipzip", "Hepsini bildin! Sen bir şampiyonsun!", act="cheer", fx="confetti", sfx="tada", label=("", None))

    # dans partisi
    song(ep, "DANS ZAMANI", ["Ellerini yukarı kaldır!", ("hep", "Zıpla, zıpla, zıpla!", {"act": "jump"}),
                           ("hep", "Ellerini çırp, çırp, çırp!", {"act": "clap"}), ("hep", "Döndür, döndür, dans et!", {"act": "dance"}),
                           ("hep", "El salla, merhaba!", {"act": "wave2"}), ("herkes", "Şenlik çok güzel!", {"act": "cheer"})],
         style="song", cast={"anne": 170, "zipzip": 420, "bulut": 640, "pofuduk": 860, "baba": 1110}, act="dance")

    # Uyku rutini
    s = ep.shot("yatak", cast={"bulut": 640, "anne": 300, "baba": 980}, music="lullaby")
    s.say("anne", "Ne güzel bir gündü! Artık uyku vakti.", act="talk")
    s.say("baba", "Uyumadan önce neler yapıyoruz? Hatırlıyor musun?", act="talk")
    s.say("bulut", "Pijamalarımı giyiyorum!", act="pump", label=("1", STEP_COL))
    s.say("bulut", "Dişlerimi fırçalıyorum!", act="brush", label=("2", STEP_COL), sfx="brush")
    s.say("bulut", "Tuvalete gidiyorum ve ellerimi yıkıyorum!", act="wash", label=("3", STEP_COL))
    s.say("bulut", "Ve annem bana masal okuyor!", act="cheer", label=("4", STEP_COL), show=P("kitap", 640, 330, 130, "mor", id="kt"))
    s.say("anne", "Bir varmış, bir yokmuş. Bir zamanlar, renkli bir bahçede, Bulut adında minik bir çocuk yaşarmış.", label=("", None))
    s.say("anne", "Bulut her gün yeni bir şey öğrenirmiş. Renkleri, sayıları, şekilleri...")
    s.say("anne", "Ve en önemlisi, arkadaşlarını ve ailesini çok severmiş.", fx="hearts")
    s.say("bulut", "O benim! Masaldaki Bulut benim!", act="idle", emo={"bulut": "surprised"})
    s.say("baba", "Evet, o sensin! İyi geceler, sevgili oğlum.", act="hug", hide="all")
    s.say("bulut", "İyi geceler anneciğim. İyi geceler babacığım. İyi geceler arkadaşlar.", act="sleep")

    s = ep.shot("yatak", cast={"bulut": dict(TUCKED, act="sleep"), "anne": (640, "idle"), "baba": (980, "idle")}, music="lullaby")
    s.wait(1.0, show=dict(BED))
    s.say("anne", "Parla parla küçük yıldız,", show=row("yildiz", 3, y=150, s=70, c="sari", x0=440, x1=700), act="talk")
    s.say("anne", "Gökyüzünde ne kadar güzelsin.", act="talk")
    s.say("baba", "Uyu, uyu, minik Bulut,", act="talk")
    s.say("baba", "Yarın yine oynarız.", act="talk")
    s.say("anne", "İyi geceler.", act="talk", fx="hearts")
    s.wait(3.0)
    outro(ep, ["Hepinize teşekkürler arkadaşlar!", ("zipzip", "Renkler, sayılar, şekiller!"),
               ("pofuduk", "Çişin gelince söyle, ellerini yıka!")])
    return ep


EPISODES = [ep1, ep2, ep3, ep4, ep5, ep6, ep7, ep8, ep9, ep10]
