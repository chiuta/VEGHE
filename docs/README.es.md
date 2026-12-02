[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — informar de observaciones a ASFAN

Una aplicación gratuita, de código abierto y sin rastreo (trade-free) con la que cualquiera puede informar de una observación (UAP/OVNI) a ASFAN-Rumanía: **cuándo, dónde, qué, en qué dirección, con qué pruebas**.

El mismo código es un **sitio web** (PWA, funciona sin conexión, GitHub Pages), una aplicación **Android** (APK) y una aplicación **iOS** (IPA), compiladas con Capacitor mediante GitHub Actions.

## Qué hace
- Un formulario de 7 pasos alineado con la **base de datos de ASFAN**: fecha (día/mes/año, también aproximada) y hora (exacta o «tarde, 22–23»), duración, dirección, descripción, condiciones, testigos y contacto, pruebas, explicaciones descartadas.
- **Código único** en el formato ASFAN `AAAAMMDDa` (la letra aumenta si hay varios casos el mismo día; el código es provisional hasta que ASFAN lo confirme).
- **Contexto astronómico calculado localmente**: posición del Sol (día/crepúsculo/noche) y fase de la Luna en el momento de la observación.
- GPS, brújula y fotos (los metadatos EXIF/GPS se eliminan automáticamente; las fotos se reducen a 1600 px como máximo).
- Los informes se guardan **solo en tu dispositivo**. Sin cuentas, sin anuncios, sin analíticas.
- Envío: el menú de compartir del teléfono (informe HTML + JSON + fotos), un correo a ASFAN o, opcionalmente, un POST JSON a tu propia URL.
- **Exportación ASFAN (CSV)** con las 27 columnas exactas de la base de datos de ASFAN, más columnas adicionales; importación de JSON/CSV (también desde Excel rumano).
- 27 idiomas: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalación
- **Sitio web / PWA**: https://veghe.chiuta.ro/app/ — en el teléfono, elige «Añadir a la pantalla de inicio».
- **Android**: descarga `VEGHE-android.apk` desde la página de Releases y permite la instalación desde orígenes desconocidos.
- **iOS**: el workflow genera un **IPA sin firmar** (`VEGHE-ios-unsigned.ipa`) que se puede instalar con AltStore, Sideloadly o SideStore usando tu propio Apple ID.

## Privacidad
Los informes permanecen en tu dispositivo hasta que decidas enviarlos. Puedes informar de forma anónima. Para solicitudes sobre datos personales escribe a ASFAN-Rumanía (asunto «[GDPR]»): asfanufo@yahoo.com — https://site.asfan.online

## Desarrollo local
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Los proyectos `android/` e `ios/` se generan (no se versionan); consulta el README principal (en rumano) para todos los pasos de compilación.

## Límites conocidos
- La brújula del teléfono tiene una precisión de unos ±10–15° y no corrige la declinación magnética; los campos se pueden editar a mano.
- Un enlace `mailto:` no puede adjuntar archivos; para enviar adjuntos usa «Enviar / compartir» y elige tu aplicación de correo.
- Conserva por separado las fotos originales (con EXIF).

## Licencia
Apache-2.0.
