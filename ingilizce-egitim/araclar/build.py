"""Seviye çalışma kitabı üretici.

Kullanım: python3 build.py A1   (veya: all)
Kaynak: ../kaynak/<SEVIYE>.txt  →  Çıktı: ../pdf/<SEVIYE>-Calisma-Kitabi.pdf

Kaynak dosya biçimi:
  @level A1 | Temel | days=5 | lang=tr | guide=02-A1-temel.md
  @unit 1.1 | Ünite başlığı
  @vocab              kelime | türkçe | örnek cümle      (satırlar, @ ile biten bir sonraki komuta kadar)
  @section Talimat    soru | cevap                      (cevap yoksa: serbest cevap)
  @drill ad sayı      (drills.py)
  @oral Talimat       sesli soru | örnek cevap
  @reading Başlık     paragraf satırları ... sonra @q soru | cevap
  @speak metin        konuşma görevi
  @write metin        yazma görevi
  @claude metin       Claude ile pratik odak cümlesi
"""
import html
import os
import re
import subprocess
import sys

import drills

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "kaynak")
OUT = os.path.join(ROOT, "pdf")

CSS = """
body{font-family:"DejaVu Sans",Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#222}
h1{color:#14427a;border-bottom:3px solid #14427a;padding-bottom:4px;page-break-before:always;font-size:20pt}
h1.first{page-break-before:avoid}
h2{color:#14427a;border-bottom:1px solid #bbb;margin-top:1.4em;page-break-after:avoid}
h3{color:#2b6cb0;margin-bottom:.3em;page-break-after:avoid}
h4{color:#333;margin:.8em 0 .2em}
table{border-collapse:collapse;width:100%;margin:6px 0;font-size:9.3pt}
th,td{border:1px solid #bbb;padding:3px 6px;vertical-align:top}
th{background:#e8f0fb}
tr{page-break-inside:avoid}
blockquote{background:#f6f8fb;border-left:4px solid #2b6cb0;margin:8px 0;padding:6px 12px}
ol.q{padding-left:2.2em;margin:.2em 0}
ol.q li{margin:.25em 0;page-break-inside:avoid}
.blank{display:inline-block;border-bottom:1px dotted #888;min-width:9em;margin-left:.4em}
.claude{background:#fff7e6;border:1px solid #f0c36d;border-radius:6px;padding:6px 10px;margin:6px 0;font-size:9.6pt}
.claude b{color:#a35b00}
.oral{background:#eefaf0;border-left:4px solid #2f9e44;padding:4px 10px;margin:6px 0}
.day{border:1px solid #ccd;border-radius:6px;padding:6px 10px;margin:8px 0;page-break-inside:avoid}
.day h4{margin:0 0 .3em;color:#14427a}
.score{text-align:right;color:#555;font-size:9.5pt;margin-top:.3em}
.key p{margin:.25em 0;font-size:9.6pt}
.cover{text-align:center;margin-top:30%}
.cover h1{border:none;font-size:30pt;page-break-before:avoid}
.reading{background:#fafafa;border:1px solid #ddd;padding:8px 12px;margin:6px 0;line-height:1.6}
code,pre{background:#f2f2f2;font-size:9.5pt}
"""

