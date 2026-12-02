[Română](../README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Русский](README.ru.md) · [Български](README.bg.md) · [Српски](README.sr.md) · [Македонски](README.mk.md) · [Русиньскый](README.rue.md) · [Slovenčina](README.sk.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Hrvatski](README.hr.md) · [Shqip](README.sq.md) · [Ελληνικά](README.el.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Հայերեն](README.hy.md) · [ייִדיש](README.yi.md) · [Romani čhib](README.rmy.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)

# VEGHE — prijava opažanja ASFAN

Besplatna aplikacija otvorenog koda, bez praćenja (trade-free), kojom svatko može prijaviti opažanje (UAP/NLO) ASFAN-u Rumunjska: **kada, gdje, što, u kojem smjeru, s kojim dokazima**.

Isti kôd je **web-stranica** (PWA, radi izvan mreže, GitHub Pages), **Android** aplikacija (APK) i **iOS** aplikacija (IPA), izgrađene s pomoću Capacitora u GitHub Actionsu.

## Što radi
- Obrazac u 7 koraka usklađen s **bazom podataka ASFAN-a**: datum (dan/mjesec/godina, i približno) i vrijeme (točno ili „navečer, 22–23”), trajanje, smjer, opis, uvjeti, svjedoci i kontakt, dokazi, isključena objašnjenja.
- **Jedinstvena šifra** u formatu ASFAN-a `GGGGMMDDa` (slovo raste kod više slučajeva istog dana; šifra je privremena dok je ASFAN ne potvrdi).
- **Astronomski kontekst izračunat lokalno**: položaj Sunca (dan/sumrak/noć) i mjesečeva mijena u trenutku opažanja.
- GPS, kompas i fotografije (EXIF/GPS metapodaci uklanjaju se automatski; fotografije se smanjuju na najviše 1600 px).
- Prijave se čuvaju **samo na vašem uređaju**. Bez računa, oglasa i analitike.
- Slanje: izbornik za dijeljenje na telefonu (HTML izvješće + JSON + fotografije), e-pošta ASFAN-u ili, po želji, POST JSON na vlastiti URL.
- **ASFAN izvoz (CSV)** s točno 27 stupaca baze podataka ASFAN-a plus dodatni stupci; uvoz JSON/CSV (i iz rumunjskog Excela).
- 27 jezika: ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi, rmy, eo, la.

## Instalacija
- **Web-stranica / PWA**: https://veghe.chiuta.ro/app/ — na telefonu odaberite „Dodaj na početni zaslon”.
- **Android**: preuzmite `VEGHE-android.apk` sa stranice Releases i dopustite instalaciju iz nepoznatih izvora.
- **iOS**: workflow izrađuje **nepotpisani IPA** (`VEGHE-ios-unsigned.ipa`) koji se može instalirati pomoću AltStorea, Sideloadlyja ili SideStorea s vlastitim Apple ID-om.

## Privatnost
Prijave ostaju na vašem uređaju dok ih ne odlučite poslati. Možete prijaviti anonimno. Za zahtjeve u vezi s osobnim podacima pišite ASFAN-u Rumunjska (predmet „[GDPR]”): asfanufo@yahoo.com — https://site.asfan.online

## Lokalni razvoj
```bash
npm ci
npm run check     # checks translations and syntax
npm run serve     # http://localhost:8080
```
Projekti `android/` i `ios/` generiraju se (nisu verzionirani); potpune korake izgradnje potražite u glavnom README-u (na rumunjskom).

## Poznata ograničenja
- Kompas telefona točan je oko ±10–15° i ne ispravlja magnetsku deklinaciju; polja se mogu urediti ručno.
- Poveznica `mailto:` ne može priložiti datoteke; za privitke upotrijebite „Pošalji / podijeli” i odaberite aplikaciju e-pošte.
- Izvorne fotografije (s EXIF-om) čuvajte zasebno.

## Licencija
Apache-2.0.
