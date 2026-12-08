#!/usr/bin/env python3
"""全國法規資料庫整包（法律＋命令，每天更新），查條文原文用；0 token。
  python3 tools/law.py 行政訴訟法 8 196        印條文
  python3 tools/law.py --cited < 文字檔        印文字裡引到的條文（「XX法第N條」）
  python3 tools/law.py --refresh               重抓（平常超過 7 天自動重抓）
資料放 ~/.cache/kaohero/law/。來源 https://law.moj.gov.tw/api/Ch/{Law,Order}/JSON"""
import json, os, re, sys, time, urllib.request, zipfile, pickle
D = os.path.expanduser('~/.cache/kaohero/law'); P = D + '/laws.pkl'
CN = {c: i for i, c in enumerate('〇一二三四五六七八九')}

def refresh():
    os.makedirs(D, exist_ok=True); out = {}
    for n in ('Law', 'Order'):
        z = f'{D}/Ch{n}.zip'
        req = urllib.request.Request(f'https://law.moj.gov.tw/api/Ch/{n}/JSON', headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=180) as r, open(z + '.tmp', 'wb') as f: f.write(r.read())
        os.replace(z + '.tmp', z)
        j = json.loads(zipfile.ZipFile(z).read(f'Ch{n}.json').decode('utf-8-sig'))
        for L in j['Laws']:
            arts = {}
            for a in L['LawArticles']:
                m = re.match(r'第\s*([\d-]+)\s*條', a['ArticleNo'])
                if m: arts[m[1]] = a['ArticleContent'].replace('\r\n', '\n').strip()
            out[L['LawName']] = dict(date=L['LawModifiedDate'], url=L['LawURL'], drop=L.get('LawAbandonNote', ''),
                                     hist=L.get('LawHistories', ''), arts=arts)
    if len(out) < 5000: sys.exit(f'法規只有 {len(out)} 部，不像完整資料，沒換掉舊檔')
    pickle.dump(out, open(P + '.tmp', 'wb')); os.replace(P + '.tmp', P)
    return out

def load():
    if not os.path.exists(P) or time.time() - os.path.getmtime(P) > 7 * 86400:
        try: return refresh()
        except Exception as e:
            if not os.path.exists(P): raise
            print(f'⚠ 重抓失敗，沿用舊檔：{e}', file=sys.stderr)
    return pickle.load(open(P, 'rb'))

def cited(text, laws):
    """文字裡的（法規名, 條號）。「同法第 N 條」「、第 N 條」沿用前一部。"""
    out, cur = [], None
    for m in re.finditer(r'([一-鿿（）]{0,40}?)第\s*(\d+)\s*條(?:\s*之\s*(\d+))?', text):
        pre = m[1]
        hit = next((pre[i:] for i in range(len(pre)) if pre[i:] in laws), None)
        if hit: cur = hit
        elif re.search(r'(法|條例|細則|規則|辦法|憲法|準則)$', pre) and not re.search(r'(同法|本法|該法)$', pre): cur = None
        if not cur: continue
        k = (cur, m[2] + ('-' + m[3] if m[3] else ''))
        if k not in out: out.append(k)
    return out

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--refresh']: print(len(refresh()), '部'); sys.exit()
    laws = load()
    ks = cited(sys.stdin.read(), laws) if a[:1] == ['--cited'] else [(a[0], n) for n in a[1:]]
    for n, k in ks:
        L = laws.get(n)
        print(f'【{n} 第 {k} 條】（{L["date"] if L else "查無此法"}）\n' + ((L or {'arts': {}})['arts'].get(k, '查無此條')) + '\n')
