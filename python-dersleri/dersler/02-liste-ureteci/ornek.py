brutler = [40000, 52000, 61000, 75000]

netler = [b * 85 // 100 for b in brutler]
print(netler)

yuksek = [b for b in brutler if b > 55000]
print(yuksek)

eski = []
for b in brutler:
    eski.append(b * 85 // 100)
print(eski == netler)
