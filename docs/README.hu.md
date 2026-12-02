[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — megfigyelések jelentése az ASFAN-nak

Ingyenes, nyílt forráskódú, követésmentes (trade-free) alkalmazás, amellyel bárki jelenthet egy megfigyelést (UAP/UFO) az ASFAN-Romániának: **mikor, hol, mit, milyen irányban, milyen bizonyítékokkal**.

Ugyanaz a kód **weboldal** (PWA, internet nélkül is működik, GitHub Pages), **Android**-alkalmazás (APK) és **iOS**-alkalmazás (IPA), amelyeket a Capacitor készít a GitHub Actions segítségével.

## Mit tud
- 7 lépéses űrlap, amely az **ASFAN adatbázisához** igazodik: dátum (nap/hónap/év, akár hozzávetőleges) és időpont (pontos vagy „este, 22–23”), időtartam, irány, leírás, körülmények, tanúk és elérhetőség, bizonyítékok, kizárt magyarázatok.
- **Egyedi kód** az ASFAN formátumában: `ÉÉÉÉHHNNa` (a betű nő, ha ugyanazon a napon több eset van; a kód ideiglenes, amíg az ASFAN meg nem erősíti).
- **Helyben számított csillagászati környezet**: a Nap állása (nappal/szürkület/éjszaka) és a Hold fázisa a megfigyelés idején.
- GPS, iránytű és fényképek (az EXIF/GPS metaadatok automatikusan törlődnek; a fényképek legfeljebb 1600 px-esre kicsinyítődnek).
- A jelentések **csak az eszközödön** maradnak. Nincs fiók, nincs reklám, nincs analitika.
- Küldés: a telefon megosztás menüje (HTML-jelentés + JSON + fényképek), e-mail az ASFAN-nak, vagy opcionálisan JSON POST a saját URL-edre.
- **ASFAN-export (CSV)** az ASFAN adatbázis pontosan 27 oszlopával, további oszlopokkal kiegészítve; JSON/CSV importálás (román Excelből is).
- 27 nyelv: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Telepítés
- **Weboldal / PWA**: https://veghe.chiuta.ro/app/ — telefonon válaszd a „Hozzáadás a kezdőképernyőhöz” lehetőséget.
- **Android**: töltsd le a `VEGHE-android.apk` fájlt a Releases oldalról, és engedélyezd az ismeretlen forrásból történő telepítést.
- **iOS**: a workflow **aláíratlan IPA-t** (`VEGHE-ios-unsigned.ipa`) készít, amely az AltStore, a Sideloadly vagy a SideStore segítségével, a saját Apple ID-ddel telepíthető.

## Adatvédelem
A jelentések az eszközödön maradnak, amíg el nem küldöd őket. Jelenthetsz névtelenül is. Személyes adatokkal kapcsolatos kérésekkel írj az ASFAN-Romániának („[GDPR]” tárggyal): asfanufo@yahoo.com — https://site.asfan.online

## Helyi fejlesztés
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Az `android/` és az `ios/` projekt generált (nincs verziókezelve); a teljes build-lépéssorozatot lásd a fő README-ben (románul).

## Ismert korlátok
- A telefon iránytűjének pontossága kb. ±10–15°, és nem korrigálja a mágneses elhajlást; a mezők kézzel szerkeszthetők.
- A `mailto:` hivatkozás nem tud fájlt csatolni; csatolmányok küldéséhez használd a „Küldés / megosztás” funkciót, és válaszd ki az e-mail alkalmazásodat.
- Az eredeti fényképeket (EXIF-fel) őrizd meg külön.

## Licenc
Apache-2.0.
