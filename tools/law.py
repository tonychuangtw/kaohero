#!/usr/bin/env python3
"""全國法規資料庫整包（法律＋命令，每天更新），查條文原文用；0 token。
  python3 tools/law.py 行政訴訟法 8 196        印條文
  python3 tools/law.py --cited [--max 字數] < 文字檔   印文字裡引到的條文（「XX法第N條」）
  python3 tools/law.py --for <卷號…> [--max 字數] < 題目   寫詳解用：引到的條文＋沒寫條號時最像的條文（law-fixed.json 給科目固定的法規）＋修法對照（law-notes.json）
    --max  輸出超過這個字數就停（在條文邊界停，最後印一行「（還有 N 條沒印…）」）；寫詳解的 prompt 用
  python3 tools/law.py --refresh               重抓（平常超過 7 天自動重抓）
整包是最新公布版：還沒施行的修正會先印 ⚠，再附現行有效的舊條文（text()／pending()，2026-12-23）
資料放 ~/.cache/kaohero/law/。來源 https://law.moj.gov.tw/api/Ch/{Law,Order}/JSON"""
import difflib, html, json, math, os, re, sys, time, urllib.request, zipfile, pickle
HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.expanduser('~/.cache/kaohero/law'); P = D + '/laws.pkl'
CN = {c: i for i, c in enumerate('〇一二三四五六七八九')}

