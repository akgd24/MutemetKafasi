isimler = ["Ali", "Ayşe", "Can"]
maaslar = [42000, 51000, 47000]

for sira, isim in enumerate(isimler, start=1):
    print(sira, isim)

for isim, maas in zip(isimler, maaslar):
    print(f"{isim}: {maas} TL")

bordro = dict(zip(isimler, maaslar))
print(bordro)