TXT = {
    "tr": {
        "quiz": "Seviyem {L}. Bugün '{T}' konusunu çalıştım. Bana bu konuda 10 soruluk bir mini sınav yap. Soruları tek tek sor, her cevabımdan sonra doğru mu yanlış mı söyle ve hatamı kısaca Türkçe açıkla.",
        "talk": "Seviyem {L}. Bugün '{T}' konusunu çalıştım. Benimle 10 dakika İngilizce sohbet et: {C} Her seferinde tek bir kısa soru sor, benim seviyeme uygun basit kelimeler kullan. Sohbetin sonunda en önemli 3 hatamı Türkçe açıkla ve doğru hâllerini yaz.",
        "roleplay": "Seviyem {L}. '{T}' konusuyla ilgili bir rol yapma oyunu oynayalım: {C} Sen karşı tarafı oyna, rolünden çıkma. Bitince bana daha doğal söyleyebileceğim 5 ifade öner.",
        "review": "Seviyem {L}. Bu hafta şu konuları çalıştım: {T}. Benimle 15 dakika bu konuları karışık kullanmamı gerektiren bir sohbet yap, sonra 10 soruluk karışık bir test sor ve en zayıf olduğum konuyu söyle.",
        "test": "Seviyem {L} ve seviye sonu sınavına hazırlanıyorum. Benimle 15 dakika gerçek bir sözlü sınav gibi konuş: önce kendimi tanıtmamı iste, sonra seviyenin tüm konularından sorular sor. Sonunda akıcılık, doğruluk ve kelime için 1–5 arası puan ver ve gerekçesini Türkçe açıkla.",
    },
    "en": {
        "quiz": "My level is {L}. Today I studied '{T}'. Give me a 10-question quiz on this topic, one question at a time. After each answer, tell me if it's correct and briefly explain my mistake.",
        "talk": "My level is {L}. Today I studied '{T}'. Have a 10-minute conversation with me: {C} Ask one question at a time and push me to give longer answers. At the end, list my 3 most important mistakes with corrections, and suggest 5 more natural or advanced phrases I could have used.",
        "roleplay": "My level is {L}. Let's do a role-play related to '{T}': {C} Stay in character and make it realistic, including some unexpected turns. Afterwards, give me feedback on fluency, range and accuracy (1–5 each).",
        "review": "My level is {L}. This week I studied: {T}. Talk with me for 15 minutes in a way that forces me to use all of these, then give me a 10-question mixed quiz and tell me which area is my weakest.",
        "test": "My level is {L} and I'm preparing for the end-of-level test. Interview me for 15 minutes like an official speaking exam (introduction, long turn, discussion). Then score me 1–5 on grammar, vocabulary, fluency, pronunciation (based on my word choice) and interaction, with reasons.",
    },
}


def esc(s):
    s = html.escape(s.strip())
    s = s.replace("___", '<span class="blank"></span>')
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)


def split2(line):
    if "|" in line:
        a, b = line.split("|", 1)
        return a.strip(), b.strip()
    return line.strip(), ""


def parse(path):
    level = {}
    units = []
    cur = None
    block = None
    with open(path, encoding="utf-8") as f:
        lines = f.read().splitlines()
    for raw in lines:
        line = raw.rstrip()
        if not line.strip() or line.lstrip().startswith("#"):
            if block and block["type"] == "reading" and not line.strip() and block["text"]:
                block["text"].append("")
            continue
        if line.startswith("@"):
            cmd, _, rest = line[1:].partition(" ")
            rest = rest.strip()
            if cmd == "level":
                parts = [p.strip() for p in rest.split("|")]
                level = {"code": parts[0], "name": parts[1]}
                for p in parts[2:]:
                    k, v = p.split("=")
                    level[k.strip()] = v.strip()
                block = None
            elif cmd == "unit":
                uid, title = split2(rest)
                cur = {"id": uid, "title": title, "vocab": [], "blocks": [], "claude": [], "speak": [], "write": []}
                units.append(cur)
                block = None
            elif cmd == "vocab":
                block = {"type": "vocab"}
            elif cmd == "section":
                block = {"type": "section", "title": rest, "items": []}
                cur["blocks"].append(block)
            elif cmd == "oral":
                block = {"type": "oral", "title": rest, "items": []}
                cur["blocks"].append(block)
            elif cmd == "drill":
                name, n = rest.split()
                title, items = drills.build(name, int(n), cur["id"] + name)
                cur["blocks"].append({"type": "section", "title": title, "items": items})
                block = None
            elif cmd == "reading":
                block = {"type": "reading", "title": rest, "text": [], "items": []}
                cur["blocks"].append(block)
            elif cmd == "q":
                block["items"].append(split2(rest))
            elif cmd in ("speak", "write", "claude"):
                cur[cmd].append(rest)
                block = None
            else:
                raise ValueError("bilinmeyen komut: " + line)
            continue
        if block is None:
            raise ValueError(f"komutsuz satır ({path}): {line}")
        if block["type"] == "vocab":
            parts = [p.strip() for p in line.split("|")]
            while len(parts) < 3:
                parts.append("")
            cur["vocab"].append(parts[:3])
        elif block["type"] in ("section", "oral"):
            block["items"].append(split2(line))
        elif block["type"] == "reading":
            block["text"].append(line.strip())
    return level, units


