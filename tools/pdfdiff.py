#!/usr/bin/env python3
"""整卷比對：題庫文字跟原卷 PDF 文字層互相對，列出兩邊各自多出來的字。

  ~/.venvs/pdf/bin/python tools/pdfdiff.py out.json [pid …]      不給 pid 就比全部（約 1 分鐘）

做法：兩邊都去掉空白、標點、圈號，上下標轉回一般字，切成連續 5 字的片段；某個字不在任何一段對得上的片段裡就算差異。
選項分欄、題目先後不同因此不會誤報。PDF 同時用 pymupdf 與 pdftotext（一般、-layout）三種讀法，有一種對得上就算對。

輸出 {"bank": [[pid, 題號, 欄, 差異字, 前後文, 有詳解, 有圖]], "pdf": [[pid, 前一題題號, 差異字, 前後文]]}
  bank＝題庫有、原卷沒有（錯字、黏到別處的殘字、漏了中間的字）；pdf＝原卷有、題庫沒有（掉字，圖和公式裡的字也會列出來）。
只列差異、不改檔；改之前要看原卷畫面，文字層本身也會掉字。
"""
import json, os, re, subprocess, sys, unicodedata
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(f'{ROOT}/tools/pid-pdf.json'))
G = 5
DROP = re.compile(r'[^0-9A-Za-zÀ-ÖØ-öø-ɏΑ-Ωα-ω฀-๿Ḁ-ỿ぀-ヿ一-鿿가-힯]')
CIRC = re.compile(r'[①-⓿❶-➓ѐ-џѠ-ѿÉÊËÌ](?![a-z])')
HEAD = re.compile(r'^.*(?:代號[：:]|頁次[：:]|請接|（背面）|（正面）|全一[張頁]|^\s*等\s*別|^\s*類\s*科|^\s*科\s*目|考試時間|座號).*$', re.M)
PAGE = re.compile(r'\d{2,3}\s*年.{0,60}(?:考試|試題)|人員考試|特種考試|^\d{4,5}')


def norm(s):
    return DROP.sub('', unicodedata.normalize('NFKC', CIRC.sub('', s)).replace('µ', 'μ'))


def grams(ts):
    return {t[i:i + G] for t in ts for i in range(len(t) - G + 1)}


def gaps(t, gs):
    """t 裡沒被任何對得上的片段蓋到的連續區段"""
    ok = bytearray(len(t))
    for i in range(len(t) - G + 1):
        if t[i:i + G] in gs:
            ok[i:i + G] = b'\1' * G
    return [(m.start(), m.end()) for m in re.finditer(b'\0+', bytes(ok))]


def pdftotext(f, *a):
    r = subprocess.run(['timeout', '30', 'pdftotext', *a, f, '-'], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    return r.stdout.decode('utf8', 'ignore')


def run(a):
    p, qs = a
    m = M.get(p)
    f = m and os.path.expanduser(f'{m[0]}/pdf/{m[1]}_q.pdf')
    if not f or not os.path.exists(f):
        return [], []
    with pymupdf.open(f) as d:
        raw = [''.join(g.get_text() for g in d)]
    raw += [pdftotext(f), pdftotext(f, '-layout')]
    T = []
    for r in raw:
        r = fix(r)
        T += [norm(r), norm(HEAD.sub('', r))]
    src = grams(T)
    bank, join = [], []
    for n, stem, opts, psg, exp, needfig, fig in qs:
        o = [norm(x) for x in opts]
        s = norm(stem)
        join += [str(n) + s + ''.join('ABCDE'[i] + x for i, x in enumerate(o[:5])), s + ''.join(o), norm(psg)]
        if needfig:
            continue
        # 前後接上題號與選項字母，短選項才有片段可比
        seq = [('q', s)] + [('ABCDE'[i], x) for i, x in enumerate(o[:5])]
        both = [''.join(x for _, x in seq), s + ''.join(k + x for k, x in seq[1:])]
        for k, x in seq:
            if len(x) < G:
                continue
            for i, j in gaps(x, src):
                bank.append([p, n, k, x[i:j], x[max(0, i - 8):i] + '【' + x[i:j] + '】' + x[j:j + 8], exp, fig])
    full = ''.join(join[1::3])
    bg = grams(join + [full, ''.join(join[0::3])])
    t = T[1]
    starts = []
    last = 0
    for q in qs:
        k = norm(q[1])[:10]
        j = t.find(k, last) if len(k) > 4 else -1
        if j >= 0:
            starts.append((j, q[0]))
            last = j
    pdf = []
    for i, j in gaps(t, bg):
        x = t[i:j]
        if not starts or i < starts[0][0] or re.fullmatch(r'[A-E]{1,4}|\d{1,2}', x) or PAGE.search(t[max(0, i - 12):j + 4]):
            continue
        n = max((s for s in starts if s[0] <= i), default=(0, 0))[1]
        pdf.append([p, n, x, t[max(0, i - 8):i] + '【' + x + '】' + t[j:j + 8]])
    return bank, pdf


def load(pids):
    js = ("global.window={};const fs=require('fs');const w=new Set(process.argv.slice(1));const o={};"
          "for(const f of fs.readdirSync('js/data/exam'))if(!w.size||w.has(f.slice(0,-3)))require(process.cwd()+'/js/data/exam/'+f);"
          "for(const p in window.APP_EXAM_PAPERS)o[p]=window.APP_EXAM_PAPERS[p].qs.map(q=>[q.n,q.q,q.o,q.psg||'',!!q.exp,!!q.needfig,!!q.fig]);"
          "process.stdout.write(JSON.stringify(o))")
    return json.loads(subprocess.run(['node', '-e', js, *pids], cwd=ROOT, check=True, stdout=subprocess.PIPE).stdout)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    Q = load(sys.argv[2:])
    with Pool(8) as ex:
        r = list(ex.imap_unordered(run, Q.items(), chunksize=10))
    out = {'bank': sorted(y for a, _ in r for y in a), 'pdf': sorted(y for _, b in r for y in b)}
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False)
    b = out['bank']
    print(f'{len(Q)} 卷；題庫多出 {len(b)} 處（沒圖的 {sum(not x[6] for x in b)}）、原卷多出 {len(out["pdf"])} 處')
