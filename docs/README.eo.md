[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — raportado de ASFAN-observoj

Senpaga, malfermitkoda kaj senspura (trade-free) aplikaĵo, per kiu ĉiu povas raporti observon (UAP/NIFO) al ASFAN-Rumanio: **kiam, kie, kion, en kiu direkto, kun kiaj pruvoj**.

La sama kodo estas **retejo** (PWA, funkcias senrete, GitHub Pages), **Android**-aplikaĵo (APK) kaj **iOS**-aplikaĵo (IPA), konstruitaj per Capacitor tra GitHub Actions.

## Kion ĝi faras
- Formularo en 7 paŝoj, akordigita kun la **ASFAN-datumbazo**: dato (tago/monato/jaro, ankaŭ proksimuma) kaj horo (preciza aŭ "vespere, 22–23"), daŭro, direkto, priskribo, kondiĉoj, atestantoj kaj kontakto, pruvoj, eksigitaj klarigoj.
- **Unika kodo** en la ASFAN-formato `JJJJMMTTa` (la litero kreskas por pluraj kazoj en la sama tago; la kodo estas provizora ĝis ASFAN konfirmas ĝin).
- **Astronomia kunteksto kalkulata loke**: pozicio de la Suno (tago/krepusko/nokto) kaj fazo de la Luno en la momento de la observo.
- GPS, kompaso kaj fotoj (metadatenoj EXIF/GPS estas forigataj aŭtomate; fotoj estas grandecŝanĝataj al maksimume 1600 px).
- Raportoj estas konservataj **nur en via aparato**. Neniuj kontoj, reklamoj aŭ analizoj.
- Sendo: la kunhava menuo de la telefono (HTML-raporto + JSON + fotoj), retpoŝto al ASFAN, aŭ laŭvole JSON POST al via propra URL.
- **ASFAN-eksporto (CSV)** kun la precizaj 27 kolumnoj de la ASFAN-datumbazo, plus pliaj kolumnoj; importo de JSON/CSV (ankaŭ el rumana Excel).
- 27 lingvoj: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalado
- **Retejo / PWA**: https://veghe.chiuta.ro/app/ — en telefono elektu "Aldoni al hejma ekrano".
- **Android**: elŝutu `VEGHE-android.apk` el la paĝo Releases kaj permesu instaladon el nekonataj fontoj.
- **iOS**: la laborfluo produktas **nesubskribitan IPA** (`VEGHE-ios-unsigned.ipa`), instaleblan per AltStore, Sideloadly aŭ SideStore kun via propra Apple ID.

## Privateco
Raportoj restas en via aparato ĝis vi decidas sendi ilin. Vi povas raporti anonime. Pri petoj rilataj al personaj datumoj skribu al ASFAN-Rumanio (temo "[GDPR]"): asfanufo@yahoo.com — https://site.asfan.online

## Loka disvolvado
```bash
npm ci
npm run check     # kontrolas tradukojn kaj sintakson
npm run serve     # http://localhost:8080
```
La projektoj `android/` kaj `ios/` estas generataj (ne versiokontrolataj); vidu la ĉefan README (rumane) por la plenaj konstru-paŝoj.

## Konataj limoj
- La kompaso de la telefono havas precizecon de ĉirkaŭ ±10–15° kaj ne korektas la magnetan deklinacion; la kampojn eblas redakti permane.
- Ligilo `mailto:` ne povas aldoni dosierojn; por sendi kunsendaĵojn uzu "Sendi / kunhavigi" kaj elektu vian retpoŝtan aplikaĵon.
- Konservu la originalajn fotojn (kun EXIF) aparte.

## Permesilo
Apache-2.0.
