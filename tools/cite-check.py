#!/usr/bin/env python3
"""詳解引的條號對不對得上條文內容（0 token）：同一部法裡別條明顯更像、或條號／項次不存在，就列出來給人看。
  python3 tools/cite-check.py jud-113-1        pid 開頭；可給多個；--all 全站（約 15 秒）；--a 只印 A 類
輸出分三類（2026-12-28 夜檢：抽 12 處「條號不存在」只有 2 處像真錯）：
  A 先看這些；B 法名認不準（條號前沒寫法名、或法名前面還黏著別的字）；C 詳解已註明是舊法或命題當時條文。外國憲法與目次不列。
只是找可疑的，不是判錯：列出來的要打開條文看過才改。漏得掉的：解釋字號、行政規則、沒寫法規名的條號。
出處：2026-12-27 上架前抽驗第 125 份，監獄行刑法 25 條寫成 24 條、健保法 43 條第 1 項寫成第 2 項。"""
import json, math, multiprocessing, re, subprocess, sys, os
from collections import Counter
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..'); sys.path.insert(0, 'tools')
import law
DB = law.load() if hasattr(law, 'load') else None
NM = sorted((n for n, v in DB.items() if not v['drop'] and 2 <= len(n) <= 24), key=len, reverse=True)
SHORT = {'刑法': '中華民國刑法', '憲法': '中華民國憲法', '健保法': '全民健康保險法', '民訴法': '民事訴訟法', '刑訴法': '刑事訴訟法', '行程法': '行政程序法'}
S = set(NM) | set(SHORT)
CITE = re.compile(r'第\s*(\d+)\s*條(?:之\s*(\d+)(?!\s*(?:個|年|日|月|%|人|分|小時|時)))?(?:\s*第\s*(\d+)\s*項)?')
def bg(t): t = re.sub(r'[^一-鿿]', '', t); return {t[i:i + 2] for i in range(len(t) - 1)}
IDX = {}
def idx(n):
    if n not in IDX:
        A = {k: bg(v) for k, v in DB[n]['arts'].items()}; df = Counter(b for s in A.values() for b in s)
        IDX[n] = (A, {b: math.log(1 + len(A) / c) for b, c in df.items()})
    return IDX[n]
OLD = re.compile(r'舊法|舊條|舊制|舊編|舊版|原條[文次號]|修正前|修法前|改制前|當時|時[^。；]{0,4}(?:條文|規定|條次)|刪除|廢止|條[次號]已|現行[^。；]{0,12}(?:改|移|第|為)|（現')
FOREIGN = re.compile(r'(?:美國?|德國?|日本?|法國|英國|韓國|瑞士|義大利|奧地利|威瑪|聯邦|外國|各國)[^，。；]{0,6}(?:憲法|基本法|刑法|民法)?$')
GLUE = re.compile(r'(?:^|[^一-鿿]|[依按照據由與及和或且並而但在於見為是指即合同以違反屬受從到則又查另惟因故如當的之])$')   # 法名前面是這些字才算法名從這裡開始
def name(pre):      # 條號前面那段字的結尾是哪部法；回（法名, 認得準不準）
    pre = re.sub(r'[（(][^（）()]*[）)]$|[《》「」\s]', '', pre)
    for L in range(min(24, len(pre)), 1, -1):
        if pre[-L:] in S:
            b = pre[:-L]; return (None, False) if FOREIGN.search(b) else (SHORT.get(pre[-L:], pre[-L:]), bool(GLUE.search(b)))
    return None, False
def cites(line, dflt=None):
    out, last, lsure, end = [], None, False, 0
    for m in CITE.finditer(line):
        gap = line[end:m.start()]; n, sure = name(line[:m.start()])
        if not n and FOREIGN.search(re.sub(r'\s', '', line[:m.start()])[-14:]): last, end = None, m.end(); continue
        if not n and last and re.fullmatch(r'[\s、，及與和或至；]*(?:同法|本法)?(?:[^。；法]{0,12}[、及與和])?', gap): n, sure = last, lsure
        if not n and not last and dflt and re.fullmatch(r'(?:[✅❌]\s*\([A-E]\))?[\s（(依]*(?:同法|本法)?', line[:m.start()]): n = dflt
        if n: out.append((n, m[1] + ('-' + m[2] if m[2] else ''), int(m[3] or 0), sure))
        last, lsure, end = n, sure, m.end()
    return out
def check(q, lines):
    r = []; old = OLD.search(' '.join(lines)); names = {n for l in lines for n, *_ in cites(l)}; dflt = names.pop() if len(names) == 1 else None   # 整題只引一部法，沒寫法名的行就當它
    for ln in lines:
        if ln.startswith('📚'): body = ' '.join(lines[:1])   # 出處行拿 ✅ 那行比
        else: body = ln
        if '目次' in ln: continue
        cs = cites(ln, dflt); by = {}; weak = set()
        for n, a, k, sure in cs: by.setdefault(n, []).append((a, k)); sure or weak.add(n)
        n0 = len(r)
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
        g = lambda n: 'C' if old else 'B' if n in weak else 'A'
        r[n0:] = [(g(n), *x) for x in r[n0:] for n in [next(n for n in sorted(by, key=len, reverse=True) if x[2].startswith(n))]]
    return r
def run(D):
    r, n = [], 0
    for q, e in D:
        ls = e.split('\n'); n += sum(len(cites(l)) for l in ls); r += check(q, ls)
    return r, n
def main():
    J = "global.window={};const o=[];for(const f of require('fs').readdirSync('js/data/exam')){const p=f.slice(0,-3);if(!process.argv.slice(1).some(x=>p.startsWith(x)))continue;require('./js/data/exam/'+f);for(const q of window.APP_EXAM_PAPERS[p].qs)if(q.exp)o.push([p+'#'+q.n,q.exp])}process.stdout.write(JSON.stringify(o))"
    av = [a for a in sys.argv[1:] if not a.startswith('--')] or ([''] if '--all' in sys.argv else sys.exit(__doc__))
    D = json.loads(subprocess.run(['node', '-e', J, *av], capture_output=True, text=True, check=True).stdout)
    k = 4 if len(D) > 5000 else 1; parts = [D[i::k] for i in range(k)]
    if k > 1:
        with multiprocessing.get_context('fork').Pool(k) as p: rs = p.map(run, parts)
    else: rs = [run(D)]
    r = sorted((x for a, _ in rs for x in a), key=lambda x: (x[0], -x[1], x[2])); c = Counter(x[0] for x in r)
    for g, s, q, why, ln in r:
        if g == 'A' or '--a' not in sys.argv: print(f'{g} {s:.1f} {q} {why}｜{ln[:150]}')
    print(f'{len(D)} 題、{sum(n for _, n in rs)} 個條號；A 先看 {c["A"]} 處、B 法名認不準 {c["B"]} 處、C 已註明舊法 {c["C"]} 處')
if __name__ == '__main__': main()
