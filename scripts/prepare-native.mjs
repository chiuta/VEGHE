// Pregătește proiectul nativ generat de `npx cap add <android|ios>`: permisiuni, texte de consimțământ, versiune.
// Utilizare: node scripts/prepare-native.mjs android|ios
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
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
  writeFileSync(pl, x);
  const pj = 'ios/App/App.xcodeproj/project.pbxproj';
  if (existsSync(pj)) {
    let s = readFileSync(pj, 'utf8');
    s = s.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${pkg.version};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${build};`);
    writeFileSync(pj, s);
  }
  console.log('iOS: Info.plist + versiune', pkg.version, `(${build}) aplicate`);
} else { console.error('Utilizare: node scripts/prepare-native.mjs android|ios'); process.exit(1); }
