#!/usr/bin/env python3
"""原卷另起一行、題庫卻接成一串的地方，補回換行（對話、條列、詩、表格列）。
認法：原卷那一行離右邊界還放得下下一行的第一個詞，卻換行了＝刻意換行。
用法：~/.venvs/pdf/bin/python tools/breakfix.py out.json [pid…]   → node tools/set-wrap.js out.json --write
輸出 [{pid,n,f,i,old,new}]，f＝q／psg。轉檔時在折行處誤插的「＿＿＿」，原卷那裡沒有填空線就一併拿掉（ghost＝拿掉幾處）。有圖的題只動程式碼（圖裡的字會混進來）。"""
import sys, os, re, json, subprocess
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = 5
END = re.compile(r'[。？！：:;?!.」』”"\'）)】]$')
HEAD = re.compile(r'[甲乙丙丁戊己庚辛][、：:.]|[①-⑩]|[一二三四五六七八][、.]|[A-Z][a-z]*[:：]|下列|試問|請問')
MED = set('den doc pha rt- ot- pt- mid rad vet mlt nur nut slp aud opt psy dtt tcm phs vtr'.split())
CJK = re.compile('[぀-鿿]')
CODE = re.compile(r'#include|#define|# ?define|printf|cout|void |int |public |class |System\.out|return')
ns = lambda s: re.sub(r'[\s＿_]+', '', s)

