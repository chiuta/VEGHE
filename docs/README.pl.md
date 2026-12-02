[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — zgłaszanie obserwacji ASFAN

Darmowa aplikacja open source, bez śledzenia (trade-free), dzięki której każdy może zgłosić obserwację (UAP/UFO) do ASFAN-Rumunia: **kiedy, gdzie, co, w jakim kierunku, z jakimi dowodami**.

Ten sam kod to **strona internetowa** (PWA, działa offline, GitHub Pages), aplikacja na **Androida** (APK) i na **iOS** (IPA), budowane przez Capacitor w GitHub Actions.

## Co robi
- 7-krokowy formularz zgodny z **bazą danych ASFAN**: data (dzień/miesiąc/rok, także przybliżona) i godzina (dokładna lub „wieczorem, 22–23”), czas trwania, kierunek, opis, warunki, świadkowie i kontakt, dowody, wykluczone wyjaśnienia.
- **Unikalny kod** w formacie ASFAN `RRRRMMDDa` (litera rośnie przy kilku przypadkach tego samego dnia; kod jest tymczasowy, dopóki ASFAN go nie potwierdzi).
- **Kontekst astronomiczny obliczany lokalnie**: pozycja Słońca (dzień/zmierzch/noc) i faza Księżyca w chwili obserwacji.
- GPS, kompas i zdjęcia (metadane EXIF/GPS są usuwane automatycznie; zdjęcia są zmniejszane do maks. 1600 px).
- Zgłoszenia są przechowywane **tylko na Twoim urządzeniu**. Bez kont, bez reklam, bez analityki.
- Wysyłanie: menu udostępniania telefonu (raport HTML + JSON + zdjęcia), e-mail do ASFAN lub opcjonalnie POST JSON na własny adres URL.
- **Eksport ASFAN (CSV)** z dokładnie 27 kolumnami bazy danych ASFAN oraz dodatkowymi kolumnami; import JSON/CSV (także z rumuńskiego Excela).
- 27 języków: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalacja
- **Strona / PWA**: https://veghe.chiuta.ro/app/ — na telefonie wybierz „Dodaj do ekranu głównego”.
- **Android**: pobierz `VEGHE-android.apk` ze strony Releases i zezwól na instalację z nieznanych źródeł.
- **iOS**: workflow tworzy **niepodpisany IPA** (`VEGHE-ios-unsigned.ipa`), który można zainstalować przez AltStore, Sideloadly lub SideStore za pomocą własnego Apple ID.

## Prywatność
Zgłoszenia pozostają na Twoim urządzeniu, dopóki nie zdecydujesz się ich wysłać. Możesz zgłaszać anonimowo. W sprawie danych osobowych napisz do ASFAN-Rumunia (temat „[GDPR]”): asfanufo@yahoo.com — https://site.asfan.online

## Praca lokalna
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Projekty `android/` i `ios/` są generowane (nie są wersjonowane); pełne kroki budowania znajdziesz w głównym README (po rumuńsku).

## Znane ograniczenia
- Kompas telefonu ma dokładność ok. ±10–15° i nie koryguje deklinacji magnetycznej; pola można edytować ręcznie.
- Link `mailto:` nie może dołączać plików; aby wysłać załączniki, użyj „Wyślij / udostępnij” i wybierz aplikację pocztową.
- Oryginalne zdjęcia (z EXIF) przechowuj osobno.

## Licencja
Apache-2.0.
