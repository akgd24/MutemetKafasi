from collections import Counter

birimler = ["Muhasebe", "İK", "Muhasebe",
            "Bilgi İşlem", "İK", "Muhasebe"]

sayim = Counter(birimler)
print(sayim)
print(sayim["Muhasebe"])
print(sayim.most_common(1))
print(sayim["Hukuk"])
