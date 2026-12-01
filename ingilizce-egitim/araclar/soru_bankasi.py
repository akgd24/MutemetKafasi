"""Seviye soru bankası üretici. Kullanım: python3 soru_bankasi.py A0
Kaynak: ../kaynak/<SEVIYE>-soru-bankasi.txt → ../pdf/<SEVIYE>-Soru-Bankasi.pdf

Biçim:
  @title Başlık
  @topic kod | Konu adı
  @mc Zorluk        soru || a || b || c || d || doğru harf
  @fill Zorluk      soru (___ içerir) || cevap
"""
import hashlib
import os
import random
import subprocess
import sys

from build import CSS, HERE, OUT, SRC, esc

LEVELS = ["Kolay", "Orta", "Zor", "Ultra Zor"]
EXTRA_CSS = """
.diff{display:inline-block;font-size:8.5pt;font-weight:bold;padding:1px 8px;border-radius:10px;margin-left:6px;color:#fff}
.d-Kolay{background:#2f9e44}.d-Orta{background:#1c7ed6}.d-Zor{background:#e8590c}.d-Ultra{background:#c92a2a}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:2px 18px;margin:2px 0 6px 0;font-size:9.8pt}
.keytbl td{text-align:center}
"""


def parse(path):
    title, topics, cur, mode, diff = "", [], None, None, None
    with open(path, encoding="utf-8") as f:
        for raw in f:
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith("@"):
                cmd, _, rest = line[1:].partition(" ")
                if cmd == "title":
                    title = rest.strip()
                elif cmd == "topic":
                    code, _, name = rest.partition("|")
                    cur = {"code": code.strip(), "name": name.strip(), "mc": [], "fill": []}
                    topics.append(cur)
                elif cmd in ("mc", "fill"):
                    mode, diff = cmd, rest.strip()
                    assert diff in LEVELS, diff
                else:
                    raise ValueError(line)
                continue
            parts = [p.strip() for p in line.split("||")]
            if mode == "mc":
                assert len(parts) == 6 and parts[5] in "abcd", line
                opts = parts[1:5]
                correct = opts["abcd".index(parts[5])]
                r = random.Random(hashlib.md5(parts[0].encode()).hexdigest())
                r.shuffle(opts)
                cur["mc"].append((diff, parts[0], opts, "abcd"[opts.index(correct)]))
            else:
                assert len(parts) == 2 and "___" in parts[0], line
                cur["fill"].append((diff, parts[0], parts[1]))
    for t in topics:
        assert len(t["mc"]) == 20 and len(t["fill"]) == 20, (t["code"], len(t["mc"]), len(t["fill"]))
    return title, topics


def badge(d):
    return f'<span class="diff d-{d.split()[0]}">{d}</span>'


def build(code):
    title, topics = parse(os.path.join(SRC, f"{code}-soru-bankasi.txt"))
    body = [f'<div class="cover"><h1 class="first">{esc(title)}</h1><h2 style="border:none">{len(topics)} konu · {40 * len(topics)} soru</h2>'
            "<p>Her konu: 20 çoktan seçmeli + 20 boşluk doldurma<br>Her türde: 5 Kolay · 5 Orta · 5 Zor · 5 Ultra Zor</p></div>",
            "<h1>Nasıl Kullanılır?</h1><ol>"
            "<li>Bu soru bankası, çalışma kitabındaki <b>sarı \"Claude ile pratik\" kutularında</b> geçen konuların yazılı sınavlarıdır. "
            "Ünitenin 1. gününde o konunun testini çöz.</li>"
            "<li>Önce <b>Kolay</b> ve <b>Orta</b> soruları çöz. Bunlarda %80 ve üstü yaptıysan <b>Zor</b> ve <b>Ultra Zor</b> sorulara geç.</li>"
            "<li>Her soruyu çözerken cevabı <b>sesli</b> söyle (İngilizce kelimeleri mutlaka yüksek sesle oku).</li>"
            "<li>Cevaplarını en sondaki <b>Cevap Anahtarı</b>ndan kontrol et; yanlışlarını hata defterine yaz.</li>"
            "<li>Yanlış yaptığın soruları Claude'a yapıştırıp \"Bu soruyu neden yanlış yaptım, bana açıkla ve benzer 5 soru sor\" diyebilirsin.</li>"
            "<li><b>Karışık Tekrar</b> seti haftalık tekrar ve seviye tekrarı günleri içindir.</li></ol>"
            '<table><tr><th>Konu</th><th>Kolay</th><th>Orta</th><th>Zor</th><th>Ultra Zor</th><th>Toplam</th></tr>'
            + "".join(f"<tr><td>{esc(t['code'])} — {esc(t['name'])}</td><td>__/10</td><td>__/10</td><td>__/10</td><td>__/10</td><td>__/40</td></tr>" for t in topics)
            + "</table>"]
    key = ['<h1>Cevap Anahtarı</h1>']
    for t in topics:
        body.append(f"<h1>{esc(t['code'])} — {esc(t['name'])}</h1>")
        body.append("<h2>Bölüm A — Çoktan Seçmeli (20 soru)</h2>")
        n = 0
        mc_key, fill_key = [], []
        last = None
        for d, q, opts, ans in t["mc"]:
            n += 1
            if d != last:
                body.append(f"<h3>{badge(d)}</h3>")
                last = d
            body.append(f'<p style="margin:.4em 0 0"><b>{n}.</b> {esc(q)}</p><div class="opts">' +
                        "".join(f"<div>{l}) {esc(o)}</div>" for l, o in zip("abcd", opts)) + "</div>")
            mc_key.append(f"{n}-{ans}")
        body.append("<h2>Bölüm B — Boşluk Doldurma (20 soru)</h2>")
        last = None
        for d, q, ans in t["fill"]:
            n += 1
            if d != last:
                if last is not None:
                    body.append("</ol>")
                body.append(f'<h3>{badge(d)}</h3><ol class="q" start="{n}">')
                last = d
            body.append(f"<li>{esc(q)}</li>")
            fill_key.append(f"<b>{n}</b> {esc(ans)}")
        body.append("</ol>")
        body.append('<div class="score">Puanın: ______ / 40</div>')
        key.append(f"<h3>{esc(t['code'])} — {esc(t['name'])}</h3><p><b>Çoktan seçmeli:</b> " + " · ".join(mc_key) +
                   "</p><p><b>Boşluk doldurma:</b> " + " · ".join(fill_key) + "</p>")
    html = (f'<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>{esc(title)}</title>'
            f"<style>{CSS}{EXTRA_CSS}</style></head><body>" + "\n".join(body) + '<div class="key">' + "\n".join(key) + "</div></body></html>")
    hp = os.path.join(OUT, f".{code}-sb.html")
    with open(hp, "w", encoding="utf-8") as f:
        f.write(html)
    pdf = os.path.join(OUT, f"{code}-Soru-Bankasi.pdf")
    subprocess.run(["node", os.path.join(HERE, "pdf.cjs"), hp, pdf], check=True)
    os.remove(hp)
    print(f"{code}: {len(topics)} konu, {40 * len(topics)} soru -> {pdf}")


if __name__ == "__main__":
    for c in sys.argv[1:] or ["A0"]:
        build(c)
