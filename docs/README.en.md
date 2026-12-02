[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — reporting ASFAN observations

A free, open-source, tracking-free (trade-free) app that lets anyone report an observation (UAP/UFO) to ASFAN-Romania: **when, where, what, in which direction, with what evidence**.

The same code is a **website** (PWA, works offline, GitHub Pages), an **Android** app (APK) and an **iOS** app (IPA), built with Capacitor through GitHub Actions.

## What it does
- A 7-step form aligned with the **ASFAN database**: date (day/month/year, also approximate) and time (exact or "evening, 22–23"), duration, direction, description, conditions, witnesses and contact, evidence, excluded explanations.
- **Unique code** in the ASFAN format `YYYYMMDDa` (the letter grows for several cases on the same day; the code is provisional until ASFAN confirms it).
- **Astronomical context computed locally**: position of the Sun (day/twilight/night) and phase of the Moon at the time of the observation.
- GPS, compass and photos (EXIF/GPS metadata is removed automatically; photos are resized to at most 1600 px).
- Reports are kept **only on your device**. No accounts, no ads, no analytics.
- Sending: the phone's share sheet (HTML report + JSON + photos), an e-mail to ASFAN, or optionally a JSON POST to your own URL.
- **ASFAN export (CSV)** with the exact 27 columns of the ASFAN database, plus extra columns; import of JSON/CSV (also from Romanian Excel).
- 27 languages: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Install
- **Website / PWA**: https://veghe.chiuta.ro/app/ — on a phone, choose "Add to home screen".
- **Android**: download `VEGHE-android.apk` from the Releases page and allow installation from unknown sources.
- **iOS**: the workflow produces an **unsigned IPA** (`VEGHE-ios-unsigned.ipa`) that can be installed with AltStore, Sideloadly or SideStore using your own Apple ID.

## Privacy
Reports stay on your device until you choose to send them. You can report anonymously. For personal-data requests write to ASFAN-Romania (subject "[GDPR]"): asfanufo@yahoo.com — https://site.asfan.online

## Local development
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
The `android/` and `ios/` projects are generated (not versioned); see the main README (Romanian) for the full build steps.

## Known limits
- The phone compass is accurate to about ±10–15° and does not correct magnetic declination; fields can be edited by hand.
- A `mailto:` link cannot attach files; to send attachments use "Send / share" and pick your e-mail app.
- Keep the original photos (with EXIF) separately.

## License
Apache-2.0.
