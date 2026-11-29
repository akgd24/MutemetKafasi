"""Bölümlerde tekrar tekrar kullanılan hazır sahne kalıpları."""
from engine import P, row


def tr_cap(s):
    """Türkçe büyük harfle başlatma (i -> İ, ı -> I)."""
    if not s:
        return s
    f = {"i": "İ", "ı": "I"}.get(s[0], s[0].upper())
    return f + s[1:]


SAYI = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz", "on"]
SAYI_B = [tr_cap(s) for s in SAYI]

RENK = {  # anahtar: (ad, büyük harfli etiket)
    "kirmizi": ("kırmızı", "KIRMIZI"), "mavi": ("mavi", "MAVİ"), "sari": ("sarı", "SARI"),
    "yesil": ("yeşil", "YEŞİL"), "turuncu": ("turuncu", "TURUNCU"), "mor": ("mor", "MOR"),
    "pembe": ("pembe", "PEMBE"), "beyaz": ("beyaz", "BEYAZ"), "kahverengi": ("kahverengi", "KAHVERENGİ"),
}

HOME_CAST = {"anne": 300, "bulut": 640, "baba": 980}
ALL5 = {"anne": 170, "zipzip": 420, "bulut": 640, "pofuduk": 860, "baba": 1110}


def intro(ep, extra=None):
    s = ep.shot("title", cast={"anne": (170, "dance"), "zipzip": (420, "dance"), "bulut": (640, "dance"),
                                "pofuduk": (860, "dance"), "baba": (1110, "dance")},
                music="theme", quant=True, overlay=("title", f"Bölüm {ep.no}", ep.title))
    for c in s.cast.values():
        c["y"] = 700
        c["s"] *= 0.82
    s.wait(4.0, sfx="sparkle")
    s.say("hep", "Bulut ve arkadaşları!", act="dance")
    s.say("hep", "Hep birlikte oynarız!", act="dance")
    s.say("hep", "Renkleri, sayıları, neşeyle öğreniriz!", act="dance")
    s.say("herkes", "Hadi gel, sen de katıl! Yaşasın!", act="cheer", fx="confetti", sfx="tada")
    s.wait(1.0)


def outro(ep, last_words):
    s = ep.shot("bahce", cast=dict(ALL5), music="theme")
    s.say("bulut", last_words[0], act="wave")
    for sp, tx in last_words[1:]:
        s.say(sp, tx)
    s.say("anne", "Bugün çok güzel oynadık, değil mi?")
    s.say("baba", "Yine görüşmek üzere, minik arkadaşım!", act="wave")
    s2 = ep.shot("title", cast={k: (v, "dance") for k, v in ALL5.items()}, music="theme", quant=True,
                 overlay=("end", "Hoşça kal!"))
    for c in s2.cast.values():
        c["y"] = 700
        c["s"] *= 0.82
    s2.say("hep", "Hoşça kal, hoşça kal!", act="wave2")
    s2.say("hep", "Yine görüşürüz!", act="dance")
    s2.say("herkes", "El sallayalım, bay bay!", act="wave", fx="hearts", sfx="sparkle")
    s2.wait(2.5, acts={k: "wave" for k in ALL5})


OBJ_NAMES = {
    "balon": "balon", "elma": "elma", "araba": "araba", "cilek": "çilek", "top": "top",
    "balik": "balık", "yildiz": "yıldız", "ordek": "ördek", "muz": "muz", "yaprak": "yaprak",
    "kurbaga": "kurbağa", "portakal": "portakal", "havuc": "havuç", "uzum": "üzüm",
    "kelebek": "kelebek", "cicek": "çiçek", "kalp": "kalp", "blok": "küp", "hediye": "hediye",
    "bardak": "bardak", "havlu": "havlu", "kare": "kare", "daire": "daire",
}


