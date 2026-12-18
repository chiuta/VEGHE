# VEGHE — raportarea observațiilor ASFAN

**Română** · [English](docs/README.en.md) · [Français](docs/README.fr.md) · [Italiano](docs/README.it.md) · [Español](docs/README.es.md) · [Português](docs/README.pt.md) · [Deutsch](docs/README.de.md) · [Magyar](docs/README.hu.md) · [Українська](docs/README.uk.md) · [Русский](docs/README.ru.md) · [Български](docs/README.bg.md) · [Српски](docs/README.sr.md) · [Македонски](docs/README.mk.md) · [Русиньскый](docs/README.rue.md) · [Slovenčina](docs/README.sk.md) · [Čeština](docs/README.cs.md) · [Polski](docs/README.pl.md) · [Hrvatski](docs/README.hr.md) · [Shqip](docs/README.sq.md) · [Ελληνικά](docs/README.el.md) · [Türkçe](docs/README.tr.md) · [Qırımtatarca](docs/README.crh.md) · [Հայերեն](docs/README.hy.md) · [ייִדיש](docs/README.yi.md) · [Romani čhib](docs/README.rmy.md) · [Esperanto](docs/README.eo.md) · [Latina](docs/README.la.md)

Aplicație gratuită, open source și fără urmărire (trade-free) cu care oricine poate raporta o observație (UAP/OZN) către ASFAN: **când, unde, ce, în ce direcție, cu ce dovezi**.

Același cod (`www/`) este:

| Ce | Cum |
|---|---|
| **Site** (PWA, funcționează offline) | GitHub Pages, workflow `pages.yml` |
| **Android** (APK) | Capacitor, workflow `release.yml` |
| **iOS** (IPA) | Capacitor, workflow `release.yml` (macOS) |

## Ce face
- Formular în 7 pași, aliniat la **baza de date ASFAN**: dată (zi/lună/an, inclusiv aproximativă) și oră (exactă sau „seara, 22–23”), durată cu unitate, loc (GPS, județ, localitate, țară, alte detalii), tip și formă, culoare, strălucire, mărime, sunet, mișcare, **busolă + înclinare** (azimut/înălțime la început și sfârșit), vreme, activitatea observatorului, poziție, unicitate, opinie, efecte, cui s-a mai raportat, martor (nume, prenume, pseudonim, **anonimat**, contact, domiciliu, vârstă, ocupație, educație), alți martori, fotografii și alte materiale, explicații excluse (avion, planetă, Starlink, dronă…).
- **Cod unic** în formatul ASFAN `AAAALLZZa` (litera crește pentru mai multe cazuri în aceeași zi; codul este provizoriu până îl confirmă ASFAN).
- **Context astronomic calculat local**: poziția Soarelui (zi/crepuscul/noapte) și faza Lunii la momentul observației.
- Rapoartele se păstrează **doar pe dispozitiv** (IndexedDB). Fără conturi, reclame sau statistici.
- Trimitere: meniul de partajare al telefonului (raport HTML + JSON + fotografii ca atașamente), e-mail către ASFAN, opțional POST JSON către un URL propriu.
- **Export ASFAN (CSV)**: exact cele 27 de coloane din `BAZA_DE_DATE` (în aceeași ordine), urmate de coloane suplimentare (anonimat, formă, culoare, coordonate, azimut/înălțime…). **Import** JSON sau CSV (același format; tolerant la date parțiale, ore aproximative, durate în text, județ/localitate amestecate). Celulele care încep cu `=`, `+`, `-`, `@` sunt neutralizate împotriva injecției de formule în Excel.
- Precizia coordonatelor din export poate fi redusă (~1 km / ~10 km) pentru confidențialitate.
- 27 de limbi (aplicație, site și documentație în `docs/`): ro, en, fr, it, es, pt, de, hu, uk, ru, bg, sr, mk, rue, sk, cs, pl, hr, sq, el, tr, crh, hy, yi (de la dreapta la stânga), rmy, eo, la. Traducerile noi sunt făcute cu ajutor automat și nu au fost verificate de vorbitori nativi – corecturile sunt binevenite.

