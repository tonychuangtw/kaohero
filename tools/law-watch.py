#!/usr/bin/env python3
"""修法影響清單（2026-12-08 Tony #WWXO「A」）：哪些條文改了、哪些勘誤與詳解引到它。純腳本 0 token。
  python3 tools/law-watch.py                  每月跑：重抓法規，跟上次存的條文逐字比，有變的加進清單、更新基準與案子頁
  python3 tools/law-watch.py --dry            只印，不寫檔
  python3 tools/law-watch.py --since 20250101 用修法沿革找這天以後修過的條文（第一次建清單用）
  python3 tools/law-watch.py --ref            替還沒有 q.ref 的勘誤補上依據的法條（會改題庫，要拿 commit 鎖）
  python3 tools/law-watch.py --show 民法 1223 印這一條的新舊條文與引到它的題
  python3 tools/law-watch.py --old            替清單補舊條文（抓全國法規資料庫的歷史版），新舊一樣的劃掉，挑出內文真的提到改動處的題
  python3 tools/law-watch.py --essay          掃申論參考架構引的條號，列出現行法沒有、已廢止、或內容已修（law-impact.json 已施行且寫到改動處）的；看過不用改的記在 tools/law-essay-ok.json，不再列
  python3 tools/law-watch.py --done 民法 1223 看過、該改的題改完，從清單劃掉（後面可接一句結果；只記法規名的寫「整部」）
檔案：tools/law-impact.json 清單；tools/law-base.json.gz 上次的條文。
q.ref 是字串陣列：「民法 1223」＝那一條，「民法」＝整部（任何一條改都算），不在全國法規資料庫的（公報、手冊、國際公約）只記名稱、比不了。
每筆的 state：on＝已施行、off＝還沒施行（eff 是施行日，到期自動移進待看）、ask＝施行日看不出來要人工看、low＝勘誤是施行後才寫的，低優先。
hit：內文真的提到改動處的題（字面比對，會漏會多，只用來排先後）。改名的法規 what=renamed，在 law.ALIAS 補「舊名: 新名」後自動接上、劃掉。
⚠ 列出來的是「可能過時」：條文改了字不代表答案變。詳解只看寫了條號的；沒寫條號的詳解比不到。"""
import collections, gzip, hashlib, json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import law
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
IMPACT, BASE, WROTE = 'tools/law-impact.json', 'tools/law-base.json.gz', 'tools/note-dates.json'
PAGE = os.environ.get('LAW_PAGE', os.path.expanduser('~/TelegramClaude/plans/kaohero/data-quality.md'))
DUMP = r'''global.window={};const fs=require('fs');for(const f of fs.readdirSync('js/data/exam'))if(f.endsWith('.js'))require(process.cwd()+'/js/data/exam/'+f);
const up=(()=>{try{require(process.cwd()+'/js/data/exams.js');return new Set(window.APP_EXAMS.map(e=>e.id))}catch(e){return new Set()}})();
const o=[];for(const [pid,p] of Object.entries(window.APP_EXAM_PAPERS))for(const q of p.qs)if(q.note||/第\s*\d[^條\n]{0,40}條/.test(q.exp||''))
o.push({pid,n:q.n,up:up.has(pid),note:q.note||'',exp:q.note?'':q.exp,ref:q.ref||null,checked:q.checked||'',q:q.q+'\n'+q.o.join('\n')});process.stdout.write(JSON.stringify(o))'''
HAND = {  # 勘誤內文沒寫出法規名，人工對的
 'acc-108-1-k004#14': ['所得基本稅額條例 12'], 'acc-108-1-k004#21': ['營利事業所得稅查核準則 88'], 'chu-104-1-e028#33': ['運輸事故調查法'],
 'gao-108-1-g021#2': ['民法 180'], 'loc-111-1-c010#10': ['優生保健法 9'], 'pol-102-1-b004#8': ['公務人員保障法 25', '公務人員保障法 77'],
 'pol-102-1-c003#44': ['行政訴訟法 3-1'], 'rai-102-1-raic004#2': ['智慧財產及商業法院組織法'], 'rai-105-1-raib003#30': ['行政訴訟法 306'],
 'rai-105-1-raic010#34': ['交通部民用航空局各航空站組織準則'], 'rai-107-1-raib003#42': ['行政訴訟法 3-1'], 'rai-107-1-raic021#45': ['政府採購法 47'],
 'rai-108-1-raic021#1': ['政府採購法 13', '政府採購法 47'], 'rea-103-1-r002#16': ['平均地權條例 47'], 'rea-103-1-r003#10': ['平均地權條例 47'],
 'rea-106-1-r003#6': ['平均地權條例 47'], 'rea-106-1-r002#31': ['所得稅法 14-4'], 'rea-114-1-r004#20': ['民法 1030-1']}