def refresh():
    os.makedirs(D, exist_ok=True); out = {}
    for n in ('Law', 'Order'):
        z = f'{D}/Ch{n}.zip'
        req = urllib.request.Request(f'https://law.moj.gov.tw/api/Ch/{n}/JSON', headers={'User-Agent': 'Mozilla/5.0'})
        for i in range(4):     # 全國法規偶爾回 500，過一下就好（2026-12-24 月檢因此整個沒跑）
            try:
                with urllib.request.urlopen(req, timeout=180) as r, open(z + '.tmp', 'wb') as f: f.write(r.read())
                break
            except OSError:
                if i == 3: raise
                time.sleep(10 * (i + 1))
        os.replace(z + '.tmp', z)
        j = json.loads(zipfile.ZipFile(z).read(f'Ch{n}.json').decode('utf-8-sig'))
        for L in j['Laws']:
            arts = {}
            for a in L['LawArticles']:
                m = re.match(r'第\s*([\d-]+)\s*條', a['ArticleNo'])
                if m: arts[m[1]] = a['ArticleContent'].replace('\r\n', '\n').strip()
            # 同名重訂的會寫成「道路交通事故處理辦法（92.09.24  訂定）」「…（新 84.08.09 制定）」，現行那部去掉括號
            nm = L['LawName']
            if not L.get('LawAbandonNote'): nm = re.sub(r'（[^（）]*\d+\.\d+\.\d+[^（）]*）$', '', nm).strip()
            out[nm] = dict(date=L['LawModifiedDate'], url=L['LawURL'], drop=L.get('LawAbandonNote', ''), eff=L.get('LawEffectiveNote', ''),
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

def version(url, date):
    """歷史條文：這部法在 date（沿革裡某次修正的日期 yyyymmdd）那一版的 {條號: 條文}；那天沒有版本回 {}"""
    pc = re.search(r'pcode=(\w+)', url)[1]; f = f'{D}/old-{pc}-{date}.html'
    if not os.path.exists(f):
        req = urllib.request.Request(f'https://law.moj.gov.tw/LawClass/LawOldVer.aspx?pcode={pc}&lnndate={date}&lser=001', headers={'User-Agent': 'Mozilla/5.0'})
        for i in range(4):
            try:
                with urllib.request.urlopen(req, timeout=60) as r: t = r.read()
                break
            except OSError:
                if i == 3: raise
                time.sleep(20 * (i + 1))
        open(f + '.tmp', 'wb').write(t); os.replace(f + '.tmp', f); time.sleep(3)
    t = open(f, encoding='utf-8', errors='replace').read()
    d = re.search(r'民國\s*(\d+)\s*年\s*(\d+)\s*月\s*(\d+)\s*日', re.sub(r'<[^>]*>', ' ', t[max(0, t.find('法規名稱')):]))
    if not d or (int(d[1]) + 1911) * 10000 + int(d[2]) * 100 + int(d[3]) != int(date): return {}
    out = {}
    for b in re.split(r'<div class="row">', t)[1:]:
        m = re.match(r'\s*<div class="col-no">(.*?)</div>(.*)', b, re.S); n = m and re.search(r'第\s*([\d-]+)\s*條', re.sub(r'<[^>]*>', '', m[1]))
        if n: out[n[1]] = html.unescape(re.sub(r'<[^>]*>', '', re.split(r'<div class="(?:h3|char)|</section|<footer|<!--', m[2])[0])).replace('\r', '').strip()
    return out

ALIAS = {'刑法': '中華民國刑法', '憲法': '中華民國憲法', '憲法增修條文': '中華民國憲法增修條文', '勞基法': '勞動基準法', '職安法': '職業安全衛生法',
         '國賠法': '國家賠償法', '個資法': '個人資料保護法', '消保法': '消費者保護法', '警職法': '警察職權行使法', '社維法': '社會秩序維護法',
         '道交條例': '道路交通管理處罰條例', '刑訴法': '刑事訴訟法', '民訴法': '民事訴訟法', '行訴法': '行政訴訟法', '行程法': '行政程序法',
         '性平法': '性別平等教育法', '性騷法': '性騷擾防治法', '公投法': '公民投票法', '選罷法': '公職人員選舉罷免法', '證交法': '證券交易法',
         '公共危險物品及可燃性高壓氣體設置標準暨安全管理辦法': '公共危險物品及可燃性高壓氣體製造儲存處理場所設置標準暨安全管理辦法',
         '大審法': '司法院大法官審理案件法', '營業稅法': '加值型及非加值型營業稅法', '性別工作平等法': '性別平等工作法', '兩岸人民關係條例': '臺灣地區與大陸地區人民關係條例',
         '扣取及繳納補充保險費辦法': '全民健康保險扣取及繳納補充保險費辦法',
         '育嬰留職停薪實施辦法': '育兒留職停薪及育兒假實施辦法'}
NUM = r'\d+(?:-\d+)?(?:\s*之\s*\d+)?'
SEP = r'\s*(?:[、,，及與和至到～~]|條至第)\s*'

def name(pre, laws):
    """前文結尾最長的法規名（簡稱換成全名）；不是法規名結尾回 None"""
    for i in range(len(pre)):
        if pre[i:] in ALIAS: return ALIAS[pre[i:]]
        if pre[i:] in laws: return pre[i:]

def subject(key, laws):
    """單一法的科目（gao3-刑事訴訟法、民法概要）→ 法規名；行政法、民法與刑法這類回 None"""
    s = re.sub(r'^[a-z]+\d*-|（.*|\(.*|概要$|大意$', '', key); s = re.sub(r'概要$|大意$', '', s)
    if re.match(r'民法(總則|債編|物權|親屬|繼承)', s) and s.count('法') == 1: s = '民法'
    s = ALIAS.get(s, s); return s if s in laws else None

def cited(text, laws, dflt=None):
    """文字裡的（法規名, 條號）。「同法第 N 條」「、第 N 條」沿用前一部；「第 12、13 條」「第 28 條之 1」「第 28-1 條」都認。
    隔了別的字、又沒寫法規名的條號是猜的：有 dflt（單一法科目的那部法）先用它，否則沿用前一部；猜到的那部沒有這一條就不收。"""
    out, cur, end, sure = [], None, 0, False
    for m in re.finditer(rf'第\s*({NUM}(?:{SEP}{NUM})*)\s*條(?:\s*之\s*(\d+)(?!\s*[\d年月日倍]))?', text):
        pre = re.sub(r'[\s《》〈〉「」]|[（(][^（()）]{0,20}[)）]$', '', text[max(end, m.start() - 45):m.start()]); end = m.end()
        hit = name(pre, laws); same = re.search(r'(同法|同條例|同細則|同規則|同辦法)$', pre)
        sure = bool(hit or same or (sure and re.fullmatch(r'([、,，及與和暨或並至]|以及|前段|後段|但書|第[\d一二三四五六七八九十、]+[項款目]|[（(][^（()）]*[)）])*', pre)))
        if hit: cur = hit
        elif re.search(r'(法|條例|細則|規則|辦法|準則|標準|規程|要點|公約|大綱|通則|綱要|規範)$', pre) and not re.search(r'(同法|本法|該法|同條例|本條例|該條例|同細則|同規則|同辦法|該辦法|該規則)$', pre): cur = None
        if not sure and dflt: cur = dflt
        if not cur: continue
        ns = []
        for x in re.split(r'(?:[、,，及與和])', m[1]):      # 「4 至 6」「25～65」展開成區間（含 5-1 這類），超過 60 條的只取頭尾
            e = [re.sub(r'\s*之\s*', '-', y) for y in re.findall(NUM, x)]
            if len(e) == 2:
                k = [tuple(map(int, y.split('-'))) for y in e]
                mid = [a for a in laws.get(cur, {'arts': {}})['arts'] if k[0] < tuple(map(int, a.split('-'))) < k[1]]
                e = [e[0]] + (mid if len(mid) <= 60 else []) + [e[1]]
            ns += e
        if not ns: continue
        if m[2]: ns[-1] += '-' + m[2]
        for x in ns:
            if not sure and x not in laws.get(cur, {'arts': {}})['arts']: continue
            if (cur, x) not in out: out.append((cur, x))
    return out

SFX = r'(?:法|條例|細則|規則|辦法|準則|標準|規程|通則)'
def named(text, laws):
    """文字裡提到的法規名（不管有沒有寫條號，簡稱換成全名）；短的包在長的裡面只算長的，例：國民法官法裡的「民法」不算"""
    t = re.sub(r'[\s《》〈〉「」]', '', text); sp = []
    for m in re.finditer(SFX, t):
        pre = t[max(0, m.end() - 45):m.end()]
        for i in range(len(pre)):
            if pre[i:] in ALIAS or pre[i:] in laws: sp.append((m.end() - len(pre) + i, m.end(), ALIAS.get(pre[i:], pre[i:]))); break
    return list(dict.fromkeys(n for a, b, n in sp if not any(c <= a and b <= d and (c, d) != (a, b) for c, d, _ in sp)))

def unknown(exp, laws):
    """「📚 出處」裡長得像法規名、全國法規卻查不到的：[(寫的名稱, 最像的現行法規名或 None)]"""
    out = []
    for l in re.findall(r'📚(.*)', exp):
        for n in laws:
            if re.search('[（、]', n): l = l.replace(n, '')      # 名稱本身帶括號、頓號的先拿掉，不然下一行會切開
        for x in re.split(r'[；;、，,。：:《》〈〉「」（）()\s]|第\s*\d', l):
            m = re.search(r'^[\u4e00-\u9fff]{4,40}(?:條例|細則|規則|辦法|準則|規程)$', x)
            if m and not name(x, laws) and x not in [o[0] for o in out]: out.append((x, (difflib.get_close_matches(x, laws, 1, .7) or [None])[0]))
    return out

_W = {}
def _watch():
    """law-watch.py 的施行註記解析（它會切工作目錄，載完切回來）"""
    if not _W:
        import importlib.util
        d = os.path.dirname(os.path.abspath(__file__)); cwd = os.getcwd(); sys.path.insert(0, d)
        sp = importlib.util.spec_from_file_location('lawwatch', d + '/law-watch.py'); m = importlib.util.module_from_spec(sp)
        try: sp.loader.exec_module(m)
        finally: os.chdir(cwd)
        _W['m'] = m
    return _W['m']

def _late(laws, w, b, d, today):
    """effective() 看不出施行日的幾種寫法：某年度、同年某月某日、（某年某月某日）施行、自某法施行之日施行。看不出來回 0"""
    if re.search(r'自(公布|發布)日施行', b): return d
    m = re.search(r'自([一二三四五六七八九十百零〇]+)(?:會計)?年度(?:起)?施行', b)
    if m: return (w.cn(m[1]) + 1911) * 10000 + 101
    m = re.search(r'自同年([一二三四五六七八九十]+)月([一二三四五六七八九十]+)日', b)
    if m: return d // 10000 * 10000 + w.cn(m[1]) * 100 + w.cn(m[2])
    ds = [w.ymd(*m.groups()) for m in re.finditer(w.D8 + r'）?起?(?:施行|生效)', b)]
    if ds: return max(ds)
    m = re.search(r'自([^，；。]+?(?:法|條例))(?:(?:中華民國)?[^，；。]*?修正公布之(第[一二三四五六七八九十]+章)?[^，；。]*?)?施行(?:之日)?(?:施行)?$', b.strip('。'))
    p = m and laws.get(m[1])
    if not p: return 0
    t = re.sub(r'\s', '', p.get('eff') or '')
    r = re.search((m[2] + '[^。]*?' if m[2] else '') + '自' + w.D8 + '施行', t)
    return w.ymd(*r.groups()) if r else 0 if '定之' in t else int(p['date'])

def pending(laws, n, a, today=None):
    """這一條最新公布的內容還沒施行（或只有部分項款還沒）→ dict(date 修正日, eff 施行日或 0＝另定, note 施行註記那一則, part 只有部分, whole 整部是新法)；已施行回 None。
    整包資料放的是最新公布版，沒施行的修正也在裡面（2026-12-23 抽驗第 23 份：性別平等工作法 15 的 14 日還沒施行，被當成現行）。
    只看註記點名到的條號；全文修正算整部。"""
    L = laws.get(n)
    if not L or not L.get('eff', '').strip() or a not in L['arts']: return None
    w = _watch(); today = int(today or time.strftime('%Y%m%d', time.gmtime(time.time() + 8 * 3600)))
    def items(t):      # 註記點名這一條的哪幾項；沒寫到項回空集合
        s = set()
        for g in re.findall(rf'第{re.escape(a)}條第([\d、～]+)項', t):
            for x in g.split('、'):
                r = [int(y) for y in x.split('～') if y]
                if r: s |= set(range(r[0], r[-1] + 1))
        return s
    seen = set()      # 較新的修正已經施行的項：同一項更早那次「施行日期另定」就不算了（道交條例 35）
    for d, it, m in sorted(((w.ymd(*m.groups()), it, m) for it in w.notes(L['eff']) for m in w.dated(it)), key=lambda x: -x[0]):
            b = it[m.end():]; whole = bool(re.match(r'(會同|令)?(修正|制定|訂定)?(發布|公布)?(之|名稱及)*全文', b)) or '全文' in b[:20]
            if a not in w.nums(b.split('，依第')[0], L['arts']) and not whole: continue
            e, why = w.effective(L['eff'], a, d, L['arts'], laws, last=True)
            if not e: e = _late(laws, w, it[m.end():], d, today)
            if e and e <= today: seen |= items(it)
            if not e and items(it) and items(it) <= seen: continue
            if (e and e <= today) or d < 20150101: continue      # 早年的「施行日期另定」多半早就施行，只是資料庫沒補記
            return dict(date=d, eff=e, note=it.strip('。'), part='部分' in why or bool(re.search(rf'第{a}條(文)?(之)?第[^條]{{0,12}}[項款目]', it)), whole=whole)
    return None

def roc(d): return f'{d // 10000 - 1911} 年 {d // 100 % 100} 月 {d % 100} 日'
def before(laws, n, a, d):
    """d 那次修正之前的條文；抓不到回 None、那時還沒有這一條回空字串"""
    w = _watch(); h = re.sub(r'\s', '', laws[n].get('hist', ''))
    ds = sorted({w.ymd(*m.groups()) for m in re.finditer(r'(?:^|\D)\d+\.中華民國' + w.D8, h)})
    old = [x for x in ds if x < d]
    if not old: return ''
    try: v = version(laws[n]['url'], old[-1])
    except Exception: return None
    return v.get(a, '') if v else None

_V = None
def void(laws, n, a):
    """被憲法法庭宣告失效、全國法規整包卻還顯示的條文 → law-void.json 那一筆；沒有回 None（2026-12-24 夜檢，以前只靠 PROGRESS 的紙條）。
    has＝失效那版才有的字：日後修法拿掉那段字，提醒就自動不出現。新判決照同樣欄位加一筆，what 要照判決主文寫"""
    global _V
    if _V is None: _V = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'law-void.json'), encoding='utf-8'))
    t = laws.get(n, {}).get('arts', {}).get(a, '')
    return next((v for v in _V if v['law'] == n and v['art'] == a and v['has'] in t), None)

