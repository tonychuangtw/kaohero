#!/usr/bin/env python3
"""law-review.py — 逐題核對「引的法條修過」的題（0 token 的部分）。
用法：
  python3 tools/law-review.py --week            這週要上架的卷（release-next.js --law --week）
  python3 tools/law-review.py --year 113        待上架 113 年以後的卷
  python3 tools/law-review.py pid…              指定卷
  python3 tools/law-review.py --live [--art '考績法 12'] [--count]
    站上標「詳解待複核」的題（js/data/noexp.js 的 lawrev）；--art 只看引到那條的題（同一條一次核完再批次 --ok）；
    --count 只印每條法條幾題（多到少），挑先核哪條用。
    印出每題的題目、選項、正解、詳解（或勘誤），以及引到的條文改了哪幾句（舊／新）。
  python3 tools/law-review.py --ok 'pid#n' … [--fixed] [--why 說明]
    記進 tools/law-checked.json：看過、詳解仍對（或已改好 --fixed）。release-next.js 的修法提示與題目頁的「詳解待複核」都會排除這些題。
寫於 2026-12-09（Tony TG 1929：待上架的修法題暫停寫作期間先核對）。"""
import json, os, re, subprocess, sys, time, difflib
sys.path.insert(0, os.path.dirname(__file__)); import law
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
OK = 'tools/law-checked.json'
KEY = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)+#\d+')
def qtext(src, n):
    js = "global.window={};eval(require('fs').readFileSync(0,'utf8'));const p=Object.values(window.APP_EXAM_PAPERS)[0];const q=p.qs.find(q=>q.n==%d)||{};console.log(JSON.stringify([q.exp||'',q.note||'']))" % n
    return subprocess.run(['node', '-e', js], input=src, capture_output=True, text=True).stdout
def changed(k):
    """這題的詳解／勘誤跟 48 小時前（工作目錄含未提交的改動）比有沒有不同。"""
    pid, n = k.split('#'); f = f'js/data/exam/{pid}.js'
    if not os.path.exists(f): return False
    revs = subprocess.run(['git', 'log', '--format=%H', '--since=48.hours', '--', f], capture_output=True, text=True).stdout.split()
    base = (revs[-1] + '^') if revs else 'HEAD'
    old = subprocess.run(['git', 'show', f'{base}:{f}'], capture_output=True, text=True).stdout
    return bool(old) and qtext(old, int(n)) != qtext(open(f).read(), int(n))
def tw(): return time.strftime('%Y-%m-%d', time.gmtime(time.time() + 8 * 3600))
def sents(t): return [x for x in re.split(r'(?<=[。；：])|\n', t or '') if x.strip()]
def diff(old, new):
    a, b = sents(old), sents(new); out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == 'equal': continue
        if i2 > i1: out.append('  舊：' + ''.join(a[i1:i2]))
        if j2 > j1: out.append('  新：' + ''.join(b[j1:j2]))
    return out or ['  （只有標點或空白不同）']
