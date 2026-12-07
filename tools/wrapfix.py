#!/usr/bin/env python3
"""原卷折行處被留下的空格（「睡覺時無 法平躺」）拿掉。
只動：空格兩邊都是中文字／標點，且原卷剛好在那裡折行、那一行寫到接近右邊界。
用法：python3 tools/wrapfix.py out.json [pid…]   → node tools/set-wrap.js out.json --write
輸出 [{pid,n,f,i,old,new}]，f＝q／psg／o。"""
import sys, os, re, json, subprocess, unicodedata
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = r'[一-鿿，。、；：？！「」『』（）]'
SP = re.compile('(?<=' + C + ') +(?=' + C + ')')
K = 4

def width(s):
    return sum(2 if unicodedata.east_asian_width(c) in 'WF' else 1 for c in s)

def joints(pdf):
    r = subprocess.run(['timeout', '60', 'pdftotext', '-layout', pdf, '-'], stdin=subprocess.DEVNULL, capture_output=True, text=True)
    out = set()
    for page in r.stdout.split('\f'):
        ls = [l.rstrip() for l in fix(page).split('\n') if l.strip()]
        if not ls: continue
        full = sorted(width(l) for l in ls)[-3:][0]
        for a, b in zip(ls, ls[1:]):
            if width(a) < full * .86: continue
            x, y = re.sub(r'\s', '', a), re.sub(r'\s', '', b)
            if len(x) >= K and len(y) >= 2: out.add((x[-K:], y[:K]))
    return out

def clean(t, J):
    def rep(m):
        a = re.sub(r'\s', '', t[max(0, m.start() - 12):m.start()])[-K:]
        b = re.sub(r'\s', '', t[m.end():m.end() + 12])[:K]
        return '' if (a, b) in J else m.group()
    return SP.sub(rep, t)

def one(a):
    pid, qs, v = a
    pdf = f'{v[0]}/pdf/{v[1]}_q.pdf'
    if not os.path.exists(pdf): return []
    J = joints(pdf); r = []
    for q in qs:
        for f, i, t in [('q', 0, q['q']), ('psg', 0, q.get('psg') or '')] + [('o', i, o) for i, o in enumerate(q['o'])]:
            n = clean(t, J)
            if n != t: r.append(dict(pid=pid, n=q['n'], f=f, i=i, old=t, new=n))
    return r

if __name__ == '__main__':
    out, pids = sys.argv[1], sys.argv[2:]
    M = json.load(open(f'{ROOT}/tools/pid-pdf.json'))
    js = "global.window={};const fs=require('fs'),d=process.argv[1]+'/js/data/exam/';for(const f of fs.readdirSync(d))if(f.endsWith('.js'))require(d+f);const o={};for(const[p,P]of Object.entries(window.APP_EXAM_PAPERS))o[p]=P.qs.map(q=>({n:q.n,q:q.q,o:q.o,psg:q.psg}));process.stdout.write(JSON.stringify(o))"
    B = json.loads(subprocess.run(['node', '--max-old-space-size=8000', '-e', js, ROOT], capture_output=True, text=True, check=True).stdout)
    jobs = [(p, qs, M[p]) for p, qs in B.items() if p in M and (not pids or p in pids) and any(SP.search(x or '') for q in qs for x in [q['q'], q.get('psg'), *q['o']])]
    with ThreadPoolExecutor(6) as ex: R = [x for r in ex.map(one, jobs) for x in r]
    json.dump(R, open(out, 'w'), ensure_ascii=False)
    print(f'{len(jobs)} 卷有空格，改 {len(R)} 處、{len({x["pid"] for x in R})} 卷')
