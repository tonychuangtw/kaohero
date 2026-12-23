#!/usr/bin/env python3
"""大法官解釋原文（憲法法庭網站），詳解複查附給模型對（抽驗第 98 份：釋字 613 理由書寫「停止其職務」，詳解寫成「免職」）。
用法：python3 tools/jud.py 613 [585 …]   印解釋文與理由書；沒抓過的先抓，存 ~/.cache/kaohero/jud/<號>.json
     python3 tools/jud.py --all           把題庫詳解引到的號數全部抓齊（同時 4 個，約 2 分）
程式內：jud.get(613) → {'n','date','wen','li':[段…]}，抓不到回 None；jud.cited(文字) → [號…]"""
import concurrent.futures, glob, html, json, os, re, subprocess, sys
D = os.path.expanduser('~/.cache/kaohero/jud')
def cited(t):
    """「釋字第 443、585 號」「釋字第 443 號、第 585 號」都要認得"""
    out = []
    for m in re.finditer(r'釋字((?:[\s、，,及與和暨第號]*\d{1,3}(?!\d))+)', t): out += [int(x) for x in re.findall(r'\d+', m[1]) if 0 < int(x) <= 813]
    return list(dict.fromkeys(out))
def parse(b, n):
    t = html.unescape(re.sub(r'<[^>]+>', '\n', re.sub(r'<(script|style)[\s\S]*?</\1>', '', b)))
    t = re.sub(r'\n+', '\n', re.sub(r'[ \t\r\u3000\xa0]+', '', t)); i = t.find('解釋字號\n')
    if i < 0 or not re.match(rf'釋字第{n}號', t[i + 5:]): return None        # 編號對不上就當沒抓到，不要附錯號
    t = t[i:]; dt = re.search(r'中華民國\d+年\d+月\d+日', t); a = t.find('\n解釋文\n'); r = t.find('\n理由書\n')
    if a < 0: return None
    end = min([x for x in (t.find(k, a) for k in ('\n意見書', '\n相關法令', '\n聲請書', '\n事實摘要', '\n附件')) if x > 0 and x > r] or [len(t)])
    ps = lambda x: [p for p in x.split('\n') if len(p) > 12]
    return {'n': n, 'date': dt[0] if dt else '', 'wen': '\n'.join(ps(t[a + 5:r if r > 0 else end])), 'li': ps(t[r + 5:end]) if r > 0 else []}
def get(n, net=True):
    f = f'{D}/{n}.json'
    if os.path.exists(f): return json.load(open(f, encoding='utf-8'))
    if not net: return None
    r = subprocess.run(['curl', '-s', '-m', '40', '--retry', '2', f'https://cons.judicial.gov.tw/docdata.aspx?fid=100&id={310181 + n}'], capture_output=True, stdin=subprocess.DEVNULL)
    d = parse(r.stdout.decode('utf-8', 'ignore'), n)
    if d and d['wen']:
        os.makedirs(D, exist_ok=True); tmp = f'{f}.{os.getpid()}'
        with open(tmp, 'w', encoding='utf-8') as o: json.dump(d, o, ensure_ascii=False)
        os.replace(tmp, f); return d
    return None
if __name__ == '__main__':
    a = sys.argv[1:]
    if a == ['--all']:
        os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
        ns = sorted({n for f in glob.glob('js/data/exam/*.js') for n in cited(open(f, encoding='utf-8').read())})
        with concurrent.futures.ThreadPoolExecutor(4) as ex: r = list(ex.map(get, ns))
        print(f'{len(ns)} 號，抓到 {sum(map(bool, r))}；沒抓到：', [n for n, x in zip(ns, r) if not x])
    elif not a: sys.exit(__doc__)
    for n in ([] if a == ['--all'] else map(int, a)):
        d = get(n); print(f'【釋字第 {n} 號】{d["date"]}\n{d["wen"]}\n--- 理由書 ---\n' + '\n'.join(d['li']) if d else f'釋字第 {n} 號抓不到')