OTHER = [(r'政府會計準則公報|[第]?[一二三四五六七八九]號公報|舊制.{0,40}(分錄|科目|帳|處理)|歲[出入](保留|預算)數|長期負債帳|資本資產', '政府會計準則公報'), (r'國有公用財產管理手冊', '國有公用財產管理手冊'),
         (r'辦公處所管理手冊', '辦公處所管理手冊'), (r'MARPOL|含硫量', 'MARPOL 公約'), (r'\b(IFRS|IAS)\b|國際會計準則', '國際財務報導準則'), (r'釋字第', '司法院解釋')]

def questions(): return json.loads(subprocess.run(['node', '-e', DUMP], capture_output=True, text=True, check=True).stdout)
def norm(t): return re.sub(r'\s', '', t)
def key(a): return tuple(int(x) for x in a.split('-')) if a else (0,)
def tw(fmt='%Y-%m-%d'): return time.strftime(fmt, time.gmtime(time.time() + 8 * 3600))

def names_rx(L):
    ns = [k for k in L if len(k) >= 4 and not L[k]['drop']] + ['民法', '刑法', '公司法', '會計法', '預算法', '審計法', '決算法', '鐵路法', '公路法', '土地法'] + [a for a in law.ALIAS if len(a) >= 3]
    return re.compile('|'.join(map(re.escape, sorted(set(ns), key=len, reverse=True))))

def guess(q, L, rx):
    """勘誤依據：內文的條號 → 內文的法規名 → 已知的非法規依據 → 題目裡的條號或法規名"""
    k = f"{q['pid']}#{q['n']}"
    if k in HAND: return HAND[k]
    def arts(t): return [f'{a} {b}' for a, b in law.cited(t, L) if b in L[a]['arts']]
    def names(t): return list(dict.fromkeys(law.ALIAS.get(x, x) for x in rx.findall(t)))
    a = arts(q['note']); have = {x.split(' ')[0] for x in a}
    out = a + [x for x in names(q['note']) if x not in have]
    if not out: out = [n for r, n in OTHER if re.search(r, q['note'])]
    if not out and re.search(r'修正|現行|舊法|舊規定|修法|廢止', q['note']): out = arts(q['q']) or names(q['q'])
    return out

D8 = r'([○〇零一二三四五六七八九十百]+)年([一二三四五六七八九十]+)月([一二三四五六七八九十]*)日'
def ymd(y, m, d): return (cn(y) + 1911) * 10000 + cn(m) * 100 + (cn(d) or 1)
def later(d, n, unit):
    m = d // 100 % 100 - 1 + (n if unit == '個月' else n * 12); return (d // 10000 + m // 12) * 10000 + (m % 12 + 1) * 100 + d % 100
def nums(t, arts):
    out = set()
    for g in re.findall(r'第([\d、～,，及-]+)條', t):
        for x in re.split(r'[、,，及]', g):
            e = [y for y in x.split('～') if re.fullmatch(r'\d+(-\d+)?', y)]
            out |= {a for a in arts if key(e[0]) <= key(a) <= key(e[1])} if len(e) == 2 else set(e)
    return out

def notes(note): return [x for x in re.split(r'(?:^|(?<=。))\d+\.', re.sub(r'\s', '', note or '')) if x]     # 施行註記一則一則拆開
def dated(it): return list(re.finditer(D8 + r'(?=(?:會同|令)?(?:發布)?(?:修正|增訂|制定|訂定|刪除))', it))

