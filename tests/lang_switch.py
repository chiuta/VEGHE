"""Schimbarea limbii nu pierde date: formular completat + fotografii + rapoarte salvate + filă activă. Rulează: python3 tests/lang_switch.py"""
import os, sys, time, subprocess, tempfile, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
URL = 'http://localhost:8080/?veghe-test'
LANGS = ['ro','en','fr','it','es','pt','de','hu','uk','ru','bg','sr','mk','rue','sk','cs','pl','hr','sq','el','tr','crh','hy','yi','rmy','eo','la']
fails = []
def ok(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
srv = subprocess.Popen(['node', os.path.join(ROOT, 'scripts', 'serve.mjs')], stdout=subprocess.DEVNULL); time.sleep(1)
tmp = tempfile.mkdtemp()
SNAP = """()=>{const o={};document.querySelectorAll('#f input,#f select,#f textarea').forEach((e,i)=>{if(e.type==='file')return;const k=(e.name||e.id||'i'+i)+(e.type==='checkbox'||e.type==='radio'?'='+e.value:'');o[k]=(e.type==='checkbox'||e.type==='radio')?e.checked:e.value});
 o.__thumbs=document.querySelectorAll('#thumbs > *').length;o.__tab=document.querySelector('nav .on')?.dataset.tab;o.__aim=document.querySelector('#b-aim')?.textContent.length>0;return o}"""
try:
    from PIL import Image
    img = os.path.join(tmp, 'a.png'); Image.new('RGB', (60, 40), (200, 30, 30)).save(img)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']); c = b.new_context(viewport={'width': 360, 'height': 740}); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(URL); pg.wait_for_timeout(400)
        # un raport salvat + formular completat parțial
        pg.evaluate("__veghe.storeImported([{date:'2024-03-03',desc:'salvat',place:'Cluj'}])")
        pg.fill('[name=date]', '2024-05-05'); pg.fill('[name=desc]', 'O lumină portocalie – ăâîșț ✓'); pg.fill('[name=place]', 'Brașov')
        for sel in pg.query_selector_all('#f select[data-opts]'):
            opts = sel.eval_on_selector_all('option', 'o=>o.map(x=>x.value)')
            if len(opts) > 1: sel.select_option(opts[-1])
        for chip in pg.query_selector_all('#f .chips input')[:2]: chip.evaluate('e=>e.click()')
        pg.set_input_files('#ph', img); pg.wait_for_timeout(500)
        before = pg.evaluate(SNAP)
        ok(before['__thumbs'] >= 1 and before['desc'].startswith('O lumină'), f'pregătire: {before["__thumbs"]} miniatură(i), text introdus')
        bad = []
        for top in [True, False]:
            for lang in LANGS + ['ro']:
                if top: pg.select_option('#lang-top', lang)
                else:
                    pg.click('nav [data-tab=set]'); pg.select_option('#lang', lang); pg.click('nav [data-tab=new]')
                pg.wait_for_timeout(60)
                after = pg.evaluate(SNAP)
                diff = {k: (before[k], after.get(k)) for k in before if before[k] != after.get(k)}
                if diff or pg.evaluate('document.documentElement.lang') != lang or pg.input_value('#lang-top') != lang or pg.input_value('#lang') != lang: bad.append((lang, list(diff.items())[:3]))
        ok(not bad, f'formularul și fotografiile rămân neschimbate la schimbarea limbii (antet + Setări, 27 limbi) {bad[:3]}')
        pg.click('nav [data-tab=list]'); pg.wait_for_timeout(150)
        ok('Cluj' in pg.inner_text('#tab-list'), 'rapoartele salvate rămân vizibile după schimbarea limbii')
        pg.click('nav [data-tab=new]'); pg.select_option('#lang-top', 'yi'); ok(pg.evaluate("document.documentElement.dir") == 'rtl', 'idiș: dir=rtl'); pg.select_option('#lang-top', 'en'); ok(pg.evaluate("document.documentElement.dir") == 'ltr', 'revenire la ltr')
        # menul din antet vizibil pe toate filele, fără depășire orizontală la 320 px
        c2 = b.new_context(viewport={'width': 320, 'height': 640}); p2 = c2.new_page(); p2.goto(URL); p2.wait_for_timeout(300); w = []
        for tab in ['new', 'list', 'guide', 'set']:
            p2.click(f'nav [data-tab={tab}]'); w.append((p2.is_visible('#lang-top'), p2.evaluate('document.documentElement.scrollWidth-innerWidth')))
        ok(all(v and x <= 0 for v, x in w), f'meniul de limbă din antet vizibil pe toate filele, fără depășire la 320 px {w}')
        p2.select_option('#lang-top', 'hu'); p2.reload(); p2.wait_for_timeout(300); ok(p2.evaluate('document.documentElement.lang') == 'hu', 'limba aleasă se păstrează după reîncărcare')
        ok(not errs, f'fără erori JS {errs[:1]}')
finally:
    srv.terminate(); shutil.rmtree(tmp, ignore_errors=True)
print('\n' + ('TOATE TESTELE AU TRECUT' if not fails else f'{len(fails)} EȘECURI:\n - ' + '\n - '.join(fails)))
sys.exit(1 if fails else 0)
