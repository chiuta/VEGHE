[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — hlásenie pozorovaní ASFAN

Bezplatná aplikácia s otvoreným kódom a bez sledovania (trade-free), vďaka ktorej môže ktokoľvek nahlásiť pozorovanie (UAP/UFO) organizácii ASFAN-Rumunsko: **kedy, kde, čo, ktorým smerom, s akými dôkazmi**.

Rovnaký kód je **webová stránka** (PWA, funguje offline, GitHub Pages), aplikácia pre **Android** (APK) a aplikácia pre **iOS** (IPA), zostavené pomocou Capacitor v GitHub Actions.

## Čo vie
- Sedemkrokový formulár zladený s **databázou ASFAN**: dátum (deň/mesiac/rok, aj približný) a čas (presný alebo „večer, 22–23“), trvanie, smer, popis, podmienky, svedkovia a kontakt, dôkazy, vylúčené vysvetlenia.
- **Jedinečný kód** vo formáte ASFAN `RRRRMMDDa` (písmeno rastie pri viacerých prípadoch v jednom dni; kód je predbežný, kým ho ASFAN nepotvrdí).
- **Astronomický kontext počítaný lokálne**: poloha Slnka (deň/súmrak/noc) a fáza Mesiaca v čase pozorovania.
- GPS, kompas a fotografie (metadáta EXIF/GPS sa odstraňujú automaticky; fotografie sa zmenšujú na najviac 1600 px).
- Hlásenia sa uchovávajú **iba vo vašom zariadení**. Žiadne účty, reklamy ani analytika.
- Odoslanie: ponuka zdieľania telefónu (správa HTML + JSON + fotografie), e-mail organizácii ASFAN, prípadne POST JSON na vlastnú URL.
- **Export ASFAN (CSV)** s presne 27 stĺpcami databázy ASFAN a ďalšími stĺpcami; import JSON/CSV (aj z rumunského Excelu).
- 27 jazykov: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Inštalácia
- **Web / PWA**: https://veghe.chiuta.ro/app/ — v telefóne zvoľte „Pridať na plochu“.
- **Android**: stiahnite `VEGHE-android.apk` zo stránky Releases a povoľte inštaláciu z neznámych zdrojov.
- **iOS**: workflow vytvára **nepodpísané IPA** (`VEGHE-ios-unsigned.ipa`), ktoré možno nainštalovať pomocou AltStore, Sideloadly alebo SideStore s vaším vlastným Apple ID.

## Súkromie
Hlásenia zostávajú vo vašom zariadení, kým sa nerozhodnete ich odoslať. Môžete hlásiť anonymne. So žiadosťami o osobné údaje píšte organizácii ASFAN-Rumunsko (predmet „[GDPR]“): asfanufo@yahoo.com — https://site.asfan.online

## Lokálny vývoj
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Projekty `android/` a `ios/` sa generujú (nie sú verzované); úplné kroky zostavenia nájdete v hlavnom README (rumunsky).

## Známe obmedzenia
- Kompas telefónu je presný asi na ±10–15° a nekoriguje magnetickú deklináciu; polia možno upraviť ručne.
- Odkaz `mailto:` nemôže pripojiť súbory; pre prílohy použite „Odoslať / zdieľať“ a vyberte svoju e-mailovú aplikáciu.
- Originálne fotografie (s EXIF) uschovajte osobitne.

## Licencia
Apache-2.0.