def claude_box(kind, level, title, focus=""):
    t = TXT[level.get("lang", "tr")][kind].format(L=level["code"], T=title, C=focus)
    return f'<div class="claude"><b>Claude ile pratik:</b> Aşağıdaki metni Claude uygulamasına (tercihen <b>sesli modda</b>) yapıştır:<br><i>"{esc(t)}"</i></div>'


def day_plan(level, units):
    dpu = int(level.get("days", 5))
    out = ["<h1>Bölüm 1 — Gün Gün Ders Planı</h1>",
           "<p>Her gün yaklaşık <b>60 dakika</b>. Sıra: <b>10 dk tekrar → 15 dk konu → 10 dk diyalog/okuma → 15 dk soru → 10 dk sesli konuşma</b>. "
           "Her 6 ders gününden sonra bir <b>Haftalık Tekrar</b> günü gelir; ardından 1 gün dinlen. "
           "Bir günü bitiremezsen ertesi gün kaldığın yerden devam et — <b>sıra asla atlanmaz</b>.</p>",
           "<p><b>Konuşma kuralı:</b> Her gün en az <b>10 dakika sesli konuşma</b> yapılır: ünitenin Sesli Konuşma Antrenmanı + Claude ile pratik. "
           "Konuşmadığın gün, o gün tamamlanmış sayılmaz.</p>"]
    day = 0
    lesson = 0
    week_titles = []
    for u in units:
        blocks = [b for b in u["blocks"] if b["type"] == "section"]
        orals = [b for b in u["blocks"] if b["type"] == "oral"]
        readings = [b for b in u["blocks"] if b["type"] == "reading"]
        nb = len(blocks)
        letters = {id(b): chr(65 + i) for i, b in enumerate([b for b in u["blocks"] if b["type"] in ("section", "reading")])}
        work_days = max(dpu - 1, 1)
        chunks = [[] for _ in range(work_days)]
        for i, b in enumerate(blocks):
            chunks[min(i * work_days // max(nb, 1), work_days - 1)].append(b)
        focus = u["claude"][0] if u["claude"] else ""
        for d in range(dpu):
            day += 1
            lesson += 1
            tasks = []
            if d == 0:
                tasks.append(f"<b>Konu Anlatımı</b> bölümünde Ünite {u['id']}'i oku; örnek cümleleri <b>sesli</b> oku.")
            if d < 2 and u["vocab"]:
                half = (len(u["vocab"]) + 1) // 2
                part = "ilk yarısını" if d == 0 else "ikinci yarısını"
                tasks.append(f"Ünite kelimelerinin {part} kartlara geçir (her kelimeyi örnek cümlesiyle 3 kez sesli söyle).")
            if d == 1:
                tasks.append("Konu Anlatımı'ndaki diyaloğu ve örnek cümleleri çalış: anla → 5 kez gölgele (sesli tekrar) → rol yap.")
            if d < work_days and chunks[d]:
                tasks.append("Alıştırmalar: " + ", ".join(letters[id(b)] for b in chunks[d]) + " (cevap anahtarından kontrol et, yanlışları hata defterine yaz).")
            if readings and d == work_days // 2:
                tasks.append(f"Okuma {letters[id(readings[0])]}: metni önce sessiz, sonra <b>sesli</b> oku; soruları cevapla.")
            if orals:
                oi = d % len(orals)
                tasks.append(f"<b>Sesli Konuşma Antrenmanı</b> — '{esc(orals[oi]['title'])}': her soruyu tam cümleyle yüksek sesle cevapla; sonra cevap anahtarındaki örnek cevapla karşılaştır.")
            if d == dpu - 1:
                tasks.append("<b>Ünite tekrarı:</b> yanlış yaptığın soruları yeniden çöz.")
                for s in u["speak"]:
                    tasks.append("<b>Konuşma görevi</b> (kaydet!): " + esc(s))
                for w in u["write"]:
                    tasks.append("<b>Yazma görevi:</b> " + esc(w))
            kind = "quiz" if d == 0 else ("roleplay" if (d == dpu - 2 and len(u["claude"]) > 1) else "talk")
            f = u["claude"][1] if kind == "roleplay" else focus
            if d == 0:
                f = ""
            box = claude_box(kind, level, u["title"], f)
            out.append(f'<div class="day"><h4>Gün {day} — Ünite {u["id"]}: {esc(u["title"])} ({d + 1}/{dpu})</h4><ul>' +
                       "".join(f"<li>{t}</li>" for t in tasks) + "</ul>" + box + "</div>")
            week_titles.append(u["title"])
            if lesson % 6 == 0:
                day += 1
                wt = "; ".join(dict.fromkeys(week_titles))
                out.append(f'<div class="day"><h4>Gün {day} — HAFTALIK TEKRAR</h4><ul>'
                           "<li>Haftanın tüm kelime kartlarını tekrar et (Leitner kutuları).</li>"
                           "<li>Hata defterinin son 2 haftasını sesli oku.</li>"
                           "<li>Haftanın Sesli Konuşma Antrenmanı sorularından rastgele 10 tanesini kayıt alarak cevapla; kaydı dinle, 3 hata bul.</li>"
                           "</ul>" + claude_box("review", level, wt) + "<p><i>Ertesi gün: dinlenme (sadece dizi/şarkı dinleyebilirsin).</i></p></div>")
                week_titles = []
    for t in range(2):
        day += 1
        if t == 0:
            out.append(f'<div class="day"><h4>Gün {day} — SEVİYE TEKRARI</h4><ul><li>Kelime Bankası\'nı baştan sona tara; bilmediklerini işaretle ve tekrar et.</li>'
                       "<li>Her ünitenin Sesli Konuşma Antrenmanı'ndan 2'şer soru seç ve kayıt alarak cevapla.</li></ul>" +
                       claude_box("review", level, "tüm seviye konuları" if level.get("lang", "tr") == "tr" else "all topics of this level") + "</div>")
        else:
            out.append(f'<div class="day"><h4>Gün {day} — SEVİYE SONU TESTİ</h4><ul><li>Konu Anlatımı bölümünün sonundaki Seviye Sonu Testini çöz (süre tut, kitap kapalı).</li>'
                       "<li>Geçme: %80. Geçemezsen yanlış yaptığın ünitelere dön, 1 hafta tekrar et, testi yeniden çöz.</li>"
                       "<li>'Yapabiliyorum' listesini dürüstçe işaretle.</li></ul>" + claude_box("test", level, "") + "</div>")
    return "\n".join(out), day


def unit_html(u, key):
    out = [f'<h2>Ünite {u["id"]} — {esc(u["title"])}</h2>']
    if u["vocab"]:
        out.append("<h3>Ünite Kelimeleri</h3><table><tr><th>#</th><th>İngilizce</th><th>Türkçe</th><th>Örnek cümle</th></tr>")
        for i, (w, tr, ex) in enumerate(u["vocab"], 1):
            out.append(f"<tr><td>{i}</td><td><b>{esc(w)}</b></td><td>{esc(tr)}</td><td>{esc(ex)}</td></tr>")
        out.append("</table>")
    qn = 0
    letter = 0
    keyparts = []
    oral_keys = []
    for b in u["blocks"]:
        if b["type"] == "oral":
            out.append(f'<h3>Sesli Konuşma Antrenmanı — {esc(b["title"])}</h3>'
                       '<div class="oral">Yüksek sesle, <b>tam cümleyle</b> cevapla. Önce kendin söyle, sonra cevap anahtarındaki örnek cevabı oku ve <b>onu da sesli tekrar et</b>. Kendini kaydet.</div><ol class="q">')
            ok = []
            for q, a in b["items"]:
                out.append(f"<li>{esc(q)}</li>")
                ok.append(a)
            out.append("</ol>")
            oral_keys.append((b["title"], ok))
            continue
        L = chr(65 + letter)
        letter += 1
        if b["type"] == "reading":
            out.append(f"<h3>{L}. Okuma — {esc(b['title'])}</h3>")
            paras = "\n".join(b["text"]).split("\n\n")
            out.append('<div class="reading">' + "".join(f"<p>{esc(p)}</p>" for p in paras if p.strip()) + "</div>")
        else:
            out.append(f"<h3>{L}. {esc(b['title'])}</h3>")
        start = qn + 1
        out.append(f'<ol class="q" start="{start}">')
        ans = []
        for q, a in b["items"]:
            qn += 1
            out.append(f'<li>{esc(q)}{"" if "___" in q else " <span class=blank></span>"}</li>')
            ans.append(f"<b>{qn}</b> {esc(a) if a else '<i>serbest cevap</i>'}")
        out.append("</ol>")
        keyparts.append(f"<p><b>{L}.</b> " + " · ".join(ans) + "</p>")
    out.append(f'<div class="score">Puanın: ______ / {qn}</div>')
    if u["speak"]:
        out.append("<h3>Konuşma Görevi</h3><ul>" + "".join(f"<li>{esc(s)}</li>" for s in u["speak"]) + "</ul>")
    if u["write"]:
        out.append("<h3>Yazma Görevi</h3><ul>" + "".join(f"<li>{esc(s)}</li>" for s in u["write"]) + "</ul>")
    key.append(f"<h3>Ünite {u['id']}</h3>" + "".join(keyparts))
    for t, ok in oral_keys:
        key.append(f"<p><b>Sesli antrenman örnek cevapları — {esc(t)}:</b><br>" + "<br>".join(f"{i}. {esc(a)}" for i, a in enumerate(ok, 1)) + "</p>")
    return "\n".join(out), qn, sum(len(b["items"]) for b in u["blocks"] if b["type"] == "oral")


def md_to_html(path):
    r = subprocess.run(["pandoc", path, "-f", "markdown", "-t", "html", "--shift-heading-level-by=1"],
                       capture_output=True, text=True, check=True)
    return r.stdout


def build(code):
    level, units = parse(os.path.join(SRC, code + ".txt"))
    key = []
    unit_parts = []
    total_q = total_oral = 0
    for u in units:
        h, n, o = unit_html(u, key)
        unit_parts.append(h)
        total_q += n
        total_oral += o
    plan, ndays = day_plan(level, units)
    vocab = sorted({(w.lower(), w, tr, ex, u["id"]) for u in units for w, tr, ex in u["vocab"]})
    lang = level.get("lang", "tr")
    intro = f"""
<div class="cover"><h1 class="first">{level['code']} — {esc(level['name'])}</h1>
<h2 style="border:none">İngilizce Çalışma Kitabı</h2>
<p>{len(units)} ünite · {ndays} günlük plan · {total_q} yazılı soru · {total_oral} sesli konuşma sorusu · {len(vocab)} kelime</p></div>
<h1>Bu Kitap Nasıl Kullanılır?</h1>
<ol>
<li><b>Bölüm 1 — Gün Gün Ders Planı:</b> Her gün ne yapacağın yazıyor. Sadece sıradaki günü aç ve uygula.</li>
<li><b>Bölüm 2 — Konu Anlatımı:</b> Dilbilgisi açıklamaları, diyaloglar, seviye sonu testi.</li>
<li><b>Bölüm 3 — Alıştırmalar ve Konuşma:</b> Her ünite için kelime listesi, çok sayıda yazılı soru, okuma metni ve <b>Sesli Konuşma Antrenmanı</b>.</li>
<li><b>Bölüm 4 — Kelime Bankası:</b> Seviyenin tüm kelimeleri, alfabetik.</li>
<li><b>Bölüm 5 — Cevap Anahtarı:</b> Yazılı soruların cevapları ve sesli soruların <b>örnek cevapları</b>.</li>
</ol>
<h2>Konuşmayı öğrenmenin 5 kuralı</h2>
<ol>
<li><b>Her soruyu sesli cevapla</b> — yazılı soruları bile önce yüksek sesle söyle, sonra yaz.</li>
<li><b>Örnek cevabı taklit et:</b> Sesli antrenmanda kendi cevabından sonra örnek cevabı 3 kez sesli tekrar et. Bu, doğru kalıpları ağzına yerleştirir.</li>
<li><b>Kaydet ve dinle:</b> Her gün en az bir kayıt. Haftada bir dinle, 3 hata bul.</li>
<li><b>Claude ile konuş:</b> Her günün sonunda turuncu kutudaki metni Claude uygulamasına yapıştır. Sesli modda konuşursan gerçek bir konuşma partnerin olur; yazarak da yapabilirsin.</li>
<li><b>Mükemmel olmayı bekleme:</b> Hata yaparak konuşmak, susmaktan her zaman iyidir.</li>
</ol>
<p>Çalışma Standardı (00-calisma-standardi) bu kitabın kurallarıdır; ilk kez başlıyorsan önce onu oku.</p>
"""
    guide = md_to_html(os.path.join(ROOT, level["guide"])) if level.get("guide") else ""
    vocab_html = ["<h1>Bölüm 4 — Kelime Bankası</h1><p>Bildiklerini işaretle (✓). Bilmediklerini kart yap.</p><table><tr><th>✓</th><th>İngilizce</th><th>Türkçe</th><th>Örnek</th><th>Ünite</th></tr>"]
    for _, w, tr, ex, uid in vocab:
        vocab_html.append(f"<tr><td></td><td><b>{esc(w)}</b></td><td>{esc(tr)}</td><td>{esc(ex)}</td><td>{uid}</td></tr>")
    vocab_html.append("</table>")
    body = (intro + plan + "<h1>Bölüm 2 — Konu Anlatımı</h1>" + guide +
            "<h1>Bölüm 3 — Alıştırmalar ve Konuşma Antrenmanı</h1>" + "\n".join(unit_parts) +
            "\n".join(vocab_html) + '<h1>Bölüm 5 — Cevap Anahtarı</h1><div class="key">' + "\n".join(key) + "</div>")
    doc = f'<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>{level["code"]} Çalışma Kitabı</title><style>{CSS}</style></head><body>{body}</body></html>'
    os.makedirs(OUT, exist_ok=True)
    hp = os.path.join(OUT, f".{code}.html")
    with open(hp, "w", encoding="utf-8") as f:
        f.write(doc)
    pdf = os.path.join(OUT, f"{code}-Calisma-Kitabi.pdf")
    subprocess.run(["node", os.path.join(HERE, "pdf.cjs"), hp, pdf], check=True)
    os.remove(hp)
    print(f"{code}: {len(units)} ünite, {ndays} gün, {total_q} yazılı soru, {total_oral} sesli soru, {len(vocab)} kelime -> {pdf}")


if __name__ == "__main__":
    codes = sys.argv[1:] or ["all"]
    if codes == ["all"]:
        codes = ["A0", "A1", "A2", "B1", "B2", "C1"]
    for c in codes:
        build(c)
