#!/usr/bin/env python3
# =============================================================================
# ses-denetim.py - Video ses denetimi (Ece Gunes / ses-duzenleme)
#
# Kullanim:
#   python3 ses-denetim.py <video.mp4> [zaman-cizelgesi.json] [secenekler]
#
#   zaman-cizelgesi.json : uret-v2.mjs'in yazdigi cikti/<bolum>/zaman-cizelgesi.json.
#                          Verilirse vurus metinleri ../../<bolum>.json'dan okunur
#                          (ya da --bolum ile verilir).
# Secenekler:
#   --bolum X.json   vurus metinlerinin oldugu bolum dosyasi (otomatik bulunamazsa)
#   --stt-yok        STT (konusma tanima) denetimini atla
#   --stt-model M    faster-whisper modeli (varsayilan: small; tiny/base de olur)
#   --json Y.json    tum sonuclari JSON olarak da yaz
#   --fps N          kare hizi (varsayilan: videodan okunur, yoksa 30)
#   --stt-zorla      bellek az olsa da STT'yi calistir
#
# BELLEK: STT (whisper small) ~1 GB RAM ister; her Chatterbox sureci ~5 GB. Kullanilabilir bellek
# 2,5 GB'in altindaysa STT kendiliginden atlanir (Chatterbox uretimini OOM ile oldurmemek icin).
# Uretim surerken denetim gerekiyorsa --stt-yok kullan. Esanli calisma sayisi: SES_STT_THREADS (2).
#
# Ne olcer:
#   1) Loudness (I), true peak (TP), LRA  - ffmpeg ebur128
#   2) Konusma bosluklari: en uzun bosluk, 0,6 sn'den uzun bosluklar;
#      muzik yataginda kesinti (tam sessizlik)
#   3) Tik / ani tepe (planli efektlerin cevresi haric)
#   4) Kayma: her vurusta planlanan baslangic ile olculen ses baslangici farki (kare);
#      ses/video akis baslangic farki
#   5) Plan disi ses: zaman cizelgesine gore bosluk olmasi gereken yerde ses
#      (Chatterbox kuyrugu, nefes, anlamsiz ses)
#   6) STT (faster-whisper, CPU): vurus metinleriyle kelime/karakter hata orani,
#      atlanan / tekrarlanan / fazladan kelimeler. Kurulu degilse acikca yazilir.
#   7) Sure/hece orani (her zaman; STT yoksa tek metin denetimi budur)
#   Sonda: GECTI / GECTI (uyarili) / KALDI. Cikis kodu: 0 gecti, 1 kaldi, 2 hata.
#
# Konusma algilama varsayimi: muzik yatagi 1,5 kHz ustunde neredeyse enerji
# tasimaz (video-ses-standardi.md, muzik yatagi bolumu). Konusma 1,6-6 kHz
# bandindan ve genis bant seviyesinden ayirt edilir.
#
# Giris dosyalari ASLA degistirilmez; betik yalnizca okur.
# Gereken: ffmpeg, ffprobe, python3 + numpy. STT icin faster-whisper; bu
# yorumlayicida yoksa SES_STT_PYTHON (varsayilan Chatterbox venv'i) ile calistirilir.
# =============================================================================
import argparse, json, os, re, subprocess, sys, tempfile
import numpy as np

SR = 48000
HOP = 0.01  # analiz adimi (sn)
VARSAYILAN_STT_PY = '/tmp/claude-0/s/139681778161/scratchpad/cb/venv/bin/python'

# ---- Esikler (video-ses-standardi.md ile ayni) -------------------------------
HEDEF_I, I_TOL = -14.0, 1.0       # LUFS, +-1 LU
TP_MAX = -1.0                     # dBTP
LRA_UYARI = 9.0                   # LU; konusma odakli kisa video icin ust sinir
BOSLUK_MAX = 0.6                  # sn; vurus arasi en uzun bosluk
KAYMA_UYARI, KAYMA_KALDI = 2, 3   # kare (mutlak)
CER_UYARI, CER_KALDI = 0.15, 0.35 # vurus basina karakter hata orani
ORAN_ALT, ORAN_UST = 0.6, 1.5     # sure/hece orani, medyana gore


def calis(args, **kw):
    return subprocess.run(args, capture_output=True, text=True, **kw)


def sesi_oku(f):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True)
    if r.returncode != 0 or not r.stdout:
        raise SystemExit(f'HATA: ses okunamadi: {f}\n{r.stderr.decode(errors="ignore")[-500:]}')
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)


