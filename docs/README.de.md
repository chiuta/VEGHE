[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — Beobachtungen an ASFAN melden

Eine kostenlose, quelloffene und trackingfreie (trade-free) App, mit der jede Person eine Beobachtung (UAP/UFO) an ASFAN-Rumänien melden kann: **wann, wo, was, in welcher Richtung, mit welchen Belegen**.

Derselbe Code ist eine **Website** (PWA, funktioniert offline, GitHub Pages), eine **Android**-App (APK) und eine **iOS**-App (IPA), erstellt mit Capacitor über GitHub Actions.

## Was sie kann
- Ein Formular in 7 Schritten, abgestimmt auf die **ASFAN-Datenbank**: Datum (Tag/Monat/Jahr, auch ungefähr) und Uhrzeit (genau oder „abends, 22–23“), Dauer, Richtung, Beschreibung, Bedingungen, Zeugen und Kontakt, Belege, ausgeschlossene Erklärungen.
- **Eindeutiger Code** im ASFAN-Format `JJJJMMTTa` (der Buchstabe wächst bei mehreren Fällen am selben Tag; der Code ist vorläufig, bis ASFAN ihn bestätigt).
- **Lokal berechneter astronomischer Kontext**: Stand der Sonne (Tag/Dämmerung/Nacht) und Mondphase zum Zeitpunkt der Beobachtung.
- GPS, Kompass und Fotos (EXIF-/GPS-Metadaten werden automatisch entfernt; Fotos werden auf höchstens 1600 px verkleinert).
- Meldungen bleiben **nur auf Ihrem Gerät**. Keine Konten, keine Werbung, keine Analysen.
- Versand: das Teilen-Menü des Telefons (HTML-Bericht + JSON + Fotos), eine E-Mail an ASFAN oder optional ein JSON-POST an eine eigene URL.
- **ASFAN-Export (CSV)** mit den genauen 27 Spalten der ASFAN-Datenbank sowie zusätzlichen Spalten; Import von JSON/CSV (auch aus rumänischem Excel).
- 27 Sprachen: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Installation
- **Website / PWA**: https://veghe.chiuta.ro/app/ — wählen Sie auf dem Telefon „Zum Startbildschirm hinzufügen“.
- **Android**: Laden Sie `VEGHE-android.apk` von der Releases-Seite herunter und erlauben Sie die Installation aus unbekannten Quellen.
- **iOS**: Der Workflow erzeugt eine **unsignierte IPA** (`VEGHE-ios-unsigned.ipa`), die mit AltStore, Sideloadly oder SideStore und Ihrer eigenen Apple-ID installiert werden kann.

## Datenschutz
Meldungen bleiben auf Ihrem Gerät, bis Sie sich für das Senden entscheiden. Sie können anonym melden. Für Anfragen zu personenbezogenen Daten schreiben Sie an ASFAN-Rumänien (Betreff „[GDPR]“): asfanufo@yahoo.com — https://site.asfan.online

## Lokale Entwicklung
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Die Projekte `android/` und `ios/` werden generiert (nicht versioniert); alle Build-Schritte finden Sie im Haupt-README (auf Rumänisch).

## Bekannte Grenzen
- Der Telefonkompass hat eine Genauigkeit von etwa ±10–15° und korrigiert die magnetische Deklination nicht; die Felder können von Hand bearbeitet werden.
- Ein `mailto:`-Link kann keine Dateien anhängen; zum Senden von Anhängen nutzen Sie „Senden / teilen“ und wählen Ihre E-Mail-App.
- Bewahren Sie die Originalfotos (mit EXIF) getrennt auf.

## Lizenz
Apache-2.0.
