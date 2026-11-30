"""Teste adversariale VEGHE (Playwright). Rulează: python3 tests/adversarial.py   (CHROME=/calea/spre/chrome opțional)"""
LANGS27 = ['ro','en','fr','it','es','pt','de','hu','uk','ru','bg','sr','mk','rue','sk','cs','pl','hr','sq','el','tr','crh','hy','yi','rmy','eo','la']
import os, sys, json, time, subprocess, shutil, tempfile, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
URL = 'http://localhost:8080/?veghe-test'
fails = []
def ok(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
srv = subprocess.Popen(['node', os.path.join(ROOT, 'scripts', 'serve.mjs')], stdout=subprocess.DEVNULL); time.sleep(1)
tmp = tempfile.mkdtemp()
try:
    from PIL import Image
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width': 390, 'height': 800}, locale='ro-RO', timezone_id='UTC')
        ctx.add_init_script("window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))")
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.goto(URL); pg.wait_for_timeout(400)
        E = lambda js, *a: pg.evaluate(js, *a)

        # ---- 1. XSS / injecție în raportul HTML exportat
        r = E("""()=>{const raw={id:'x',date:'2024-01-01',desc:'<img src=x onerror=window.__pwn=1>',place:'"><svg onload=window.__pwn=2>',
              media:[{name:'a',type:'image/jpeg',data:'data:image/jpeg;base64,AAAA" onerror="window.__pwn=3'}]};
            const san=__veghe.sanitizeReport(raw); const hostile=Object.assign({},san,{media:[{name:'a',type:'x',data:'data:image/jpeg;base64,AAAA" onerror="window.__pwn=3'}]});
            const html=__veghe.htmlReport(hostile); const d=new DOMParser().parseFromString(html,'text/html');
            const f=document.createElement('iframe'); f.srcdoc=html; document.body.appendChild(f);
            return new Promise(res=>{f.onload=()=>setTimeout(()=>res({mediaKept:san.media.length,handlers:d.querySelectorAll('[onerror],[onload]').length,imgs:d.querySelectorAll('img').length,pwn:f.contentWindow.__pwn||null,top:window.__pwn||null,csp:!!d.querySelector('meta[http-equiv=Content-Security-Policy]')}),300)})}""")
        ok(r['mediaKept'] == 0 and r['handlers'] == 0 and r['imgs'] == 0 and not r['pwn'] and not r['top'] and r['csp'], f'XSS: media/atribute ostile neutralizate, CSP în raport {r}')
        # ---- 2. poluare de prototip + confuzie de tipuri
        r = E("""()=>{const o=JSON.parse('{"__proto__":{"polluted":1},"date":"2024-01-01","desc":"x","mot":"abc","exp":5,"lat":"abc","lon":{},"cat":"<b>","cnt":"9e99","age":-5,"mm":[{}],"anon":"yes","id":{"a":1}}');
            const s=__veghe.sanitizeReport(o); return {pol:({}).polluted||null,spol:s.polluted||null,proto:Object.getPrototypeOf(s)===Object.prototype,mot:s.mot,lat:s.lat,lon:s.lon,cat:s.cat,cnt:s.cnt,age:s.age,mm:s.mm,anon:s.anon,id:typeof s.id}}""")
        ok(not r['pol'] and not r['spol'] and r['proto'] and r['mot'] == [] and r['lat'] is None and r['lon'] is None and r['cat'] == 'o_point' and r['cnt'] == 1 and r['age'] is None and r['mm'] == [] and r['anon'] is False and r['id'] == 'string', f'prototype pollution + tipuri ostile sanitizate {r}')
        # ---- 3. înregistrare coruptă direct în IndexedDB: lista și editarea supraviețuiesc
        E("""()=>new Promise(res=>{const q=indexedDB.open('veghe');q.onsuccess=()=>{const tx=q.result.transaction('reports','readwrite');tx.objectStore('reports').put({id:'corrupt',date:{},desc:5,mot:null,media:'x',cat:{}});tx.oncomplete=res}})""")
        pg.reload(); pg.wait_for_timeout(300); pg.click('nav [data-tab=list]'); pg.wait_for_timeout(300)
        ok(pg.locator('.item').count() == 1 and not errs, f'înregistrare coruptă afișată fără crash (erori {errs[:2]})')
        pg.click('.item .acts button:has-text("Editează")'); pg.wait_for_timeout(200)
        ok(not errs, 'editarea înregistrării corupte nu aruncă erori')
        # ---- 4. nume de fișier / path traversal
        r = E("""()=>{const mk=c=>__veghe.sanitizeReport({date:'2024-01-01',desc:'x',code:c});const names=[];
            for(const c of ['..','../../x','a/b','...html','C:\\\\x','ok-1','x'.repeat(80)]){const r=mk(c);__veghe.bundle(r).forEach(f=>names.push(f.name))}return names}""")
        ok(all(re.fullmatch(r'[A-Za-z0-9._-]+', n) and not n.startswith('..') for n in r), f'nume de fișiere sigure ({len(r)} verificate)')
        # ---- 4b. mailto: emoji/surogate la limită, lungime plafonată
        r = E("""()=>{const res=[];for(const pad of [900,1500,1690,1699,1700,1701,2500]){for(const tail of ['😀😀','\\ud800x','ă'.repeat(2000)]){const rep=__veghe.sanitizeReport({date:'2024-01-01',desc:'a'.repeat(pad)+tail});
            try{const u=__veghe.mailtoUrl(rep,'asfan@exemplu.ro');decodeURIComponent(u.split('body=')[1]);res.push(u.length)}catch(e){res.push('ERR '+e.message)}}}return res}""")
        ok(all(isinstance(x, int) and x < 2300 for x in r), f'mailto sigur la limită, fără URIError ({max(x for x in r if isinstance(x,int))} max; {[x for x in r if not isinstance(x,int)][:2]})')
        # ---- 5. validatori
        r = E("()=>[__veghe.validUrl('http://x.ro'),__veghe.validUrl('https://a.b/x'),__veghe.validUrl('javascript:alert(1)'),__veghe.validUrl('https://a b'),__veghe.validEmail('a@b.co'),__veghe.validEmail('a@b'),__veghe.validEmail('a b@c.de'),__veghe.validEmail('<x>@y.zz')]")
        ok(r == [False, True, False, False, True, False, False, False], f'validare URL/e-mail {r}')
        # ---- 6. formulare cu valori imposibile
        pg.evaluate("document.querySelector('#b-wipe') && 0"); pg.click('nav [data-tab=new]')
        bad = [{'date': '2099-01-01'}, {'lat': '200', 'lon': '10'}, {'lat': '45'}, {'azs': '400'}, {'els': '-120'}, {'age': '300'}, {'mail': 'nu-e-mail'}]
        before = E("()=>__veghe.DB.all().then(a=>a.length)")
        for case in bad:
            pg.click('#b-newrep'); pg.fill('[name=date]', '2024-05-05'); pg.fill('[name=desc]', 'test valori')
            for k, v in case.items(): pg.fill(f'[name={k}]', v)
            pg.click('#f button.primary'); pg.wait_for_timeout(120)
        after = E("()=>__veghe.DB.all().then(a=>a.length)")
        ok(after == before, f'7 variante de valori imposibile respinse ({before} → {after}); ultimul mesaj: {pg.inner_text("#msg")[:50]}')
        # ---- 7. salvare validă, „Raport nou”, oră necompletată implicit, coduri a/b
        pg.click('#b-newrep'); ok(pg.input_value('[name=time]') == '', 'ora NU e pre-completată (evită date greșite în tăcere)')
        for n in range(2):
            pg.click('#b-newrep'); pg.fill('[name=date]', '2024-06-01'); pg.fill('[name=desc]', f'valid {n}'); pg.click('#f button.primary'); pg.wait_for_timeout(200)
        codes = E("()=>__veghe.DB.all().then(a=>a.filter(r=>r.date==='2024-06-01').map(__veghe.codeOf).sort())"); ok(codes == ['20240601a', '20240601b'], f'coduri consecutive fără reload {codes}')
        pg.click('#b-newrep'); pg.fill('[name=desc]', 'rest'); pg.click('#b-newrep'); pg.wait_for_timeout(100); ok(pg.input_value('[name=desc]') == '', 'raport nou golește formularul')
        # ---- 8. ciornă
        pg.fill('[name=desc]', 'ciorna nesalvata'); pg.wait_for_timeout(800); pg.reload(); pg.wait_for_timeout(300)
        ok(pg.input_value('[name=desc]') == 'ciorna nesalvata', 'ciorna nesalvată e restaurată după reîncărcare')
        pg.fill('[name=date]', '2024-07-01'); pg.click('#f button.primary'); pg.wait_for_timeout(200); pg.reload(); pg.wait_for_timeout(300)
        ok(pg.input_value('[name=desc]') == '', 'ciorna dispare după salvare')
        # ---- 9. import: accept, dedup, limite
        ok('csv' in pg.get_attribute('#imp', 'accept'), 'selectorul de import acceptă .csv')
        sample = os.path.join(ROOT, 'tests', 'sample-asfan.csv'); pg.click('nav [data-tab=list]')
        n0 = E("()=>__veghe.DB.all().then(a=>a.length)")
        pg.set_input_files('#imp', sample); pg.wait_for_timeout(500); n1 = E("()=>__veghe.DB.all().then(a=>a.length)")
        pg.set_input_files('#imp', sample); pg.wait_for_timeout(500); n2 = E("()=>__veghe.DB.all().then(a=>a.length)")
        ok(n1 == n0 + 5 and n2 == n1, f'import repetat nu dublează ({n0} → {n1} → {n2})')
        t0 = time.time(); r = E("()=>{const rows=['Data,Descrierea obiectului sau a fenomenului'];for(let i=0;i<7000;i++)rows.push('2020-01-01,desc '+i);return __veghe.importCsvText(rows.join('\\n')).length}")
        ok(r == 5000 and time.time() - t0 < 10, f'CSV uriaș plafonat la 5000 de rânduri ({r}, {time.time() - t0:.1f}s)')
        big = os.path.join(tmp, 'big.csv'); open(big, 'w').write('x' * (21 * 1048576)); pg.set_input_files('#imp', big); pg.wait_for_timeout(300)
        # ---- 10. CSV: injecție de formule, telefon păstrat
        r = E("""()=>{const r=__veghe.sanitizeReport({date:'2024-01-01',desc:'=HYPERLINK("http://x")',lname:'@cmd',tel:'+40 712 345 678',mail:'-1+1'});const c=__veghe.asfanCsv([r]);return {f:c.includes("'=HYPERLINK"),a:c.includes("'@cmd"),tel:c.includes(',+40 712 345 678,')&&!c.includes("'+40"),m:c.includes("'-1+1")}}""")
        ok(r['f'] and r['a'] and r['tel'] and r['m'], f'formule neutralizate, telefon intact {r}')
        # ---- 11. astronomie vs. valori de referință (UTC)
        r = E("()=>[__veghe.astro('2024-03-20','12:00',0,0).sunAlt,__veghe.astro('2024-06-21','12:00',45,0).sunAlt,__veghe.astro('2024-06-21','00:00',45,0).sky,__veghe.astro('2024-04-08','18:21',0,0).moonIllum,__veghe.astro('2024-04-24','23:49',0,0).moonIllum,__veghe.astro('2024-04-16','00:00',0,0).moonIllum]")
        ok(r[0] > 80 and 66 <= r[1] <= 70 and r[2] == 'x_night' and r[3] <= 3 and r[4] >= 97 and 40 <= r[5] <= 60, f'poziția Soarelui/faza Lunii corecte {r}')
        # ---- 12. limită fotografii
        files = []
        for i in range(25):
            f = os.path.join(tmp, f'p{i}.jpg'); Image.new('RGB', (40, 30), (i * 9 % 255, 50, 90)).save(f); files.append(f)
        pg.click('nav [data-tab=new]'); pg.click('#b-newrep'); pg.set_input_files('#ph', files); pg.wait_for_timeout(1500)
        ok(pg.locator('#thumbs img').count() == 20, f'max 20 fotografii ({pg.locator("#thumbs img").count()}); mesaj: {pg.inner_text("#msg")[:40]}')
        bad_img = os.path.join(tmp, 'x.jpg'); open(bad_img, 'wb').write(b'not an image'); pg.click('#b-newrep'); pg.set_input_files('#ph', bad_img); pg.wait_for_timeout(400)
        ok(pg.locator('#thumbs img').count() == 0 and pg.inner_text('#msg').strip() != '', 'imagine coruptă respinsă cu mesaj')
        # ---- 13. setări validate
        pg.click('nav [data-tab=set]'); pg.fill('#set-mail', 'nu-e-email'); pg.dispatch_event('#set-mail', 'change'); pg.fill('#set-url', 'http://nesigur.ro'); pg.dispatch_event('#set-url', 'change')
        ls = E("()=>[localStorage.getItem('veghe.mail'),localStorage.getItem('veghe.url')]"); ok(ls == [None, None], f'e-mail/URL invalide nu se salvează {ls}')
        pg.fill('#set-url', 'https://exemplu.ro/api'); pg.dispatch_event('#set-url', 'change'); ok(E("()=>localStorage.getItem('veghe.url')") == '"https://exemplu.ro/api"', 'URL https valid se salvează')
        # ---- 14. CSP, hook de test, fără erori
        pg.click('nav [data-tab=list]'); pg.click('#b-asfan'); pg.wait_for_timeout(300); pg.select_option('#lang', 'hu') if pg.locator('#lang').is_visible() else None
        ok(E("()=>window.__csp.length") == 0, f'zero încălcări CSP în fluxurile normale {E("()=>window.__csp")}')
        ok(E("()=>!!document.querySelector('meta[http-equiv=Content-Security-Policy]')"), 'CSP prezent în index.html')
        p2 = ctx.new_page(); p2.goto('http://localhost:8080/'); p2.wait_for_timeout(300); ok(p2.evaluate("typeof window.__veghe") == 'undefined', 'obiectul de depanare nu e expus fără ?veghe-test'); p2.close()
        # ---- 15. accesibilitate (axe-core)
        axe = open(os.path.join(ROOT, 'node_modules', 'axe-core', 'axe.min.js')).read()
        for tab in ['new', 'list', 'guide', 'set']:
            pg.click(f'nav [data-tab={tab}]'); pg.wait_for_timeout(150); pg.evaluate(axe)
            v = pg.evaluate("()=>axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes[0].target.join(' ')})))")
            ok(not v, f'axe [{tab}]: ' + ('fără încălcări' if not v else json.dumps(v)[:300]))
        # ---- 16. ștergere completă
        pg.click('nav [data-tab=set]'); pg.click('#b-wipe'); pg.wait_for_timeout(1200)
        left = E("()=>Promise.all([__veghe.DB.all().then(a=>a.length),Object.keys(localStorage).filter(k=>k.startsWith('veghe.')).length])"); ok(left == [0, 0], f'„Șterge toate datele” golește baza și setările {left}')
        ok(not errs, f'fără erori JS necaptate {errs[:3]}')
        b.close()

    # (16b) IndexedDB blocat – în sesiune separată
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']); c3 = b.new_context(); c3.add_init_script("Object.defineProperty(window,'indexedDB',{get(){throw new Error('blocked')}})")
        p3 = c3.new_page(); e3 = []; p3.on('pageerror', lambda e: e3.append(str(e))); p3.goto(URL); p3.wait_for_timeout(500)
        p3.fill('[name=date]', '2024-05-05'); p3.fill('[name=desc]', 'x'); p3.click('#f button.primary'); p3.wait_for_timeout(300)
        ok(not e3 and ('stocarea' in p3.inner_text('#msg') or 'storage' in p3.inner_text('#msg')), f'IndexedDB blocat: mesaj clar, fără erori ({e3[:1]}) {p3.inner_text("#msg")[:40]}'); c3.close()
        # (16c) fără depășire orizontală la 320 px, în fiecare limbă
        for lang in LANGS27:
            c4 = b.new_context(viewport={'width': 320, 'height': 640}); p4 = c4.new_page(); p4.goto(URL); p4.evaluate("l=>localStorage.setItem('veghe.lang',JSON.stringify(l))", lang); p4.reload(); p4.wait_for_timeout(250)
            p4.evaluate("__veghe.storeImported([{date:'2024-01-01',desc:'x',place:'Bucuresti, Sectorul 1, o locatie cu nume foarte lung'}])"); w = []
            for tab in ['new', 'list', 'guide', 'set']:
                p4.click(f'nav [data-tab={tab}]'); p4.wait_for_timeout(120); w.append(p4.evaluate("document.documentElement.scrollWidth-innerWidth"))
            ok(max(w) <= 0, f'[{lang}] fără depășire orizontală la 320 px {w}'); c4.close()
        # (16e) Soarele pentru un loc din România nu depinde de fusul dispozitivului (raport făcut din altă parte)
        sky = {}
        for tz in ['Europe/Bucharest', 'America/Los_Angeles', 'Pacific/Auckland']:
            c6 = b.new_context(timezone_id=tz); p6 = c6.new_page(); p6.goto(URL); p6.wait_for_timeout(250)
            sky[tz] = p6.evaluate("()=>[__veghe.astro('2024-07-01','13:00',44.43,26.1).sky,__veghe.astro('2024-07-01','02:00',44.43,26.1).sky,__veghe.astro('2024-07-01','13:00',44.43,26.1).sunAlt>55]"); c6.close()
        ok(all(v == ['x_day', 'x_night', True] for v in sky.values()), f'Soare/noapte corecte indiferent de fusul dispozitivului {sky}')
        # (16f) CSV Excel: delimitator ;, BOM, CRLF și Windows-1250 (diacritice păstrate)
        c7 = b.new_context(); p7 = c7.new_page(); p7.on('dialog', lambda d: d.accept()); p7.goto(URL); p7.wait_for_timeout(250)
        w = os.path.join(tmp, 'w.csv'); open(w, 'wb').write('Data;Descrierea obiectului sau a fenomenului;Localitatea\r\n2024-05-05;"obiect; luminos";Bra\u015fov\r\n'.encode('cp1250'))
        p7.set_input_files('#imp', w); p7.wait_for_timeout(400)
        u8 = os.path.join(tmp, 'u.csv'); open(u8, 'wb').write('\ufeffData;Descrierea obiectului sau a fenomenului;Localitatea\r\n2024-05-06;"x";Ia\u0219i\r\n'.encode('utf-8'))
        p7.set_input_files('#imp', u8); p7.wait_for_timeout(400)
        pl = p7.evaluate("__veghe.DB.all().then(a=>a.map(r=>r.place).sort())")
        ok(pl == ['Bra\u0219ov', 'Ia\u0219i'], f'CSV Excel Windows-1250/UTF-8+BOM cu ; importat fără mojibake {pl}'); c7.close()
        # (16g) exportul CSV are BOM UTF-8 (Excel) și se reimportă identic
        c8 = b.new_context(); p8 = c8.new_page(); p8.on('dialog', lambda d: d.accept()); p8.goto(URL); p8.wait_for_timeout(250)
        p8.evaluate("__veghe.storeImported([{date:'2024-05-05',desc:'ob\\u0219i',place:'Ia\\u0219i'}])"); p8.click('nav [data-tab=list]')
        with p8.expect_download() as dl: p8.click('#b-asfan')
        pth = dl.value.path(); raw = open(pth, 'rb').read(); ok(raw[:3] == b'\xef\xbb\xbf' and 'Ia\u0219i'.encode() in raw, 'export CSV: BOM UTF-8 + diacritice corecte')
        p8.set_input_files('#imp', pth); p8.wait_for_timeout(400); ok(p8.evaluate("__veghe.DB.all().then(a=>a.length)") == 1, 'reimport CSV exportat (cu BOM): fără dubluri'); c8.close()
        # (16h) limbă falsificată în stocare, $& în mesaje, busolă cu valori ostile
        for bad in ['__proto__', 'constructor', 'toString', '<b>']:
            c9 = b.new_context(locale='fr'); p9 = c9.new_page(); e9 = []; p9.on('pageerror', lambda e: e9.append(str(e))); p9.goto(URL); p9.evaluate("v=>localStorage.setItem('veghe.lang',JSON.stringify(v))", bad); p9.reload(); p9.wait_for_timeout(250)
            lg = p9.evaluate('document.documentElement.lang'); ok(lg == 'fr' and not e9, f'limbă falsificată "{bad}" → revine la limba browserului ({lg}) {e9[:1]}'); c9.close()
        c9 = b.new_context(); p9 = c9.new_page(); e9 = []; p9.on('pageerror', lambda e: e9.append(str(e))); p9.goto(URL); p9.wait_for_timeout(250)
        m = p9.evaluate("()=>{const f=document.querySelector('#msg');return typeof __veghe.t==='function'?__veghe.t('m_post_err','a$&b$1c'):null}")
        ok(m is None or 'a$&b$1c' in m, f'argumentele cu $& rămân neschimbate {m}')
        p9.evaluate("()=>{document.querySelector('#b-aim').click()}"); p9.wait_for_timeout(100)
        r = p9.evaluate("""()=>{const out=[];for(const d of [{alpha:NaN,beta:90,gamma:0},{alpha:0,beta:Infinity,gamma:0},{alpha:0,beta:90,gamma:0},{alpha:90,beta:90,gamma:0},{webkitCompassHeading:-1,alpha:0,beta:90,gamma:0}]){
            const e=new Event('deviceorientationabsolute');Object.assign(e,{absolute:true},d);window.dispatchEvent(e);out.push([document.querySelector('#aim-az').textContent,document.querySelector('#aim-el').textContent])}return out}""")
        ok(r[0][0] != 'NaN' and r[1][0] != 'NaN' and r[2] == ['0', '0'] and r[3] == ['270', '0'], f'busolă: valori nefinite ignorate, nord=0°, vest=270° {r}'); ok(not e9, f'busolă fără erori {e9[:1]}'); c9.close()
        # (16i) fotografiile ciornei supraviețuiesc reîncărcării și nu apar în listă/export; id rezervat respins la import
        c10 = b.new_context(); p10 = c10.new_page(); e10 = []; p10.on('pageerror', lambda e: e10.append(str(e))); p10.on('dialog', lambda d: d.accept()); p10.goto(URL); p10.wait_for_timeout(250)
        im = os.path.join(tmp, 'd.jpg'); Image.new('RGB', (60, 40), (10, 120, 200)).save(im)
        p10.set_input_files('#ph', im); p10.wait_for_timeout(1300); p10.reload(); p10.wait_for_timeout(500)
        ok(p10.locator('#thumbs img').count() == 1, 'foto din ciornă restaurată după reîncărcare')
        p10.fill('[name=date]', '2024-05-05'); p10.fill('[name=desc]', 'cu poza'); p10.click('#f button.primary'); p10.wait_for_timeout(400); p10.reload(); p10.wait_for_timeout(400)
        ok(p10.locator('#thumbs img').count() == 0, 'după salvare, fotografiile ciornei dispar')
        p10.evaluate("__veghe.storeImported([{id:'__draft__',date:'2024-02-02',desc:'ocupa id rezervat'}])"); p10.set_input_files('#ph', im); p10.wait_for_timeout(1300)
        rs = p10.evaluate("__veghe.DB.all().then(a=>a.map(r=>r.id+'|'+r.desc))"); ok(len(rs) == 2 and not any(x.startswith('__draft__') for x in rs) and not e10, f'lista nu conține ciorna; id rezervat înlocuit {rs} {e10[:1]}'); c10.close()
        # (16d) import JSON ostil: fără date imposibile / înregistrări goale
        c5 = b.new_context(); p5 = c5.new_page(); e5 = []; p5.on('pageerror', lambda e: e5.append(str(e))); p5.on('dialog', lambda d: d.accept()); p5.goto(URL); p5.wait_for_timeout(250)
        for nm, tx in [('a.json', '[1,null,"x",[],{"__proto__":{"x":1}},{},{"date":"2024-01-01","desc":"ok"}]'), ('d.json', '{"date":"9999-99-99","desc":"a"}'), ('e.json', '{"date":"2024-02-31","desc":"b"}')]:
            fp_ = os.path.join(tmp, nm); open(fp_, 'w').write(tx); p5.set_input_files('#imp', fp_); p5.wait_for_timeout(350)
        rs = p5.evaluate("__veghe.DB.all().then(a=>a.map(r=>r.date+'|'+r.desc).sort())")
        ok(rs == ['2024-01-01|ok', '|a', '|b'] and not e5, f'import JSON ostil: doar 3 înregistrări, date imposibile golite {rs} {e5[:1]}'); b.close()
    # ---- 17. verificări statice: SW, workflow-uri, manifest
    sw = open(os.path.join(ROOT, 'www', 'sw.js')).read(); ok('caches.match(req).then' in sw and 'timeout' in sw and 'r || fetch' not in sw, 'service worker: rețea întâi, nu cache-first')
    import yaml
    for wf in ['release', 'ci', 'pages']:
        y = open(os.path.join(ROOT, '.github', 'workflows', wf + '.yml')).read(); d = yaml.safe_load(y)
        ok('permissions' in d, f'{wf}.yml: permissions declarate explicit')
        runs = [st.get('run', '') for j in d['jobs'].values() for st in j.get('steps', [])]
        ok(not any('${{ secrets.' in r or '${{ github.event' in r for r in runs), f'{wf}.yml: fără secrete/input interpolate în shell')
    man = json.load(open(os.path.join(ROOT, 'www', 'manifest.webmanifest'))); ok({i.get('purpose') for i in man['icons']} >= {'any', 'maskable'}, 'manifest: icoane any + maskable separate')
    # ---- 18. build nativ: backup dezactivat, CSP relaxat doar în copia nativă
    w = os.path.join(tmp, 'proj'); os.makedirs(w)
    for f in ['package.json', 'package-lock.json', 'capacitor.config.json']: shutil.copy(os.path.join(ROOT, f), w)
    shutil.copytree(os.path.join(ROOT, 'www'), os.path.join(w, 'www')); shutil.copytree(os.path.join(ROOT, 'native'), os.path.join(w, 'native')); shutil.copytree(os.path.join(ROOT, 'scripts'), os.path.join(w, 'scripts')); shutil.copytree(os.path.join(ROOT, 'assets'), os.path.join(w, 'assets'))
    os.symlink(os.path.join(ROOT, 'node_modules'), os.path.join(w, 'node_modules'))
    subprocess.run(['npx', 'cap', 'add', 'android'], cwd=w, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); subprocess.run(['node', 'scripts/prepare-native.mjs', 'android'], cwd=w, stdout=subprocess.DEVNULL)
    mf = open(os.path.join(w, 'android/app/src/main/AndroidManifest.xml')).read()
    ok('allowBackup="false"' in mf and 'usesCleartextTraffic="false"' in mf and 'ACCESS_FINE_LOCATION' in mf, 'Android: allowBackup=false, fără cleartext, permisiuni locație')
    lc = open(os.path.join(w, 'android/app/src/main/res/xml/locales_config.xml'), encoding='utf8').read()
    ok(lc.count('<locale ') == 27 and 'android:localeConfig="@xml/locales_config"' in mf, 'Android: limba per aplicație, 27 de limbi (locales_config)')
    ok("'unsafe-inline'" in open(os.path.join(w, 'www/index.html')).read() and "'unsafe-inline'" not in open(os.path.join(ROOT, 'www/index.html')).read(), 'CSP relaxat doar în copia de build Android (sursa rămâne strictă)')
finally:
    srv.terminate(); shutil.rmtree(tmp, ignore_errors=True)
print('\n' + ('TOATE TESTELE ADVERSARIALE AU TRECUT' if not fails else f'{len(fails)} EȘECURI:\n - ' + '\n - '.join(fails)))
sys.exit(1 if fails else 0)