def text(laws, n, a, today=None):
    """給模型看的條文：被宣告失效的、還沒施行的先講清楚"""
    v = void(laws, n, a); t = _text(laws, n, a, today)
    if not v: return t
    return f'⚠ 全國法規還顯示這一條，但憲法法庭 {v["ruling"]}（{roc(v["day"])}）宣告：{v["what"]}。失效的部分不是現行規定，不要拿來當依據。\n{t}'

def _text(laws, n, a, today=None):
    """還沒施行的附現在有效的舊條文"""
    if n not in laws: return '查無此法'
    t = laws[n]['arts'].get(a, '查無此條'); p = pending(laws, n, a, today)
    if not p: return t
    when = f'{roc(p["eff"])}才施行' if p['eff'] else '施行日期另定，查到今天還沒公布施行'
    if p['part']: return f'⚠ 這一條有部分項款還沒施行（施行註記原文：{p["note"]}）。還沒施行的那幾項不是現行規定。\n{t}'
    old = before(laws, n, a, p['date'])
    head = f'⚠ 下面【最新公布】的內容還沒施行（{roc(p["date"])}公布，{when}；施行註記原文：{p["note"]}），不是現行規定。'
    if old is None: return f'{head}現行的舊條文沒抓到，這一條不要拿來判對錯。\n【最新公布，尚未施行】{t}'
    if not old: return f'{head}前一版沒有這個條號（新增的條文或新法），現在還沒有這條規定。\n【最新公布，尚未施行】{t}'
    return f'{head}現行規定是【現行有效】那一段，判對錯與寫詳解都照它。\n【現行有效】{old}\n【最新公布，尚未施行】{t}'