def effective(note, art, date, arts=(), L=None, last=False):
    """施行註記 → (施行日, 備註)。註記沒提到這次修正＝修正日就施行；看不出來回 (0, 原文)
    12/10 補兩種寫法：「自 X 年 X 月 X 日修正發布後三年施行」（食品良好衛生規範準則）、
    「自…修正公布之某法第五章施行之日施行」（法庭席位布置規則，去查那部法的施行註記；L 沒給就照舊回 0）
    同一條分幾段施行（道交條例 35：第 1～5 項 10/31、第 6 項 12/31）：平常回最早那段，備註寫還有哪天；last=True 回最晚那段（12/23）"""
    t = re.sub(r'\s', '', note or '')
    t = re.sub(rf'自{D8}修正(公布|發布)後', r'自\4後', t)
    if L is not None:
        def link(m):
            o = re.sub(r'\s', '', L.get(m[2], {}).get('eff', '') or '')
            r = re.search(rf'第{m[3]}章[^。]*?自{D8}施行', o)
            return f'自{r[1]}年{r[2]}月{r[3]}日施行' if r else m[0]
        t = re.sub(r'自([^，；。]*?)修正公布之([^，；。]{2,20}?法)第([一二三四五六七八九十]+)章施行之日施行', link, t)
    for it in notes(t):
        ds = [m for m in dated(it) if ymd(*m.groups()) == date]
        if not ds: continue
        b = re.sub(r'依第[\d-]+條(第\d+項)?規定[：:，]?', '', it[ds[0].end():]); early = '；可自願提前適用' if '自願' in b else ''
        rest, mine, pos, lastns, segs = None, None, 0, None, []
        for m in re.finditer(rf'自{D8}起?施行|施行期間，?自{D8}起|自(?:公布|發布)(?:日|生效日)?後?([一二三四五六七八九十]+)(個月|年)後?施行|自(?:公布|發布)(?:生效)?日(?:起?施行|起)|(?:施行日期，?)?由[^，；。]{{2,12}}定之', b):
            g = m.groups(); sc = b[pos:m.start()]; pos = m.end()
            d = ymd(*g[:3]) if g[0] else ymd(*g[3:6]) if g[3] else later(date, cn(g[6]), g[7]) if g[6] else date if m[0].startswith('自') else 0
            ns = nums(sc, arts)
            own = art in ns
            if not ns and lastns and not re.search(r'其餘|餘條文', sc): ns = lastns     # 「；前者以外之…」接著講同一批條文（食品良好衛生規範準則）
            lastns = ns
            if art in ns and not (re.search(r'其餘|餘條文', sc) and mine is not None):
                part = re.search(rf'第{re.escape(art)}條(第[^條]{{0,12}}[項款目]|附表|.{{0,4}}部分)', sc)
                if own and part: segs.append(d)
                mine = (d, '只有部分項款' if part else '') if mine is None or d > mine[0] > 0 or not d else mine
            elif not ns or re.search(r'外，?$|其餘', sc): rest = d
        if not last and mine is not None and len(set(segs)) > 1 and any(segs):
            mine = (min(x for x in segs if x), '只有部分項款先施行，其餘' + '、'.join(str(x) if x else '施行日另定' for x in sorted(set(segs), key=lambda x: x or 99999999)[1:]))
        got = mine if mine is not None else (rest, '') if rest is not None else (date, '') if pos else (0, it[:80])
        return (got[0], (got[1] or ('' if got[0] else it[:80])) + early)
    return date, ''

def state(I, L, wrote, today=None):
    """每次重算每筆的施行狀態；回這次由未施行變成已施行的"""
    today = int(today or tw('%Y%m%d')); due = []
    for x in I:
        if x.get('done') or x['what'] == 'renamed': continue
        l = L.get(x['law'], dict(eff='', arts={})); was = x.get('state')
        es = [effective(l.get('eff'), k, x['date'], l['arts'], L) for k in ([x['art']] if x['art'] else x.get('arts') or [''])]
        on = [d for d, _ in es if d and d <= today]; off = [d for d, _ in es if d > today]
        on += [int(d) for _, w in es if on for d in re.findall(r'\d{8}', w.partition('先施行')[2]) if int(d) <= today]      # 分段施行：生效日算到已施行的最後一段
        x['eff'] = max(on) if on else min(off) if off else 0; x['why'] = next((w for _, w in es if w), '')
        x['state'] = 'on' if on else 'off' if off else 'ask'
        if x['state'] == 'on' and all(q[2] == 'note' and wrote.get(f'{q[0]}#{q[1]}', 0) > x['eff'] for q in x['qs']): x['state'] = 'low'
        if not x['why']: del x['why']
        later = [int(d) for d in re.findall(r'\d{8}', x.get('why', '').partition('先施行')[2])]     # 分段施行的，後面那段到期也要再提醒一次
        nxt = min((d for d in later if d > today), default=0); hit = x.get('later') and x['later'] <= today
        x.pop('later', None)
        if nxt: x['later'] = nxt
        if was == 'off' and x['state'] != 'off' or hit: due.append(x)
    return due

