---
title: "Bu Sitede Nasıl Yazı Eklerim?"
description: "Markdown ile yeni yazı eklemenin kısa rehberi — bu yazıyı silebilirsin."
date: 2026-11-26
tags: ["Rehber"]
---

Yeni bir yazı için `src/content/blog/` klasörüne `.md` uzantılı bir dosya ekle. Dosya adı, yazının adresi olur.

## Biçimlendirme örnekleri

**Kalın**, *italik*, [bağlantı](https://astro.build) ve `kod` kullanabilirsin.

```js
console.log('Merhaba!');
```

| Özellik | Destek |
|---|---|
| Başlıklar | ✓ |
| Tablolar | ✓ |
| Görseller | ✓ |

Görsel eklemek için dosyayı `public/images/` içine koy ve `![açıklama](/images/dosya.jpg)` yaz.
