#!/usr/bin/env python3
"""整題只有圖片（needfig）的題，原卷其實是純文字的就還原成文字。

  ~/.venvs/pdf/bin/python tools/fig2text.py out.json [pid …]    → [{pid, n, q, o, how, keep}]
  node tools/set-fig2text.js out.json --write                   套用（keep 的題圖片留著）

切不開的原因多半是題目裡有 A、B 字母或外國人名縮寫。這裡改認選項標記字元（U+E18C～U+E18F）。
條件全部成立才輸出，其他留著圖片：四個標記（字元或小圖）依序各一個、題目範圍內沒有圖和畫線、字級一致、行距正常、沒有認不得的字元。
"""
import json, os, re, sys, collections
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
from pdfdiff import load, M

MK = ''
OKCH = re.compile(r'^[\x20-\x7e　-〿぀-ヿ一-鿿！-～①-⑳‘’“”…—–‧·・×÷±≧≦≥≤≠→←℃°％％－㎡㎏ΩμαβγδθλπσÀ-ÖØ-öø-ÿ“”]*$')
HEAD = re.compile(r'代號[：:]|頁次[：:]|請接|全一[張頁]|[（(](?:背面|正面|續)|^\s*\d{4,5}(?:\s*[-－~、]\s*\d{4,5})*\s*$|年公務人員|特種考試|^\s*\d+\s*[－-]\s*\d+\s*$')


def rows(page):
    """把頁面字元排成行：[(y0, y1, x0, 文字, 最小字級, 最大字級)]，同一橫列合併、由左到右"""
    sp = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                if s['text'].strip():
                    sp.append((s['origin'][1], s['bbox'][0], s['bbox'][2], s['size'], s['text']))
    sp.sort()
    out = []
    for s in sp:
        if out and abs(out[-1][0][0] - s[0]) < 1.2:
            out[-1].append(s)
        else:
            out.append([s])
    R = []
    for r in out:
        r.sort(key=lambda s: s[1])
        t, end, seg = '', None, []
        for y, x0, x1, z, x in r:
            if end is None or x0 - end > z * .8:
                seg.append([x0, ''])
            seg[-1][1] += x
            if end is not None and x0 - end > z * .22 and not t.endswith(' ') and not x.startswith(' '):
                t += ' '
            t += x
            end = x1
        R.append((r[0][0], r[0][1], t, min(s[3] for s in r), max(s[3] for s in r), seg, r[-1][2]))
    return R


def unmarked(R, box):
    """標記字元做成小圖的卷：小圖蓋住標記和選項第一個字，文字層的第一個字在小圖左緣往右一個字寬。
    該題範圍內剛好四張這種小圖、沒有別的圖，而且每張右邊都接得到文字才算。回 (新的行, None) 或 None"""
    z = R[0][5]
    if len(box) != 4 or any(b[3] - b[1] > z * 1.5 for b in box):
        return None
    box = sorted(box, key=lambda b: (round(b[1] / 4), b[0]))
    out, used, cur = [], [], None
    for r in R:
        keep = ''
        for x, t in r[6]:
            hit = [i for i, b in enumerate(box) if b[1] - 2 < r[1] < b[3] + 2 and abs(b[0] + z - x) < z * .35]
            if hit:
                used.append(hit[0])
                cur = [MK[len(used) - 1] if len(used) <= 4 else '', t]
                out.append((r[0], r[1], x, cur[0] + t, r[4], r[5], []))
            elif used and x > R[0][2] + z * 1.2:
                if keep or r[6][0][0] != x:
                    out[-1] = out[-1][:3] + (out[-1][3].rstrip() + ' ' + t,) + out[-1][4:]
                else:
                    out.append((r[0], r[1], x, t, r[4], r[5], []))
            elif used:
                return None
            else:
                keep += (' ' if keep else '') + t
        if keep:
            out.append((r[0], r[1], r[2], keep, r[4], r[5], []))
    return out if used == [0, 1, 2, 3] else None


def join(a, b):
    a, b = a.rstrip(), b.strip()
    if not a or not b:
        return a + b
    if a[-1] == '-' and re.match('[a-z]', b) and re.search('[A-Za-z]-$', a):
        return a + b
    return a + (' ' if ord(a[-1]) < 0x250 and ord(b[0]) < 0x250 else '') + b