def akislar(f):
    r = calis(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,start_time,duration,r_frame_rate',
               '-of', 'json', f])
    return json.loads(r.stdout).get('streams', [])


def loudness(f):
    r = calis(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    s = r.stderr[r.stderr.rfind('Summary:'):]
    al = lambda pat: float(re.search(pat, s).group(1)) if re.search(pat, s) else None
    return {'I': al(r'I:\s+(-?[\d.]+) LUFS'), 'LRA': al(r'LRA:\s+(-?[\d.]+) LU'), 'TP': al(r'Peak:\s+(-?[\d.inf]+) dBFS')}


def bant(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def kare_db(x, hop=HOP):
    H = int(SR * hop)
    m = len(x) // H
    r = np.sqrt((x[:m * H].reshape(m, H) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(r)


def bolgeler(maske, deger=False, en_az=0.0):
    """maske icinde 'deger' olan ardisik bolgeler: [(bas_sn, sure_sn)]"""
    out, n, i = [], len(maske), 0
    while i < n:
        if maske[i] == deger:
            j = i
            while j < n and maske[j] == deger:
                j += 1
            if (j - i) * HOP >= en_az:
                out.append((round(i * HOP, 2), round((j - i) * HOP, 2)))
            i = j
        else:
            i += 1
    return out


def konusma_maskesi(x):
    """Konusma var/yok (10 ms kareler). Muzik yatagi 1,5 kHz alti varsayimi."""
    hb = kare_db(bant(x, 1600, 6000))
    wd = kare_db(x)
    ph, pw = np.percentile(hb, 95), np.percentile(wd, 95)
    m = (hb > ph - 35) | (wd > pw - 12)
    # 80 ms'den kisa bosluklari kapat (kelime ici kapanmalar)
    for b, s in bolgeler(m, False):
        if s < 0.08:
            i = int(round(b / HOP))
            m[i:i + int(round(s / HOP))] = True
    return m, hb, wd, ph, pw


def tik_tara(x, m, korunan):
    """Iki ayri tarama (sentetik tik testiyle ayarlandi, bkz. video-ses-standardi.md):
    a) BOSLUK TIKI: konusma olmayan yerlerde (konusmaya 30 ms'den uzak) 12,5-20 kHz bandinda 1 ms'lik
       sivri enerji, iki yanindaki 2-12 ms'ye gore 14 dB'den fazla. Chatterbox 24 kHz uretir; 12 kHz
       ustunde konusma enerjisi yoktur, yatak da orada sessizdir. Kesim/vurus kenari tiklari buradan yakalanir.
       Konusma icinde dogal unsuz/ses baslangiclari ayni imzayi verdigi icin orada bu tarama yapilmaz.
    b) ANI TEPE: 5 ms tepe degeri cevresindeki 100 ms RMS'ten 25 dB'den fazla yuksek ve -12 dBFS ustunde.
    Planli efektlerin cevresi (+-50 ms) iki taramadan da cikarilir."""
    efekt_ici = lambda t: any(a - 0.05 <= t <= b + 0.05 for a, b in korunan)
    h = bant(x, 12500, 20000)
    H = SR // 1000
    n = len(h) // H
    e = 10 * np.log10((h[:n * H].reshape(n, H) ** 2).mean(1) + 1e-14)
    yakin = np.convolve(np.repeat(m, 10)[:n].astype(float), np.ones(61), 'same') > 0
    bosluk = []
    for i in range(12, n - 12):
        if yakin[i]:
            continue
        t = i / 1000
        fark = e[i] - max(np.median(e[i - 12:i - 2]), np.median(e[i + 3:i + 13]))
        if fark > 14 and e[i] > -85 and not efekt_ici(t):
            if bosluk and t - bosluk[-1][0] < 0.05:
                continue
            bosluk.append((round(t, 3), round(float(fark), 1)))
    W = int(0.005 * SR)
    nn = len(x) // W
    pk = 20 * np.log10(np.abs(x[:nn * W]).reshape(nn, W).max(1) + 1e-9)
    K = int(0.1 * SR)
    rm = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(K) / K, 'same'))[::W][:nn] + 1e-9)
    tepe = [(round(i * W / SR, 3), round(float(pk[i] - rm[i]), 1)) for i in range(nn)
            if pk[i] - rm[i] > 25 and pk[i] > -12 and not efekt_ici(i * W / SR)]
    return bosluk, tepe


# ---- Turkce yardimcilar (uret-v2.mjs'teki hece()/sayiOku() ile ayni mantik) ----
BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz']
ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan']


def yuzluk(n):
    y, o, b = n // 100, (n % 100) // 10, n % 10
    return ' '.join(p for p in [((BIR[y] + ' ' if y > 1 else '') + 'yüz') if y else '', ON[o], BIR[b]] if p)


def sayi_oku(s):
    n = int(s)
    if n == 0:
        return 'sıfır'
    if n >= 1_000_000:
        return ' '.join(BIR[int(c)] or 'sıfır' for c in s)
    b, k = n // 1000, n % 1000
    return ' '.join(p for p in [((yuzluk(b) + ' ' if b > 1 else '') + 'bin') if b else '', yuzluk(k)] if p)


def ondalik_oku(d):
    return ' '.join('sıfır' if c == '0' else BIR[int(c)] for c in d) if d.startswith('0') else sayi_oku(d)


SIRA = {'bir': 'birinci', 'iki': 'ikinci', 'üç': 'üçüncü', 'dört': 'dördüncü', 'beş': 'beşinci', 'altı': 'altıncı',
        'yedi': 'yedinci', 'sekiz': 'sekizinci', 'dokuz': 'dokuzuncu', 'on': 'onuncu', 'yirmi': 'yirminci',
        'otuz': 'otuzuncu', 'kırk': 'kırkıncı', 'elli': 'ellinci', 'altmış': 'altmışıncı', 'yetmiş': 'yetmişinci',
        'seksen': 'sekseninci', 'doksan': 'doksanıncı', 'yüz': 'yüzüncü', 'bin': 'bininci', 'sıfır': 'sıfırıncı'}


def sira_oku(s):
    k = sayi_oku(s).split()
    return ' '.join(k[:-1] + [SIRA.get(k[-1], k[-1])])


def tr_kucuk(s):
    return s.replace('İ', 'i').replace('I', 'ı').lower()


def normal(s):
    """Karsilastirma icin: kucuk harf, rakamlar okunusa, % -> yuzde, kesme isareti eki birlesir, noktalama atilir."""
    s = tr_kucuk(s)
    # sira sayisi: "2. ay" -> "ikinci ay" (yalnizca arkasindan kucuk harfli kelime gelirse)
    s = re.sub(r'\b(\d+)\.\s+(?=[a-zçğıöşü])', lambda m: sira_oku(m.group(1)) + ' ', s)
    s = re.sub(r'%\s*(\d+(?:,\d+)?)', r'yüzde \1', s)
    s = re.sub(r'(\d+)[.,](\d+)', lambda m: f'{sayi_oku(m.group(1))} virgül {ondalik_oku(m.group(2))}', s)
    s = re.sub(r'\d+', lambda m: sayi_oku(m.group(0)), s)
    s = re.sub(r"\s*['’]\s*", '', s)  # 110'un -> yüz onun
    s = s.replace('â', 'a').replace('î', 'i').replace('û', 'u')
    s = re.sub(r'[^a-zçğıöşü\s]', ' ', s)
    return s.split()


def hece(s):
    return max(1, len(re.findall(r'[aeıioöuü]', ' '.join(normal(s)))))


def hizala(ref, hyp):
    """Levenshtein hizalama: [(islem, ref_i, hyp_j)] islem: ok/deg/sil/ekle"""
    n, m = len(ref), len(hyp)
    D = np.zeros((n + 1, m + 1), int)
    D[:, 0] = range(n + 1)
    D[0, :] = range(m + 1)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i, j] = min(D[i - 1, j] + 1, D[i, j - 1] + 1, D[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]))
    ops, i, j = [], n, m
    while i > 0 or j > 0:
        if i > 0 and j > 0 and D[i, j] == D[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]):
            ops.append(('ok' if ref[i - 1] == hyp[j - 1] else 'deg', i - 1, j - 1)); i -= 1; j -= 1
        elif i > 0 and D[i, j] == D[i - 1, j] + 1:
            ops.append(('sil', i - 1, None)); i -= 1
        else:
            ops.append(('ekle', None, j - 1)); j -= 1
    return ops[::-1]