def joints(pdf):
    import pymupdf
    out = {}
    for pg in pymupdf.open(pdf):
        rows = []
        lines = [d['rect'] for d in pg.get_drawings() if d['rect'].height < 2.5 and d['rect'].width > 12]
        for w in sorted(pg.get_text('words'), key=lambda w: ((w[1] + w[3]) / 2, w[0])):
            y = (w[1] + w[3]) / 2
            if rows and abs(rows[-1]['y'] - y) < 4: rows[-1]['w'].append(w)
            else: rows.append({'y': y, 'w': [w]})
        if len(rows) < 4: continue
        for r in rows:
            r['w'].sort(key=lambda w: w[0])
            r['x1'] = max(w[2] for w in r['w']); r['x0'] = r['w'][0][0]; r['t'] = ns(fix(''.join(w[4] for w in r['w'])))
        right = sorted(r['x1'] for r in rows)[-max(2, len(rows) // 12)]
        left = min(r['x0'] for r in rows)
        rows = [r for r in rows if r['t']]
        for i in range(len(rows) - 1):
            a, b = rows[i], rows[i + 1]
            if b['y'] - a['y'] > 60: continue
            f = b['w'][0]; t = f[4]
            # 中文一個「詞」是整段，只算前兩個字的寬
            tw = (f[2] - f[0]) * (min(1, 2 / len(t)) if re.search('[぀-鿿]', t) else 1)
            if a['x1'] + tw + 24 >= right: continue
            tail = ''.join(r['t'] for r in rows[max(0, i - K):i + 1])[-K:]
            head = ''.join(r['t'] for r in rows[i + 1:i + 1 + K])[:K]
            # 那一行寫到八成以上、又不是停在句尾，多半只是排版參差
            if (a['x1'] - left) / (right - left) > .8 and not END.search(tail): continue
            blank = a['w'][-1][4].rstrip('.。？?！!')[-1:] in '_＿' or f[4][:1] in '_＿' or any(
                (abs(l.y0 - a['y']) < 12 and l.x1 > a['x1'] - 2) or (abs(l.y0 - b['y']) < 12 and l.x0 < b['x0'] + 2) for l in lines)
            out[(tail, head)] = (b['x0'], f[3] - f[1], (a['x1'] - left) / (right - left), blank)
    return out

def find(J, t, k):
    x, y = t[max(0, k - K):k], t[k:k + K]
    if len(x) == K == len(y): return J.get((x, y))
    return next((v for (a, b), v in J.items() if a.endswith(x) and b.startswith(y)), None)

def sure(pid, f, t, k, r):
    """停在句尾、或下一行是條列／對話開頭才算刻意換行；其餘（詩、表格列）只收很短的行。醫事卷與文章的窄欄、繞圖排版會誤中，不收。"""
    if END.search(t[:k]) or HEAD.match(t[k:]): return True
    return f == 'q' and pid[:3] not in MED and r < .6 and not re.match('[a-zà-ÿ]', t[k:])

def work(a):
    pid, qs, pdf = a
    try: J = joints(pdf)
    except Exception as e: return pid, [], str(e)[:80]
    res = []
    for q in qs:
        for f in ('q', 'psg'):
            s = q.get(f)
            if not s or '｜' in s or (f == 'q' and q.get('fig') and not CODE.search(s)): continue
            idx = [i for i, c in enumerate(s) if not re.match(r'[\s＿_]', c)]
            t = ''.join(s[i] for i in idx); cut = []
            for k in range(2, len(t)):
                if '\n' in s[idx[k - 1]:idx[k]]: continue
                v = find(J, t, k)
                if v: cut.append((k, v))
            # 程式碼保留縮排（Python 靠縮排才看得懂）
            code = f == 'q' and len(cut) >= 2 and len(re.findall(r'[;；{}]|[a-zA-Z0-9] ?[-+*]?= ?[a-zA-Z0-9(\[]|def |print|while|else|return|for ?\(|End|SELECT|FROM', s, re.I)) >= 3 and bool(re.search(r'程式|語言|執行|演算法|虛擬碼|指令|函[式數]|SQL|[;；{}]|語法|輸出', s))
            if f == 'q' and q.get('fig') and not code: continue
            if not code: cut = [(k, v) for k, v in cut if sure(pid, f, t, k, v[2])]
            if not cut: continue
            base = min((v[0] for _, v in cut), default=0)
            new, ghost = s, 0
            for k, (x0, h, _, blank) in reversed(cut):
                gap = s[idx[k - 1] + 1:idx[k]]
                keep = re.sub(r' +', ' ', gap).strip()      # 填空線留在它原本那一側
                if f == 'q' and keep and not blank and re.search(r'[.!?。！？\d]$', t[:k]): keep = ''; ghost += 1
                pre, post = (keep, '') if gap[:1] in '＿_' or not keep or gap.endswith(' ') else ('', keep)
                ind = ' ' * min(24, round((x0 - base) / (h * .45))) if code and not CJK.match(t[k]) else ''
                new = new[:idx[k - 1] + 1] + (' ' + pre if pre and gap[0] == ' ' else pre) + '\n' + ind + post + new[idx[k]:]
            if code: new = re.sub(r'(?<=[？：:。?]) ?(?=#include|import |int |void |def |Def |class |public |main ?\()', '\n', new)
            res.append({'pid': pid, 'n': q['n'], 'f': f, 'i': 0, 'old': s, 'new': new, 'ghost': ghost})
    return pid, res, None

if __name__ == '__main__':
    out, pids = sys.argv[1], set(sys.argv[2:])
    M = json.load(open(ROOT + '/tools/pid-pdf.json'))
    js = "global.window={};const fs=require('fs'),D=process.argv[1]+'/js/data/exam/';for(const f of fs.readdirSync(D))if(f.endsWith('.js'))require(D+f);const o={};for(const[p,P]of Object.entries(window.APP_EXAM_PAPERS))o[p]=P.qs.map(q=>({n:q.n,q:q.q,psg:q.psg,fig:q.fig}));process.stdout.write(JSON.stringify(o))"
    B = json.loads(subprocess.run(['node', '-e', js, ROOT], capture_output=True, text=True, check=True).stdout)
    jobs = [(p, qs, f'{M[p][0]}/pdf/{M[p][1]}_q.pdf') for p, qs in B.items() if p in M and (not pids or p in pids)]
    R, bad = [], 0
    with ProcessPoolExecutor(8) as ex:
        for pid, r, e in ex.map(work, jobs, chunksize=8):
            R += r; bad += bool(e)
            if e and bad < 4: print('✗', pid, e)
    json.dump(R, open(out, 'w'), ensure_ascii=False)
    print(len(jobs), '卷，', len(R), '處，讀不到', bad)