def digits(t): return re.sub(r'[〇○零一二三四五六七八九十百]+', lambda m: str(cn(m[0])), norm(t))
def changed(old, new):
    """新舊條文不同的句子 → 4 字片段（兩版都有的片段不算）"""
    a, b = ([c for c in re.split(r'[，。；：、（）]', digits(t)) if c] for t in (old, new))
    g = lambda cs: {c[i:i + 4] for c in cs for i in range(max(1, len(c) - 3)) if len(c) > 1}
    same = g(set(a) & set(b)); return (g(set(a) - set(b)) ^ g(set(b) - set(a))) - same

def cites(Q, L):
    """(法規, 條號或 '') → 引到的題"""
    c = collections.defaultdict(list)
    for q in Q:
        ks = [tuple((r.split(' ') + [''])[:2]) for r in q['ref'] or []] if q['note'] else law.cited(q['exp'], L)
        for k in ks:
            k = (law.ALIAS.get(k[0], k[0]), k[1])
            if k[0] in L: c[k].append([q['pid'], q['n'], 'note' if q['note'] else 'exp', int(q['up'])])
    return c

def cn(s):
    t = c = 0
    for ch in s:
        if ch in '○〇零': c = 0
        elif ch == '百': t += (c or 1) * 100; c = 0
        elif ch == '十': t += (c or 1) * 10; c = 0
        else: c = '一二三四五六七八九'.index(ch) + 1
    return t + c

def amended(hist, since, arts):
    """沿革裡 since 以後修正或刪除的條號 → 最近一次日期；全文修正＝全部條文。只增訂的不算（沒有舊條文）"""
    h, out = re.sub(r'\s', '', hist), {}
    for m in re.finditer(r'中華民國([○〇零一二三四五六七八九十百]+)年([一二三四五六七八九十]+)月([一二三四五六七八九十]+)日(.*?)(?=中華民國[○〇零一二三四五六七八九十百]+年|$)', h):
        d = (cn(m[1]) + 1911) * 10000 + cn(m[2]) * 100 + cn(m[3])
        if d < since: continue
        body = re.split(r'；除第|；並自|；施行|；自', m[4])[0]
        for part in re.split(r'；', body):
            if not re.search(r'修正|刪除', part) or re.search(r'^(並)?增訂', part): continue
            if '全文' in part: out.update({a: d for a in arts}); continue
            for g in re.findall(r'第([\d、～,，及-]+)條', part):
                for x in re.split(r'[、,，及]', g):
                    e = [y for y in x.split('～') if re.fullmatch(r'\d+(-\d+)?', y)]
                    if len(e) == 2: out.update({a: d for a in arts if key(e[0]) <= key(a) <= key(e[1])})
                    elif e: out[e[0]] = d
    return out

def load_json(p, d): return json.load(open(p)) if os.path.exists(p) else d
def save_impact(I): json.dump(I, open(IMPACT, 'w'), ensure_ascii=False, indent=1)