## Date reale ASFAN (privat – nu se publică)
Registrele ASFAN (xlsx) conțin date personale ale martorilor. Ele **nu fac parte din repo** (`private/` este în `.gitignore`).
```bash
python3 -I tools/asfan_xlsx_to_csv.py BAZA_DE_DATE.xlsx Observatii_inainte_de_2015.xlsx TEST_Observatii_raportate.xlsx -o private/asfan.csv
python3 tests/e2e.py            # folosește tests/sample-asfan.csv (date inventate) și, local, private/asfan.csv
```
Conversorul recunoaște cele 3 formate după antet. În aplicație: *Rapoartele mele → Importă JSON / CSV*.

## Înainte de publicare
1. Completează în `www/config.js` adresa de e-mail ASFAN (`email`) și, dacă ai un serviciu care primește rapoarte, `endpoint`. Utilizatorul le poate schimba și din Setări.
2. (Opțional) schimbă `appId` din `capacitor.config.json` (`ro.asfan.veghe`).

## Publicare pe GitHub
```bash
git init -b main
git config user.name  "Alexio"
git config user.email "alexio@trom.tf"
git add . && git commit -m "VEGHE 1.0.0"
git remote add origin git@github.com:chiuta/VEGHE.git
git push -u origin main
```
1. **Settings → Pages → Source: GitHub Actions**. După primul push, site-ul apare la `https://chiuta.github.io/VEGHE/` cu site-ul de prezentare la rădăcină și aplicația la `/app/` (sursele: `site/` și `www/`, asamblate de `pages.yml`). Pentru un domeniu propriu, ex. `veghe.asfan.online`, adaugă un fișier `site/CNAME` cu numele domeniului și o înregistrare DNS `CNAME` către `chiuta.github.io`.
2. **Aplicații**: *Actions → „Aplicații (APK + IPA)” → Run workflow*, sau creează un tag (`git tag v1.0.0 && git push --tags`) — APK-ul și IPA-ul se atașează automat la un GitHub Release.

## Instalare
- **Android**: descarcă `VEGHE-android.apk` din Release, permite „instalare din surse necunoscute”. Pentru Google Play/F-Droid folosește un APK semnat cu cheia ta: adaugă secretele `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` și workflow-ul produce și `VEGHE-android-signed.apk`.
- **iOS**: workflow-ul produce un **IPA nesemnat** (`VEGHE-ios-unsigned.ipa`). Poate fi instalat pe iPhone cu AltStore / Sideloadly / SideStore (re-semnare cu ID-ul tău Apple), fără cont de dezvoltator plătit (valabil 7 zile). Pentru App Store/TestFlight ai nevoie de Apple Developer Program și de semnare (certificat + profil de provizionare) — nu este inclusă în workflow.
- **Site/PWA**: pe telefon, „Adaugă pe ecranul principal”.

## Dezvoltare locală
```bash
npm ci
npm run check     # verifică traducerile și sintaxa
npm run serve     # http://localhost:8080
npx cap add android && npm run assets && npm run native:android && npx cap sync android   # apoi deschide android/ în Android Studio
npx cap add ios     && npm run assets && npm run native:ios     && npx cap sync ios        # pe macOS: deschide ios/App în Xcode
```
Proiectele `android/` și `ios/` sunt generate (nu se versionează); `scripts/prepare-native.mjs` adaugă permisiunile (locație, cameră, busolă) și versiunea. Iconițele și ecranul de start se generează din `assets/`.

## Versiunea 1.2.0 – audit adversarial

Defecte găsite și reparate: raport HTML cu imagini/atribute ostile (XSS) și blocaje la date corupte (acum sanitizare strictă la încărcare/import), injecție de formule în CSV, nume de fișiere nesigure, URL/e-mail nevalidate, ora pre-completată greșit, ciornă pierdută, import duplicat, CSV/fișiere uriașe, cache învechit în service worker (acum rețea întâi), `allowBackup` Android, acces la datele de depanare (doar cu `?veghe-test`), accesibilitate (axe-core: 0 încălcări).

