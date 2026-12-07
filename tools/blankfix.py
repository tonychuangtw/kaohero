#!/usr/bin/env python3
"""填空題的空格還原：原卷的空格是畫出來的橫線，文字層只剩空白，題庫裡就看不出空在哪。
用法：~/.venvs/pdf/bin/python tools/blankfix.py out.json [pid…]   → node tools/set-wrap.js out.json --write
做法：找「橫線貼在某行字的下緣、線上沒有字」的位置，再用整段題幹對回原卷，在同一個位置補「＿＿＿」。
整段對不上的題不動。輸出 [{pid,n,f,i,old,new}]，與 wrapfix 同格式。"""
import json, os, re, subprocess, sys
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(__file__))
from clean_compat import fix
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MARK = '＿＿＿'
MIN_W = 14
# 看過原卷：線是表格、圖或分數線，不是空格
SKIP = set('''acc-106-1-k003:24 chu-113-1-e017:39 cus-111-1-cusc021:39 cus-115-1-cusb025:11 gao-103-1-p024:18 gao-109-1-p024:25
gao-112-1-p018:19 gao-113-1-g010:8 jud-103-1-judc002:34 jud-111-1-judc002:28 loc-103-1-c020:27 loc-107-1-b026:19 loc-108-1-b016:35
loc-108-1-c018:17 loc-110-1-b026:18 phs-110-1-phs002:37 phs-110-1-phs002:38 phs-111-1-phs002:22 phs-111-1-phs002:28
rai-103-1-raic008:16 rai-110-1-raic016:4 slp-110-2-slp2:32 tea-103-1-t3008:19 tea-103-1-t5010:29 tea-104-1-t3008:22 tea-110-1-t3003:25
tea-113-1-t3004:12 tea-113-1-t5004:18 tea-114-1-t5004:9 tou-104-1-d001:64 tou-105-1-l010:38 vet-111-2-vet3:74
tou-108-1-d014:71 tou-108-1-d014:72 tou-108-1-d014:73 tou-108-1-d014:74 tou-108-1-d014:75 tou-102-1-d005:2 tou-102-1-d005:20 rai-104-1-raic014:34 tou-105-1-l008:70
chu-111-1-e002:46 chu-111-1-e002:47 chu-111-1-e002:48 chu-111-1-e002:49 chu-111-1-e002:50 tou-106-1-d008:76'''.split())


def table(t):
    """中文題的「？」「：」後面接線，多半是表格框線或圖"""
    if len(re.findall('[\u4e00-\u9fff]', t)) <= 8 or re.search('[\u3040-\u30ff]', t):
        return False
    return bool(re.search(r'[？：=]\s*＿＿＿', t))


def linear(path):
    """回傳（去空白的全文, {位置: 該處有空格線}）"""
    text, marks = [], set()
    for pg in pymupdf.open(path):
        rows = []
        for b in pg.get_text('rawdict')['blocks']:
            for l in b.get('lines', []):
                if abs(l['dir'][0] - 1) > .01:
                    continue
                for s in l['spans']:
                    for c in s['chars']:
                        if c['c'].strip() and c['c'] not in '_＿':
                            rows.append((c['origin'][1], c['bbox'][0], c['bbox'][2], c['c'], s['size']))
        rows.sort()
        lines = []
        for r in rows:
            if lines and r[0] - lines[-1][0] < 3.5:
                lines[-1][1].append(r)
            else:
                lines.append([r[0], [r]])
        segs = {}
        for d in pg.get_drawings():
            r = d['rect']
            if r.height < 2 and MIN_W < r.width < 330:
                best = min(((abs(r.y0 - y - 2), k) for k, (y, _) in enumerate(lines) if -1 <= r.y0 - y <= 6), default=None)
                if best:
                    segs.setdefault(best[1], []).append((r.x0, r.x1))
        for k, (y, cs) in enumerate(lines):
            cs.sort(key=lambda r: r[1])
            s = ''.join(c[3] for c in cs)
            if re.search(r'^(代號|頁次|類科|等別)[：:]|^\d{4,5}$', s):
                continue
            base = len(text)
            for x0, x1 in segs.get(k, []):
                if any(x0 + 1.5 < (c[1] + c[2]) / 2 < x1 - 1.5 for c in cs):
                    continue
                marks.add(base + sum(1 for c in cs if (c[1] + c[2]) / 2 < x0 + 1.5))
            text += [(fix(c[3]) or c[3])[:1] for c in cs]
    return ''.join(text), marks


THAI = re.compile('[\u0e01-\u0e2e\u0e40-\u0e44A-Za-z0-9]')


