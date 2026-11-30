"""Teste site de prezentare: python3 tests/site.py  (CHROME=/calea/chrome opțional; necesită npm i pentru axe-core)"""
LANGS27 = ['ro','en','fr','it','es','pt','de','hu','uk','ru','bg','sr','mk','rue','sk','cs','pl','hr','sq','el','tr','crh','hy','yi','rmy','eo','la']
import os, sys, time, subprocess, shutil, tempfile, re, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
fails = []
def ok(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
tmp = tempfile.mkdtemp(); out = os.path.join(tmp, 'veghe')          # imită asamblarea din pages.yml, sub subdirector
os.makedirs(os.path.join(out, 'app')); shutil.copytree(os.path.join(ROOT, 'site'), out, dirs_exist_ok=True); shutil.copytree(os.path.join(ROOT, 'www'), os.path.join(out, 'app'), dirs_exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8091', '-d', tmp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
axe = open(os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js')).read()
BASE = 'http://localhost:8091/veghe/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        for lang in LANGS27:
            c = b.new_context(viewport={'width': 320, 'height': 700}, locale=lang); pg = c.new_page(); errs = []; ext = []
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith('http://localhost:8091') and not r.url.startswith('data:') else None)
            pg.add_init_script("window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective))")
            pg.goto(BASE); pg.wait_for_timeout(250)
            ok(pg.evaluate('document.documentElement.lang') == lang, f'[{lang}] atributul lang urmează limba')
            empt = pg.evaluate("[...document.querySelectorAll('[data-i18n]')].filter(e=>!e.textContent.trim()).length")
            v = pg.evaluate(axe) and pg.evaluate("()=>axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+':'+v.nodes[0].target.join(' ')))")
            w = pg.evaluate('document.documentElement.scrollWidth-innerWidth'); csp = pg.evaluate('window.__csp')
            ok(not v and w <= 0 and not empt and not errs and not csp and not ext, f'[{lang}] axe={v} overflow={w} goale={empt} erori={errs[:1]} csp={csp} externe={ext[:2]}')
            c.close()
        # fără JS: textul românesc există (pre-randare)
        c = b.new_context(java_script_enabled=False); pg = c.new_page(); pg.goto(BASE); ok('Aplicație gratuită' in pg.inner_text('body'), 'fără JavaScript pagina rămâne lizibilă (RO pre-randat)'); c.close()
        # schimbarea limbii + persistență
        c = b.new_context(locale='ro'); pg = c.new_page(); pg.goto(BASE); pg.select_option('#lang', 'de'); pg.reload(); pg.wait_for_timeout(200)
        ok(pg.evaluate('document.documentElement.lang') == 'de' and 'Kostenlose' in pg.inner_text('.lead'), 'limba aleasă se păstrează la reîncărcare'); c.close()
        # limbă falsificată în stocare nu strică pagina
        for bad in ['__proto__', 'constructor']:
            c = b.new_context(locale='en'); pg = c.new_page(); pg.goto(BASE); pg.evaluate("v=>localStorage.setItem('veghe.site.lang',v)", bad); pg.reload(); pg.wait_for_timeout(200)
            ok(pg.evaluate('document.documentElement.lang') == 'en' and 'undefined' not in pg.title(), f'site: limbă falsificată {bad} ignorată ({pg.title()})'); c.close()
        # linkurile interne: aplicația se deschide și pornește sub /app/
        c = b.new_context(); pg = c.new_page(); errs = []; bad = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 else None)
        pg.goto(BASE); pg.click('.cta a.btn:first-child'); pg.wait_for_timeout(800)
        ok('/veghe/app/' in pg.url and pg.locator('#f').count() == 1 and not errs and not bad, f'butonul „Deschide aplicația” duce la aplicația funcțională {pg.url} {bad[:2]} {errs[:1]}')
        hrefs = c.new_page(); hrefs.goto(BASE); ids = hrefs.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href').slice(1)).filter(i=>i&&!document.getElementById(i))")
        ok(ids == [], f'toate ancorele interne există {ids}'); c.close()
        # config aplicație: destinatar și site ASFAN
        c = b.new_context(); pg = c.new_page(); pg.goto(BASE + 'app/?veghe-test'); pg.wait_for_timeout(300)
        ok(pg.evaluate("window.VEGHE_CONFIG.email") == 'asfanufo@yahoo.com' and pg.evaluate("document.getElementById('site').href").startswith('https://site.asfan.online'), 'aplicația: destinatar ASFAN și link site.asfan.online'); b.close()
finally:
    srv.terminate(); shutil.rmtree(tmp, ignore_errors=True)
print('\n' + ('TOATE TESTELE SITE-ULUI AU TRECUT' if not fails else f'{len(fails)} EȘECURI:\n - ' + '\n - '.join(fails)))
sys.exit(1 if fails else 0)
