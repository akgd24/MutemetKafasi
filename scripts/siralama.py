"""docs/yazi-plani.md'deki sıraya göre blog yazılarının tarih/saatini ayarlar.
1 numaralı yazı en yeni (listede en üstte) görünür."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
plan = (root / 'docs/yazi-plani.md').read_text()
rows = re.findall(r'^\| (\d+) \| ([a-z0-9-]+) \|', plan, re.M)
for rank, slug in rows:
    f = root / 'src/content/blog' / f'{slug}.md'
    if not f.exists():
        continue
    m = 1340 - 10 * int(rank)
    stamp = f'2026-12-01T{m // 60:02d}:{m % 60:02d}:00Z'
    s = f.read_text()
    f.write_text(re.sub(r'^date: .*$', f'date: {stamp}', s, count=1, flags=re.M))