LANG = re.compile(r'^tou-\d+-\d-(d00[4-9]|d01[0-69]|l00[4-8])$')   # 導遊領隊外語卷


def restore(t, T, marks, loose):
    thai = bool(re.search('[\u0e00-\u0e7f]{3}', t))
    if thai:   # 泰文的聲調、上下母音在文字層順序不定，只拿子音與前置母音比對
        pos, T2 = [0], []
        for c in T:
            ok = THAI.match(c)
            if ok:
                T2.append(c)
            pos.append(len(T2))
        T, marks = ''.join(T2), {pos[m] for m in marks}
    idx = [i for i, c in enumerate(t) if (THAI.match(c) if thai else not c.isspace() and c not in '_＿')]
    key = ''.join(t[i] for i in idx)
    if len(key) < 5:
        return None
    at = T.find(key)
    if at >= 0 and T.find(key, at + 1) < 0:
        ms = [m - at for m in sorted(marks) if at <= m <= at + len(key)]
    elif not loose:
        return None
    else:      # 整段對不上：拿空格前後各 9 字比對
        ms = set()
        for m in marks:
            pre, post = T[max(0, m - 9):m], T[m:m + 9]
            if key.count(pre + post) == 1 and len(pre + post) == 18:
                ms.add(key.find(pre + post) + 9)
            elif key.startswith(T[m:m + 14]) and re.match(r'[\d.、]', T[m - 1:m] or 'x'):
                ms.add(0)
            elif key.endswith(T[max(0, m - 14):m]) and len(key) > 14:
                ms.add(len(key))
        ms = sorted(ms)
    if not ms:
        return None
    if thai:   # 空格要落在子音後面那串聲調、母音之後
        for k, m in enumerate(ms):
            if m:
                j = idx[m - 1] + 1
                while j < len(t) and not t[j].isspace() and j < (idx[m] if m < len(idx) else len(t)):
                    j += 1
                idx[m - 1] = j - 1
    out, prev = '', 0
    for m in ms:
        a = idx[m - 1] + 1 if m else 0
        b = idx[m] if m < len(idx) else len(t)
        gap = t[a:b]
        out += t[prev:a]
        if re.search('[_＿]', gap):
            out += gap
        else:
            lat = lambda c: bool(re.match(r'[^\W_]', c)) and not re.match(r'[぀-ヿ一-鿿฀-๿]', c)
            L = ' ' if a and (lat(t[a - 1]) or t[a - 1] in '.,;:?!') and re.search(r'\s', gap or ' ') else ''
            R = ' ' if b < len(t) and lat(t[b]) else ''
            if '\n' in gap:
                L = '\n' if a else ''
            out += L + MARK + R
        prev = b
    return out + t[prev:]


def one(a):
    pid, path, qs = a
    try:
        T, marks = linear(path)
    except Exception as e:
        return pid, [], str(e)
    R = []
    for q in qs:
        for f in ('q', 'psg'):
            if q.get(f):
                n = restore(q[f], T, marks, LANG.match(pid))
                if n and n != q[f] and f'{pid}:{q["n"]}' not in SKIP and not table(n):
                    R.append(dict(pid=pid, n=q['n'], f=f, i=None, old=q[f], new=n))
    return pid, R, ''


if __name__ == '__main__':
    M = json.load(open(f'{ROOT}/tools/pid-pdf.json'))
    pids = [p for p in (sys.argv[2:] or M) if p in M]
    js = "global.window={};const o={};for(const p of JSON.parse(require('fs').readFileSync(0)))try{require(process.cwd()+'/js/data/exam/'+p+'.js');o[p]=window.APP_EXAM_PAPERS[p].qs.map(q=>({n:q.n,q:q.q,psg:q.psg}))}catch(e){}process.stdout.write(JSON.stringify(o))"
    B = json.loads(subprocess.run(['node', '-e', js], input=json.dumps(pids), capture_output=True, text=True, cwd=ROOT).stdout)
    jobs = [(p, os.path.expanduser(f'{M[p][0]}/pdf/{M[p][1]}_q.pdf'), B[p]) for p in pids if p in B]
    out, bad = [], 0
    with Pool(6) as P:
        for pid, R, e in P.imap_unordered(one, jobs, 8):
            out += R
            bad += bool(e)
    out.sort(key=lambda r: (r['pid'], r['n']))
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
    print(f'{len(jobs)} 卷（{bad} 卷讀不到），改 {len(out)} 題、{len({r["pid"] for r in out})} 卷')
