// Pregătește proiectul nativ generat de `npx cap add <android|ios>`: permisiuni, texte de consimțământ, versiune.
// Utilizare: node scripts/prepare-native.mjs android|ios
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const PERM = JSON.parse(readFileSync(new URL('../native/permissions.json', import.meta.url), 'utf8'));   // texte de permisiuni în 27 de limbi
const LANGS = Object.keys(PERM);
const platform = process.argv[2];
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const build = process.env.GITHUB_RUN_NUMBER || '1';

if (platform === 'android') {
  const mf = 'android/app/src/main/AndroidManifest.xml';
  let x = readFileSync(mf, 'utf8');
  const perms = [
    '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />',
    '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />',
    '<uses-permission android:name="android.permission.CAMERA" />',
    '<uses-feature android:name="android.hardware.location.gps" android:required="false" />',
    '<uses-feature android:name="android.hardware.camera" android:required="false" />',
    '<uses-feature android:name="android.hardware.sensor.compass" android:required="false" />'
  ];
  for (const p of perms) if (!x.includes(p)) x = x.replace('</manifest>', `    ${p}\n</manifest>`);
  // Confidențialitate: rapoartele conțin date personale – fără backup în cloud / transfer între dispozitive, fără trafic necriptat.
  x = x.replace('android:allowBackup="true"', 'android:allowBackup="false"');
  if (!x.includes('usesCleartextTraffic')) x = x.replace('<application', '<application\n        android:usesCleartextTraffic="false"');
  // Limba per aplicație (Android 13+): aplicația apare în Setări → Limbi → Limba aplicațiilor, în toate cele 27 de limbi.
  mkdirSync('android/app/src/main/res/xml', { recursive: true });
  writeFileSync('android/app/src/main/res/xml/locales_config.xml', '<?xml version="1.0" encoding="utf-8"?>\n<locale-config xmlns:android="http://schemas.android.com/apk/res/android">\n' + LANGS.map(l => `    <locale android:name="${l}"/>`).join('\n') + '\n</locale-config>\n');
  if (!x.includes('android:localeConfig')) x = x.replace('<application', '<application\n        android:localeConfig="@xml/locales_config"');
  writeFileSync(mf, x);
  // Capacitor injectează un script inline în paginile servite pe Android → CSP-ul din index.html trebuie să-l permită (doar în build-ul nativ).
  const ix = new URL('../www/index.html', import.meta.url); let h = readFileSync(ix, 'utf8');
  if (!h.includes("script-src 'self' 'unsafe-inline'")) writeFileSync(ix, h.replace("script-src 'self';", "script-src 'self' 'unsafe-inline';"));
  for (const g of ['android/app/build.gradle', 'android/app/build.gradle.kts']) {
    if (!existsSync(g)) continue;
    let s = readFileSync(g, 'utf8');
    s = s.replace(/versionCode\s*(=)?\s*\d+/, (_, eq) => `versionCode${eq ? ' =' : ''} ${build}`)
         .replace(/versionName\s*(=)?\s*"[^"]*"/, (_, eq) => `versionName${eq ? ' =' : ''} "${pkg.version}"`);
    writeFileSync(g, s);
  }
  console.log('Android: permisiuni + versiune', pkg.version, `(${build}) aplicate`);
} else if (platform === 'ios') {
  const pl = 'ios/App/App/Info.plist';
  let x = readFileSync(pl, 'utf8');
  const keys = {
    NSLocationWhenInUseUsageDescription: 'VEGHE folosește locația ta doar pentru a completa locul observației. Datele rămân pe telefon. / Your location is only used to fill in where you made the observation.',
    NSCameraUsageDescription: 'VEGHE poate folosi camera pentru a atașa fotografii observației. / The camera is used to attach photos to a report.',
    NSPhotoLibraryUsageDescription: 'VEGHE poate atașa fotografii din galerie raportului. / Photos can be attached to a report.',
    NSMotionUsageDescription: 'VEGHE folosește busola și înclinarea pentru direcția și înălțimea observației. / Compass and tilt give the direction and elevation of the sighting.'
  };
  for (const [k, v] of Object.entries(keys)) if (!x.includes(`<key>${k}</key>`)) x = x.replace(/<\/dict>\s*<\/plist>/, `\t<key>${k}</key>\n\t<string>${v}</string>\n</dict>\n</plist>`);
  if (!x.includes('ITSAppUsesNonExemptEncryption')) x = x.replace(/<\/dict>\s*<\/plist>/, '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n</dict>\n</plist>');
  // Texte de permisiuni localizate (InfoPlist.strings) în 27 de limbi; cele din Info.plist rămân varianta de rezervă.
  if (!x.includes('CFBundleLocalizations')) x = x.replace(/<\/dict>\s*<\/plist>/, `\t<key>CFBundleLocalizations</key>\n\t<array>\n${LANGS.map(l => `\t\t<string>${l}</string>`).join('\n')}\n\t</array>\n</dict>\n</plist>`);
  writeFileSync(pl, x);
  const q = v => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
  for (const l of LANGS) {
    mkdirSync(`ios/App/App/${l}.lproj`, { recursive: true });
    writeFileSync(`ios/App/App/${l}.lproj/InfoPlist.strings`, Object.entries(PERM[l]).map(([k, v]) => `"${k}" = "${q(v)}";`).join('\n') + '\n', 'utf8');
  }
  try { execFileSync('ruby', [new URL('./ios-localize.rb', import.meta.url).pathname, ...LANGS], { stdio: 'inherit' }); }
  catch { console.error('AVERTISMENT: limbile nu au putut fi înregistrate în Xcode (gem xcodeproj lipsă?); textele de rezervă din Info.plist rămân.'); }
  const pj = 'ios/App/App.xcodeproj/project.pbxproj';
  if (existsSync(pj)) {
    let s = readFileSync(pj, 'utf8');
    s = s.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${pkg.version};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`);
    writeFileSync(pj, s);
  }
  console.log('iOS: Info.plist + versiune', pkg.version, `(${build}) aplicate`);
} else { console.error('Utilizare: node scripts/prepare-native.mjs android|ios'); process.exit(1); }