def page(I):
    if not os.path.exists(PAGE): return print('找不到案子頁，沒更新', PAGE)
    # 逐題核對過的（law-review.py --ok）不算待看，判斷跟 law-pending.js 一樣；整條的題都核完就不列（2026-12-15 夜檢：表沒扣，考績法 12 一直列 80 題）
    js = "const LP=require('./tools/law-pending'),{I,C}=LP.load('.');console.log(JSON.stringify(I.map(x=>LP.isVoid(x)?null:x.qs.filter(q=>LP.checked(C,q[0]+'#'+q[1],x)).map(q=>q[0]+'#'+q[1]))))"
    raw = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    I, ck = [x for x, v in zip(I, raw) if v is not None], [set(v) for v in raw if v is not None]     # null＝修正已被宣告失效（憲法訴訟法 30），不列
    nck = len(set().union(*ck)) if ck else 0; I = [dict(x, qs=[q for q in x['qs'] if f'{q[0]}#{q[1]}' not in c], hit=[h for h in x.get('hit', []) if h not in c]) for x, c in zip(I, ck)]
    allok = sum(not x['qs'] and not x.get('done') and x['what'] != 'renamed' for x in I); I = [x for x in I if x['qs'] or x.get('done') or x['what'] == 'renamed']
    up = lambda x: len({(q[0], q[1]) for q in x['qs'] if q[3]}); hit = lambda x: len(x.get('hit', [])); uh = lambda x: len(set(x.get('hit', [])) & {f'{q[0]}#{q[1]}' for q in x['qs'] if q[3]})
    al = [x for x in I if not x.get('done')]; st = lambda *k: [x for x in al if x.get('state', 'on') in k and x['what'] != 'renamed']
    op = sorted(st('on', 'ask'), key=lambda x: (not x['art'], -uh(x), -up(x), -hit(x))); off = sorted(st('off'), key=lambda x: x['eff']); low = st('low'); ren = [x for x in al if x['what'] == 'renamed']
    n = lambda xs, k: len({(q[0], q[1]) for x in xs for q in x['qs'] if q[2] == k}); d = lambda v: f'{v}'[:4] + '-' + f'{v}'[4:6] + '-' + f'{v}'[6:] if v else '待人工看'
    hs = len({h for x in op for h in x.get('hit', [])})
    t = [f"{tw('%m/%d')} 待看 {len(op)} 條（其中 {len(st('ask'))} 條施行日要人工查）：勘誤提醒 {n(op, 'note')} 題、詳解 {n(op, 'exp'):,} 題引到，其中 {hs} 題的內文真的提到改動的地方，先看這些。整條看完 {len(I) - len(al) + allok} 條；另外逐題核對過的 {nck} 題已扣掉。", '',
         '依「提到改動處且已上架」的題數排。', '', '| 法規 | 條 | 施行日 | 提到改動處：已上架 | 提到改動處：全部 | 引到的題：已上架 | 引到的題：全部 |', '|---|---|---|---:|---:|---:|---:|']
    for x in op[:30]: t.append(f"| {x['law']} | {x['art'] or '整部'}{'（廢止）' if x['what'] == 'drop' else '（刪除）' if x['what'] == 'gone' else ''} | {d(x.get('eff', x['date']))} | {uh(x)} | {hit(x)} | {up(x)} | {len(x['qs'])} |")
    if len(op) > 30: t.append(f'\n只列前 30 條，其餘 {len(op) - 30} 條在 `tools/law-impact.json`。')
    if off: t += ['', f'還沒施行的 {len(off)} 條，施行前不改，到期自動移進上表：', ''] + [f"- {x['law']} {x['art'] or '整部'}：{d(x['eff'])} 施行，{len(x['qs'])} 題" + (f"（{x['why'].strip('；')}）" if x.get('why') else '') for x in off]
    if ren: t += ['', '改名或消失的法規，要查新名稱補進 `law.ALIAS`：'] + [''] + [f"- {x['law']}：{len(x['qs'])} 題" for x in ren]
    if low: t += ['', f"低優先 {len(low)} 條（勘誤 {n(low, 'note')} 題）：勘誤是條文施行後才寫的，應該已經照新條文。"]
    s = open(PAGE).read(); new = re.sub(r'(<!-- law -->\n).*?(<!-- /law -->)', lambda m: m[1] + '\n'.join(t) + '\n' + m[2], s, flags=re.S)
    if '<!-- law -->' not in s: return print('案子頁沒有 <!-- law --> 區段，沒更新')
    if new != s: open(PAGE, 'w').write(new)

def add(I, new):
    """同一條還沒看完的併成一筆（舊條文留最早的），看過的再修就另開一筆"""
    for x in new:
        o = next((y for y in I if y['law'] == x['law'] and y['art'] == x['art'] and not y.get('done')), None)
        if o and 'arts' in x: x['arts'] = list(dict.fromkeys(o.get('arts', []) + x['arts']))
        if o: x['old'] = o.get('old') or x.get('old', ''); x['found'] = o['found']; o.update(x)
        else: I.append(x)