- **Cod provizoriu**: `AAAALLZZ`+literă e local; coloana „ID VEGHE” previne coliziunile între utilizatori. Importul deduplică după id/amprentă, niciodată după cod.
- **Șterge toate datele**: în Setări.
- **Securitate**: CSP strict (pagină și raport exportat), EXIF eliminat din fotografii, endpoint doar `https` cu CORS activ.
- **Teste**: `python3 tests/e2e.py`, `python3 tests/adversarial.py` (necesită `npm i` și Chrome).

## Versiunea 1.2.1 – runda 3 de audit

Reparat: link `mailto:` care putea arunca eroare (emoji/surogate la limita de lungime) și depășea lungimea practică; „partajat” marcat chiar și după anularea partajării; aplicație fără mesaj clar când IndexedDB e blocat (mod privat); caractere de control și surogate singulare sunt eliminate la sanitizare. Fuzz pe 3000 de CSV ostile: fără excepții.

## Versiunea 1.2.2 – runda 4 de audit

Reparat: depășire orizontală a interfeței la ecrane înguste (320 px) în formular și listă; import JSON cu date imposibile (`9999-99-99`, `2024-02-31`) sau înregistrări goale; trecere la **Capacitor 9** (necesită Node ≥ 24, Java 21) – generarea Android/iOS și patch-urile verificate. `npm audit`: 0 vulnerabilități. Acțiunile GitHub sunt fixate pe versiuni majore, nu pe SHA (risc rezidual de lanț de aprovizionare).

## Versiunea 1.2.3 – runda 5 de audit

Reparat: poziția Soarelui/Lunii se calcula cu fusul orar al *dispozitivului*, nu al locului observației (greșit la rapoarte făcute din alt fus sau importate); acum se folosește fusul dispozitivului doar dacă e plauzibil pentru longitudine, altfel aproximarea după longitudine. Verificat: EXIF/GPS eliminat din fotografii, funcționare sub subdirector GitHub Pages, focus vizibil, axe-core curat.

## Versiunea 1.2.4 – runda 6 de audit

Reparat: CSV-urile salvate de Excel românesc (Windows-1250, delimitator `;`, cu BOM/CRLF) se importau cu diacritice stricate – acum se detectează codarea (UTF-8 strict, apoi Windows-1250, cu ş/ţ → ș/ț); exportul CSV are BOM UTF-8, deci Excel afișează corect diacriticele. Notă: Excel cu setări românești poate deschide CSV-ul cu virgulă într-o singură coloană – folosiți *Date → Din text/CSV*. Verificat: dublu-click pe Salvează nu dublează, editarea păstrează id-ul, două file simultane nu pierd date, schimbarea limbii păstrează formularul, GPS refuzat dă mesaj clar.

## Versiunea 1.3.0 – site de prezentare și date de pe site.asfan.online

- **Site de prezentare** (`site/`): pagină HTML statică în 8 limbi, în stilul site.asfan.online (stilul de la curs.asfan.online: albastru-noapte, cyan și auriu; fără cookie-uri/trackere, CSP strict, „Sari la conținut”, lizibilă și fără JavaScript). Teste: `python3 tests/site.py` (axe-core în toate limbile, 320 px, fără cereri externe).
- **Aplicația**: destinatar implicit `asfanufo@yahoo.com` (adresa publică de pe site.asfan.online, modificabilă în Setări), link-uri către site.asfan.online, raportare/arhiva/harta ASFAN.
- Observație: `raportare.asfan.online` rulează Grist; un endpoint Grist cere cheie API, deci nu se pune într-o aplicație publică. Pentru trimitere automată ar fi nevoie de un endpoint/proxy ASFAN propriu (HTTPS + CORS).

## Versiunea 1.3.2 – paleta curs.asfan.online în aplicație

Aplicația folosește aceeași paletă ca site-ul de prezentare și curs.asfan.online (albastru-noapte `#030a1c`→`#09193a`, cyan `#4cc9ff`, auriu `#f7b733`, raza 16 px, fonturi Montserrat → sistem). Actualizate și `theme_color`/`background_color` (manifest), culoarea ecranului de pornire Capacitor și fundalul iconițelor generate (`npm run assets`). Verificat: axe-core (contrast) fără încălcări, fără depășire la 320 px.

## Versiunea 1.3.3 – runda 7 de audit