def lev(a, b):
    if not a:
        return len(b)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


STT_KOD = r'''
import sys, json, numpy as np
from faster_whisper import WhisperModel
# Ses numpy dizisi olarak verilir (16 kHz mono float32): faster-whisper'in PyAV ile dosya acmasina gerek kalmaz
# (venv'deki PyAV surumu faster-whisper 1.2.1 ile uyumsuz: 'metadata_errors' hatasi).
# Parcalar verilirse (vurus pencereleri) her biri ayri cozulur: bir vurusun hatasi komsusuna tasinmaz.
ses = np.fromfile(sys.argv[1], dtype=np.float32)
parcalar = json.loads(sys.argv[4]) if len(sys.argv) > 4 else [[0, len(ses) / 16000]]
m = WhisperModel(sys.argv[2], device="cpu", compute_type="int8", cpu_threads=int(sys.argv[3]))
out = []
for a, b in parcalar:
    p = ses[max(0, int(a * 16000)):int(b * 16000)]
    seg, info = m.transcribe(p, language="tr", beam_size=5, word_timestamps=True,
                             condition_on_previous_text=False, vad_filter=False, temperature=0)
    out.append([{"w": w.word.strip(), "s": round(a + w.start, 3), "e": round(a + w.end, 3), "p": round(w.probability, 3)}
                for s in seg for w in (s.words or [])])
print("@@JSON@@" + json.dumps(out, ensure_ascii=False))
'''


