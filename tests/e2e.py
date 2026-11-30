"""Test end-to-end (Playwright + Chrome). Rulează: python3 tests/e2e.py [calea/spre/private/asfan.csv]
Folosește tests/sample-asfan.csv (date inventate) și, dacă există, CSV-ul real din private/ (rămâne local)."""
import sys, os, json, subprocess, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
real = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'private', 'asfan.csv')
srv = subprocess.Popen(['node', os.path.join(ROOT, 'scripts', 'serve.mjs')], stdout=subprocess.DEVNULL); time.sleep(1)
fails = []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=__import__('os').environ.get('CHROME','/usr/bin/google-chrome'), args=['--no-sandbox'])
        pg = b.new_context(viewport={'width': 390, 'height': 800}, locale='ro-RO').new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto('http://localhost:8080/?veghe-test'); pg.wait_for_timeout(400)
        # 1. antetul exportului = coloanele BAZA_DE_DATE
        cols = pg.evaluate('__veghe.ASFAN_COLS'); check(len(cols) == 27, f'27 coloane ASFAN ({len(cols)})')
        # 2. formular nou, două rapoarte în aceeași zi → litere a, b
        for n in range(2):
            pg.click('nav [data-tab=new]'); pg.fill('[name=date]', '2026-11-30'); pg.fill('[name=time]', '20:15'); pg.select_option('[name=dprec]', 'dp_d')
            pg.fill('[name=cty]', 'Buzău'); pg.fill('[name=place]', 'Colți'); pg.fill('[name=lname]', 'Test'); pg.fill('[name=fname]', 'Persoană'); pg.fill('[name=age]', '41')
            pg.fill('[name=act]', 'mergeam pe jos'); pg.select_option('[name=uniq]', 'un_before'); pg.fill('[name=opin]', 'nu știu'); pg.fill('[name=desc]', f'Observație de test {n}')
            pg.click('#mm label:has(input[value=mm_video])'); pg.click('#f button.primary'); pg.wait_for_timeout(250)
            if n == 0: pg.click('nav [data-tab=list]'); pg.click('nav [data-tab=new]'); pg.evaluate("document.querySelector('#f').reset()")  # formular nou
            # după salvare, cur rămâne raportul salvat → resetăm cu "Raport nou" nu există; reîncărcăm pagina
            pg.reload(); pg.wait_for_timeout(300)
        codes = pg.evaluate("(async()=>(await __veghe.DB.all()).map(r=>__veghe.codeOf(r)).sort())()"); check(codes == ['20261130a', '20261130b'], f'coduri AAAALLZZ+literă: {codes}')
        # 3. import CSV de probă + (opțional) date reale; verificări pe agregate
        def run_import(path, label, expect_min=1):
            pg.evaluate("indexedDB.deleteDatabase('veghe')"); pg.reload(); pg.wait_for_timeout(300)
            pg.click('nav [data-tab=list]'); pg.once('dialog', lambda d: d.accept()); pg.set_input_files('#imp', path); pg.wait_for_timeout(600)
            st = pg.evaluate("""(async()=>{const a=await __veghe.DB.all();const n=a.length;return {n, dated:a.filter(r=>r.date).length, partial:a.filter(r=>r.dprec!=='dp_d').length,
              timed:a.filter(r=>r.time).length, tnote:a.filter(r=>r.tnote).length, dur:a.filter(r=>r.dur!=null).length, cty:a.filter(r=>r.cty).length, desc:a.filter(r=>r.desc).length,
              anon:a.filter(r=>r.anon).length, mm:a.filter(r=>(r.mm||[]).length).length, codes:a.filter(r=>r.code).length}})()""")
            print(f'     {label}:', json.dumps(st)); check(st['n'] >= expect_min, f'{label}: {st["n"]} rapoarte importate'); return st
        s = run_import(os.path.join(ROOT, 'tests', 'sample-asfan.csv'), 'probă', 5)
        check(s['partial'] == 2 and s['dur'] == 4, f'probă: 2 date parțiale, 4 durate ({s["partial"]}, {s["dur"]})')
        # 4. dus-întors: export ASFAN → re-import → aceleași câmpuri cheie
        rt = pg.evaluate("""(async()=>{const a=await __veghe.DB.all();const csv=__veghe.asfanCsv(a);const b=__veghe.importCsvText(csv);
          const key=r=>[r.date,r.dprec,r.time,r.tnote,r.dur,r.durU,r.place,r.cty,r.desc,r.lname,r.anon,r.wea,r.uniq].join('|');
          const A=a.map(key).sort(), B=b.map(key).sort(); return {same:JSON.stringify(A)===JSON.stringify(B), n:a.length, m:b.length, first:csv.split('\\r\\n')[0].split(',').length, inj:/(^|,)'=SUM/.test(csv)}})()""")
        check(rt['same'] and rt['n'] == rt['m'], f'dus-întors CSV identic ({rt["n"]} → {rt["m"]})'); check(rt['first'] == 44, f'44 coloane în export ({rt["first"]})'); check(rt['inj'], 'celulă cu formulă neutralizată (\')')
        if os.path.exists(real):
            s = run_import(real, 'date reale (local)', 100)
            rt = pg.evaluate("""(async()=>{const a=await __veghe.DB.all();const b=__veghe.importCsvText(__veghe.asfanCsv(a));
              const key=r=>[r.date,r.dprec,r.time,r.tnote,r.dur,r.durU,r.place,r.cty,r.desc].join('|');return JSON.stringify(a.map(key).sort())===JSON.stringify(b.map(key).sort())})()""")
            check(rt, 'date reale: dus-întors identic')
            pg.click('nav [data-tab=list]'); pg.wait_for_timeout(300); print('     carduri afișate:', pg.locator('.item').count())
            pg.click('.item .acts button:has-text("Editează")'); pg.wait_for_timeout(200); print('     editare raport importat: OK')
        check(not errs, f'fără erori în consolă {errs[:3]}')
        b.close()
finally:
    srv.terminate()
print('\n' + ('TOATE TESTELE AU TRECUT' if not fails else f'{len(fails)} EȘECURI'))
sys.exit(1 if fails else 0)