Reparat: limba falsificată în `localStorage` (`__proto__`, `constructor`…) strica atributul `lang`, titlul și textele (site și aplicație) – acum doar limbi existente; argumentele cu `$&` din mesaje nu mai sunt interpretate de `replace()`; busola ignoră valori nefinite/necalibrate; eliminat `frame-ancestors` din CSP-ul meta al site-ului (ignorat în meta; GitHub Pages nu permite antete HTTP, deci protecția anti-clickjacking nu e posibilă acolo).

## Versiunea 1.3.4 – runda 8 de audit

Reparat: fotografiile din ciornă se pierdeau când aplicația era oprită/reîncărcată (se păstra doar textul) – acum se salvează local în IndexedDB (înregistrare rezervată `__draft__`, invizibilă în listă/export, ștearsă la salvare sau „Șterge toate datele”; un import cu acest id primește alt id). Verificat: toate fișierele din service worker și manifest există, patch-urile native sunt idempotente și valide (plist/manifest), imagini de 108 MP și fișiere de 30 MB sunt tratate fără blocaj.

Risc rezidual (iOS): datele WebView (IndexedDB) pot intra în copiile de rezervă iCloud ale dispozitivului; excluderea necesită cod nativ și nu a fost testată aici. Pe Android backup-ul este dezactivat.

## Versiunea 1.4.0 – 27 de limbi

Aplicația, site-ul de prezentare și documentația sunt traduse în 27 de limbi: cele 8 de bază, limbile minorităților naționale din România (ucraineană, rusă, bulgară, sârbă, macedoneană, rusină, slovacă, cehă, poloneză, croată, albaneză, greacă, turcă, tătară crimeeană, armeană, idiș, romani) plus esperanto și latină. Idișul se afișează de la dreapta la stânga; limba se detectează și pentru coduri de 3 litere (rmy, rue, crh). Teste: fără depășire orizontală la 320 px în toate cele 27 de limbi. Traducerile nu au fost verificate de vorbitori nativi (cele mai nesigure: rue, crh, yi, rmy, la).

## Versiunea 1.4.1 – meniu de limbă

Meniul de limbă este acum în antet, vizibil pe toate filele (și rămâne și în Setări). Schimbarea limbii nu pierde nimic: câmpurile formularului, fotografiile, filele și rapoartele salvate rămân neschimbate (test: `tests/lang_switch.py`, 27 de limbi, din ambele meniuri).

## Versiunea 1.4.2 – 27 de limbi și în APK/IPA

Aplicația nativă conține cele 27 de limbi (același `www/`). În plus: **Android** – `locales_config.xml` (Android 13+: aplicația apare în Setări → Limbi → Limba aplicațiilor, în toate cele 27 de limbi); **iOS** – `CFBundleLocalizations` și `InfoPlist.strings` pentru textele de permisiuni (locație, cameră, galerie, busolă) în 27 de limbi, înregistrate în proiectul Xcode de `scripts/ios-localize.rb` (gem `xcodeproj`). Textele sunt în `native/permissions.json`. Înregistrarea în Xcode se verifică doar în build-ul de pe macOS.

## Versiunea 1.4.3

La „Mișcare” s-a adăugat opțiunea **Altceva** (în toate cele 27 de limbi).

## Limite cunoscute
- Busola telefonului are precizie de ~±10–15° și nu corectează declinația magnetică; câmpurile pot fi editate manual.
- Link-ul `mailto:` nu poate atașa fișiere; pentru atașamente folosește „Trimite / partajează” și alege aplicația de e-mail.
- Fotografiile sunt redimensionate la max. 1600 px în aplicație; păstrează originalele (și EXIF-ul) separat.
- Workflow-urile folosesc `ubuntu-26.04` și Node.js cel mai recent; dacă eticheta runner-ului nu e încă disponibilă în contul tău, schimb-o în `ubuntu-latest`.

## Licență
Apache-2.0.

## Calitate și securitate

Verificare locală: `node scripts/check.mjs` — OK (27 limbi, 213 chei, 211 folosite). Raportarea vulnerabilităților: [SECURITY.md](SECURITY.md). Actualizări de dependențe: Dependabot (npm, GitHub Actions).
