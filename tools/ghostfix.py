#!/usr/bin/env python3
"""轉檔時在折行處（或字距大的地方）誤插的「＿＿＿」：原卷那裡沒有填空線就拿掉。
用法：~/.venvs/pdf/bin/python tools/ghostfix.py out.json [pid…]   → node tools/set-wrap.js out.json --write
輸出 [{pid,n,f,i,old,new,why}]。一題的「＿＿＿」全部會被拿掉時不動（那題要人看），列在 out.json.all。"""
import sys, os, re, json, subprocess
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = 6
GAP = os.environ.get('GAP')      # GAP=1 連「只有空白、沒有線」的也拿掉（要逐題看）
BL = re.compile(r' ?[＿_]{3,} ?')
ns = lambda s: re.sub(r'[\s＿_【】]+', '', s)

def load(pdf):
    import pymupdf
    P = []
    for pg in pymupdf.open(pdf):
        ch = [(c['c'], c['bbox']) for b in pg.get_text('rawdict')['blocks'] for l in b.get('lines', []) for s in l['spans'] for c in s['chars']]
        us = [b for c, b in ch if c in '_＿']
        ch = [(fix(c), b) for c, b in ch if not c.isspace() and c not in '_＿']
        rows = []
        for c, b in sorted(ch, key=lambda x: (x[1][1] + x[1][3]) / 2):
            y = (b[1] + b[3]) / 2
            if rows and abs(rows[-1][0] - y) < 4: rows[-1][1].append((c, b))
            else: rows.append([y, [(c, b)]])
        seq = []
        for i, (y, r) in enumerate(rows): seq += [(x, b, i) for c, b in sorted(r, key=lambda x: x[1][0]) for x in c]
        ln = [tuple(d['rect']) for d in pg.get_drawings() if d['rect'].height < 2.5 and d['rect'].width > 8] + [tuple(b) for b in us]
        P.append((''.join(x[0] for x in seq), seq, ln))
    return P

def state(P, x, y):
    """real／ghost／None（找不到或不只一處）"""
    hit = []
    for t, seq, ln in P:
        k = t.find(x + y)
        while k >= 0:
            a, b = seq[k + len(x) - 1], seq[k + len(x)]
            A, B = a[1], b[1]
            near = lambda l, c: c[1] - 3 < l[3] and l[1] < c[3] + 6
            if a[2] == b[2]:
                real = any(near(l, A) and l[0] < B[0] and l[2] > A[2] + 3 for l in ln) or (B[0] - A[2] > 14 and 'gap')
            else:
                real = any((near(l, A) and l[2] > A[2] + 6) or (near(l, B) and l[0] < B[0] - 6) for l in ln)
            hit.append(real); k = t.find(x + y, k + 1)
    if not hit or len(set(hit)) > 1: return None
    return 'gap' if hit[0] == 'gap' else 'real' if hit[0] else 'ghost'   # gap＝只有空白、沒有線

def work(a):
    pid, qs, pdf = a
    try: P = load(pdf)
    except Exception: return [], []
    R, ALL = [], []
    for q in qs:
        for f in ('q', 'psg'):
            s = q.get(f) or ''
            ms = list(BL.finditer(s))
            if not ms: continue
            st = []
            for m in ms:
                x, y = ns(s[:m.start()])[-K:], ns(s[m.end():])[:K]
                st.append(state(P, x, y) if len(x) >= 3 and len(y) >= 3 else None)
            if 'ghost' not in st and not ('gap' in st and GAP): continue
            rec = {'pid': pid, 'n': q['n'], 'f': f, 'i': 0, 'old': s, 'why': st}
            new = s
            for m, z in reversed(list(zip(ms, st))):
                if z != 'ghost' and not (GAP and z == 'gap'): continue
                l, r = s[m.start() - 1], s[m.end()]
                C = '[぀-ヿ一-鿿]'; F = '[，。、；：？！（）「」『』《》〈〉\\n]'
                if re.match(r'(?:[A-Z][a-z]{0,9} ?: |--? ?[A-Z])', s[m.end():]): sp = '\n'      # 對話換人講
                elif re.match(F, l) or re.match(F, r) or re.match(C, l) and re.match(C, r): sp = '' if r not in '①②③④⑤⑥⑦⑧⑨⑩' else ' '
                else: sp = ' '
                new = new[:m.start()] + sp + new[m.end():]
            rec['new'] = new
            (ALL if all(z == 'ghost' for z in st) else R).append(rec)
    return R, ALL

if __name__ == '__main__':
    out, pids = sys.argv[1], set(sys.argv[2:])
    M = json.load(open(ROOT + '/tools/pid-pdf.json'))
    js = "global.window={};const fs=require('fs'),D=process.argv[1]+'/js/data/exam/';for(const f of fs.readdirSync(D))if(f.endsWith('.js'))require(D+f);const o={};for(const[p,P]of Object.entries(window.APP_EXAM_PAPERS)){const a=P.qs.filter(q=>/[＿_]{3}/.test(q.q+(q.psg||''))).map(q=>({n:q.n,q:q.q,psg:q.psg}));if(a.length)o[p]=a}process.stdout.write(JSON.stringify(o))"
    B = json.loads(subprocess.run(['node', '-e', js, ROOT], capture_output=True, text=True, check=True).stdout)
    jobs = [(p, qs, f'{M[p][0]}/pdf/{M[p][1]}_q.pdf') for p, qs in B.items() if p in M and (not pids or p in pids)]
    R, A = [], []
    with ProcessPoolExecutor(8) as ex:
        for r, a in ex.map(work, jobs, chunksize=4): R += r; A += a
    json.dump(R, open(out, 'w'), ensure_ascii=False); json.dump(A, open(out + '.all', 'w'), ensure_ascii=False)
    print(len(jobs), '卷，可拿掉', len(R), '題；整題都沒有線', len(A), '題')
