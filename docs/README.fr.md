[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — signaler des observations à ASFAN

Une application gratuite, libre et sans pistage (trade-free) qui permet à chacun de signaler une observation (PAN/OVNI) à ASFAN-Roumanie : **quand, où, quoi, dans quelle direction, avec quelles preuves**.

Le même code est un **site web** (PWA, fonctionne hors ligne, GitHub Pages), une application **Android** (APK) et une application **iOS** (IPA), construites avec Capacitor via GitHub Actions.

## Ce qu'elle fait
- Un formulaire en 7 étapes aligné sur la **base de données ASFAN** : date (jour/mois/année, éventuellement approximative) et heure (exacte ou « soir, 22–23 »), durée, direction, description, conditions, témoins et contact, preuves, explications exclues.
- **Code unique** au format ASFAN `AAAAMMJJa` (la lettre augmente pour plusieurs cas le même jour ; le code est provisoire jusqu'à confirmation par ASFAN).
- **Contexte astronomique calculé localement** : position du Soleil (jour/crépuscule/nuit) et phase de la Lune au moment de l'observation.
- GPS, boussole et photos (les métadonnées EXIF/GPS sont supprimées automatiquement ; les photos sont réduites à 1600 px maximum).
- Les rapports restent **uniquement sur votre appareil**. Ni comptes, ni publicités, ni statistiques.
- Envoi : le menu de partage du téléphone (rapport HTML + JSON + photos), un e-mail à ASFAN ou, en option, un POST JSON vers votre propre URL.
- **Export ASFAN (CSV)** avec les 27 colonnes exactes de la base ASFAN, plus des colonnes supplémentaires ; import JSON/CSV (y compris depuis Excel roumain).
- 27 langues : ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Installation
- **Site web / PWA** : https://veghe.chiuta.ro/app/ — sur un téléphone, choisissez « Ajouter à l'écran d'accueil ».
- **Android** : téléchargez `VEGHE-android.apk` depuis la page Releases et autorisez l'installation depuis des sources inconnues.
- **iOS** : le workflow produit un **IPA non signé** (`VEGHE-ios-unsigned.ipa`) qui peut être installé avec AltStore, Sideloadly ou SideStore à l'aide de votre propre identifiant Apple.

## Confidentialité
Les rapports restent sur votre appareil jusqu'à ce que vous choisissiez de les envoyer. Vous pouvez signaler anonymement. Pour les demandes relatives aux données personnelles, écrivez à ASFAN-Roumanie (objet « [GDPR] ») : asfanufo@yahoo.com — https://site.asfan.online

## Développement local
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Les projets `android/` et `ios/` sont générés (non versionnés) ; voir le README principal (roumain) pour toutes les étapes de compilation.

## Limites connues
- La boussole du téléphone a une précision d'environ ±10–15° et ne corrige pas la déclinaison magnétique ; les champs peuvent être modifiés à la main.
- Un lien `mailto:` ne peut pas joindre de fichiers ; pour envoyer des pièces jointes, utilisez « Envoyer / partager » et choisissez votre application de messagerie.
- Conservez séparément les photos originales (avec EXIF).

## Licence
Apache-2.0.
