[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — raportimi i vëzhgimeve ASFAN

Një aplikacion falas, me kod të hapur dhe pa gjurmim (trade-free), me të cilin kushdo mund të raportojë një vëzhgim (UAP/UFO) te ASFAN-Rumani: **kur, ku, çfarë, në cilin drejtim, me çfarë provash**.

I njëjti kod është një **faqe interneti** (PWA, punon pa internet, GitHub Pages), një aplikacion **Android** (APK) dhe një aplikacion **iOS** (IPA), të ndërtuar me Capacitor përmes GitHub Actions.

## Çfarë bën
- Formular me 7 hapa i përshtatur me **bazën e të dhënave të ASFAN**: data (ditë/muaj/vit, edhe e përafërt) dhe ora (e saktë ose „mbrëmje, 22–23”), kohëzgjatja, drejtimi, përshkrimi, kushtet, dëshmitarët dhe kontakti, provat, shpjegimet e përjashtuara.
- **Kod unik** në formatin e ASFAN `VVVVMMDDa` (shkronja rritet për disa raste në të njëjtën ditë; kodi është i përkohshëm derisa ta konfirmojë ASFAN).
- **Kontekst astronomik i llogaritur lokalisht**: pozicioni i Diellit (ditë/muzg/natë) dhe faza e Hënës në çastin e vëzhgimit.
- GPS, busull dhe fotografi (metadatat EXIF/GPS hiqen automatikisht; fotografitë zvogëlohen deri në 1600 px maksimum).
- Raportet ruhen **vetëm në pajisjen tënde**. Pa llogari, pa reklama, pa analitikë.
- Dërgimi: menyja e ndarjes së telefonit (raport HTML + JSON + fotografi), e-mail te ASFAN ose, opsionalisht, POST JSON në një URL tëndin.
- **Eksport ASFAN (CSV)** me saktësisht 27 kolonat e bazës së të dhënave të ASFAN, plus kolona shtesë; import JSON/CSV (edhe nga Excel-i rumun).
- 27 gjuhë: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalimi
- **Faqja / PWA**: https://veghe.chiuta.ro/app/ — në telefon zgjidh „Shto në ekranin kryesor”.
- **Android**: shkarko `VEGHE-android.apk` nga faqja Releases dhe lejo instalimin nga burime të panjohura.
- **iOS**: workflow prodhon një **IPA të pafirmosur** (`VEGHE-ios-unsigned.ipa`) që mund të instalohet me AltStore, Sideloadly ose SideStore duke përdorur Apple ID-në tënde.

## Privatësia
Raportet qëndrojnë në pajisjen tënde derisa të zgjedhësh t’i dërgosh. Mund të raportosh në mënyrë anonime. Për kërkesa mbi të dhënat personale shkruaj te ASFAN-Rumani (subjekti „[GDPR]”): asfanufo@yahoo.com — https://site.asfan.online

## Zhvillimi lokal
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Projektet `android/` dhe `ios/` gjenerohen (nuk versionohen); hapat e plotë të ndërtimit i gjen te README kryesor (në rumanisht).

## Kufizime të njohura
- Busulla e telefonit ka saktësi rreth ±10–15° dhe nuk korrigjon deklinimin magnetik; fushat mund të ndryshohen me dorë.
- Lidhja `mailto:` nuk mund të bashkëngjitë skedarë; për bashkëngjitje përdor „Dërgo / ndaj” dhe zgjidh aplikacionin e e-mailit.
- Fotografitë origjinale (me EXIF) ruaji veçmas.

## Licenca
Apache-2.0.
