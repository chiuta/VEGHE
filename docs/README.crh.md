[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — ASFAN közetüvlerini bildirüv

Er kes ASFAN-Romaniyağa bir közetüv (UAP/UFO) bildirip olması içün baylıqsız, açıq kodlı ve izlemeyen (trade-free) ilâve: **ne vaqıt, nerede, ne, qaysı yönde, qaysı isbatlar ile**.

Aynı kod bir **web saytı** (PWA, internetsiz çalışa, GitHub Pages), bir **Android** ilâvesi (APK) ve bir **iOS** ilâvesi (IPA) olaraq, GitHub Actions vasıtasınen Capacitor ile yığıla.

## Ne yapa
- **ASFAN malümat bazası** ile yaqınlaştırılğan 7 adımlı forma: tarih (kün/ay/yıl, taqribiy de ola) ve saat (doğru yaki "akşam, 22–23"), devamlıq, yönelış, tarif, şartlar, şaatlar ve alâqa, isbatlar, çıqarılğan añlatmalar.
- ASFAN formatında **yekâne kod** `YYYYMMDDa` (bir künde birqaç vaqia içün arif arta; kod ASFAN tasdiqlağanğa qadar muvaqqattır).
- **Yerinde esaplanğan astronomik mühit**: közetüv anında Küneşniñ mevqii (kündüz/alacaqaranğı/gece) ve Aynıñ fazası.
- GPS, pusula ve fotoğraflar (EXIF/GPS metamalümatı avtomatik siline; fotoğraflar eñ çoq 1600 px’ge kiçilte).
- Raportlar **faqat cihazıñızda** saqlana. Esap yoq, reklâma yoq, analiz yoq.
- Yibermek: telefonnıñ paylaşuv menyusı (HTML raport + JSON + fotoğraflar), ASFAN’a e-poçta yaki ihtiyariy olaraq öz adresiñizge JSON POST.
- ASFAN malümat bazasınıñ tam 27 sütunını ve ilâve sütunlarnı ihtiva etken **ASFAN çıqarması (CSV)**; JSON/CSV kirgizüv (Romaniya Excel’inden de).
- 27 til: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Qurulış
- **Web sayt / PWA**: https://veghe.chiuta.ro/app/ — telefonda "Baş ekranğa ekle"ni tanlañız.
- **Android**: Releases sahifesinden `VEGHE-android.apk` faylını yükleñiz ve nameçhul menbalardan qurmağa izin beriñiz.
- **iOS**: iş aqışı **imzasız IPA** (`VEGHE-ios-unsigned.ipa`) yarata; öz Apple ID’ñiz ile AltStore, Sideloadly yaki SideStore vasıtasınen qurulıp ola.

## Mahremiyet
Raportlar yibermege qarar bergenge qadar cihazıñızda qala. Anonim bildirip olasıñız. Şahsiy malümat talapları içün ASFAN-Romaniyağa yazıñız (mevzu: "[GDPR]"): asfanufo@yahoo.com — https://site.asfan.online

## Yerli işlep çıqaruv
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
`android/` ve `ios/` proyektleri yaratıla (versiya nazaretine alınmay); tam yığuv adımları içün asıl README’ge (Romen tilinde) baqıñız.

## Belli çeküvler
- Telefon pusulasınıñ aniqlığı taqriben ±10–15° ve magnit sapmasını tüzetmey; sahalarnı qol ile tüzetip olasıñız.
- `mailto:` baylanışı fayl ekleyalmay; ek yibermek içün "Yiber / paylaş"nı qullanıñız ve e-poçta ilâveñizni tanlañız.
- Asıl fotoğraflarnı (EXIF ile bile) ayrıca saqlañız.

## Lisenziya
Apache-2.0.