def color_lesson(ep, key, items, helper="zipzip", scene="sahne", music="bed"):
    """Bir rengi tanıtan ~1.5-2 dakikalık bölüm."""
    ad, etiket = RENK[key]
    Ad = tr_cap(ad)
    s = ep.shot(scene, cast={"bulut": 200, helper: 1080}, music=music)
    first = items[0]
    s.say(helper, "Bulut, bak! Sana bir sürprizim var!", act="wave")
    s.say("bulut", "Sürpriz mi? Ne o, ne o?", act="jump", emo={"bulut": "surprised"})
    s.wait(1.0, show=P(first, 640, 330, 230, key, id="o0"), sfx="sparkle")
    s.say(helper, f"Bu bir {OBJ_NAMES[first]}! {Ad} bir {OBJ_NAMES[first]}!", act="point_l",
          label=(etiket, key), sfx="ding", hl=["o0"])
    s.say("bulut", f"{Ad}! {Ad}!", act="jump", hl=["o0"])
    s.say(helper, f"Hadi, sen de söyle: {ad}!", act="point_up")
    s.wait(2.2, acts={"bulut": "clap", helper: "clap"})
    s.say("hep", f"{Ad}!", act="cheer", hl=["o0"])
    s.say(helper, "Aferin sana! Çok güzel söyledin!", act="clap", fx="confetti", sfx="tada")
    # diğer nesneler
    s2 = ep.shot(scene, cast={"bulut": 160, helper: 1120}, music=music)
    xs = [380, 640, 900]
    s2.say("bulut", f"Başka {ad} neler var?", act="think", label=(etiket, key))
    for i, it in enumerate(items[1:4]):
        nm = OBJ_NAMES[it]
        s2.wait(0.6, show=P(it, xs[i], 360, 170, key, id=f"p{i}"))
        s2.say(helper if i % 2 == 0 else "bulut", f"{Ad} bir {nm}!", hl=[f"p{i}"], act="point_l" if i % 2 == 0 else "point_r")
        s2.say("hep", f"{Ad} {nm}!", hl=[f"p{i}"])
    s2.say("bulut", f"Hepsi {ad}! Çok güzel!", act="cheer", fx="confetti", sfx="tada")
    s2.say(helper, f"Senin etrafında {ad} bir şey var mı? Hadi bul, göster!", act="point_up")
    s2.wait(3.5, acts={"bulut": "think", helper: "idle"}, sfx="twinkle")
    s2.say("bulut", "Buldun mu? Harika! Çok akıllısın!", act="clap", fx="hearts")


def color_quiz(ep, keys, objkind="balon", asker="anne", scene="bahce"):
    """Hangisi ...? oyunu."""
    s = ep.shot(scene, cast={"bulut": 170, asker: 1110 if asker != "baba" else 1120}, music="playful")
    n = len(keys)
    xs = [300 + i * (680 / max(1, n - 1)) for i in range(n)] if n > 1 else [640]
    s.say(asker, "Hadi bir oyun oynayalım! Adı: Hangisi?", act="wave",
          show=[P(objkind, int(xs[i]), 300, 150, k, id=f"q{i}") for i, k in enumerate(keys)], label=("HANGİSİ?", "#ff6fb1"))
    for i, k in enumerate(keys):
        ad, etk = RENK[k]
        s.say(asker, f"Hangisi {ad}? Göster bakalım!", act="point_up", label=("", None))
        s.wait(2.4, acts={"bulut": "think"})
        s.say("bulut", f"İşte! Bu {ad}!", act="point_r", hl=[f"q{i}"], label=(etk, k), sfx="ding")
        s.say(asker, "Evet! Bravo!", act="clap", hl=[f"q{i}"])
    s.say(asker, "Bütün renkleri bildin! Sen bir renk ustasısın!", act="cheer", fx="confetti", sfx="tada", label=("", None))


def color_song(ep, keys, objkind="balon", style="song"):
    s = ep.shot("sahne", cast={"zipzip": 170, "bulut": 640, "pofuduk": 1110}, music=style, quant=True)
    for c in s.cast.values():
        c["act"] = "dance"
    s.wait(1.0, label=("RENK ŞARKISI", "#ff6fb1"))
    xs = [190 + i * (900 / max(1, len(keys) - 1)) for i in range(len(keys))] if len(keys) > 1 else [640]
    for i, k in enumerate(keys):
        ad, etk = RENK[k]
        nm = OBJ_NAMES.get(objkind, objkind)
        s.say("hep", f"{tr_cap(ad)}, {ad}, {ad} {nm}!", act="dance", label=(etk, k),
              show=P(objkind, int(xs[i]) + 80, 250, 120, k, id=f"s{i}"), hl=[f"s{i}"])
        s.say("hep", f"Hadi söyle, {ad}!", act="clap", hl=[f"s{i}"])
    s.say("hep", "Renkler, renkler, ne güzel renkler!", act="dance", label=("", None))
    s.say("hep", "Gökkuşağı gibi, ne güzel renkler!", act="cheer", fx="confetti",
          show=P("gokkusagi", 640, 330, 300, None, id="rb", layer="back"))
    s.wait(1.5)


