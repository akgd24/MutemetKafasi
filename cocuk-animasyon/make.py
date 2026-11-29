"""Kullanım:
    python make.py 1            # 1. bölümü üret
    python make.py all          # tüm bölümler
    python make.py 1 --preview 40       # ilk 40 saniye
    python make.py 1 --stills 5,30,60   # bu saniyelerden PNG kareler
    python make.py 1 --plan             # sadece süreyi hesapla
"""
import argparse
import os
import time

import engine
import episodes
import tts

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "build", "videolar")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("which")
    ap.add_argument("--preview", type=float)
    ap.add_argument("--stills")
    ap.add_argument("--plan", action="store_true")
    ap.add_argument("--seslendirme", action="store_true", help="ElevenLabs için replik listesi çıkar")
    ap.add_argument("--procs", type=int, default=os.cpu_count() or 4)
    ap.add_argument("--out", default=OUT)
    a = ap.parse_args()
    eps = episodes.EPISODES if a.which == "all" else [episodes.EPISODES[int(i) - 1] for i in a.which.split(",")]
    for f in eps:
        ep = f()
        t = time.time()
        if a.seslendirme:
            d, n = engine.export_script(ep)
            print(f"Bölüm {ep.no}: {n} replik -> {d}")
            continue
        if a.plan or a.stills:
            tts.synth_all(ep.lines(), a.procs)
            plan, total = engine.schedule(ep)
            print(f"Bölüm {ep.no}: {ep.title} -> {total / 60:.1f} dk, {len(ep.lines())} replik")
            if a.stills:
                import cairo
                r = engine.Renderer(plan)
                os.makedirs(a.out, exist_ok=True)
                for s in a.stills.split(","):
                    r.frame(float(s))
                    p = os.path.join(a.out, f"kare_{ep.no:02d}_{float(s):07.1f}.png")
                    r.surface.write_to_png(p)
                    print(p)
            continue
        out, total = engine.render_episode(ep, a.out, a.procs, a.preview)
        print(f"Bölüm {ep.no}: {out} ({total / 60:.1f} dk) {time.time() - t:.0f} sn'de üretildi")


if __name__ == "__main__":
    main()
