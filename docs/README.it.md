[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — segnalare le osservazioni ad ASFAN

Un'app gratuita, open source e senza tracciamento (trade-free) che permette a chiunque di segnalare un'osservazione (UAP/UFO) ad ASFAN-Romania: **quando, dove, cosa, in quale direzione, con quali prove**.

Lo stesso codice è un **sito web** (PWA, funziona offline, GitHub Pages), un'app **Android** (APK) e un'app **iOS** (IPA), compilate con Capacitor tramite GitHub Actions.

## Cosa fa
- Un modulo in 7 passaggi allineato al **database ASFAN**: data (giorno/mese/anno, anche approssimata) e ora (esatta o «sera, 22–23»), durata, direzione, descrizione, condizioni, testimoni e contatto, prove, spiegazioni escluse.
- **Codice univoco** nel formato ASFAN `AAAAMMGGa` (la lettera cresce per più casi nello stesso giorno; il codice è provvisorio finché ASFAN non lo conferma).
- **Contesto astronomico calcolato in locale**: posizione del Sole (giorno/crepuscolo/notte) e fase della Luna al momento dell'osservazione.
- GPS, bussola e foto (i metadati EXIF/GPS vengono rimossi automaticamente; le foto sono ridimensionate a 1600 px al massimo).
- I rapporti restano **solo sul tuo dispositivo**. Nessun account, nessuna pubblicità, nessuna statistica.
- Invio: il menu di condivisione del telefono (rapporto HTML + JSON + foto), un'e-mail ad ASFAN o, facoltativamente, un POST JSON verso un tuo URL.
- **Esportazione ASFAN (CSV)** con le esatte 27 colonne del database ASFAN, più colonne aggiuntive; importazione JSON/CSV (anche da Excel romeno).
- 27 lingue: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Installazione
- **Sito web / PWA**: https://veghe.chiuta.ro/app/ — su un telefono scegli «Aggiungi alla schermata Home».
- **Android**: scarica `VEGHE-android.apk` dalla pagina Releases e consenti l'installazione da origini sconosciute.
- **iOS**: il workflow produce un **IPA non firmato** (`VEGHE-ios-unsigned.ipa`) che può essere installato con AltStore, Sideloadly o SideStore usando il tuo Apple ID.

## Privacy
I rapporti restano sul tuo dispositivo finché non scegli di inviarli. Puoi segnalare in modo anonimo. Per le richieste sui dati personali scrivi ad ASFAN-Romania (oggetto «[GDPR]»): asfanufo@yahoo.com — https://site.asfan.online

## Sviluppo locale
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
I progetti `android/` e `ios/` sono generati (non versionati); vedi il README principale (in rumeno) per tutti i passaggi di compilazione.

## Limiti noti
- La bussola del telefono ha una precisione di circa ±10–15° e non corregge la declinazione magnetica; i campi possono essere modificati a mano.
- Un link `mailto:` non può allegare file; per inviare allegati usa «Invia / condividi» e scegli la tua app di posta.
- Conserva separatamente le foto originali (con EXIF).

## Licenza
Apache-2.0.
