# -*- coding: utf-8 -*-
"""figscan.py — 找出「原卷那一題裡有圖、線條或公式」但題庫沒掛圖的題（底線、上橫線、分數線、表格、插圖在文字層都看不到）。

用法（~/.venvs/pdf/bin/python）：figscan.py <對照 json：{pid: [目錄, PDF 前綴]}> <題本目錄> <out.json>
輸出 {pid: {題號: {'img': 大圖數, 'line': 線條數, 'math': 公式字數}}}，三樣都 0 的不列。"""
import sys, os, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fitz, cropfig

MATH = ('symbol', 'mt-extra', 'mtextra', 'cambriamath', 'cambria math', 'euclid')


def scan(pdf, qs):
    pages = cropfig.boxes(pdf); doc = fitz.open(pdf)
    pos = [(cropfig.find_q(pages, q['n'], q['q']), q['n']) for q in qs]
    pos = sorted((p[0], p[1], n) for p, n in pos if p)
    out = collections.defaultdict(lambda: {'img': 0, 'line': 0, 'math': 0})

    def owner(pi, y):
        o = None
        for p, t, n in pos:
            if (p, t - 4) <= (pi, y): o = n
        return o
    for pi, pg in enumerate(doc):
        top = max([l['y1'] for l in pages[pi]['lines'] if l['y0'] < 130 and cropfig.HEAD.search(l['t'].strip())] or [30])
        H = pg.rect.height
        def put(r, k, w=1):
            if r.y1 < top + 3 or r.y0 > H - 30: return
            n = owner(pi, (r.y0 + r.y1) / 2)
            if n: out[n][k] += w
        for im in pg.get_image_info():
            r = fitz.Rect(im['bbox'])
            if r.width > 22 and r.height > 16 and r.height < H * .9: put(r, 'img')
        for d in pg.get_drawings():
            r = d['rect']
            if d.get('type') == 'f' and d.get('fill') in ((1, 1, 1), (1.0,)): continue
            if (r.width > 4 or r.height > 4) and r.width < pg.rect.width * .95: put(r, 'line')
        for b in pg.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                for s in l['spans']:
                    if s['text'].strip() and any(m in s['font'].lower() for m in MATH): put(fitz.Rect(s['bbox']), 'math', len(s['text'].strip()))
    return {n: v for n, v in out.items() if any(v.values())}


if __name__ == '__main__':
    m = json.load(open(sys.argv[1])); res = {}
    for pid, v in m.items():
        f = '%s/%s.js' % (sys.argv[2], pid)
        if not os.path.exists(f): continue
        t = open(f, encoding='utf-8').read(); P = json.loads(t[t.index('= {') + 2:].strip().rstrip(';'))
        r = scan('%s/pdf/%s_q.pdf' % (os.path.expanduser(v[0]), v[1]), P['qs'])
        if r: res[pid] = r
    json.dump(res, open(sys.argv[3], 'w'))
    print('卷', len(res), '題', sum(map(len, res.values())))
