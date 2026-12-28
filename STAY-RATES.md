# Konaklama teklifleri

Onaylı tarife yokken tüm talepler WhatsApp üzerinden otelin yazılı teyidine gider. Ziyaretçi mesajı kendisi gönderir. Bu ekran ödeme almaz, oda ayırmaz ve kontenjan değiştirmez.

Onaylı dönemler için dist/stay-prices.js içindeki seasons dizisine her paket ve dönem için bir nesne eklenir. Sürüm değişince ana sayfa, İngilizce sayfa ve rezervasyon şablonundaki stay-prices.js sürüm numaralarını birlikte artırın.

- from ve until alanları YYYY-MM-DD biçimindedir. Başlangıç dahil, bitiş hariçtir.
- meal değeri oda kahvaltı için bb, yarım pansiyon için hb olur.
- double iki yetişkin için bir gecelik vergi dahil oda bedeli, extra üçüncü yetişkin için ek bedeldir. İkisi de tam sayı kuruştur.
- payment ve cancellation otelin onayladığı ödeme ve iptal koşullarıdır. Her iki dilde anlaşılır biçimde yazın.
- Bir odada iki yetişkin ve en fazla bir çocuk için hesaplanır. 0–6 yaş ücretsiz, 7–12 yaş ek yetişkin bedelinin yarısı, 13–17 yaş ek yetişkin tarifesindedir. Bu yapıya uymayan satış koşullarında tarife eklemeyin.
- Çakışan veya eksik geceler, grup talepleri ve diğer oda düzenlerinde tutar gösterilmez. Yeni koşullar doğrulanmadan yayımlanmaz.

Test için node --test scripts/seo.test.mjs çalıştırın. Test tutarları yalnızca hesap kurallarını dener, satış tarifesi oluşturmaz.
