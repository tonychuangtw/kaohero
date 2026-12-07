#!/usr/bin/env python3
"""醫事類原卷的①②③在文字層是讀不到的字（U+FFFD），用字形編號還原（細明體 33627＝①…33636＝⑩）。

  ~/.venvs/pdf/bin/python tools/circfix.py out.json [pid …]    → [{pid, n, q, o, how, keep}]
  node tools/set-fig2text.js out.json --write                  套用

處理兩種題：整題只有圖片（needfig）但原卷是純文字的；有文字但圈號掉了、拿掉圈號後跟原卷一字不差的（how=circ）。
選項要是「A.」～「D.」各起一行；題目範圍有圖、有上下標、有認不得的字都不動。
"""
import json, os, re, sys, collections
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
from pdfdiff import M
from fig2text import OKCH, join

KEEP = {'mlt-113-1-mlt2:51'}  # 表格題，圖留著
SKIP = {'rad-111-1-rad3:62'}  # 核種質量數在文字層沒有
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/data/exam')
CIRC = re.compile('[①-⑳]')
bare = lambda s: re.sub(r'[\s①-⑳]+', '', s or '')


def lines(page):
    R = []
    for s in page.get_texttrace():
        for u, g, o, b in s['chars']:
            c = chr(u)
            if u == 0xfffd and 33627 <= g <= 33636:
                c = chr(0x2460 + g - 33627)
            if c.strip():
                R.append((o[1], o[0], b[2], s['size'], c))
    R.sort()
    out = []
    for c in R:
        if out and c[0] - out[-1][0][0] < 2:
            out[-1].append(c)
        else:
            out.append([c])
    L = []
    for r in out:
        r.sort(key=lambda c: c[1])
        t, end, px = '', None, None
        for y, x0, x1, z, c in r:
            if px and px[0] == c and x0 - px[1] < z * .15:  # 假粗體：同一個字疊印兩次
                continue
            px = (c, x0)
            if end is not None and x0 - end > z * .2:
                t += ' '
            t += c
            end = x1
        zs = [c[3] for c in r if not CIRC.match(c[4])] or [r[0][3]]
        L.append((r[0][0], r[0][1], t, min(zs), max(zs)))
    return L


def run(p):
    why, out = collections.Counter(), []
    s = open(f'{DIR}/{p}.js').read()
    P = json.loads(s[s.index('{', s.index(f"['{p}'] =")):s.rindex('}') + 1])
    f = os.path.expanduser(f'{M[p][0]}/pdf/{M[p][1]}_q.pdf')
    if not os.path.exists(f):
        return out, why
    L, art = [], []
    for i, g in enumerate(pymupdf.open(f)):
        L += [(i,) + r for r in lines(g)]
        art += [(i, r['bbox'][1], r['bbox'][3]) for r in g.get_image_info()]
    at, k = {}, 0
    last = P['qs'][-1]['n']
    for n in range(1, last + 1):
        j = next((j for j in range(k, len(L)) if re.match(rf'{n}\s*[.．](?!\d)', L[j][3]) and L[j][2] < 60), None)
        if j is not None:
            at[n] = j
            k = j + 1
    at[last + 1] = len(L)
    for q in P['qs']:
        n = q['n']
        if f'{p}:{n}' in SKIP:
            continue
        if n not in at or n + 1 not in at:
            why['找不到題號'] += q.get('needfig', 0)
            continue
        R = L[at[n]:at[n + 1]]
        txt = ''.join(r[3] for r in R)
        nf = q.get('needfig')
        if not nf and (not CIRC.search(txt) or CIRC.findall(txt) == CIRC.findall(q['q'] + ''.join(q['o']))):
            continue
        part, bad = [[]], ''
        for r in R:
            m = re.match(r'([A-D])\s*[.．]\s*', r[3])
            if m and len(part) < 5 and m[1] == 'ABCD'[len(part) - 1]:
                part.append([r[3][m.end():]])
            else:
                part[-1].append(r[3])
        z = max(r[5] for r in R)
        if len(part) != 5:
            bad = '選項不齊'
        elif any(i == a and t < R[-1][1] + 3 and b > R[0][1] - z for i, t, b in art for a in {R[0][0]}) or R[0][0] != R[-1][0]:
            bad = '有圖或跨頁'
        elif min(r[4] for r in R) < z * .86:
            bad = '字級不一'
        else:
            T = []
            for x in part:
                s = ''
                for l in x:
                    s = join(s, l)
                T.append(re.sub(r' {2,}', ' ', fix(s)).strip())
            T[0] = re.sub(rf'^{n}\s*[.．]\s*', '', T[0])
            # 列點前空一格，跟其他題一致
            T[0] = re.sub(r'(?<=[^\s①-⑳、，～~至及和與（(「])(?=[①-⑳][^①-⑳、，。？及和與）)」的])', ' ', T[0])
            if not all(T) or len(set(T[1:])) < 4:
                bad = '空選項或重複'
            elif not all(OKCH.match(x) for x in T):
                bad = '認不得的字元'
            elif not nf and [bare(x) for x in [q['q']] + q['o']] != [bare(x) for x in T]:
                bad = '文字對不上:' + f'{p}:{n}'
        if bad:
            why[bad] += 1
            continue
        out.append({'pid': p, 'n': n, 'q': T[0], 'o': T[1:], 'how': 'mark' if nf else 'circ', 'keep': f'{p}:{n}' in KEEP})
    return out, why


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    MED = re.compile(r'^(doc|den|tcm|pha|nur|mlt|pt|ot|rad|rt|nut|psy|vet|slp|aud|opt|dtt|mid|soc|sw|phs)-')
    ps = sys.argv[2:] or sorted(f[:-3] for f in os.listdir(DIR) if MED.match(f) and f[:-3] in M)
    with Pool(8) as ex:
        r = ex.map(run, ps, chunksize=10)
    out = [x for a, _ in r for x in a]
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
    W = sum((w for _, w in r), collections.Counter())
    print(len(ps), '卷，可還原', len(out), collections.Counter(x['how'] for x in out), W.most_common(60))
