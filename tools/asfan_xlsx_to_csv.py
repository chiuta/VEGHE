#!/usr/bin/env python3
"""Convertește registrele ASFAN (xlsx) în CSV-ul din formatul VEGHE (coloanele BAZA_DE_DATE + extra).
Rulează LOCAL; rezultatul conține date personale și NU trebuie publicat (folderul private/ este în .gitignore).

  python3 -I tools/asfan_xlsx_to_csv.py ie.xlsx [alt.xlsx ...] -o private/asfan.csv

Recunoaște automat 3 formate după antet: BAZA_DE_DATE, formularul nou (TEST_Observatii_raportate), registrul vechi (înainte de 2015).
"""
import argparse, csv, datetime as dt, sys
import openpyxl

COLS = ['Data','Ora observatiei','Durata observatiei','Localitatea','Judetul','Alte date legate de locul observației','Descrierea obiectului sau a fenomenului','Alti martori','Multimedia','Nume martorului','Prenumele martorului','Telefonul martorului','Adresa de email','Cod Unic de Identificare','Activitatea desfășurată de observator','Conditiile meteo','Cui s-a raportat observația','Unicitatea observației','Opinia martorului','Pozitia observatorului','Alte amanunte relevante','Efectele fenomenului','Varsta martorului','Ocupatia martorului','Domiciliul sau reședinta martorului','Educatia martorului','Descrierile altor martori']
EXTRA = ['Anonimat','Pseudonim','Tara','Tipul observatiei','Forma','Culoare','Latitudine','Longitudine','Azimut start','Inaltime start','Azimut sfarsit','Inaltime sfarsit','Nr martori','Explicatii excluse','Descrieri ulterioare','Ora aproximativa']
ALL = COLS + EXTRA

def s(v):
    if v is None: return ''
    if isinstance(v, dt.datetime): return v.strftime('%Y-%m-%d') if (v.hour, v.minute) == (0, 0) else v.strftime('%Y-%m-%d %H:%M')
    if isinstance(v, dt.time): return v.strftime('%H:%M')
    if isinstance(v, bool): return 'DA' if v else 'NU'
    return str(v).strip()

def read(path):
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    rows = [list(r) for r in ws.iter_rows(values_only=True)]
    return rows[0], rows[1:]

def blank(): return {k: '' for k in ALL}

def conv_bd(H, R):
    for r in R:
        o = blank(); g = dict(zip(H, r))
        for c in COLS: o[c] = s(g.get(c))
        yield o

def conv_new(H, R):
    idx = {}
    for i, h in enumerate(H): idx.setdefault(h, []).append(i)      # antete duplicate (Pseudonim, Anonimat)
    for r in R:
        def g(h, n=0):
            try: return r[idx[h][n]]
            except (KeyError, IndexError): return None
        o = blank()
        o['Data'] = s(g('Data')); o['Ora observatiei'] = s(g('Ora')); o['Durata observatiei'] = s(g('Durata observației'))
        o['Localitatea'] = s(g('Localitate')); o['Judetul'] = s(g('Judet')); o['Alte date legate de locul observației'] = s(g('Alte detalii despre locul observației'))
        o['Descrierea obiectului sau a fenomenului'] = s(g('Descrierea initiala a cazului')); o['Descrieri ulterioare'] = s(g('Descrieri ulterioare ale cazului'))
        o['Nume martorului'] = s(g('Nume si Prenume Martor raportor')); o['Pseudonim'] = s(g('Pseudonim sau Porecla'))
        a = s(g('Anonimat')); o['Anonimat'] = 'DA' if a in ('DA', 'True', '1') else 'NU'
        o['Alti martori'] = s(g('Nume si Prenume Martor 1'))
        extra = s(g('Date despre martor'))
        o['Alte amanunte relevante'] = ('Date martor: ' + extra) if extra else ''
        o['Adresa de email'] = s(g('Email martor principal')); o['Telefonul martorului'] = s(g('Telefon martor principal'))
        o['Domiciliul sau reședinta martorului'] = s(g('Adresa postala'))
        o['Cod Unic de Identificare'] = s(g('Cod unic de identificare'))
        mm = [n for n, h in (('foto', 'Foto'), ('video', 'Video'), ('audio', 'Audio')) if g(h) in (True, 'True', 'DA', 1)]
        o['Multimedia'] = ', '.join(mm)
        yield o

def conv_old(H, R):
    for r in R:
        g = dict(zip(H, r)); o = blank()
        o['Data'] = s(g.get('Data')); o['Ora observatiei'] = s(g.get('Ora')); o['Localitatea'] = s(g.get('Locul Observatiei'))
        o['Nume martorului'] = s(g.get('Martori')); o['Tipul observatiei'] = s(g.get('Tipul observatiei')); o['Nr martori'] = s(g.get('Nr. martori'))
        o['Descrierea obiectului sau a fenomenului'] = s(g.get('Descriere sumara observatie')); o['Multimedia'] = s(g.get('Materiale insotitoare'))
        bits = [f'{l}: {s(g.get(k))}' for l, k in (('Sursă', 'Sursa primiri cazului'), ('Clasificare', 'Clasificare'), ('Dosar', 'NR. dosar')) if s(g.get(k))]
        o['Alte amanunte relevante'] = '; '.join(bits)
        yield o

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('files', nargs='+'); ap.add_argument('-o', '--out', default='private/asfan.csv'); a = ap.parse_args()
    out = []
    for f in a.files:
        H, R = read(f); hs = set(h for h in H if h)
        if 'Cod unic de identificare' in hs and 'PARTEA I' in hs: kind, fn = 'formular nou', conv_new
        elif 'Cod Unic de Identificare' in hs: kind, fn = 'BAZA_DE_DATE', conv_bd
        elif 'Locul Observatiei' in hs: kind, fn = 'registru vechi', conv_old
        else: print('format necunoscut:', f, file=sys.stderr); continue
        rows = [o for o in fn(H, R) if any(o.values())]
        print(f'{f.split("/")[-1][:40]:40} {kind:14} {len(rows)} rânduri'); out += rows
    with open(a.out, 'w', newline='', encoding='utf-8-sig') as fh:
        w = csv.DictWriter(fh, fieldnames=ALL); w.writeheader(); w.writerows(out)
    print('scris', a.out, len(out), 'rânduri')

if __name__ == '__main__': main()