def wrote(Q):
    """勘誤的寫入日 {pid#n: yyyymmdd}：有 q.checked（查證日）用它，舊的從 git 找第一次出現這段文字的 commit，記在 note-dates.json"""
    W = load_json(WROTE, {}); out = {}; miss = collections.defaultdict(list)
    for q in Q:
        if not q['note']: continue
        k = f"{q['pid']}#{q['n']}"; h = hashlib.sha1(q['note'].encode()).hexdigest()[:8]
        if q['checked']: out[k] = int(q['checked'].replace('-', ''))
        elif W.get(k, [0])[0] == h: out[k] = W[k][1]
        else: miss[q['pid']].append((k, h, json.dumps(q['note'], ensure_ascii=False)))
    for pid, xs in miss.items():
        f = f'js/data/exam/{pid}.js'; cs = [l.split() for l in subprocess.run(['git', 'log', '--reverse', '--format=%H %cd', '--date=format:%Y%m%d', '--', f], capture_output=True, text=True).stdout.splitlines()]
        body = {}
        for k, h, t in xs:
            lo, hi = 0, len(cs)
            while lo < hi:
                m = (lo + hi) // 2
                if m not in body: body[m] = subprocess.run(['git', 'show', f'{cs[m][0]}:{f}'], capture_output=True, text=True).stdout
                if t in body[m]: hi = m
                else: lo = m + 1
            if lo < len(cs): W[k] = [h, int(cs[lo][1])]; out[k] = W[k][1]
    return out, W

def mark(I, Q):
    """hit：題目、勘誤或詳解真的寫到改動處"""
    T = {f"{q['pid']}#{q['n']}": digits(q['q'] + q['note'] + q['exp']) for q in Q}; N = law.load()
    for x in I:
        if x.get('done') or not x['art'] or not x.get('old'): continue
        c = changed(x['old'], N.get(x['law'], {'arts': {}})['arts'].get(x['art'], ''))
        x['hit'] = [k for k in dict.fromkeys(f'{q[0]}#{q[1]}' for q in x['qs']) if sum(g in T.get(k, '') for g in c) >= 2]

def fill_old(I, L):
    """沒有舊條文的補上：沿革裡這次修正之前那一版。補完新舊相同的劃掉"""
    for x in I:
        if x.get('done') or not x['art'] or x.get('old') or x['law'] not in L: continue
        l = L[x['law']]; ds = sorted({ymd(*m) for m in re.findall('中華民國' + D8, re.sub(r'\s', '', l['hist']))}, reverse=True)
        for d in [d for d in ds if d < x.get('from', x['date'])][:4]:
            try: v = law.version(l['url'], d)
            except OSError as e:
                print('歷史條文抓不到，先停，下次再補：', x['law'], e); return
            if v: x['old'] = v.get(x['art'], ''); break
        if x.get('old') and norm(x['old']) == norm(l['arts'].get(x['art'], '')): x['done'] = tw(); x['result'] = '新舊條文相同'

def gone(B, L): return [n for n in B if n not in L and law.ALIAS.get(n) not in L]      # 改名或併掉、還沒補新名稱的

def compare(Q, L, B, since=0):
    lost = gone(B, L); C = cites(Q, {**L, **{n: dict(B[n], eff='', hist='') for n in lost}})
    old = {**{law.ALIAS[n]: o for n, o in B.items() if n not in L and law.ALIAS.get(n) in L}, **{n: o for n, o in B.items() if n in L}}   # 改名的拿舊名的條文比
    laws = collections.defaultdict(set)
    for n, k in C: laws[n].add(k)
    new, whole = [], collections.defaultdict(list)
    def hit(n, k, what, date, was=''):
        qs = C.get((n, k), [])
        if k and C.get((n, '')): whole[n].append((k, int(date or 0)))   # 只記法規名的勘誤：每部併成一筆，不灑到每一條
        if qs: new.append(dict(law=n, art=k, what=what, date=int(date or 0), old=was, found=tw(), qs=qs, **({'from': since} if since else {})))
    for n, ks in laws.items():
        if n in lost:
            qs = [list(t) for t in dict.fromkeys(tuple(q) for k in ks for q in C[n, k])]
            new.append(dict(law=n, art='', what='renamed', date=int(B[n]['date'] or 0), old='', found=tw(), qs=qs)); continue
        l = L[n]
        if since:
            if l['drop']: continue
            for k, d in amended(l['hist'], since, l['arts']).items(): hit(n, k, 'mod' if k in l['arts'] and '刪除' not in l['arts'][k][:5] else 'gone', d)
        elif n in old:
            o = old[n]
            if l['drop'] and not o['drop']: hit(n, '', 'drop', l['date']); [hit(n, k, 'drop', l['date'], o['arts'].get(k, '')) for k in ks if k]; continue
            when = amended(l['hist'], int(o['date'] or 0) + 1, l['arts'])
            for k, t in o['arts'].items():
                v = l['arts'].get(k)
                if v is None or norm(v) != norm(t): hit(n, k, 'gone' if v is None or '刪除' in v[:5] else 'mod', when.get(k, l['date']), t)
    for n, ks in whole.items():
        if not any(x['law'] == n and not x['art'] for x in new): new.append(dict(law=n, art='', what='mod', date=max(d for _, d in ks), old='', arts=[k for k, _ in ks], found=tw(), qs=C[n, '']))
    return new, lost

