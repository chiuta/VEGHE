[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — ASFAN gözlemlerinin bildirilmesi

Herkesin ASFAN-Romanya’ya bir gözlem (UAP/UFO) bildirmesini sağlayan ücretsiz, açık kaynaklı ve izleme yapmayan (trade-free) bir uygulama: **ne zaman, nerede, ne, hangi yönde, hangi kanıtlarla**.

Aynı kod bir **web sitesi** (PWA, çevrimdışı çalışır, GitHub Pages), bir **Android** uygulaması (APK) ve bir **iOS** uygulaması (IPA) olarak, GitHub Actions üzerinden Capacitor ile derlenir.

## Ne yapar
- **ASFAN veritabanıyla** uyumlu 7 adımlı form: tarih (gün/ay/yıl, yaklaşık da olabilir) ve saat (kesin ya da "akşam, 22–23"), süre, yön, açıklama, koşullar, tanıklar ve iletişim, kanıtlar, elenen açıklamalar.
- ASFAN biçiminde **benzersiz kod** `YYYYMMDDa` (aynı gün birden fazla olay için harf artar; kod, ASFAN onaylayana kadar geçicidir).
- **Yerel olarak hesaplanan astronomik bağlam**: gözlem anında Güneş’in konumu (gündüz/alacakaranlık/gece) ve Ay’ın evresi.
- GPS, pusula ve fotoğraflar (EXIF/GPS üstverileri otomatik kaldırılır; fotoğraflar en çok 1600 px’e küçültülür).
- Raporlar **yalnızca cihazınızda** saklanır. Hesap yok, reklam yok, analiz yok.
- Gönderim: telefonun paylaşım menüsü (HTML raporu + JSON + fotoğraflar), ASFAN’a e-posta veya isteğe bağlı olarak kendi adresinize JSON POST.
- ASFAN veritabanının tam 27 sütununu ve ek sütunları içeren **ASFAN dışa aktarımı (CSV)**; JSON/CSV içe aktarma (Romanya Excel’inden de).
- 27 dil: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Kurulum
- **Web sitesi / PWA**: https://veghe.chiuta.ro/app/ — telefonda "Ana ekrana ekle"yi seçin.
- **Android**: Releases sayfasından `VEGHE-android.apk` dosyasını indirin ve bilinmeyen kaynaklardan kurulumuna izin verin.
- **iOS**: iş akışı **imzasız bir IPA** (`VEGHE-ios-unsigned.ipa`) üretir; kendi Apple Kimliğinizle AltStore, Sideloadly veya SideStore ile kurulabilir.

## Gizlilik
Raporlar, göndermeyi seçene kadar cihazınızda kalır. Anonim olarak bildirebilirsiniz. Kişisel veri talepleri için ASFAN-Romanya’ya yazın (konu: "[GDPR]"): asfanufo@yahoo.com — https://site.asfan.online

## Yerel geliştirme
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
`android/` ve `ios/` projeleri üretilir (sürüm kontrolüne alınmaz); tam derleme adımları için ana README’ye (Rumence) bakın.

## Bilinen sınırlar
- Telefon pusulasının doğruluğu yaklaşık ±10–15°’dir ve manyetik sapmayı düzeltmez; alanlar elle düzenlenebilir.
- `mailto:` bağlantısı dosya ekleyemez; ek göndermek için "Gönder / paylaş"ı kullanın ve e-posta uygulamanızı seçin.
- Orijinal fotoğrafları (EXIF’le birlikte) ayrıca saklayın.

## Lisans
Apache-2.0.
