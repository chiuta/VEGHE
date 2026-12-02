[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — hlášení pozorování ASFAN

Bezplatná aplikace s otevřeným kódem a bez sledování (trade-free), díky níž může kdokoli nahlásit pozorování (UAP/UFO) organizaci ASFAN-Rumunsko: **kdy, kde, co, kterým směrem, s jakými důkazy**.

Stejný kód je **webová stránka** (PWA, funguje offline, GitHub Pages), aplikace pro **Android** (APK) a aplikace pro **iOS** (IPA), sestavené pomocí Capacitor v GitHub Actions.

## Co umí
- Sedmikrokový formulář sladěný s **databází ASFAN**: datum (den/měsíc/rok, i přibližné) a čas (přesný nebo „večer, 22–23“), doba trvání, směr, popis, podmínky, svědci a kontakt, důkazy, vyloučená vysvětlení.
- **Jedinečný kód** ve formátu ASFAN `RRRRMMDDa` (písmeno roste při více případech v jednom dni; kód je prozatímní, dokud jej ASFAN nepotvrdí).
- **Astronomický kontext počítaný lokálně**: poloha Slunce (den/soumrak/noc) a fáze Měsíce v okamžiku pozorování.
- GPS, kompas a fotografie (metadata EXIF/GPS se odstraňují automaticky; fotografie se zmenšují na nejvýše 1600 px).
- Hlášení se uchovávají **pouze ve vašem zařízení**. Žádné účty, reklamy ani analytika.
- Odeslání: nabídka sdílení telefonu (zpráva HTML + JSON + fotografie), e-mail organizaci ASFAN, případně POST JSON na vlastní URL.
- **Export ASFAN (CSV)** s přesně 27 sloupci databáze ASFAN a dalšími sloupci; import JSON/CSV (i z rumunského Excelu).
- 27 jazyků: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalace
- **Web / PWA**: https://veghe.chiuta.ro/app/ — v telefonu zvolte „Přidat na plochu“.
- **Android**: stáhněte `VEGHE-android.apk` ze stránky Releases a povolte instalaci z neznámých zdrojů.
- **iOS**: workflow vytváří **nepodepsané IPA** (`VEGHE-ios-unsigned.ipa`), které lze nainstalovat pomocí AltStore, Sideloadly nebo SideStore s vaším vlastním Apple ID.

## Soukromí
Hlášení zůstávají ve vašem zařízení, dokud se nerozhodnete je odeslat. Můžete hlásit anonymně. S žádostmi o osobní údaje pište organizaci ASFAN-Rumunsko (předmět „[GDPR]“): asfanufo@yahoo.com — https://site.asfan.online

## Místní vývoj
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Projekty `android/` a `ios/` se generují (nejsou verzovány); úplné kroky sestavení najdete v hlavním README (rumunsky).

## Známá omezení
- Kompas telefonu je přesný asi na ±10–15° a nekoriguje magnetickou deklinaci; pole lze upravit ručně.
- Odkaz `mailto:` nemůže připojit soubory; pro přílohy použijte „Odeslat / sdílet“ a vyberte svou e-mailovou aplikaci.
- Originální fotografie (s EXIF) uschovejte zvlášť.

## Licence
Apache-2.0.