def report(new, lost, dry):
    new = [x for x in new if x['what'] != 'renamed']; qs = {(q[0], q[1], q[2]) for x in new for q in x['qs']}
    print(f"條文有變 {len(new)} 條（{len({x['law'] for x in new})} 部）：勘誤 {sum(q[2] == 'note' for q in qs)} 題、詳解 {sum(q[2] == 'exp' for q in qs)} 題" + (f"；改名或消失、要補新名稱的法規 {len(lost)} 部：{'、'.join(lost[:8])}" if lost else ''))
    for x in sorted(new, key=lambda x: -len(x['qs']))[:40 if dry else 8]: print(f"  {x['law']} {x['art'] or '整部'} {x['what']} {x['date']} {len(x['qs'])} 題")

def update(I, new, lost, Q, L):
    for x in I:
        if x['what'] == 'renamed' and not x.get('done') and x['law'] not in lost: x['done'] = tw(); x['result'] = f"已接上：{law.ALIAS.get(x['law'], x['law'])}"
    add(I, new); fill_old(I, L); mark(I, Q); W, raw = wrote(Q); due = state(I, L, W)
    json.dump(raw, open(WROTE, 'w'), ensure_ascii=False, indent=0); save_impact(I); return due

def rebase(Q, L, B, lost):
    """下次比對的基準：引到的法規存全部條文（之後才引到的條也比得到），改名還沒接上的留舊條文"""
    return {**{n: B[n] for n in lost}, **{n: dict(date=L[n]['date'], drop=L[n]['drop'], arts=L[n]['arts']) for n in sorted({k[0] for k in cites(Q, L)})}}

ESSAY = r'''global.window={};const fs=require('fs');for(const f of fs.readdirSync('js/data/essay'))require(process.cwd()+'/js/data/essay/'+f);
const o=[];for(const [k,ps] of Object.entries(window.APP_ESSAY_PAPERS))for(const p of ps)for(const q of p.qs)if(/第\s*\d[^條\n]{0,40}條/.test(q.ref||''))o.push([k,p.roc,q.n,q.ref]);process.stdout.write(JSON.stringify(o))'''
def essay(Q, L, ok, I=()):
    """① 現行法沒有這一條、或整部已廢止 ② 條號沒變、內容改了：law-impact.json 裡已施行（on／ask）的修正，參考架構引到那條、內文又寫到改動處（≥2 個片段，同 mark()）"""
    out = []; C = {}
    for x in I:
        if x.get('done') or not x['art'] or not x.get('old') or x.get('state', 'on') not in ('on', 'ask') or x['law'] not in L: continue
        C[(x['law'], x['art'])] = changed(x['old'], L[x['law']]['arts'].get(x['art'], ''))
    for k, r, n, t in Q:
        cs = law.cited(t, L, law.subject(k, L))
        b = [f'{a}{"（已廢止）" if L[a]["drop"] else ""} {x}' for a, x in cs if a in L and (L[a]['drop'] or x not in L[a]['arts'])]
        T = digits(t)
        b += [f'{a} {x}（內容已修）' for a, x in dict.fromkeys(cs) if (a, x) in C and sum(g in T for g in C[(a, x)]) >= 2]
        b = [y for y in b if f'{k} {r} {n} {y}' not in ok]
        if b: out.append(f'{k} {r} {n}：' + '、'.join(b))
    return out

