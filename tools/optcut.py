#!/usr/bin/env python3
"""選項切點錯位：原卷的 (A)～(D) 是小圖時，轉檔只能靠折行猜選項從哪裡開始，長選項會被切成兩半、短的黏在一起。
這支用小圖的位置重新切。四個選項合起來的字必須與題庫完全相同、只是切點不同，才列進修正清單（不會改到字）。
  ~/.venvs/pdf/bin/python tools/optcut.py out.json [pid…]     → {pid:{題號:[A,B,C,D]}}，空白照題庫
  node tools/set-optcut.js out.json [--write]                 → 寫回；有舊詳解的題會列出來，要人看
"""
import sys, json, re, os, glob, collections, subprocess, multiprocessing as mp
sys.path.insert(0, 'tools')
import pymupdf as f
from clean_compat import fix
PP = json.load(open('tools/pid-pdf.json'))
norm = lambda s: re.sub(r'\s+', '', fix(s))

def segs(pdf):
    d = f.open(pdf); pages = []; size = collections.Counter()
    for P in d:
        im = [f.Rect(i['bbox']) for i in P.get_image_info()]
        im = [b for b in im if 6 < b.width < 40 and 6 < b.height < 20]
        for b in im: size[(round(b.width / 2), round(b.height / 2))] += 1
        pages.append((P, im))
    ok = {k for k, v in size.items() if v >= 12}
    if not ok: return []
    out = []; cur = None
    for P, im in pages:
        mk = [b for b in im if (round(b.width / 2), round(b.height / 2)) in ok]
        left = min([b.x0 for b in mk], default=0)
        ch = []
        for bl in P.get_text('rawdict', flags=f.TEXTFLAGS_RAWDICT & ~f.TEXT_PRESERVE_IMAGES)['blocks']:
            for l in bl.get('lines', []):
                for s in l['spans']:
                    for c in s['chars']:
                        if c['c'].strip(): ch.append((c['origin'][1], c['bbox'][0], c['c']))
        ch.sort(); rows = []
        for y, x, c in ch:
            if rows and abs(y - rows[-1][0]) < 5: rows[-1][1].append((x, c))
            else: rows.append([y, [(x, c)]])
        for y, r in rows:
            r.sort()
            ms = sorted(b.x0 for b in mk if b.y0 - 1 < y - 4 < b.y1 + 1)
            t = ''.join(c for _, c in r)
            if not ms and (re.match(r'(代號|頁次|類科|等別|全一)', t) or re.fullmatch(r'[\d－\-—]+', t) and y < 110): continue
            if not ms and r[0][0] < left - 4: cur = None      # 下一題題幹
            i = 0
            for x, c in r:
                while i < len(ms) and x >= ms[i] + 4:
                    cur = ['']; out.append(cur); i += 1
                if cur is not None: cur[0] += c
    return [norm(s[0]) for s in out]

def recut(opts, want):
    """照 want 的字數重新切題庫文字，保留題庫原本的空白"""
    s = '\x00'.join(opts); o = []; i = 0
    for w in want:
        n = 0; b = ''
        while n < len(w):
            c = s[i]; i += 1
            if c == '\x00': continue
            b += c
            if c.strip(): n += 1
        o.append(b.strip())
    return o

def job(a):
    pid, qs = a
    p = PP.get(pid)
    pdf = p and f'{p[0]}/pdf/{p[1]}_q.pdf'
    if not pdf or not os.path.exists(pdf): return pid, {}
    try: S = segs(pdf)
    except Exception as e: return pid, {'err': str(e)}
    idx = {}
    for i in range(len(S) - 3): idx.setdefault(''.join(S[i:i + 4]), S[i:i + 4])
    r = {}
    for q in qs:
        if len(q['o']) != 4 or not all(q['o']): continue
        o = [norm(x) for x in q['o']]; w = idx.get(''.join(o))
        if w and w != o and all(w) and sum(map(len, w)) == sum(len(re.sub(r'\s', '', x)) for x in q['o']):
            r[q['n']] = recut(q['o'], w)
    return pid, r

if __name__ == '__main__':
    want = sys.argv[2:]
    js = "const fs=require('fs');global.window={};const r=[];for(const f of fs.readdirSync('js/data/exam')){const p=f.slice(0,-3);const w=%s;if(w.length&&!w.includes(p))continue;require(process.cwd()+'/js/data/exam/'+f);r.push([p,window.APP_EXAM_PAPERS[p].qs.map(q=>({n:q.n,o:q.o}))])}process.stdout.write(JSON.stringify(r))" % json.dumps(want)
    bank = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    out = {}
    with mp.get_context('forkserver').Pool(6) as pool:
        for pid, r in pool.imap_unordered(job, bank, chunksize=8):
            if 'err' in r: print(pid, r['err'])
            elif r: out[pid] = r
    json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
    print(len(out), '卷', sum(map(len, out.values())), '題')