_NG = {}
def _bi(t): return {t[i:i + 2] for i in range(len(t) - 1) if re.fullmatch('[\u4e00-\u9fff]{2}', t[i:i + 2])}
def near(q, names, laws, k=2, have=()):
    """這幾部法合在一起，跟題目最像的 k 條（二字詞 idf）→ [(法規名, 條號)]。題目沒寫條號時用。"""
    key = tuple(names)
    if key not in _NG:
        G = {(n, a): _bi(t) for n in names if n in laws for a, t in laws[n]['arts'].items()}
        df = {}
        for v in G.values():
            for b in v: df[b] = df.get(b, 0) + 1
        _NG[key] = (G, df)
    G, df = _NG[key]; Q = _bi(q); N = len(G) or 1
    sc = sorted(((sum(math.log(1 + N / df[b]) for b in Q & v) / (20 + len(v)) ** .5, a) for a, v in G.items() if v and a not in have), reverse=True)
    return [a for x, a in sc[:k] if x > 2]

def forpaper(txt, pids, laws):
    """寫詳解要附的條文：題目引到的 → 每題最像的（題目提到的法規，加上 law-fixed.json 給這個科目的法規）。回 [(法規名, 條號)]"""
    fx = json.load(open(os.path.join(HERE, 'law-fixed.json')))
    fix = list(dict.fromkeys(n for r in fx if any(re.search(r['re'], p) for p in pids) for n in r['laws']))
    ks = cited(txt, laws); nr = [[], [], []]
    for b in re.split(r'\n(?=#\d+ )', txt.split('--- exp ---')[-1]):
        ns = list(dict.fromkeys(named(b, laws)))
        for n in ns[:3]:
            for i, x in enumerate(near(b, [n], laws, 1)): nr[i].append(x)
        if fix:
            for i, x in enumerate(near(b, fix, laws, 3)): nr[i].append(x)
    for r in nr: ks += [x for x in dict.fromkeys(r) if x not in ks]
    return ks

