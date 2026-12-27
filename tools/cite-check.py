#!/usr/bin/env python3
"""詳解引的條號對不對得上條文內容（0 token）：同一部法裡別條明顯更像、或條號／項次不存在，就列出來給人看。
  python3 tools/cite-check.py jud-113-1        pid 開頭；可給多個
只是找可疑的，不是判錯：列出來的要打開條文看過才改。漏得掉的：解釋字號、行政規則、沒寫法規名的條號。
出處：2026-12-27 上架前抽驗第 125 份，監獄行刑法 25 條寫成 24 條、健保法 43 條第 1 項寫成第 2 項。"""
import json, math, re, subprocess, sys, os
from collections import Counter
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..'); sys.path.insert(0, 'tools')
import law
DB = law.load() if hasattr(law, 'load') else None
NM = sorted((n for n, v in DB.items() if not v['drop'] and 2 <= len(n) <= 24), key=len, reverse=True)
SHORT = {'刑法': '中華民國刑法', '憲法': '中華民國憲法', '健保法': '全民健康保險法', '民訴法': '民事訴訟法', '刑訴法': '刑事訴訟法', '行程法': '行政程序法'}
S = set(NM) | set(SHORT)
CITE = re.compile(r'第\s*(\d+)\s*條(?:之\s*(\d+))?(?:\s*第\s*(\d+)\s*項)?')
def bg(t): t = re.sub(r'[^一-鿿]', '', t); return {t[i:i + 2] for i in range(len(t) - 1)}
IDX = {}
def idx(n):
    if n not in IDX:
        A = {k: bg(v) for k, v in DB[n]['arts'].items()}; df = Counter(b for s in A.values() for b in s)
        IDX[n] = (A, {b: math.log(1 + len(A) / c) for b, c in df.items()})
    return IDX[n]
def name(pre):      # 條號前面那段字的結尾是哪部法
    pre = re.sub(r'[（(][^（）()]*[）)]$|[《》「」\s]', '', pre)
    for L in range(min(24, len(pre)), 1, -1):
        if pre[-L:] in S: return SHORT.get(pre[-L:], pre[-L:])
def cites(line, dflt=None):
    out, last, end = [], None, 0
    for m in CITE.finditer(line):
        gap = line[end:m.start()]; n = name(line[:m.start()])
        if not n and last and re.fullmatch(r'[\s、，及與和或至；]*(?:同法|本法)?(?:[^。；法]{0,12}[、及與和])?', gap): n = last
        if not n and not last and dflt and re.fullmatch(r'(?:[✅❌]\s*\([A-E]\))?[\s（(依]*(?:同法|本法)?', line[:m.start()]): n = dflt
        if n: out.append((n, m[1] + ('-' + m[2] if m[2] else ''), int(m[3] or 0)))
        last, end = n, m.end()
    return out
def check(q, lines):
    r = []; names = {n for l in lines for n, *_ in cites(l)}; dflt = names.pop() if len(names) == 1 else None   # 整題只引一部法，沒寫法名的行就當它
    for ln in lines:
        if ln.startswith('📚'): body = ' '.join(lines[:1])   # 出處行拿 ✅ 那行比
        else: body = ln
        cs = cites(ln, dflt); by = {}
        for n, a, k in cs: by.setdefault(n, []).append((a, k))
        for n, xs in by.items():
            A, w = idx(n)
            for a, k in xs:
                if a not in A: r.append((99, q, f'{n} 沒有第 {a} 條', ln)); continue
                ps = [p for p in DB[n]['arts'][a].split('\n') if not re.match(r'\s*[一二三四五六七八九十]+、', p)]
                if k > len(ps): r.append((98, q, f'{n} 第 {a} 條沒有第 {k} 項', ln))
                elif k and len(ps) > 1:
                    sc = [sum(w.get(b, 0) for b in bg(body) & bg(p)) for p in ps]; j = max(range(len(sc)), key=sc.__getitem__)
                    if sc[j] > 2 * sc[k - 1] + 6: r.append((sc[j] - sc[k - 1], q, f'{n} 第 {a} 條：引第 {k} 項，內容像第 {j + 1} 項', ln))
            if ln.startswith('📚'): continue
            t = bg(body) - bg(n); f = lambda a: sum(w.get(b, 0) for b in t & A[a]) / (len(A[a]) + 40) ** .5
            mine = max((f(a) for a, _ in xs if a in A), default=0); b = max(A, key=f)
            if f(b) > 1.6 * mine + .6 and b not in [a for a, _ in xs]: r.append((f(b) - mine, q, f'{n}：引第 {"、".join(a for a, _ in xs)} 條，內容像第 {b} 條', ln))
    return r
def main():
    J = "global.window={};const o=[];for(const f of require('fs').readdirSync('js/data/exam')){const p=f.slice(0,-3);if(!process.argv.slice(1).some(x=>p.startsWith(x)))continue;require('./js/data/exam/'+f);for(const q of window.APP_EXAM_PAPERS[p].qs)if(q.exp)o.push([p+'#'+q.n,q.exp])}process.stdout.write(JSON.stringify(o))"
    D = json.loads(subprocess.run(['node', '-e', J, *sys.argv[1:]], capture_output=True, text=True, check=True).stdout)
    r, n = [], 0
    for q, e in D:
        ls = e.split('\n'); n += sum(len(cites(l)) for l in ls); r += check(q, ls)
    for s, q, why, ln in sorted(r, key=lambda x: -x[0]): print(f'{s:.1f} {q} {why}｜{ln[:150]}')
    print(f'{len(D)} 題、{n} 個條號，可疑 {len(r)} 處')
main()
