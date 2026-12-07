#!/usr/bin/env python3
"""題幹裡的表格被壓成一串數字的題：照原卷版面把表格逐列換行、欄與欄用「｜」隔開。

  ~/.venvs/pdf/bin/python tools/tabfix.py out.json [pid …]    → [{pid, n, q, old, how, fig}]

how=same：字序與題庫相同，只在現有文字插入換行與｜（保留已還原的上下標）。挑過之後用 set-tab.js 套用。
how=order／diff：q 是用原卷文字重組的，只能拿來對照手改，不可直接套用。
電路圖標籤、分式、換行條列也會列出來，要人工挑掉。沒圖的題另外裁圖掛 q.fig（空白格與兩行表頭單靠文字看不清楚）。
"""
import json, os, re, sys, unicodedata, collections
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
from pdfdiff import load, M
from fig2text import HEAD


def norm(s):
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC', fix(s)))


def key(s):
    return re.sub(r'[^0-9A-Za-z㐀-鿿]', '', norm(s))


def cut(old, acc, a, b):
    """在題庫現有文字上插入換行與｜，其餘字元（含已還原的上下標）照舊"""
    at, k = {}, 0
    for i, seg in enumerate(acc):
        for j, s in enumerate(seg):
            if a <= i <= b + 1 and k:
                if j == 0:
                    at[k] = '\n'
                elif i <= b:
                    at[k] = '｜'
            k += len(norm(s))
    out, k = '', 0
    for c in old:
        w = len(norm(c))
        if w and k in at:
            out = out.rstrip() + at.pop(k)
        if not (c.isspace() and out[-1:] in '\n｜'):
            out += c
        k += w
    return None if at else out


def rows(page):
    sp = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                if s['text'].strip():
                    sp.append(((s['bbox'][1] + s['bbox'][3]) / 2, s['bbox'][0], s['bbox'][2], s['size'], s['text']))
    sp.sort()
    g = []
    for s in sp:
        if g and abs(g[-1][0][0] - s[0]) < 3:
            g[-1].append(s)
        else:
            g.append([s])
    out = []
    for r in g:
        r.sort(key=lambda s: s[1])
        seg, end = [], None
        for y, x0, x1, z, t in r:
            lead = len(t) - len(t.lstrip())
            # 一段文字裡自己帶一長串空白的也算分欄
            parts = re.split(r'\s{3,}', t.strip())
            if end is None or x0 - end > z * 1.3 or lead >= 3:
                seg.append(parts[0])
            else:
                seg[-1] += (' ' if x0 - end > z * .2 or lead else '') + parts[0]
            seg += parts[1:]
            end = x1
        seg = [s for s in seg if s.strip()]
        if seg and not HEAD.search(' '.join(seg)):
            out.append(seg)
    return out


def one(a):
    pid, qs = a
    if pid not in M:
        return []
    m = M[pid]
    f = os.path.expanduser(m[0]) + '/pdf/' + m[1] + '_q.pdf'
    if not os.path.exists(f):
        return []
    try:
        R = [r for pg in pymupdf.open(f) for r in rows(pg)]
    except Exception:
        return []
    T = [key(''.join(r)) for r in R]
    res, at = [], 0
    for v in qs:
        q = {'n': v[0], 'q': v[1], 'needfig': v[5], 'fig': v[6]}
        if q.get('needfig') or '\n' in q['q'] or len(q['q']) < 20:
            continue
        k, want = key(q['q'])[:9], norm(q['q'])
        st = next((i for i in range(at, len(R)) if re.match(r'(?:%d)?%s' % (q['n'], re.escape(k)), T[i])), None)
        if st is None:
            continue
        at = st
        acc, got, n = [], '', st
        while n < len(R) and len(got) < len(want) and n - st < 40:
            seg = [fix(s).strip() for s in R[n]]
            if n == st:
                # 題號自成一格或黏在開頭
                if re.fullmatch(r'[-]|\d{1,3}\s*[.．、]?', seg[0]) and len(seg) > 1:
                    seg = seg[1:]
                else:
                    seg[0] = re.sub(r'^(?:[-]|%d\s*[.．、]?)\s*' % q['n'], '', seg[0]) if not norm(seg[0]).startswith(want[:4]) else seg[0]
            acc.append(seg)
            got += norm(''.join(seg))
            n += 1
        tab = [len(s) >= 2 for s in acc]
        if sum(tab) < 2 or not any(a and b for a, b in zip(tab, tab[1:])):
            continue
        if got == want:
            how = 'same'
        elif collections.Counter(got) == collections.Counter(want):
            how = 'order'
        else:
            how = 'diff'
        # 表格範圍：第一個到最後一個分欄列之間
        a, b = tab.index(True), len(tab) - 1 - tab[::-1].index(True)
        J = lambda ls: re.sub(r'(?<=[㐀-鿿，。、：；？）]) (?=[㐀-鿿（])', '', ' '.join(' '.join(s) for s in ls))
        new = '\n'.join(x for x in [J(acc[:a])] + ['｜'.join(s) for s in acc[a:b + 1]] + [J(acc[b + 1:])] if x)
        if how == 'same':
            new = cut(q['q'], acc, a, b)
            if not new or re.sub(r'[\s｜]', '', new) != re.sub(r'[\s｜]', '', q['q']):
                continue
        res.append({'pid': pid, 'n': q['n'], 'q': new, 'old': q['q'], 'how': how, 'fig': bool(q.get('fig'))})
    return res


if __name__ == '__main__':
    Q = load(sys.argv[2:])
    with Pool(6) as p:
        out = [x for r in p.imap(one, Q.items(), 8) for x in r]
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=0)
    print(len(out), collections.Counter((x['how'], x['fig']) for x in out))
