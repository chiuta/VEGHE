[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — raportisaripen e dikhipenengoro ASFAN-ske

Sa-lavutni, phuterdi thaj bi urmime (trade-free) aplikacija, e savasa sako šaj te phenel jek dikhipen (UAP/UFO) ASFAN-Romania-ske: **kana, kaj, so, ande savo drom, sa dokazenca**.

O isto kodo si **sajto** (PWA, kerel buti bi internet, GitHub Pages), **Android** aplikacija (APK) thaj **iOS** aplikacija (IPA), kerde e Capacitor-esa pe GitHub Actions.

## So kerel
- Formularo ande 7 koraki, sar e **baza e daturengiri ASFAN-eskiri**: data (develesko/čhon/berš, vi kruz) thaj ora (eksakto vaj "seara, 22–23"), kisi vriama, drom, sikavipen, kondiciji, martora thaj kontakto, dokazi, sikavimata so naštik.
- **Kodo jekhutno** ando formato ASFAN-eskoro `BBBBČČDDa` (i litera barol te si but dikhipena ande jek develesko; o kodo si provizorio dži kana ASFAN pakjal les).
- **Astronomikano kontekst kalkulime lokalo**: o than e Khameskoro (develesko/sutlo/rat) thaj i faza e Čhonesko ando momento e dikhipeskoro.
- GPS, busola thaj fotografiji (o metadatura EXIF/GPS našavdon korkoro; i fotografiji ačhen maj čhine dži ko 1600 px).
- O raportura ačhen **numa ando aparato**. Bi contura, bi reklami, bi analizi.
- Bičhavipen: o meniu vaš te kerdol khetane ando telefono (raporto HTML + JSON + fotografiji), e-maili ASFAN-ske, vaj, te kames, JSON POST ko URL tiro.
- **Export ASFAN (CSV)** e eksakte 27 kolonenca e bazakere ASFAN-eskere, thaj aver kolone; import JSON/CSV (vi katar o Excel romanikano).
- 27 čhiba: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalipen
- **Sajto / PWA**: https://veghe.chiuta.ro/app/ — ando telefono alos "Add pe ekrano".
- **Android**: lel `VEGHE-android.apk` katar i čhand Releases thaj mek instalipen katar na-prindžarde thana.
- **iOS**: o workflow kerel jek **IPA bi semnime** (`VEGHE-ios-unsigned.ipa`), so šaj instalisardol e AltStore, Sideloadly vaj SideStore tire Apple ID-ha.

## Privatnipe
O raportura ačhen ando aparato dži kana alosares te bičhaves len. Šaj phenes anonimo. Vaš mangipena pal o personale datura čhiv ASFAN-Romania (tema "[GDPR]"): asfanufo@yahoo.com — https://site.asfan.online

## Lokalo disvoltipen
```bash
npm ci
npm run check     # dikhel o prevoda thaj i sintaksa
npm run serve     # http://localhost:8080
```
O projekti `android/` thaj `ios/` kerdon korkoro (na versionisardon); dikh o baro README (ando romaniko) vaš sa o koraki.

## Limiti so džanas
- I busola e telefonoskiri si eksakto kruz ±10–15° thaj na korektil i magnetikani deklinacija; šaj te ker o kampuri vasteha.
- O link `mailto:` naštik čhivel fišiera; vaš te bičhal atašamenti xasnisar "Bičhal / ker khetane" thaj alos i aplikacija e-mailiskiri.
- Ačhar o originali fotografiji (e EXIF-esa) aver than.

## Licenca
Apache-2.0.