def notes(txt, pids):
    """修法對照（law-notes.json）：同一條修法讓很多題一起過時的，寫一次給每題用"""
    return [r for r in json.load(open(os.path.join(HERE, 'law-notes.json'))) if any(re.search(r['pid'], p) for p in pids) and re.search(r['re'], txt)]

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--refresh']: print(len(refresh()), '部'); sys.exit()
    laws = load()
    mx = int(a[a.index('--max') + 1]) if '--max' in a else 0
    if '--max' in a: i = a.index('--max'); a = a[:i] + a[i + 2:]
    if a[:1] == ['--warm']:      # 先把還沒施行的條文的前一版抓好（law-watch.sh 每月叫），用的時候不必等連網
        done, bad = set(), []
        for n, L in laws.items():
            for k in (L['arts'] if L.get('eff', '').strip() else ()):
                p = pending(laws, n, k)
                if p and not p['part'] and (n, p['date']) not in done:
                    done.add((n, p['date']))
                    if before(laws, n, k, p['date']) is None: bad.append(n)
        print(f'還沒施行的修正 {len(done)} 筆，前一版沒抓到 {len(bad)} 筆', ' '.join(bad)); sys.exit()
    if a[:1] == ['--for']:      # --for <卷號…> < 題目：寫詳解用
        txt = sys.stdin.read(); ks = forpaper(txt, a[1:], laws)
        N = notes(txt, a[1:]); pin = [tuple(x) for r in N for x in r.get('arts', [])]
        for r in N: print(f'【修法對照：{r["title"]}】{r["text"]}\n')
        ks = list(dict.fromkeys(pin + ks))
    else: ks = cited(sys.stdin.read(), laws) if a[:1] == ['--cited'] else [(a[0], n) for n in a[1:]]
    used = 0
    for i, (n, k) in enumerate(ks):
        L = laws.get(n)
        t = f'【{n} 第 {k} 條】（{L["date"] if L else "查無此法"}）\n' + (text(laws, n, k) if L else '查無此條') + '\n'
        if mx and used + len(t) > mx:
            print(f'（還有 {len(ks) - i} 條沒印，超過 {mx} 字上限；需要時自己查 tools/law.py）')
            break
        used += len(t); print(t)