def count_scene(ep, n, kind, color=None, scene="sahne", counter="pofuduk", start=1, y=300, s_=None,
                cast=None, existing=0, music="bed"):
    """Nesneleri tek tek ekleyerek 'start'tan n'e kadar sayar."""
    nm = OBJ_NAMES.get(kind, kind)
    s = ep.shot(scene, cast=cast or {"bulut": 140, counter: 1140}, music=music)
    total = n
    size = s_ or (150 if total <= 5 else 105)
    per_row = total if total <= 5 else 5
    def pos(i):
        r, c = divmod(i, per_row)
        cnt = per_row
        x = 640 + (c - (cnt - 1) / 2) * (size * 1.25)
        return int(x), int(y + r * size * 1.25 - (0 if total <= 5 else size * 0.5))
    pre = [P(kind, *pos(i), size, color, id=f"c{i}", silent=True) for i in range(start - 1)]
    s.say(counter, f"Hadi {nm} sayalım! Benimle say!", act="wave", show=pre, label=("", None))
    for i in range(start - 1, n):
        x, yy = pos(i)
        s.say("hep", f"{SAYI_B[i + 1]}!", show=P(kind, x, yy, size, color, id=f"c{i}"),
              hl=[f"c{i}"], label=(str(i + 1), "#2f7de1"), act="pump", pause=0.55)
    s.say(counter, f"{SAYI_B[n]} {nm}! Tam {SAYI[n]} tane!", act="cheer", label=(str(n), "#ef3b3b"),
          hl=[f"c{i}" for i in range(n)], fx="confetti", sfx="tada")
    s.say("bulut", f"Yaşasın! {SAYI_B[n]}!", act="jump")
    return s


def number_intro(ep, k, kind, color=None, teacher="baba", scene="oyun"):
    """Tek bir sayıyı tanıtır: büyük rakam + parmak/nesne."""
    nm = OBJ_NAMES.get(kind, kind)
    s = ep.shot(scene, cast={"bulut": 170, teacher: 1110}, music="bed")
    s.say(teacher, f"Bak, bu sayının adı {SAYI[k]}!", act="point_l", label=(str(k), "#ff8c1a"), sfx="ding")
    s.say("bulut", f"{SAYI_B[k]}!", act="jump")
    s.say(teacher, f"Sen de söyle: {SAYI[k]}!", act="point_up")
    s.wait(2.0, acts={"bulut": "clap"})
    items = row(kind, k, y=360 if k <= 5 else 330, s=130 if k <= 5 else 95, c=color,
                x0=640 - min(4, k - 1) * 90, x1=640 + min(4, k - 1) * 90) if k <= 5 else \
        row(kind, 5, y=300, s=95, c=color, x0=420, x1=860, ids=[f"a{i}" for i in range(5)]) + \
        row(kind, k - 5, y=420, s=95, c=color, x0=420, x1=420 + (k - 6) * 110, ids=[f"b{i}" for i in range(k - 5)])
    s.say(teacher, f"{SAYI_B[k]} tane {nm}!", show=items, act="talk", sfx="sparkle")
    s.say("hep", f"{SAYI_B[k]} {nm}!", act="cheer", fx="confetti")


def song(ep, title, verses, style="song", scene="sahne", cast=None, act="dance", tc="#ff6fb1", finale=True):
    """Genel şarkı sahnesi. verses: str (hep söyler) ya da (konuşmacı, metin, {ek})."""
    s = ep.shot(scene, cast=cast or {"zipzip": 170, "bulut": 640, "pofuduk": 1110}, music=style, quant=True)
    for c in s.cast.values():
        c["act"] = act
    s.wait(1.0, label=(title, tc), sfx="sparkle")
    for i, v in enumerate(verses):
        if isinstance(v, str):
            v = ("hep", v, {})
        elif len(v) == 2:
            v = (v[0], v[1], {})
        sp, tx, kw = v
        kw = dict(kw)
        kw.setdefault("act", act)
        if i == 0:
            kw.setdefault("label", ("", None))
        s.say(sp, tx, **kw)
    if finale:
        s.wait(1.2, acts={k: "cheer" for k in s.cast}, fx="confetti", sfx="tada")
    return s


def howmany(ep, rounds, asker="baba", scene="oyun", music="playful"):
    """'Kaç tane var?' oyunu. rounds: [(nesne, adet, renk), ...]"""
    s = ep.shot(scene, cast={"bulut": 150, asker: 1130}, music=music)
    s.say(asker, "Şimdi bir oyun oynayalım: Kaç tane?", act="wave", label=("KAÇ TANE?", "#9b4de0"))
    for r, (kind, n, c) in enumerate(rounds):
        nm = OBJ_NAMES.get(kind, kind)
        ids = [f"h{r}_{i}" for i in range(n)]
        sz = 130 if n <= 5 else 95
        items = row(kind, n, y=330, s=sz, c=c, x0=640 - (n - 1) * sz * 0.6, x1=640 + (n - 1) * sz * 0.6, ids=ids)
        s.say(asker, f"Burada kaç tane {nm} var?", show=items, hide="all", act="point_l", label=("", None))
        s.wait(2.2, acts={"bulut": "think"})
        s.say("bulut", "Hadi birlikte sayalım!", act="pump")
        for i in range(n):
            s.say("hep", f"{SAYI_B[i + 1]}!", hl=[ids[i]], pause=0.3, label=(str(i + 1), "#2f7de1"), act="pump")
        s.say(asker, f"Evet! {SAYI_B[n]} tane {nm}! Aferin!", act="clap", hl=ids, fx="confetti",
              sfx="tada", label=(str(n), "#ef3b3b"))