def stt(video, model, parcalar=None):
    """faster-whisper'i once bu yorumlayicida, olmazsa SES_STT_PYTHON / Chatterbox venv'inde dener."""
    adaylar = [sys.executable, os.environ.get('SES_STT_PYTHON', VARSAYILAN_STT_PY)]
    hata = []
    with tempfile.TemporaryDirectory() as td:
        wav = os.path.join(td, 'stt.f32')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', wav],
                       check=True)
        kod = os.path.join(td, 'stt_calis.py')
        open(kod, 'w').write(STT_KOD)
        for py in dict.fromkeys(adaylar):
            if not py or not os.path.exists(py):
                continue
            r = subprocess.run([py, '-I', kod, wav, model, os.environ.get('SES_STT_THREADS', '2')] + ([json.dumps(parcalar)] if parcalar else []), capture_output=True,
                               text=True, env={**os.environ, 'TQDM_DISABLE': '1'})
            if '@@JSON@@' in r.stdout:
                return json.loads(r.stdout.split('@@JSON@@', 1)[1]), py, None
            hata.append(f'{py}: {(r.stderr or r.stdout).strip().splitlines()[-1:] or "bilinmeyen hata"}')
    return None, None, '; '.join(hata) or 'faster-whisper bulunamadi'


def main():
    ap = argparse.ArgumentParser(description='Video ses denetimi')
    ap.add_argument('video')
    ap.add_argument('cizelge', nargs='?')
    ap.add_argument('--bolum')
    ap.add_argument('--stt-yok', action='store_true')
    ap.add_argument('--stt-model', default=os.environ.get('SES_STT_MODEL', 'small'))
    ap.add_argument('--json')
    ap.add_argument('--fps', type=float)
    ap.add_argument('--stt-zorla', action='store_true')
    a = ap.parse_args()

    if not os.path.exists(a.video):
        print(f'HATA: dosya yok: {a.video}'); sys.exit(2)
    sonuc = {'video': os.path.abspath(a.video), 'kontroller': []}
    kontrol = lambda ad, durum, not_='': sonuc['kontroller'].append({'ad': ad, 'durum': durum, 'not': not_})
    yaz = print

    yaz(f'=== SES DENETIMI: {a.video}')
    ak = akislar(a.video)
    v_ak = next((s for s in ak if s['codec_type'] == 'video'), None)
    a_ak = next((s for s in ak if s['codec_type'] == 'audio'), None)
    if not a_ak:
        print('HATA: ses akisi yok'); sys.exit(2)
    fps = a.fps or (eval(v_ak['r_frame_rate']) if v_ak and v_ak.get('r_frame_rate', '0/0') != '0/0' else 30.0)

    # ---- Zaman cizelgesi ve vurus metinleri ----
    cz, metin, json_idler = None, {}, set()
    if a.cizelge:
        cz = json.load(open(a.cizelge, encoding='utf-8'))
        bolum = a.bolum or os.path.join(os.path.dirname(os.path.abspath(a.cizelge)), '..', '..',
                                        os.path.basename(os.path.dirname(os.path.abspath(a.cizelge))) + '.json')
        if os.path.exists(bolum):
            for v in json.load(open(bolum, encoding='utf-8')).get('vuruslar', []):
                json_idler.add(v['id'])
                if v.get('ses'):
                    metin[v['id']] = v['ses']
            yaz(f'Cizelge: {a.cizelge}\nMetin  : {os.path.normpath(bolum)} ({len(metin)} konusan vurus)')
            if os.path.getmtime(bolum) > os.path.getmtime(a.cizelge):
                yaz('    Bilgi: metin dosyasi cizelgeden sonra degismis; metin farki STT bolumunde gorunur.')
        else:
            yaz(f'Cizelge: {a.cizelge}\nMetin  : BULUNAMADI ({bolum}); --bolum ile verin. Metin denetimleri atlanir.')

    # ---- 1) Loudness ----
    L = loudness(a.video)
    sonuc['loudness'] = L
    yaz(f'\n[1] LOUDNESS  I={L["I"]} LUFS  TP={L["TP"]} dBTP  LRA={L["LRA"]} LU   (hedef I={HEDEF_I}+-{I_TOL}, TP<={TP_MAX})')
    kontrol('Loudness I', 'OK' if L['I'] is not None and abs(L['I'] - HEDEF_I) <= I_TOL else 'KALDI', f'{L["I"]} LUFS')
    kontrol('True peak', 'OK' if L['TP'] is not None and L['TP'] <= TP_MAX else 'KALDI', f'{L["TP"]} dBTP')
    kontrol('LRA', 'OK' if L['LRA'] is not None and L['LRA'] <= LRA_UYARI else 'UYARI', f'{L["LRA"]} LU')

    # ---- Ses/video akis hizasi ----
    if v_ak:
        fark = (float(a_ak.get('start_time', 0)) - float(v_ak.get('start_time', 0))) * fps
        sfark = (float(a_ak.get('duration', 0)) - float(v_ak.get('duration', 0)))
        yaz(f'    Akis: ses baslangici - video baslangici = {fark:+.2f} kare; sure farki {sfark:+.3f} sn')
        kontrol('Akis baslangic hizasi', 'OK' if abs(fark) < 1 else 'KALDI', f'{fark:+.2f} kare')
        kontrol('Akis sure farki', 'OK' if abs(sfark) <= 0.1 else 'UYARI', f'{sfark:+.3f} sn')
    if cz and v_ak and cz.get('sure') and abs(float(v_ak.get('duration', 0)) - cz['sure']) > 0.1:
        yaz(f'    UYARI: cizelge suresi {cz["sure"]} sn, video {v_ak.get("duration")} sn: cizelge baska bir uretime ait olabilir')
        kontrol('Cizelge-video eslesmesi', 'KALDI', 'sure tutmuyor')

    # ---- Analiz ----
    x = sesi_oku(a.video)
    sure = len(x) / SR
    m, hb, wd, ph, pw = konusma_maskesi(x)

    # Planli bolgeler
    # Konusan vuruslar cizelgenin kendisinden: motorun denetim kaydinda sesOlculen dolu olanlar
    konusan_id = {d['id'] for d in (cz or {}).get('denetim', []) if d.get('sesOlculen') is not None} or set(metin)
    vuruslar = [c for c in (cz or {}).get('cizelge', []) if c['id'] in konusan_id] if cz else []
    sessiz_vurus = [c for c in (cz or {}).get('cizelge', []) if c['id'] not in konusan_id] if cz else []
    metinsiz = [c['id'] for c in vuruslar if c['id'] not in metin]
    metin_tamam = bool(vuruslar) and not metinsiz
    if cz and metinsiz:
        yaz(f'    UYARI: cizelgedeki konusan vuruslarin metni bolum dosyasinda yok: {metinsiz}. '
            'Video bu metinle uretilmemis (bolum dosyasi sonradan degismis). Metin denetimleri (STT, sure/hece) karsilastirmasiz.')
        kontrol('Metin-cizelge eslesmesi', 'KALDI', f'metni olmayan vurus: {metinsiz}')
    efektler = (cz or {}).get('sfx', [])
    EF_SURE = {'kut': 0.6, 'cizik': 0.25, 'tik': 0.15, 'ding': 1.4, 'kapanis': 2.8}
    korunan = [(e['t'], e['t'] + EF_SURE.get(e.get('tip'), 0.5)) for e in efektler]

    # ---- 2) Bosluklar ----
    ilk = np.argmax(m) * HOP if m.any() else 0
    son = (len(m) - np.argmax(m[::-1])) * HOP if m.any() else sure
    if vuruslar:  # konusma, son konusan vurusun sonunda biter (kapanis karti planli sessizliktir)
        son = min(son, max(c['bas'] + (c.get('sure') or 0) for c in vuruslar) + 0.05)
    planli_sessiz = [(c['bas'], c['bas'] + (c.get('sure') or 0)) for c in sessiz_vurus]
    ic = [(b, s) for b, s in bolgeler(m, False, 0.1) if b > ilk and b + s < son + 0.01
          and not any(pb - 0.6 <= b and b + s <= pe + 0.6 for pb, pe in planli_sessiz)]
    ic = [(b, min(s, round(son - b, 2))) for b, s in ic]
    uzun = [(b, s) for b, s in ic if s > BOSLUK_MAX]
    en_uzun = max(ic, key=lambda z: z[1]) if ic else (None, 0)
    sonuc['bosluk'] = {'en_uzun': en_uzun, 'uzun': uzun, 'konusma_bas': round(ilk, 2), 'konusma_son': round(son, 2)}
    yaz(f'\n[2] BOSLUKLAR  konusma {ilk:.2f}-{son:.2f} sn; en uzun ic bosluk {en_uzun[1]:.2f} sn'
        + (f' @{en_uzun[0]:.2f}' if en_uzun[0] is not None else ''))
    yaz('    0,6 sn ustu: ' + (', '.join(f'{b:.2f}s ({s:.2f} sn)' for b, s in uzun) if uzun else 'yok'))
    kontrol('En uzun bosluk', 'OK' if not uzun else 'KALDI', f'{en_uzun[1]:.2f} sn')
    olu = [(b, s) for b, s in bolgeler(wd > -60, False, 0.3) if b + s < sure - 1.5 and b > 0.5]
    yaz('    Muzik yataginda kesinti (-60 dBFS alti, 0,3 sn+): ' + (', '.join(f'{b:.2f}s+{s:.2f}' for b, s in olu) or 'yok'))
    kontrol('Yatak kesintisiz', 'OK' if not olu else 'UYARI', f'{len(olu)} kesinti')

    # ---- 3) Tik / ani tepe ----
    tikler, tepeler = tik_tara(x, m, korunan)
    sonuc['tik'] = {'bosluk': tikler, 'ani_tepe': tepeler}
    yaz(f'\n[3] TIK / ANI TEPE ({len(korunan)} planli efekt cevresi haric)')
    yaz('    Boslukta tik  : ' + (', '.join(f'{t:.3f}s (+{f} dB)' + (' [dosya sonu: dongude duyulur]' if t > sure - 0.1 else '')
                                     for t, f in tikler) if tikler else 'yok'))
    yaz('    Ani tepe      : ' + (', '.join(f'{t:.3f}s (+{f} dB)' for t, f in tepeler) if tepeler else 'yok'))
    if not cz and tikler:
        yaz('    Not: cizelge verilmedi, planli efektler (tik/kut/ding) de aday olarak cikabilir; dinleyerek ayir.')
    ic_tik = [t for t, _ in tikler if t <= sure - 0.1]
    son_tik = [t for t, _ in tikler if t > sure - 0.1]
    kontrol('Tik (boslukta)', 'OK' if not ic_tik else ('KALDI' if cz else 'UYARI'), f'{len(ic_tik)} aday')
    if son_tik:
        kontrol('Dosya sonu kesik', 'UYARI', 'ses sifira inmeden bitiyor; karisimin tamamina son 50 ms fade-out')
    kontrol('Ani tepe', 'OK' if not tepeler else 'UYARI', f'{len(tepeler)} aday (dinleyerek dogrula)')

    # ---- 4) Kayma ----
    if vuruslar:
        yaz(f'\n[4] KAYMA (planlanan vurus baslangici -> olculen ses baslangici, {fps:g} fps)')
        # konusma baslangiclari: en az 80 ms sessizlikten sonra gelen konusma
        baslar = [round((b + s), 2) for b, s in bolgeler(m, False, 0.08)]
        if m[0]:
            baslar.insert(0, 0.0)
        kayma = []
        for c in vuruslar:
            yakin = min(baslar, key=lambda t: abs(t - c['bas'])) if baslar else None
            if yakin is None or abs(yakin - c['bas']) > 0.4:
                kayma.append({'id': c['id'], 'plan': c['bas'], 'olculen': None, 'kare': None})
                continue
            kayma.append({'id': c['id'], 'plan': c['bas'], 'olculen': yakin, 'kare': round((yakin - c['bas']) * fps)})
        sonuc['kayma'] = kayma
        for k in kayma:
            durum = 'BULUNAMADI' if k['kare'] is None else ('ok' if abs(k['kare']) < KAYMA_UYARI else ('UYARI' if abs(k['kare']) < KAYMA_KALDI + 1 else 'KALDI'))
            yaz(f'    {k["id"]:>6}  plan {k["plan"]:7.3f}  olculen {k["olculen"] if k["olculen"] is not None else "-":>7}  '
                f'fark {k["kare"] if k["kare"] is not None else "-":>3} kare  {durum}')
        kk = [abs(k['kare']) for k in kayma if k['kare'] is not None]
        bulunamayan = [k['id'] for k in kayma if k['kare'] is None]
        en = max(kk) if kk else 0
        kontrol('Kayma (vurus basi)', 'KALDI' if en > KAYMA_KALDI or bulunamayan else ('UYARI' if en >= KAYMA_UYARI else 'OK'),
                f'en buyuk {en} kare' + (f'; bulunamayan {bulunamayan}' if bulunamayan else ''))

        # ---- 5) Plan disi ses (kuyruk / nefes / anlamsiz ses) ----
        pencere = [(c['bas'] - 0.06, c['bas'] + (c.get('sure') or 0) + 0.08) for c in vuruslar]
        disari = []
        for b, s in bolgeler(m, True, 0.05):
            e = b + s
            ic_kisim = sum(max(0, min(e, pe) - max(b, pb)) for pb, pe in pencere)
            efekt_ic = sum(max(0, min(e, ke) - max(b, kb)) for kb, ke in korunan)
            disarda = s - ic_kisim - efekt_ic
            if disarda >= 0.05 and b < son:
                disari.append((b, round(disarda, 2)))
        sonuc['plan_disi'] = disari
        yaz('\n[5] PLAN DISI SES (cizelgeye gore bosluk olmasi gereken yerde ses: kuyruk/nefes/anlamsiz ses)')
        yaz('    ' + (', '.join(f'{b:.2f}s ({s:.2f} sn)' for b, s in disari) if disari else 'yok'))
        kontrol('Plan disi ses', 'OK' if not disari else ('UYARI' if max(s for _, s in disari) < 0.15 else 'KALDI'),
                f'{len(disari)} bolge')

    # ---- Sure / hece orani ----
    if metin_tamam:
        oranlar = [(c['id'], c['sure'] / hece(metin[c['id']])) for c in vuruslar if c.get('sure')]
        med = float(np.median([o for _, o in oranlar])) if oranlar else 0
        aykiri = [(i, round(o / med, 2)) for i, o in oranlar if med and not (ORAN_ALT <= o / med <= ORAN_UST)]
        sonuc['sure_hece'] = {'medyan_sn_hece': round(med, 3), 'aykiri': aykiri}
        yaz(f'\n[6] SURE/HECE ORANI  medyan {med:.3f} sn/hece; aykiri (<{ORAN_ALT} ya da >{ORAN_UST} x medyan): '
            + (', '.join(f'{i} ({r}x)' for i, r in aykiri) or 'yok'))
        kontrol('Sure/hece orani', 'OK' if not aykiri else 'UYARI', f'{len(aykiri)} aykiri vurus')

    # ---- 7) STT ----
    bos_mb = next((int(l.split()[1]) // 1024 for l in open('/proc/meminfo') if l.startswith('MemAvailable')), 99999) \
        if os.path.exists('/proc/meminfo') else 99999
    if a.stt_yok:
        yaz('\n[7] STT: atlandi (--stt-yok)')
    elif bos_mb < 2500 and not a.stt_zorla:
        yaz(f'\n[7] STT: ATLANDI, kullanilabilir bellek {bos_mb} MB (< 2500). Calisan Chatterbox uretimini korumak icin. '
            'Uretim bitince yeniden calistir ya da --stt-zorla.')
        kontrol('STT', 'UYARI', f'bellek az ({bos_mb} MB), atlandi')
    else:
        parcalar = [[max(0, c['bas'] - 0.08), c['bas'] + (c.get('sure') or 0) + 0.12] for c in vuruslar] or None
        kel, py, hata = stt(a.video, a.stt_model, parcalar)
        if kel is None:
            yaz(f'\n[7] STT: KURULU DEGIL / CALISMADI ({hata}). Metin denetimi yalnizca sure/hece oranina dayaniyor.')
            kontrol('STT', 'UYARI', 'calismadi')
        else:
            yaz(f'\n[7] STT (faster-whisper {a.stt_model}, CPU; {"vurus vurus" if vuruslar else "tum dosya"}; {py})')
            sonuc['stt'] = {'model': a.stt_model}
            if not vuruslar:
                sonuc['stt']['metin'] = ' '.join(k['w'] for k in kel[0])
                yaz('    Duyulan: ' + sonuc['stt']['metin'])
                kontrol('STT metin', 'UYARI', 'karsilastirilacak metin yok (cizelge verilmedi); dokuyu elle oku')
            elif not metin_tamam:
                sonuc['stt']['vurus'] = {c['id']: ' '.join(k['w'] for k in kk) for c, kk in zip(vuruslar, kel)}
                for c, kk in zip(vuruslar, kel):
                    yaz(f'    {c["id"]:>6}: {" ".join(k["w"] for k in kk)}')
                kontrol('STT metin', 'UYARI', 'metin eslesmedigi icin karsilastirma yapilmadi; doku yukarida')
            else:
                vb, sorunlu, en_cer, T_ref, T_hata, T_kar, T_karh = {}, [], 0, 0, 0, 0, 0
                for c, kk in zip(vuruslar, kel):
                    ref = normal(metin[c['id']])
                    hyp = [w for k in kk for w in normal(k['w'])]
                    ops = hizala(ref, hyp)
                    sil = [ref[i] for op, i, j in ops if op == 'sil']
                    ekle = [hyp[j] for op, i, j in ops if op == 'ekle']
                    deg = [f'{ref[i]}->{hyp[j]}' for op, i, j in ops if op == 'deg']
                    r, h = ''.join(ref), ''.join(hyp)
                    cer = lev(r, h) / max(1, len(r))
                    w = (len(sil) + len(ekle) + len(deg)) / max(1, len(ref))
                    # tekrar: ayni kelime/ikili arka arkaya fazladan duyulmus
                    tekrar = [hyp[i] for i in range(1, len(hyp)) if hyp[i] == hyp[i - 1] and hyp[i] in ekle]
                    tekrar += [' '.join(hyp[i:i + 2]) for i in range(2, len(hyp) - 1) if hyp[i:i + 2] == hyp[i - 2:i]
                               and ' '.join(hyp[i:i + 2]) not in ' '.join(ref)]
                    T_ref += len(ref); T_hata += len(sil) + len(ekle) + len(deg); T_kar += len(r); T_karh += lev(r, h)
                    en_cer = max(en_cer, cer)
                    vb[c['id']] = {'beklenen': ' '.join(ref), 'duyulan': ' '.join(hyp), 'cer': round(cer, 2), 'wer': round(w, 2),
                                   'atlanan': sil, 'fazla': ekle, 'degisen': deg, 'tekrar': tekrar}
                    if cer > CER_UYARI or len(sil) >= 2 or tekrar:
                        sorunlu.append(c['id'])
                        yaz(f'    ! {c["id"]:>4} CER {cer:.2f} WER {w:.2f}  beklenen: "{" ".join(ref)}"')
                        yaz(f'           duyulan : "{" ".join(hyp)}"'
                            + (f'  atlanan: {sil}' if sil else '') + (f'  fazla: {ekle}' if ekle else '')
                            + (f'  TEKRAR?: {tekrar}' if tekrar else ''))
                wer, cer_top = T_hata / max(1, T_ref), T_karh / max(1, T_kar)
                yaz(f'    Genel: WER {wer:.2f}  CER {cer_top:.2f}  ({T_ref} kelime, {len(vuruslar)} vurus)')
                if not sorunlu:
                    yaz('    Tum vuruslar esik icinde (CER <= %.2f, cift atlama/tekrar yok)' % CER_UYARI)
                else:
                    yaz('    Not: STT de yanilabilir; isaretli vuruslari dinleyerek dogrula. CER > %.2f ise yeniden uret.' % CER_KALDI)
                sonuc['stt'].update(wer=round(wer, 3), cer=round(cer_top, 3), vurus=vb, sorunlu=sorunlu)
                kontrol('STT metin', 'KALDI' if en_cer > CER_KALDI else ('UYARI' if sorunlu else 'OK'),
                        f'genel CER {cer_top:.2f}; isaretli {sorunlu}')

    # ---- Ozet ----
    yaz('\n=== OZET')
    for k in sonuc['kontroller']:
        yaz(f'    {k["durum"]:<6} {k["ad"]:<28} {k["not"]}')
    durumlar = [k['durum'] for k in sonuc['kontroller']]
    karar = 'KALDI' if 'KALDI' in durumlar else ('GECTI (uyarili)' if 'UYARI' in durumlar else 'GECTI')
    sonuc['karar'] = karar
    yaz(f'\nSONUC: {karar}')
    if a.json:
        json.dump(sonuc, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=str)
    sys.exit(1 if karar == 'KALDI' else 0)


if __name__ == '__main__':
    main()