STOCK = re.compile(r'（[^（）]*不在影響清單[^（）]*）|現行條文|逐題|核過|核對|對過|看過|已?照新法|改寫|或?補?修法提示|新舊|條文|詳解|答案|在?現行法下|仍然?|成立|不受影響|與本題(考點)?無關|[一-龥]{1,20}(法|條例|辦法|規則|細則|標準)|第|條|\d+(-\d+)?|[\s，。、：；（）()/對]')
def gist(t): return STOCK.sub('', t)
def main():
    a = sys.argv[1:]
    if a[:1] == ['--ok']:
        # 2026-12-12 夜檢 12/11：舊版把「含 # 的參數」都當題號，--why 裡有 pid#n 時整段說明被記成一筆（8 筆壞資料）；
        # 也曾把整批題都標 --fixed（678 筆，實際有改的約 360）。改用 argparse 檢查題號格式，--fixed 只收真的改過詳解／勘誤的題。
        import argparse
        ap = argparse.ArgumentParser(prog='law-review.py --ok')
        ap.add_argument('keys', nargs='+'); ap.add_argument('--fixed', action='store_true'); ap.add_argument('--why', required=True)
        o = ap.parse_args(a[1:])
        bad = [k for k in o.keys if not KEY.fullmatch(k)]
        if bad: sys.exit('題號格式要是 pid#n（例 cus-112-1-cusb006#30），這些不是：' + '、'.join(x[:40] for x in bad))
        # 12/10 夜檢抽查：舊的 166 筆只有套用句，抽 20 題錯 2 題（法院組織法 90→91 錄音錄影）。以後每筆都要寫條文要點
        if len(o.why) < 8: sys.exit('--why 必填：寫這題對到的條文要點（例：「91 條已刪審判長許可錄音，(A) 改寫」），至少 8 個字')
        # 2027-01-02 夜檢：165 筆寫「○○法 15 現行條文核過，已照新法改寫或補修法提示」，看不出對了什麼。拿掉套話、法規名、條號後要還有內容
        if len(gist(o.why)) < 7: sys.exit('--why 只有套話，要寫條文改了什麼、這題哪裡受影響（例：「15 條產檢假 5 日改 7 日，(B) 改寫」）')
        if o.fixed:
            same = [k for k in o.keys if not changed(k)]
            if same: sys.exit('--fixed 只給這兩天真的改了詳解或勘誤的題；這些沒改（改記 ok 就不要帶 --fixed）：' + '、'.join(same))
        C = json.load(open(OK)) if os.path.exists(OK) else {}
        for k in o.keys: C[k] = dict(d=tw(), r='fixed' if o.fixed else 'ok', why=o.why)
        json.dump(dict(sorted(C.items())), open(OK, 'w'), ensure_ascii=False, indent=0); return print('記了', len(o.keys), '題，累計', len(C))
    art = a[a.index('--art') + 1] if '--art' in a else None
    live = None
    if '--live' in a:
        nx = re.search(r'window\.APP_NOEXP = (.*);\s*$', open('js/data/noexp.js').read(), re.S)
        lr = json.loads(nx.group(1)).get('lawrev', {}); live = {(p, int(n)): v for p, t in lr.items() for n, v in t.items()}
        a = sorted({p for p, _ in live})
        if '--count' in a or '--count' in sys.argv:
            cnt = {}
            for v in live.values():
                for k in v.split('、'): cnt[k] = cnt.get(k, 0) + 1
            for k, c in sorted(cnt.items(), key=lambda kv: -kv[1]): print(f'{c:4d}  {k}')
            return print(f'站上待複核 {len(live)} 題', file=sys.stderr)
    a = [x for x in a if x not in ('--art', art, '--live', '--count')]
    H = json.loads(subprocess.run(['node', 'tools/release-next.js', '--law', '--json'] + a, capture_output=True, text=True, check=True).stdout)
    if live is not None: H = [h for h in H if (h['pid'], h['n']) in live]
    I = [x for x in json.load(open('tools/law-impact.json')) if not x.get('done') and x.get('state', 'on') in ('on', 'ask') and x['what'] != 'renamed']
    L = law.load(); want = {(h['pid'], h['n']) for h in H}; arts = {}
    for x in I:
        for q in x['qs']:
            if (q[0], q[1]) in want: arts.setdefault((q[0], q[1]), []).append(x)
    if art: H = [h for h in H if any(f"{x['law']} {x['art'] or '整部'}" == art for x in arts.get((h['pid'], h['n']), []))]
    js = "global.window={};const P=JSON.parse(process.argv[1]),o={};for(const p of P){require(process.cwd()+'/js/data/exam/'+p+'.js');o[p]=window.APP_EXAM_PAPERS[p]}console.log(JSON.stringify(o))"
    E = json.loads(subprocess.run(['node', '-e', js, json.dumps(sorted({h['pid'] for h in H}))], capture_output=True, text=True, check=True).stdout)
    for h in H:
        q = next(q for q in E[h['pid']]['qs'] if q['n'] == h['n'])
        print(f"\n===== {h['pid']}#{h['n']}{'  ★內文提到改動處' if h['hit'] else ''}  {E[h['pid']]['title']}")
        if q.get('psg'): print('【文章】' + q['psg'][:400])
        print('題：' + q['q']); [print(f"  {'ABCD'[i]}) {o}") for i, o in enumerate(q['o'])]; print('  答：' + 'ABCD'[q['a']])
        print('詳解：' + (q.get('exp') or '') + ('\n勘誤：' + q['note'] if q.get('note') else ''))
        for x in arts.get((h['pid'], h['n']), []):
            print(f"-- {x['law']} {x['art'] or '整部'}（施行 {x.get('eff') or x['date']}）")
            if x['art']: print('\n'.join(diff(x.get('old', ''), L.get(x['law'], {}).get('arts', {}).get(x['art'], ''))))
    print(f'\n共 {len(H)} 題', file=sys.stderr)
main()