def run(a):
    p, qs = a
    want = [q[0] for q in qs if q[5]]
    m = M.get(p)
    f = m and os.path.expanduser(f'{m[0]}/pdf/{m[1]}_q.pdf')
    why = collections.Counter()
    if not want or not f or not os.path.exists(f):
        return [], why
    doc = pymupdf.open(f)
    L, art, img = [], [], []
    for i, g in enumerate(doc):
        L += [(i,) + r for r in rows(g) if not HEAD.search(r[2])]
        I = [r['bbox'] for r in g.get_image_info()]
        img += [(i, b) for b in I]
        art += [(i, b[1], b[3]) for b in I]
        art += [(i, d['rect'].y0, d['rect'].y1) for d in g.get_drawings()]
    # 題號要在行首、依序遞增、左緣一致
    xs = collections.Counter(round(r[2]) for r in L if re.match(r'\s*\d{1,3}(?!\d)', r[3]))
    if not xs:
        return [], why
    at, k = {}, 0
    for n in range(1, len(qs) + 1):
        for j in range(k, len(L)):
            t = L[j][3].strip()
            if re.match(rf'{n}(?![\d.,%])', t) and L[j][2] < min(x for x, c in xs.items() if c >= 3 or len(xs) < 4) + 14:
                at[n] = j
                k = j + 1
                break
    at[len(qs) + 1] = len(L)
    out = []
    for n in want:
        if n not in at or n + 1 not in at:
            why['找不到題號'] += 1
            continue
        R = L[at[n]:at[n + 1]]
        txt = ''.join(r[3] for r in R)
        R0, how = R, 'mark'
        if not any(c in MK for c in txt):
            ya, yb = R[0][1] - R[0][5], R[-1][1] + 3
            box = [b for i, b in img if i == R[0][0] and b[3] > ya and b[1] < yb]
            R = unmarked(R, box) or R
            how = 'box' if R is not R0 else how
            txt = ''.join(r[3] for r in R)
        if [c for c in txt if c in MK] != list(MK):
            why['選項標記不齊'] += 1
            continue
        if len({r[0] for r in R}) > 1:
            why['跨頁'] += 1
            continue
        y0, y1 = R0[0][1] - R0[0][5], R0[-1][1] + 3
        if sum(i == R[0][0] and b > y0 and t < y1 for i, t, b in art) > (4 if how == 'box' else 0):
            why['有圖或畫線'] += 1
            continue
        z = max(r[5] for r in R)
        if min(r[4] for r in R) < z * .86:
            why['字級不一'] += 1
            continue
        if any(b[1] - a_[1] < z * .95 or b[1] - a_[1] > z * 2.6 for a_, b in zip(R0, R0[1:])):
            why['行距異常'] += 1
            continue
        # 題幹中間有短行或一行分好幾段＝條列、表格，文字之外圖也留著
        k = next(i for i, r in enumerate(R) if any(c in MK for c in r[3]))
        edge = max((r[7] for r in L if r[0] == R0[0][0]), default=0)
        stem = R0[:k] if how == 'mark' else R0[:max(0, k)]
        keep = any(r[7] < edge - z * 3 for r in stem[:-1]) or any(len(r[6]) > 2 for r in stem) or any(len(r[6]) > 1 for r in stem[1:])
        # 選項之後又回到題幹縮排＝下一題組的文章，切掉
        ind = min(r[2] for r in R0 if any(c in MK for c in r[3])) if how == 'mark' else R0[0][2] + z * 2
        c = next((i for i, r in enumerate(R) if i > k and not any(x in MK for x in r[3]) and r[2] < ind - z * .3), None)
        cut = ''.join(r[3] for r in R[c:]) if c else ''
        R = R[:c]
        if [x for r in R for x in r[3] if x in MK] != list(MK):
            why['選項縮排亂'] += 1
            continue
        # 同一行放兩個以上選項、下一行又續行：分不出續的是哪一個
        ys = collections.Counter(r[1] for r in R for x in r[3] if x in MK)
        if any(not any(x in MK for x in b[3]) and ys[a_[1]] > 1 for a_, b in zip(R[k:], R[k + 1:])):
            why['並排選項續行'] += 1
            continue
        s = ''
        for i, r in enumerate(R):
            s = s.rstrip() + ' ' + r[3].strip() if keep and 0 < i < k else join(s, r[3])
        s = fix(re.sub(rf'^\s*{n}\s*[.、．]?\s*', '', s))
        s = re.sub(r'[ 　]{2,}', ' ', s)
        parts = [x.strip() for x in re.split(f'[{MK}]', s)]
        if not all(parts) or len(parts) != 5 or len(set(parts[1:])) < 4:
            why['有空選項或重複'] += 1
            continue
        if not all(OKCH.match(x) for x in parts):
            why['認不得的字元'] += 1
            why['字:' + ''.join(sorted({c for x in parts for c in x if not OKCH.match(c)}))[:6]] += 1
            continue
        out.append({'pid': p, 'n': n, 'q': parts[0], 'o': parts[1:], 'how': how, 'keep': keep, 'cut': cut})
    return out, why


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    Q = load(sys.argv[2:])
    with Pool(8) as ex:
        r = ex.map(run, Q.items(), chunksize=10)
    W = sum((w for _, w in r), collections.Counter())
    out = [x for a, _ in r for x in a]
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
    print(f'可還原 {len(out)} 題；沒還原：', W.most_common(40))
