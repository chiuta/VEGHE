[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — observationes ASFAN referendae

Applicatio gratuita, aperti fontis et sine vestigiis (trade-free), qua quivis visum (UAP/OVNI) ad ASFAN-Romaniam referre potest: **quando, ubi, quid, qua in directione, quibus documentis**.

Idem codex est **situs interretialis** (PWA, sine rete operatur, GitHub Pages), applicatio **Android** (APK) et applicatio **iOS** (IPA), per Capacitor et GitHub Actions confecta.

## Quid faciat
- Formula septem graduum cum **basi datorum ASFAN** congruens: dies (dies/mensis/annus, etiam approximatus) et hora (exacta vel "vespere, 22–23"), duratio, directio, descriptio, condiciones, testes et nuntius, documenta, explicationes exclusae.
- **Codex unicus** in forma ASFAN `AAAAMMDDa` (littera crescit pro pluribus casibus eodem die; codex provisorius est donec ASFAN confirmet).
- **Contextus astronomicus localiter computatus**: positio Solis (dies/crepusculum/nox) et phasis Lunae tempore visus.
- GPS, pyxis nautica et photographiae (metadata EXIF/GPS sponte removentur; photographiae ad summum 1600 px redimensionantur).
- Relationes **solum in instrumento tuo** servantur. Nullae rationes, nullae publicitates, nullae analyses.
- Missio: tabula communicandi telephoni (relatio HTML + JSON + photographiae), epistula electronica ad ASFAN, vel optive JSON POST ad URL proprium.
- **Exportatio ASFAN (CSV)** cum exactis 27 columnis basis datorum ASFAN, cum columnis additis; importatio JSON/CSV (etiam ex Excel Romanico).
- 27 linguae: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Institutio
- **Situs / PWA**: https://veghe.chiuta.ro/app/ — in telephono "Ad scaenam domesticam adde" elige.
- **Android**: `VEGHE-android.apk` ex pagina Releases deduc et institutionem ex fontibus ignotis permitte.
- **iOS**: workflow **IPA non signatum** (`VEGHE-ios-unsigned.ipa`) producit, quod per AltStore, Sideloadly vel SideStore cum Apple ID tuo institui potest.

## Secretum
Relationes in instrumento tuo manent donec eas mittere decernis. Anonyme referre potes. De petitionibus ad data personalia pertinentibus ad ASFAN-Romaniam scribe (argumentum "[GDPR]"): asfanufo@yahoo.com — https://site.asfan.online

## Evolutio localis
```bash
npm ci
npm run check     # translationes et syntaxin verificat
npm run serve     # http://localhost:8080
```
Projecta `android/` et `ios/` generantur (non versionantur); vide README principale (Romanice) pro gradibus omnibus aedificandi.

## Limites cognitae
- Pyxis nautica telephoni subtilitatem circiter ±10–15° habet nec declinationem magneticam corrigit; campi manu mutari possunt.
- Nexus `mailto:` fasciculos adiungere non potest; ad adiuncta mittenda "Mitte / communica" utere et applicationem epistularum elige.
- Photographias primas (cum EXIF) seorsum serva.

## Licentia
Apache-2.0.
