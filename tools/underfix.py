#!/usr/bin/env python3
"""畫底線的字還原：原卷的底線是畫出來的，文字層看不到（日文讀音題就不知道在問哪個詞）。題庫是純文字，改用【】框起來。
用法：~/.venvs/pdf/bin/python tools/underfix.py out.json [pid…]   → node tools/set-wrap.js out.json --write
預設只跑導遊領隊外語卷，給 all 跑全站（中文題的「何者錯誤」強調線、表格線不標）。克漏字文章裡畫線的題號改成（41）。整段題幹（或文章、選項）要在原卷找得到、而且只有一處才動；底線蓋住整段的不標。"""
import json, os, re, subprocess, sys
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(__file__))
from clean_compat import fix
from blankfix import LANG
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def linear(path):
    """回傳（去空白的全文, 每個字有沒有底線）"""
    text, under = [], []
    for pg in pymupdf.open(path):
        rows = []
        for b in pg.get_text('rawdict')['blocks']:
            for l in b.get('lines', []):
                if abs(l['dir'][0] - 1) > .01:
                    continue
                for s in l['spans']:
                    for c in s['chars']:
                        if c['c'].strip() and c['c'] not in '_＿':
                            rows.append((c['origin'][1], c['bbox'][0], c['bbox'][2], c['c']))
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
            if r.height < 2 and 5 < r.width < 480:
                best = min(((abs(r.y0 - y - 2), k) for k, (y, _) in enumerate(lines) if -1 <= r.y0 - y <= 5), default=None)
                if best:
                    segs.setdefault(best[1], []).append((r.x0, r.x1))
        for k, (y, cs) in enumerate(lines):
            cs.sort(key=lambda r: r[1])
            s = ''.join(c[3] for c in cs)
            if re.search(r'^(代號|頁次|類科|等別)[：:]|^\d{4,5}$', s):
                continue
            for c in cs:
                text.append((fix(c[3]) or c[3])[:1])
                under.append(any(x0 - 1 < (c[1] + c[2]) / 2 < x1 + 1 for x0, x1 in segs.get(k, [])))
    return ''.join(text), under


SKIP = set('''tou-108-1-d014:71 tou-108-1-d014:72 tou-108-1-d014:73 tou-108-1-d014:74 tou-108-1-d014:75 chu-111-1-e002:46
tou-102-1-d007:80 tou-102-1-d007:76 chu-111-1-e002:47 chu-111-1-e002:48 chu-111-1-e002:49 chu-111-1-e002:50'''.split())
KEEP = {'doc-111-1-med3:70', 'tou-108-1-l003:23', 'jud-109-1-judc002:13', 'mlt-106-2-mlt5:71'}   # 中文題但底線有意義
ASK = re.compile('底線|[劃畫]線|underlin|下線|밑줄', re.I)


def wrap(s):
    """底線處怎麼標：克漏字題號用（41），已有括號、圈號、網址不動，其他用【】"""
    if re.fullmatch(r'\d{1,2}', s):
        return f'（{s}）'
    if re.fullmatch(r'[\s.,。、（）()\d①-⑳㉠-㉭甲乙丙丁戊]*', s) or re.search(r'https?:|www\.|@|\.com', s):
        return s
    return f'【{s}】'


def wanted(key, f, t, new, pid):
    if key in SKIP:
        return False
    if LANG.match(pid) or key in KEEP or f == 'psg' and pid[:3] != 'tea' or ASK.search(t):
        return True
    if pid == 'tea-114-1-t1001':
        return f == 'psg'
    han = len(re.findall('[\u4e00-\u9fff]', t))
    kana = re.search('[\u3040-\u30ff]', t)
    return bool(kana) or han < 3 and len(re.findall('[A-Za-z]{3,}', t)) > 4


def restore(t, T, U, few=4):
    if '【' in t or re.search('[฀-๿]{3}', t):
        return None
    idx = [i for i, c in enumerate(t) if not c.isspace() and c not in '_＿']
    key = ''.join(t[i] for i in idx)
    at = T.find(key)
    if len(key) < few or at < 0 or T.find(key, at + 1) >= 0:
        return None
    u = U[at:at + len(key)]
    if not any(u) or sum(u) > .8 * len(u):
        return None
    out, prev, k = '', 0, 0
    while k < len(u):
        if not u[k]:
            k += 1
            continue
        e = k
        while e + 1 < len(u) and u[e + 1]:
            e += 1
        out += t[prev:idx[k]] + wrap(t[idx[k]:idx[e] + 1])
        prev = idx[e] + 1
        k = e + 1
    return out + t[prev:]


def one(a):
    pid, path, qs = a
    try:
        T, U = linear(path)
    except Exception as e:
        return pid, [], str(e)
    R = []
    nt = [k for k, c in enumerate(T) if not '\ue000' <= c <= '\uf8ff']   # 選項代號是私用字，比選項時拿掉
    T2, U2 = ''.join(T[k] for k in nt), [U[k] for k in nt]
    for q in qs:
        for f in ('q', 'psg'):
            n = q.get(f) and restore(q[f], T, U)
            if n and n != q[f] and wanted(f'{pid}:{q["n"]}', f, q[f], n, pid):
                R.append(dict(pid=pid, n=q['n'], f=f, i=None, old=q[f], new=n))
        # 題目問「畫底線的…」而線畫在選項裡：題幹接選項整段對原卷，再把線分回各選項
        if q.get('o') and all(q['o']) and ASK.search(q['q']) and not any('【' in o for o in q['o']):
            ks = [re.sub(r'[\s_＿]', '', x) for x in q['o']]
            at = T2.find(''.join(ks))
            if at >= 0 and T2.find(''.join(ks), at + 1) < 0:
                for i, (o, k) in enumerate(zip(q['o'], ks)):
                    if any(U2[at:at + len(k)]) and not all(U2[at:at + len(k)]):
                        n = restore(o, T2[at:at + len(k)], U2[at:at + len(k)], 1)
                        if n and n != o:
                            R.append(dict(pid=pid, n=q['n'], f='o', i=i, old=o, new=n))
                    at += len(k)
    return pid, R, ''


if __name__ == '__main__':
    M = json.load(open(f'{ROOT}/tools/pid-pdf.json'))
    a = sys.argv[2:]
    pids = list(M) if a == ['all'] else [p for p in (a or filter(LANG.match, M)) if p in M]
    js = "global.window={};const o={};for(const p of JSON.parse(require('fs').readFileSync(0)))try{require(process.cwd()+'/js/data/exam/'+p+'.js');o[p]=window.APP_EXAM_PAPERS[p].qs.map(q=>({n:q.n,q:q.q,psg:q.psg,o:q.o}))}catch(e){}process.stdout.write(JSON.stringify(o))"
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
