#!/usr/bin/env python3
"""Build a digital form page from a JSON config.

usage: python3 build.py config.json out.html
The template (../assets/template.html) holds the whole engine: design, dictation,
autosave, chapter rail, A4 PDF (jsPDF + html-to-image inline) and WhatsApp send.
The config holds only the content. See ../SKILL.md for the config format.
"""
import json, sys, html, pathlib

TYPES = {'fields', 'sheets', 'domains', 'parents'}
FIELD_TYPES = {'text', 'tel', 'date', 'number', 'email'}

def fail(msg):
    sys.exit('config error: ' + msg)

def validate(c):
    for k in ('title', 'key', 'hero', 'chapters'):
        if k not in c: fail(f'missing "{k}"')
    h = c['hero']
    for k in ('big', 'line', 'lead'):
        if k not in h: fail(f'missing hero.{k}')
    keys = set()
    def key(k, where):
        if not k or not isinstance(k, str): fail(f'missing key in {where}')
        if k in keys: fail(f'duplicate key "{k}" ({where})')
        keys.add(k)
    if any(ch['type'] == 'domains' for ch in c['chapters']):
        sc = c.get('scale')
        if not sc: fail('a "domains" chapter needs a top-level "scale"')
        for x in sc:
            for k in ('v', 't', 'hex'):
                if k not in x: fail(f'scale item missing "{k}": {x}')
    for i, ch in enumerate(c['chapters']):
        w = f'chapter {i+1}'
        for k in ('id', 'title', 'type'):
            if k not in ch: fail(f'{w}: missing "{k}"')
        if ch['type'] not in TYPES: fail(f'{w}: unknown type {ch["type"]}')
        if ch['type'] == 'fields':
            for f in ch['fields']:
                key(f.get('k'), w)
                if 'l' not in f: fail(f'{w}: field {f.get("k")} has no label "l"')
                t = f.get('type', 'text')
                if t not in FIELD_TYPES: fail(f'{w}: field {f["k"]} unknown type {t}')
                if 'chips' in f and not f['chips']: fail(f'{w}: field {f["k"]} has an empty "chips" list')
        if ch['type'] == 'domains':
            for d in ch['items']: key(d.get('k'), w)
        if ch['type'] in ('sheets', 'parents'):
            for cc in ch.get('choices', []):
                key(cc.get('k'), w)
                if not cc.get('opts'): fail(f'{w}: choice {cc["k"]} has no "opts"')
            for tb in ch.get('tables', []):
                key(tb.get('k'), w)
                if 'q' not in tb or not tb.get('cols'): fail(f'{w}: table {tb.get("k")} needs "q" and "cols"')
            if not ch.get('sheets') and not ch.get('tables') and not ch.get('choices'): fail(f'{w}: a sheets chapter needs sheets, tables or choices')
            for s in ch.get('sheets', []):
                key(s.get('k'), w)
                if 'q' not in s: fail(f'{w}: sheet {s["k"]} has no question "q"')
    nk = c.get('nameKey', 'name')
    if nk not in keys: print(f'warning: nameKey "{nk}" is not a field; PDF header and file name will have no name')

def main():
    if len(sys.argv) != 3: sys.exit(__doc__)
    cfg = json.load(open(sys.argv[1], encoding='utf-8'))
    validate(cfg)
    tpl = (pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'template.html').read_text(encoding='utf-8')
    h = cfg['hero']; n = len(cfg['chapters'])
    notes = h.get('notes', [['{n} פרקים', 'אפשר לעצור ולחזור בכל שלב'], ['שמירה', 'אוטומטית, רק במכשיר הזה'], ['PDF', 'נוצר בסוף ונשלח בוואטסאפ']])
    notes_html = '\n    ' + '\n    '.join(f'<div><b>{html.escape(a.replace("{n}", str(n)))}</b>{html.escape(b)}</div>' for a, b in notes[:3]) + '\n  '
    js = json.dumps(cfg, ensure_ascii=False).replace('</', '<\\/')
    out = (tpl.replace('__TITLE__', html.escape(cfg['title']))
              .replace('__HERO_BIG__', html.escape(h['big']))
              .replace('__HERO_LINE__', html.escape(h['line']))
              .replace('__HERO_LEAD__', html.escape(h['lead']))
              .replace('__HERO_NOTES__', notes_html)
              .replace('__FORM_JSON__', js))
    pathlib.Path(sys.argv[2]).write_text(out, encoding='utf-8')
    print(f'built {sys.argv[2]}: {n} chapters, {len(out)//1024}KB')

if __name__ == '__main__':
    main()