def main():
    a = sys.argv[1:]
    if a and a[0] not in ('--dry', '--since', '--ref', '--show', '--old', '--essay', '--done', '--page'):     # 12/23：打 --help 結果整套跑完、改了清單與基準
        print(__doc__); sys.exit(0 if a[0] in ('-h', '--help') else 2)
    dry = '--dry' in a; a = [x for x in a if x != '--dry']; I = load_json(IMPACT, [])
    if a[:1] in (['--done'], ['--show']):
        if a[2:3] == ['整部']: a[2] = ''
        hit = [x for x in I if x['law'] == a[1] and x['art'] == (a[2] if len(a) > 2 else '') and (a[0] == '--show' or not x.get('done'))]
        if not hit: sys.exit('清單裡沒有這一條')
        for x in hit:
            if a[0] == '--done': x['done'] = tw(); x['result'] = ' '.join(a[3:]); continue
            if not x['art']: print(f"【{x['law']} 整部】{x['date']} {x['what']} 改到的條：{'、'.join(x.get('arts', []))}\n題：" + ' '.join(f'{q[0]}#{q[1]}({q[2]})' for q in x['qs'])); continue
            print(f"【{x['law']} {x['art']}】{x['date']} {x['what']}\n舊：{x.get('old') or '（沒存到，看沿革與立法理由）'}\n新：{law.load()[x['law']]['arts'].get(x['art'], '（沒有這一條）')}\n題：" + ' '.join(f'{q[0]}#{q[1]}({q[2]})' for q in x['qs']))
        if a[0] == '--done': save_impact(I); page(I); print('已劃掉')
        return
    if a[:1] == ['--page']: return page(I)      # 只重產案子頁的表
    if a[:1] == ['--essay']:
        E = json.loads(subprocess.run(['node', '-e', ESSAY], capture_output=True, text=True, check=True).stdout); o = essay(E, law.load(), load_json('tools/law-essay-ok.json', {}), I)
        return print(f'申論參考架構引到現行法沒有的條號、或內容已修的條文 {len(o)} 題', *o, sep='\n')
    L = law.load() if a else law.refresh()
    Q = questions()
    if a[:1] == ['--old']:
        fill_old(I, L); mark(I, Q); W, raw = wrote(Q); state(I, L, W); json.dump(raw, open(WROTE, 'w'), ensure_ascii=False, indent=0); save_impact(I); page(I)
        al = [x for x in I if not x.get('done')]; return print(len(al), '條待看，沒有舊條文的', sum(bool(x['art'] and not x.get('old')) for x in al), '條；狀態', dict(collections.Counter(x.get('state') for x in al)))
    if a[:1] == ['--ref']:
        rx = names_rx(L); P = [dict(pid=q['pid'], n=q['n'], ref=guess(q, L, rx)) for q in Q if q['note'] and q['ref'] is None]
        c = collections.Counter('條' if any(' ' in r and r.split(' ')[0] in L for r in p['ref']) else '整部' if any(r in L for r in p['ref']) else '不在資料庫' if p['ref'] else '非法規' for p in P)
        print(len(P), '題', dict(c))
        if dry: return json.dump(P, sys.stdout, ensure_ascii=False)
        js = r'''const fs=require('fs');const P=JSON.parse(fs.readFileSync(0,'utf8')),B={};P.forEach(p=>(B[p.pid]=B[p.pid]||[]).push(p));
for(const pid in B){const f=process.cwd()+'/js/data/exam/'+pid+'.js';global.window={};require(f);const s=fs.readFileSync(f,'utf8'),p=window.APP_EXAM_PAPERS[pid];B[pid].forEach(x=>{p.qs.find(q=>q.n===x.n&&q.note).ref=x.ref});
fs.writeFileSync(f,s.split('window.APP_EXAM_PAPERS =')[0]+'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n'+`window.APP_EXAM_PAPERS['${pid}'] = `+JSON.stringify(p,null,1)+';\n')}console.log(Object.keys(B).length,'卷')'''
        return print(subprocess.run(['node', '-e', js], input=json.dumps(P), capture_output=True, text=True, check=True).stdout.strip())
    B = json.load(gzip.open(BASE, 'rt')) if os.path.exists(BASE) else {}
    new, lost = compare(Q, L, B, int(a[1]) if a[:1] == ['--since'] else 0)
    report(new, lost, dry)
    if dry: return
    due = update(I, new, lost, Q, L)
    if due: print(f"這次起施行 {len(due)} 條：" + '、'.join(f"{x['law']} {x['art'] or '整部'}" for x in due[:8]))
    with open(BASE, 'wb') as f, gzip.GzipFile(fileobj=f, mode='wb', mtime=0, filename='') as g: g.write(json.dumps(rebase(Q, L, B, lost), ensure_ascii=False, sort_keys=True).encode())
    page(I)

if __name__ == '__main__': main()
