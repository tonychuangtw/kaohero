#!/usr/bin/env python3
"""exp-review.py — 詳解總複查／空白題補寫的批次（2026-12-22 主線派工 1222-2143-h5）。

  python3 tools/exp-review.py review --stage pha|jan|law|rest|held [--par 6 --max 10] [--push 30] [--limit N] [--apply]   近年的先
      pha＝藥師；jan＝1 月要考的（醫事各科、初等考）；law＝三成以上的題引條號；rest＝其餘；held＝待上架
  python3 tools/exp-review.py check                    抽驗清單；check ok N 證據.json "備註"（每題一筆 q／src／quote，2027-01-01 起每種單都要）、check bad N "pid#n …"（bad 會停下整批）
  python3 tools/exp-review.py check pre                每週日：未來 7 天要上架的卷抽 40 題，逐題附出處與原句才能簽；錯 2 題以上再 check pre more N "錯的題號"
  python3 tools/exp-review.py review --pids a,b,c      指定卷
  python3 tools/exp-review.py blank  --match '.' [--par 3] [--limit N 批] [--apply]
  python3 tools/exp-review.py blank  --items f.json    指定題 [{pid,n}]
  python3 tools/exp-review.py verify --stage pha [--limit 題數] [--apply]   把那段的存疑上網查證（全新 session，一次 8 題）
  python3 tools/exp-review.py stat [review|blank|verify]      彙總錯誤率、費用、時間

外殼跟 exp-worker 同一套：每卷全新 claude -p（Opus、只走訂閱 CLAUDE_CREDIT=off）、只在 brain 跑、本線由 claude 當班才跑、
每卷前看額度暫停記號與可用記憶體（< MEM_MIN 就等），一卷一個紀錄檔（~/.cache/kaohero/review/<模式>/<卷>.json），重跑自動跳過做完的。
停：touch ~/.claude/exp-review.stop（做完手上這卷）。紀錄 ~/.claude/exp-review.log。
每 40 份抽 40 題改動寫成 check/NN.txt 並叫醒本線逐題對原文；有 2 份沒簽就不開新卷。每 --push 分鐘上站一次（一個 commit）。
沒做完整的卷（停檔、額度、沒寫齊）留 <卷>.part，下次只補盲評，不算做完、不進存疑清單。
不帶 --apply 只留紀錄，不動題庫。之後補 --apply 重跑同一範圍，會直接套用已有紀錄，不再花額度。

review 一卷三步：① 盲解：先寫自己的答案，才讀正解與現有詳解，逐題找事實錯誤、出改好的整段
  ② 盲評兩次：各一個全新 session，甲乙隨機排、第二次對調，不說哪個是新的
  ③ 兩次盲評都說舊的有錯、新的沒錯，而且錯在哪有附的條文、題目本身可算、或各家教科書一致的基本事實撐著才套用；
     要翻書、指引、仿單才能確定的（lit），或改出原文裡找不到的新數字，先進存疑清單 tools/exp-review-doubts.json，那一段跑完由 verify 上網查
verify（主線 1222-2213-ce）：至少一次盲評說舊的錯的存疑題，甲乙隨機排，只給 WebSearch／WebFetch／Read，要交網址與逐字原文；
  程式自己重抓那個網址，比得到那句才算數。支持新的 → 改（紀錄留網址與原文）；支持舊的、兩種都對 → 移出存疑；查不到、對不到原文 → 留存疑
blank 一批約 20 題：寫詳解／勘誤／跳過 → 全新 session 審一次，ok 才寫進題庫；退回與漏寫的重寫、再審一次，仍不過就列跳過，新理由寫回 exp-skips.json。
  每寫 300 題分層抽 20 題開單；沒簽的卷 release-next.js 不放上架（2026-12-23 夜檢）。"""
import argparse, collections, concurrent.futures as cf, datetime, difflib, fcntl, html, importlib.util, json, math, os, random, re, shutil, subprocess, sys, tempfile, threading, time, unicodedata, traceback
H = os.path.expanduser('~'); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SH = H + '/TelegramClaude/claude-shared'; ST = os.environ.get('REVIEW_STATE', H + '/.cache/kaohero/review')
CLAUDE = os.environ.get('EXP_CLAUDE_BIN', SH + '/tools/claude-credit.sh'); MODEL = os.environ.get('EXP_MODEL', 'claude-opus-5-6'); ALT = os.environ.get('EXP_ALT_MODEL', 'claude-opus-5-5')
LOG = os.environ.get('REVIEW_LOG', H + '/.claude/exp-review.log'); STOP = os.environ.get('REVIEW_STOP', H + '/.claude/exp-review.stop'); MEM_MIN = int(os.environ.get('MEM_MIN', '3600')); REPORT_SEC = int(os.environ.get('REVIEW_REPORT_SEC', '3600'))
DOUBTS, HIST = 'tools/exp-review-doubts.json', 'tools/exp-review-log.jsonl'
TG = SH + '/machines/claudebot500/tg-sessions/tg-send.sh'
WAKE = SH + '/machines/claudebot500/tg-sessions/tg-wake-line.sh'; CHECK = ST + '/check.json'; EVERY = 40; MINPICK = 20   # 抽驗一份抽 40 題、不滿 40 全看；改動不到 20 題就併進下一份
CAP, FROM, RESET = 95, datetime.datetime(2026, 12, 31, 21, 40), datetime.datetime(2027, 1, 1, 4, 0)   # 週額度：到 95% 收工（留給各線對話，98% 會全線暫停）、換週後不做（Tony 12/31 TG 2707「把用量拿來快開發」），規則在 spent()
if 'REVIEW_GUARD' in os.environ: CAP, FROM, RESET = (lambda g: (int(g[0]), *(datetime.datetime.strptime(x, '%Y-%m-%d %H:%M') for x in g[1:])))(os.environ['REVIEW_GUARD'].split('|'))   # 給測試用：固定的上限與日期，正式的改了測試不用跟著改
KINDS = ('law', 'dispute', 'basis', 'damaged', 'defer'); BLANK_CHECK, BLANK_PICK = 300, 20   # 空白題每寫 300 題分層抽 20 題
lk = threading.RLock(); GL = threading.Lock(); BLANK_N = 20; FAST = 'EXP_CLAUDE_BIN' in os.environ; MARKS = os.environ.get('REVIEW_MARKS')   # 後兩個給測試用
QUOTA = re.compile(r'usage limit|rate limit|overloaded|login|credit balance|authentication|hit your|Connection (refused|closed|error)', re.I)

def drift():
    """案子頁 explanations 的總數跟現值不符時回一句（只通知，不改頁）。"""
    try: r = run('python3', 'tools/blockers-check.py', '--summary')
    except Exception: return ''
    return '\n📄 案子頁的總數已經不是現值，本線下次更新案子頁時換上' if r.returncode == 1 and 'summary' in r.stdout else ''
def now(f='%m/%d %H:%M'): return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime(f)
def log(s):
    with lk: open(LOG, 'a').write(f'{now()} {s}\n'); print(now(), s, flush=True)
def tg(s): subprocess.run([TG, 'kaohero'], input=s.encode(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def run(*a, **k): return subprocess.run(a, capture_output=True, text=True, stdin=subprocess.DEVNULL if 'input' not in k else None, **k)
def njson(*a, **k):
    """跑一支輸出 JSON 的程式。離開碼不是 0 或沒有輸出就報錯停下：以前寫成 stdout or '[]'，記憶體不夠被系統停掉也會當成空清單繼續做（12/31 主線指出）。"""
    r = run(*a, **k)
    if r.returncode or not r.stdout.strip(): raise RuntimeError(nofin(a, r.returncode, r.stderr))
    return json.loads(r.stdout)
def nofin(a, rc, err): return f'{" ".join(map(str, a))[:80]} 沒跑成（離開碼 {rc}{"，被系統停掉，多半是記憶體不夠" if rc in (-9, 137) else ""}）：{err.strip()[-200:]}'
def nlines(*a):
    """同 njson，但輸出一行一筆、邊讀邊用，不整包放進記憶體。離開碼不是 0、一行都沒有、或有半行，讀到最後一樣報錯；前面讀到的不能先拿去用。"""
    with tempfile.TemporaryFile('w+', encoding='utf-8', errors='replace') as e, subprocess.Popen(a, stdout=subprocess.PIPE, stderr=e, stdin=subprocess.DEVNULL, text=True, encoding='utf-8') as p:
        n = bad = 0
        for l in p.stdout:
            try: o = json.loads(l)
            except ValueError: bad = 1; break
            n += 1; yield o
        p.stdout.close(); rc = p.wait(); e.seek(0)
        if rc or bad or not n: raise RuntimeError(nofin(a, rc, e.read() or ('輸出有半行' if bad else '沒有輸出')))
def changed(*p):
    """這些檔有沒有還沒 commit 的改動。git 沒跑成也當成有，不冒險往下寫。"""
    r = run('git', 'status', '--porcelain', *p); return bool(r.returncode or r.stdout.strip())
def jload(f, d=None):
    try: return json.load(open(f, encoding='utf-8'))
    except Exception: return d
def jsave(f, o):
    os.makedirs(os.path.dirname(f) or '.', exist_ok=True); t = f'{f}.{os.getpid()}.{threading.get_ident()}'
    json.dump(o, open(t, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(t, f)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import exp_quota
ENG = {'at': 0, 'v': 'claude' if FAST else ''}; HOLDQ = {}; AGY = {'at': 0, 'why': ''}; EL = threading.Lock(); H5 = exp_quota.H5; H5_GEM = exp_quota.H5_GEM; GWAIT = ['']     # 5 小時窗上限共用 tools/exp_quota.py（codex 80%、gemini 95%）
def engine():
    """這一刻用哪家＝線的當班引擎（shared.md §13），兩分鐘查一次；查不到（切換中）沿用上次的。"""
    if FAST or 'REVIEW_ENGINE' in os.environ and '--apply' not in sys.argv: return os.environ.get('REVIEW_ENGINE', 'claude')   # 指定引擎只准試跑用
    with EL:
        if time.time() - ENG['at'] > 120: ENG['v'] = duty() or ENG['v']; ENG['at'] = time.time()
        return ENG['v']
def far(eng):
    """codex／gemini 現在能不能開下一個；不能回原因。判法共用 tools/exp_quota.py，切換由 tools/engine-relay.sh 做。"""
    if HOLDQ.get(eng, 0) > time.time(): return f'{eng} 剛撞到額度，{now()} 起等 15 分再試'
    u = exp_quota.quota_until_why(eng)
    if u: return u
    if eng == 'codex': return exp_quota.both_why('codex', is_duty=False)
    if eng == 'gemini':
        with EL:                       # 問一次要幾秒，五分鐘內共用同一個讀數
            if time.time() - AGY['at'] > 300: AGY['why'] = exp_quota.both_why('gemini', is_duty=False); AGY['at'] = time.time()
        return AGY['why']
    return ''
def gate():
    """可以開下一卷就回 True；要停回 False。額度暫停、記憶體不足時在這裡等。"""
    said = ''
    while True:
        if os.path.exists(STOP): GWAIT[0] = ''; return False
        if FAST: GWAIT[0] = ''; return True
        why = ''; eng = engine()
        if eng != 'claude':
            why = far(eng) if eng else '查不到當班引擎'
            if not why: GWAIT[0] = ''; return True
            GWAIT[0] = why
            if why[:9] != said[:9]: log('等：' + why); said = why
            time.sleep(120); continue
        mem = int(re.search(r'MemAvailable:\s+(\d+)', open('/proc/meminfo').read())[1]) // 1024
        try: until = int(open(H + '/.claude/channels/telegram-kaohero/paused-until').read().strip() or 0)
        except Exception: until = 0
        try: sl = open(H + '/.claude/session-limit.state').read()
        except Exception: sl = ''
        try: wk = open(H + '/.claude/session-limit-week.state').read()
        except Exception: wk = ''
        if until > time.time(): why = '額度暫停中（paused-until）'
        elif re.search(r'^mode=pause', wk, re.M): why = '週額度暫停中（session-limit-week）'
        elif re.search(r'^mode=(pause|hit)', sl, re.M): why = '5 小時額度暫停中（session-limit）'
        else:
            r = run(SH + '/tools/ai-quota-ok.sh', 'claude')
            if r.returncode == 1: why = r.stdout.strip()
            elif mem < MEM_MIN: why = f'可用記憶體 {mem} MB < {MEM_MIN}'
        if not why: GWAIT[0] = ''; return True
        if '記憶體' not in why and (e := spent()): open(STOP, 'w').close(); log(f'{why}，又碰上{e}：不等了，收工'); GWAIT[0] = ''; return False
        GWAIT[0] = why
        if why[:6] != said[:6]: log('等：' + why); said = why
        time.sleep(60 if '記憶體' in why else 300)
def tpe(): return datetime.datetime.strptime(os.environ['REVIEW_NOW'], '%Y-%m-%d %H:%M') if 'REVIEW_NOW' in os.environ else datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).replace(tzinfo=None)
def when(s, t):
    """紀錄裡的「12-22 22:51」沒有年份：取離 t 最近的那一年。"""
    return min((datetime.datetime.strptime(f'{t.year + d}-{s}', '%Y-%m-%d %H:%M') for d in (-1, 0, 1) if s[:5] != '02-29' or (t.year + d) % 4 == 0), key=lambda x: abs(x - t))
def marks():
    try: return [l for l in open(MARKS or H + '/.claude/tg-autoswitch.log', encoding='utf-8', errors='replace') if re.match(r'\d\d-\d\d \d\d:\d\d .*主桶 \d+%', l)]
    except OSError: return []
pct = lambda l: int(re.search(r'主桶 (\d+)%', l)[1])
def week():
    """週額度主桶 (%, 那一行的時間)；讀不到回 (None, '')。"""
    x = marks()[-1:]; return (pct(x[0]), x[0][:11].replace('-', '/')) if x else (None, '')
def spent():
    """週額度到了就回原因＝整批收工，不等、不自己再開（主線 1224-1740-rh）。① 主桶 ≥ CAP ② 過了換週 RESET ③ FROM 之後讀數掉 30 點以上＝有人用重置券。
    之後要再跑：Tony 說了新的上限，才改 CAP、FROM、RESET。"""
    t = tpe()
    if t >= RESET: return f'已過 {RESET:%m/%d %H:%M} 換週，等 Tony 說新的上限'
    v = [pct(l) for l in marks() if when(l[:11], t) >= FROM]
    if v and max(v) - v[-1] >= 30: return f'週額度從 {max(v)}% 掉到 {v[-1]}%（重置過），等 Tony 說新的上限'
    return f'週額度 {v[-1]}%，到上限 {CAP}%' if v and v[-1] >= CAP else ''
def opened(): return [c for c in (jload(CHECK) or {}).get('list', []) if c['status'] == 'open']
def hold():
    """開新的一卷之前：抽驗沒簽、讀數太舊。要等回原因，可以開回空字串。週額度到上限是收工不是等，在 spent()。"""
    if len(opened()) >= 2: return f'抽驗第 {"、".join(str(c["id"]) for c in opened())} 份還沒簽'
    if engine() != 'claude': return ''
    t, L = tpe(), marks()
    return '週額度讀數超過 90 分鐘沒更新，等 tg-autoswitch.log' if not L or t - when(L[-1][:11], t) > datetime.timedelta(minutes=90) else ''
def duty():
    if FAST: return 'claude'          # 測試用假模型，不必連 runner 查當班（一次 4 秒）
    r = run('timeout', '90', 'bash', SH + '/machines/claudebot500/tg-sessions/line-engine.sh', 'kaohero', '--check')
    m = re.search(r'現在由：([a-z]+)', r.stdout); return m[1] if m else ''

_LAW = {}
def _law():
    if not _LAW:
        sp = importlib.util.spec_from_file_location('khlaw', 'tools/law.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
        _LAW.update(m=m, laws=m.load(), idx={})
    return _LAW['m'], _LAW['laws']
_LK = threading.Lock()
def near(q, name, have, k=2):
    """同一部法裡跟題目最像的 k 條（二字詞 idf）。引錯條號時，對的那一條多半在這裡。"""
    A = _law()[1].get(name, {'arts': {}})['arts']; g = lambda t: {t[i:i + 2] for i in range(len(t) - 1) if re.fullmatch('[\u4e00-\u9fff]{2}', t[i:i + 2])}
    if name not in _LAW['idx']:
        G = {a: g(t) for a, t in A.items()}; _LAW['idx'][name] = (G, collections.Counter(b for v in G.values() for b in v))
    G, df = _LAW['idx'][name]; Q = g(q); N = len(G) or 1
    sc = sorted(((sum(math.log(1 + N / df[b]) for b in Q & v) / (20 + len(v)) ** .5, a) for a, v in G.items() if v), reverse=True)
    return [a for x, a in sc[:k + len(have)] if a not in have and x > 0][:k]
DEFQ = re.compile(r'所稱|定義|是指|係指|指的是'); DEFA = re.compile(r'(用詞|用語|名詞).{0,12}(定義|意義|如下)')   # 定義條：舊詳解引錯條號時，不附這條審題的人就看不到真正的定義（抽驗第 90 份）
def gone(r):
    """已廢止的法規在條文標題標出來（抽驗第 102、104 份：把廢止的辦法當現行依據）。"""
    d = str((r or {}).get('date') or ''); return '' if not (r or {}).get('drop') else f'（⚠ 這部法已於 {int(d[:4]) - 1911} 年 {int(d[4:6])} 月 {int(d[6:8])} 日廢止）' if len(d) == 8 else '（⚠ 這部法已廢止）'
def fixlaws(pid): return [n for r in jload('tools/law-fixed.json', []) if re.search(r['re'], pid) for n in r['laws']]
def laws(pairs, mx=50000, fix=()):
    """pairs＝[(題目, 要審的文字)…]。附：引到的條文＋同一部法裡跟題目最像的兩條；只寫法規名沒寫條號的也附最像的兩條；fix＝這個科目常考的法規（law-fixed.json），一條都沒引到的題從這裡附最像的三條；講到定義的附該法的定義條；出處裡查不到的法規名列出來。"""
    with _LK:
        m, L = _law(); ks, nr, uk, df = [], [], [], []
        for q, t in pairs:
            c = m.cited(q + '\n' + t, L); ks += [x for x in c if x not in ks]; u = m.unknown(t, L); uk += [x for x in u if x not in uk]
            ns = list(dict.fromkeys([x[0] for x in c] + m.named(t, L) + [b for a, b in u if b]))
            if DEFQ.search(q + t): df += [(n, a) for n in ns if n in L for a, x in L[n]['arts'].items() if len(x) < 2500 and DEFA.search(x[:60])]
            for n in ns: nr += [(n, a) for a in near(q, n, {x[1] for x in c if x[0] == n})]
            if fix and not c: nr += m.near(q, list(fix), L, 3)
        df = [x for x in dict.fromkeys(df) if x not in ks]; nr = [x for x in dict.fromkeys(nr) if x not in ks and x not in df]
    if not ks and not nr and not uk and not df: return ''
    out, used = [], 0
    if uk: out.append('出處寫的這些名稱，全國法規資料庫沒有同名的現行法規（可能是舊名、寫錯名，也可能本來就不是臺灣的法規）：' + '；'.join(a + (f'（最像的現行法規：{b}）' if b else '') for a, b in uk) + '\n')
    for tag, lst in (('', ks), ('（這部法的定義條）', df), ('（沒被引用，但內容跟某題接近）', nr)):
        for n, a in lst:
            t = f'【{n} 第 {a} 條】{gone(L.get(n))}{tag}\n' + m.text(L, n, a) + '\n'
            if used + len(t) > mx: out.append('（其餘條文太長沒附；沒附的不要判錯）'); return '=== 現行條文（全國法規資料庫原文）===\n' + '\n'.join(out)
            used += len(t); out.append(t)
    return '=== 現行條文（全國法規資料庫原文）===\n' + '\n'.join(out)
_HB = {}
def hbook(pairs, mx=40000):
    """警察偵查犯罪手冊是行政規則，全國法規沒有；引到它的題附兩個版本裡引到的點與最像的兩點（抽驗第 92 份：第 84 點其實是案情研判）。"""
    ps = [(q, t) for q, t in pairs if re.search('偵查犯罪(手冊|規範)', q + t)]
    if not ps: return ''
    with _LK:
        L = _law()[1]
        if not _HB:
            d = jload('tools/handbook.json'); _HB.update({'警察偵查犯罪手冊（108 年版）': d['108'], '警察偵查犯罪手冊（現行版）': d['now']})
            L.update({n: {'arts': a} for n, a in _HB.items()})
        ks = []
        for q, t in ps:
            c = {x for m in re.finditer(r'(?:手冊|規範)[》」]?((?:[^。；\n]{0,6}第\s*\d+\s*[點條])+)', t) for x in re.findall(r'\d+', m[1])}
            for n, A in _HB.items(): ks += [(n, a, '') for a in sorted(c, key=int) if a in A] + [(n, a, '（沒被引用，但內容跟某題接近）') for a in near(q, n, c, 3)]
        for n in _HB: L.pop(n, None)
    out, used = [], 0
    for n, a, tag in dict.fromkeys(ks):
        x = f'【{n} 第 {a} 點】{tag}\n{_HB[n][a][:1100]}\n'
        if used + len(x) > mx: break
        used += len(x); out.append(x)
    return '=== 警察偵查犯罪手冊原文（兩個版本點號不同）===\n' + '\n'.join(out) + '\n'
_PR = {}
def prules(pairs, mx=30000):
    """受理報案、警勤區這幾部警政署規定，全國法規沒有；題目或詳解講到就附引到的點與最像的三點（抽驗第 104 份：三聯單那題的說法和出處都跟原文不符）。"""
    ks = []
    with _LK:
        L = _law()[1]
        if not _PR: _PR.update(jload('tools/police-rules.json'))
        P = {n: v for n, v in _PR.items() if isinstance(v, dict) and 'a' in v}
        L.update({n: {'arts': v['a']} for n, v in P.items()})
        try:
            for q, t in pairs:
                for n, v in P.items():
                    if not re.search(_PR['trig'][v['g']], q + t): continue
                    c = {x for m in re.finditer(v['cite'] + r'[》」]?((?:[^。；\n]{0,14}第\s*\d+\s*[點條])+)', q + '\n' + t) for x in re.findall(r'第\s*(\d+)\s*[點條]', m[1])}
                    ks += [(n, a, '') for a in sorted(c, key=int) if a in v['a']] + [(n, a, '（沒被引用，但內容跟某題接近）') for a in near(q, n, c, 4)]
        finally:
            for n in P: L.pop(n, None)
    out, used = [], 0
    for n, a, tag in dict.fromkeys(ks):
        x = f'【{n} 第 {a} 點】{tag}\n{P[n]["a"][a][:1500]}\n'
        if used + len(x) > mx: break
        used += len(x); out.append(x)
    return '=== 警察受理報案／警勤區規定原文 ===\n' + '\n'.join(out) + '\n' if out else ''
def juds(pairs, mx=36000):
    """引到大法官解釋的題附解釋文，加理由書裡跟那題最像的三段（抽驗第 98 份：釋字 613 寫停止職務，詳解寫成免職）。"""
    if 'j' not in _JD:
        sp = importlib.util.spec_from_file_location('khjud', 'tools/jud.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); _JD['j'] = m
    J, by = _JD['j'], {}
    for q, t in pairs:
        for n in J.cited(q + '\n' + t): by.setdefault(n, []).append(q + t)
    g = lambda t: {t[i:i + 2] for i in range(len(t) - 1) if re.fullmatch('[\u4e00-\u9fff]{2}', t[i:i + 2])}
    out, used = [], 0
    for n, qs in by.items():
        d = J.get(n)
        if not d: continue
        pick, G = set(), [g(x) for x in d['li']]; df = collections.Counter(b for v in G for b in v)
        for q in qs:
            Q = g(q); sc = sorted(((sum(math.log(1 + len(G) / df[b]) for b in Q & v) / (40 + len(v)) ** .5, i) for i, v in enumerate(G)), reverse=True)
            pick |= {i for x, i in sc[:3 if len(qs) < 3 else 2] if x > 0}
        x = f'【釋字第 {n} 號】{d["date"]}\n解釋文：{d["wen"][:1500]}\n' + ''.join(f'理由書（節錄）：{d["li"][i][:900]}\n' for i in sorted(pick))
        if used + len(x) > mx: out.append('（其餘解釋太長沒附；沒附的不要判錯）\n'); break
        used += len(x); out.append(x)
    return '=== 大法官解釋原文（憲法法庭網站）===\n' + '\n'.join(out) + '\n' if out else ''
_JD = {}
RSUF = r'(?:要點|作業規定|處理規定|實施規定|管理規定|作業規範|處理規範|執法規範|勤務規範|注意事項|作業程序|精進作為|須知|作業基準|作業手冊|安全規範|戰術處置程序)'
RPAT = re.compile(r'(?<![\u4e00-\u9fff])([\u4e00-\u9fff]{2,40}?' + RSUF + r')(?![\u4e00-\u9fff])')
RBAD = re.compile(r'相關|上開|上述|本要點|該|前述|此|其|規定之|係|為應|不符|違反')
def rnames(t):
    """文字裡長得像行政規則名稱的（要點、作業規定、作業程序…）。"""
    o = [re.sub(r'^(?:依據|依照|按照|根據|依|按|參照|現行|參考|另|與|及)', '', x) for x in RPAT.findall(re.sub(r'第\s*\d+\s*[點條]', '|', t))]
    return [x for x in dict.fromkeys(o) if len(x) >= 8 and not RBAD.search(x)]
NOTREAL = ('刑案現場勘察與採證作業程序',)     # 查不到這個規定，舊詳解卻互抄了十幾題，次數多騙過下面的門檻（抽驗第 107 份）；真名是刑事鑑識規範
def rare(pairs):
    """詳解引的行政規則名稱：全國法規查無、題目沒寫過、全站詳解又只出現 5 題以下的列出來，多半是編的（抽驗第 98 份：失蹤人口查訪搜尋處理作業規定，真名是失蹤人口查尋作業要點）。"""
    with _LK:
        L = _law()[1]
        if 'c' not in _JD:
            c, st = collections.Counter(), set()
            for q, x in nlines('node', '--max-old-space-size=200', '-e', NDUMP): st.update(rnames(q)); c.update(rnames(x))
            _JD.update(c=c, st=st)
    c, st = _JD['c'], _JD['st']; out = []
    for x in NOTREAL: c[x] = 0
    ok = [x for x, k in c.items() if k > 5 or x in st]
    for q, t in pairs:
        for x in rnames(t):
            if x in L or x in st or c[x] > 5 or x in q or x in [o[0] for o in out]: continue
            out.append((x, (difflib.get_close_matches(x, ok, 1, .6) or [None])[0]))
    return '=== 少見的行政規則名稱（全國法規查無、題目沒出現過、全站幾乎沒別題引用，多半不是真名）===\n' + '；'.join(a + (f'（名稱最像的常見規定：{b}）' if b else '') for a, b in out) + '\n\n' if out else ''
# 一份一份讀、讀完就放掉、一行印一題：全部留在記憶體要 1,257 MB，複查測試兩組一起跑就撞本線 4 GB 上限（1/2 05:44 被停）；改完約 290 MB
NDUMP = r"""const fs=require('fs'),d=process.cwd()+'/js/data/exam/';let b='';
for(const f of fs.readdirSync(d)){global.window={};require(d+f);delete require.cache[require.resolve(d+f)];module.children.length=0;
for(const p of Object.values(window.APP_EXAM_PAPERS))for(const q of p.qs)if(q.exp&&/要點|規定|規範|事項|程序|作為|須知|基準|手冊/.test(q.q+q.o.join()+q.exp)){b+=JSON.stringify([q.q+'\n'+q.o.join('\n'),q.exp])+'\n';if(b.length>1<<20){fs.writeSync(1,b);b=''}}}
fs.writeSync(1,b)"""
def ref(pairs, pid=''): return hbook(pairs) + prules(pairs) + juds(pairs) + rare(pairs) + laws(pairs, fix=fixlaws(pid))
def remote(eng, p, T, sub, outs, tpl, web):
    """送到 runner 給 codex／gemini 答（tools/exp-ask-remote.py）。回 (各檔內容, 錯誤訊息, 用量)。題目的圖和詳解檔一起打包過去，路徑換成那邊的。"""
    D = tempfile.mkdtemp(prefix='kh-rv-', dir=T); RD = '/var/tmp/' + os.path.basename(D); imgs = []
    try:
        for f in filter(os.path.isfile, dict.fromkeys(re.findall(r'圖檔：(\S+)', p))):   # 說明文字也有「圖檔：」三個字
            n = f'img{len(imgs) + 1}{os.path.splitext(f)[1]}'; shutil.copy(f, f'{D}/{n}'); imgs.append(n); p = p.replace(f, f'{RD}/{n}（附圖 {len(imgs)}）')
        fs = [os.path.basename(f) for f in sub.get('EXPFILES', '').split('、') if f]
        for n in fs: shutil.copy(f'{T}/{n}', f'{D}/{n}')
        open(f'{D}/prompt.md', 'w', encoding='utf-8').write(p.replace(T + '/', RD + '/'))
        shape = lambda o: 'web' if o == 'web' else 'blankjudge' if tpl.startswith('blank-judge') else re.sub(r'\d*\.json$', '', o)
        jsave(f'{D}/job.json', {'engine': eng, 'outs': [[re.sub(r'\.json$', '', o), shape(o)] for o in outs], 'web': web, 'images': imgs, 'files': fs,
                                'model': os.environ.get('EXP_CODEX_MODEL' if eng == 'codex' else 'EXP_AGY_MODEL', ''), 'effort': os.environ.get('EXP_EFFORT', 'medium')})
        shutil.copy('tools/exp-ask-remote.py', D)
        cmd = os.environ.get('EXP_REMOTE_SH', 'ssh -o BatchMode=yes -o ConnectTimeout=15 -o ServerAliveInterval=30 tonychuangtw@192.168.1.173').split()
        sh = f"export PATH=$HOME/.npm-global/bin:$HOME/.local/bin:$PATH; mkdir -p {RD} && trap 'rm -rf {RD}' EXIT && tar xf - -C {RD} && python3 {RD}/exp-ask-remote.py {RD}"
        tar = subprocess.run(['tar', 'cf', '-', '-C', D, '.'], capture_output=True).stdout
        try: r = subprocess.run([*cmd, sh], input=tar, capture_output=True, timeout=3400); so, se = r.stdout.decode('utf-8', 'replace'), r.stderr.decode('utf-8', 'replace')
        except subprocess.TimeoutExpired: so, se = '', 'timeout'
        try: d = json.loads(so.strip().splitlines()[-1])
        except (ValueError, IndexError): return [None] * len(outs), se[-900:] or '沒有輸出', {}
        return [d['result'].get(re.sub(r'\.json$', '', o)) for o in outs], '', d['use']
    finally: shutil.rmtree(D, ignore_errors=True)
class Blocked(Exception): pass     # 兩顆模型的安全防護都擋：列進 blocked.json，不自動重送
FLAG = re.compile(r'safeguards flagged', re.I)
def blocked(): return jload(f'{ST}/blocked.json') or {}
def ask(tpl, T, sub, outs, turns, need=(), part=1.0, web=False):
    """開一個全新 session；outs＝要寫出的檔名。回 (各檔內容, 用量)。撞額度就等了再試。
    web＝讀外面網頁的：只給上網與讀 repo 裡的圖，不能寫檔、不能跑指令，結果從最後一則回覆取。"""
    acc = ['--tools', 'Read,WebSearch,WebFetch', '--allowedTools', 'WebSearch,WebFetch,Read(img/**)', '--permission-mode', 'dontAsk'] if web else ['--allowedTools', 'Read,Write', '--dangerously-skip-permissions']
    p = open('tools/' + tpl, encoding='utf-8').read()
    for k, v in {**sub, 'T': T}.items(): p = p.replace(f'__{k}__', v)
    use = {'cost': 0, 'sec': 0, 'out': 0, 'calls': 0, 'models': {}}; mdl = MODEL     # models＝實際回答的模型與輸出字數（claude 被擋時會自己換一顆）
    i = n = 0
    while i < 3 and n < 40:           # 撞 codex／gemini 額度不算一次，等到有額度；最多 40 輪
        n += 1
        for o in outs:
            if os.path.exists(f'{T}/{o}'): os.remove(f'{T}/{o}')
        with GL:                      # 每開一個 session 前都看額度與記憶體；錯開 4 秒，讓前一個吃的記憶體先算進來
            if not gate(): return None, use
            time.sleep(0 if FAST else 4)
        eng = engine()
        if eng != 'claude':
            t0 = time.time(); res, msg, u = remote(eng, p, T, sub, outs, tpl, web)
            use['sec'] += time.time() - t0; use['calls'] += 1; use['out'] += u.get('out', 0); add(use['models'], {eng: u.get('out', 0)}); add(use, {'in': u.get('in', 0)})
            got = {x.get('k') for x in res[0] if isinstance(x, dict)} if need and isinstance(res[0], list) else set()
            if all(isinstance(x, list) for x in res) and len(got & set(need)) >= part * len(set(need)): return res, use
            hit = QUOTA.search(msg) or re.search(r'quota|RESOURCE_EXHAUSTED|\b429\b', msg, re.I)
            log(f'  {sub.get("TITLE", tpl)} {eng} {"撞額度" if hit else f"第 {i + 1} 次沒寫齊"}：{" ".join(msg.split())[:500] or f"題號只有 {len(got & set(need))}/{len(set(need))}"}')
            if hit: HOLDQ[eng] = time.time() + (0 if FAST else 900)
            else: i += 1
            continue
        t0 = time.time(); env = {**os.environ, 'CLAUDE_CREDIT': 'off', 'CLAUDE_CREDIT_TAG': 'kaohero-exp-review', 'DISABLE_AUTOUPDATER': '1'}
        env.pop('TELEGRAM_STATE_DIR', None)
        try:
            r = subprocess.run([CLAUDE, '-p', '--model', mdl, *acc, '--no-session-persistence',
                                '--disable-slash-commands', '--output-format', 'json', '--setting-sources', '', '--exclude-dynamic-system-prompt-sections',
                                '--max-turns', str(turns + 3 * i)], input=p, capture_output=True, text=True, timeout=3000, env=env)
            so, se = r.stdout, r.stderr
        except subprocess.TimeoutExpired: so, se = '', 'timeout'
        try: d = json.loads(so)
        except Exception: d = {}
        use['sec'] += time.time() - t0; use['calls'] += 1; use['cost'] += d.get('total_cost_usd') or 0; use['out'] += (d.get('usage') or {}).get('output_tokens', 0)
        mu = {k: v.get('outputTokens', 0) for k, v in (d.get('modelUsage') or {}).items()}; add(use['models'], mu)
        res = [jarr(d.get('result'))] if web else [jload(f'{T}/{o}') for o in outs]
        got = {x.get('k') for x in res[0] if isinstance(x, dict)} if need and isinstance(res[0], list) else set()   # need＝第一個檔一定要有的題號
        if all(isinstance(x, list) for x in res) and len(got & set(need)) >= part * len(set(need)): return res, use
        msg = ' '.join((se[-600:] + ' ' + str(d.get('subtype', '')) + ' ' + str(d.get('result', ''))).split())
        flag = FLAG.search(se + str(d.get('result', ''))); log(f'  {sub.get("TITLE", tpl)} 第 {i + 1} 次沒寫齊（送 {mdl}，實際 {"、".join(mu) or "不明"}）：{msg if flag else msg[:600]}')
        if flag:                      # 被安全防護擋：同一顆不再送，原文照送另一顆一次；⛔ 不改寫題目或提示詞
            if mdl == ALT: raise Blocked(msg)
            mdl = ALT; i += 1; continue
        if QUOTA.search(se + str(d.get('result', ''))): time.sleep(900 if not os.path.exists(STOP) else 0)
        i += 1
    return None, use
def jarr(t):
    try: return json.loads(t[t.index('['):t.rindex(']') + 1])
    except Exception: return None
def add(a, b):
    for k in b:
        if isinstance(b[k], dict): add(a.setdefault(k, {}), b[k])
        else: a[k] = round(a.get(k, 0) + b[k], 3)
def chk(kind, rows):   # 用 set-exp／set-note 驗格式，回 {k: 錯誤}
    bad = {}
    for r in rows:
        with tempfile.NamedTemporaryFile('w', suffix='.json', encoding='utf-8') as f:
            json.dump([r['p']], f, ensure_ascii=False); f.flush(); x = run('node', f'tools/set-{kind}.js', f.name)
        if x.returncode: bad[r['k']] = (x.stdout + x.stderr).strip().split('\n')[0][:200]
    return bad
def qtext(it, k, ans=True): return f'#{k} {it["block"]}' + (f'\n  正解={it["ans"]}' if ans else '') + '\n'

CN = '零一二三四五六七八九'
def cn(n):
    if n >= 10000: return str(n)
    o, z = '', False
    for u, w in ((1000, '千'), (100, '百'), (10, '十'), (1, '')):
        d = n // u % 10
        if d: o += ('零' if z and o else '') + CN[d] + w; z = False
        else: z = True
    return o[1:] if o.startswith('一十') else o
def newnum(old, new, src):
    """改出來的新數字，在題目、舊詳解、附的條文裡都找不到的（中文數字也算找到）。"""
    ns = lambda t: set(re.findall(r'(?<![A-Za-zα-ω\d.])(?<![A-Za-z]-)\d+(?:\.\d+)?(?!-[A-Za-z])(?![\d.]*\d)', t)); base = ns(old + src)
    return sorted(x for x in ns(new) - base if '.' in x or cn(int(x)) not in src)
STUDY = re.compile(r'等人|研究|文獻|報告指出|[A-Z][a-z]+ ?(?:et al|[（(]?(?:19|20)\d\d)')
def arts(text):
    """文字裡引到的條號與條文原文（不找相近條文，快）。"""
    with _LK: m, L = _law()
    ks = m.cited(text, L)
    return '\n'.join(f'{a} ' + (m.text(L, n, a) if a in L.get(n, {'arts': {}})['arts'] else '') for n, a in ks)
def fresh(text, src):
    """空白題用。回 (題目、跳過理由、條文裡都沒有的數字, 其中寫在「某研究」那句裡的)。出處那行與年份不算。"""
    b = re.sub(r'(?m)^📚.*$', '', text); yr = lambda x: re.fullmatch(r'(?:19|20)\d\d', x)
    al = [x for x in newnum('', b, src) if not yr(x)]
    return al, sorted({x for s in re.split(r'[。；\n]', b) if STUDY.search(s) for x in newnum('', s, src) if not yr(x)})
GUESS = re.compile(r'(?:配合|依|由|照|按|從)(?:公布|官方)?(?:的)?(?:正解|答案)[^。；]{0,8}(?:推得|推定|反推|回推|倒推|推回)|為(?:了)?(?:符合|配合)(?:公布|官方)?(?:的)?(?:正解|答案)')
def nowexp(pids): return {(it['pid'], it['n']): it['exp'] for p in sorted(pids) for it in njson('node', 'tools/exp-review-dump.js', p)}
def still(wrong, exp):
    """被指為錯的句子還在不在現文：跟站上掛標示同一套（tools/exp-doubt-live.js 的 still，測試逐題比對兩邊）。
    模型引的錯句常是「前半…後半」或只有開頭照抄，整段比會以為改掉了——12/26 查到這樣會誤刪 161 筆。沒有可比的句子回 None。"""
    nz = lambda s: re.sub(r'\s', '', s or ''); ps = [p for p in map(nz, re.split(r'[／…；\n]', wrong or '')) if len(p) > 3]
    return any(p[:12] in nz(exp) for p in ps) if ps else None
def mergedoubt(old, db, gone, fixed, cur):
    """存疑清單併新的（2026-12-25 夜檢）：同題以新的為準，gone／fixed 移出；重核過的卷（cur 有那卷）沒再報的舊存疑，
    被指為錯的那句已經不在現文裡才移出，還在就留著——實測 68 題沒再報的，有好幾題是真的錯，不能因為這次沒報就當沒事。"""
    new = {(y['pid'], y['n']) for y in db}; ck = {(x['pid'], x['n']): x for x in old if x.get('checked')}; ps = {p for p, _ in cur}
    def stay(x):
        k = (x['pid'], x['n'])
        if k in new or k in gone or k in fixed: return False
        if x['pid'] not in ps or x.get('cat') == 'blank' or x.get('checked'): return True
        return still(x.get('wrong'), cur.get(k)) is not False   # 沒有可比的句子就留著
    for y in db:                       # 手查過「找不到可靠出處」的標記不能被重核洗掉
        o = ck.get((y['pid'], y['n']))
        if o and o.get('cat') == y.get('cat'): y['checked'], y['checkedwhy'] = o['checked'], o.get('checkedwhy', '')
    return [x for x in old if stay(x)] + db
def verdict(f, src):
    """回 (套不套用, 不套用的原因)。"""
    j = f.get('judge') or []
    if len(j) != 2 or not all(x['old'] == 'err' and x['new'] == 'ok' for x in j): return False, ''
    if any(GUESS.search(w or '') for w in (f.get('why'), *(x.get('why') for x in j))): return False, '理由寫明是照正解湊出來的，沒有原文可對'   # 12/24 第 119 份：國營銀行貸款被說成免沖銷
    if any(x.get('fit') for x in j): return False, '盲評：蓋住正解看，改稿的理由推不出結論'
    ss = [x.get('src', '') for x in j]
    if any(x not in ('law', 'calc', 'core') for x in ss): return False, '兩次盲評都說有錯，但要翻書或指引才能確定，沒有原文可對'
    nn = [] if ss == ['calc', 'calc'] else newnum(f['old'], f['exp'], src)
    return (False, '改出的新數字在條文與題目裡找不到：' + '、'.join(nn)) if nn else (True, '')
def review(pid):
    """做完整才回紀錄；沒做完回 None，第一步的結果留在 <卷>.part，下次只補缺的盲評。"""
    items = njson('node', 'tools/exp-review-dump.js', pid); by = {it['n']: it for it in items}; PF = f'{ST}/review/{pid}.part'
    if not items: return {'pid': pid, 'title': pid, 'at': now('%Y-%m-%d %H:%M'), 'n': 0, 'use': {'cost': 0, 'sec': 0}, 'findings': [], 'ansdiff': []}
    T = tempfile.mkdtemp(prefix='exp-review-', dir=os.environ.get('XDG_RUNTIME_DIR', '/tmp'))
    try:
        pt = jload(PF)
        if pt and any(f['k'] not in by or by[f['k']]['exp'] != f['old'] for f in pt['fnd']): pt = None   # 題庫改過，重做
        if not pt:
            use, fs = {}, []
            for i in range(0, len(items), 25):
                f = f'{T}/exp-{i // 25 + 1}.txt'; fs.append(f)
                open(f, 'w', encoding='utf-8').write('\n\n'.join(f'#{it["n"]} 正解={it["ans"]}\n{it["exp"]}' for it in items[i:i + 25]))
            body = '\n'.join(qtext(it, it['n'], False) for it in items); fig = any(it['figs'] for it in items)
            res, u = ask('review-prompt.md', T, {'TITLE': f'{items[0]["title"]}（{pid}，{len(items)} 題）', 'EXPFILES': '、'.join(fs), 'LAWS': ref([(it['block'], it['exp']) for it in items], pid), 'QUESTIONS': body,
                'FIGSTEP': '先在一則回覆裡一次 Read 全部「圖檔：」。圖看不清楚的題 mine 填 ?。' if fig else ''}, ['answers.json', 'findings.json'], 5 if fig else 4, by, .9)
            add(use, u)
            if res is None: return None
            mine = {a.get('k'): a for a in res[0]}; fnd = [f for f in res[1] if f.get('k') in by]
            for f in fnd: f['old'] = by[f['k']]['exp']; f['n'] = f['k']
            cand = [f for f in fnd if f.get('exp') and f['exp'] != f['old'] and f.get('cat') != '正解存疑']
            bad = chk('exp', [{'k': f['k'], 'p': {'pid': pid, 'n': f['k'], 'exp': f['exp']}} for f in cand])
            for f in cand: f.update({'bad': bad[f['k']]} if f['k'] in bad else {'flip': random.random() < .5})
            pt = {'use': use, 'fnd': fnd, 'js': [None, None],
                  'ansdiff': [{'n': k, 'ans': by[k]['ans'], **{x: a.get(x) for x in ('mine', 'sure', 'key')}} for k, a in mine.items() if k in by and a.get('mine') != by[k]['ans']]}
            jsave(PF, pt)
        fnd, use = pt['fnd'], pt['use']; cand = [f for f in fnd if 'flip' in f]
        if cand:
            P = [(by[f['k']]['block'], f['old'] + '\n' + f['exp']) for f in cand]; lw = ref(P, pid)
            def judge(r):
                if pt['js'][r]: return
                b = ''
                for f in cand:
                    a = (f['old'], f['exp']) if f['flip'] ^ (r == 1) else (f['exp'], f['old'])
                    b += qtext(by[f['k']], f['k']) + f'--- 甲 ---\n{a[0]}\n--- 乙 ---\n{a[1]}\n\n'
                res, u = ask('review-judge-prompt.md', T, {'TITLE': f'{pid} 盲評{r + 1}', 'OUT': f'judge{r}.json', 'LAWS': lw, 'QUESTIONS': b}, [f'judge{r}.json'],
                             4 if any(by[f['k']]['figs'] for f in cand) else 2, [f['k'] for f in cand])
                with lk: add(use, u); pt['js'][r] = res and res[0]
            with cf.ThreadPoolExecutor(2) as ex: list(ex.map(judge, (0, 1)))
            jsave(PF, pt)
            if not all(pt['js']): return None
            for f in cand:
                f['judge'] = []
                for r in (0, 1):
                    x = next(x for x in pt['js'][r] if x.get('k') == f['k']); of = f['flip'] ^ (r == 1)   # of：甲＝舊
                    f['judge'].append({'old': x.get('jia' if of else 'yi', 'none'), 'new': x.get('yi' if of else 'jia', 'none'), 'src': x.get('src', ''), 'why': x.get('why', ''), 'fit': x.get('fit') in ('both', 'yi' if of else 'jia')})
        for f in fnd:
            f['take'], w = verdict(f, by[f['k']]['block'] + (lw if cand else '')) if 'flip' in f else (False, '')
            if w: f['bad'] = w
            f.pop('flip', None)
        return {'pid': pid, 'title': items[0]['title'], 'at': now('%Y-%m-%d %H:%M'), 'n': len(items), 'use': use, 'findings': fnd, 'ansdiff': pt['ansdiff']}
    finally: shutil.rmtree(T, ignore_errors=True)

# ── 上網查證 ──
NOSRC = re.compile(r'(^|\.)(kaohero|yamol|wikipedia|wikiwand|reddit|quora|medium|quizlet|studocu|coursehero|chegg|brainly|scribd|dcard|ptt|mobile01|facebook|instagram|threads|youtube|pixnet|blogspot|wordpress|matters|vocus|zhihu|baidu|csdn|docsity|brainscape|cram|proprofs|knowt|gkseries|testbook|pharmacy180|slideshare|perplexity|chatgpt|x)\.(com|org|net|tw|cc|co|me|ai|edu|io)(\.|$)', re.I)
EN = dict(zip('one two three four five six seven eight nine ten eleven twelve'.split(), range(1, 13)))
_PG = {}
def page(url):
    """重抓網頁的文字；抓不到回 ''。"""
    if FAST: return open(os.environ['FAKE_DIR'] + '/page', encoding='utf-8').read()
    if url in _PG: return _PG[url]
    m = re.match(r'https?://([^/:?#]+)', url); t = ''
    if not m or '.' not in m[1] or re.fullmatch(r'[\d.]+', m[1]) or m[1].endswith(('.local', '.internal')): return ''
    with tempfile.NamedTemporaryFile() as f:
        for ua in ('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36', 'curl/8.5.0'):
            c = run('curl', '-sSL', '--compressed', '--proto', '=http,https', '--proto-redir', '=http,https', '-m', '60', '--max-filesize', '40000000', '-A', ua, '-o', f.name, '-w', '%{http_code}', '--', url)
            if c.returncode or not c.stdout.startswith('2'): continue
            b = open(f.name, 'rb').read()
            if b[:5] == b'%PDF-': t = run('timeout', '60', 'pdftotext', f.name, '-').stdout
            else:
                e = re.search(rb'charset=["\']?([\w-]+)', b[:3000]); t = b.decode(e[1].decode() if e and e[1].lower() in (b'big5', b'gbk', b'gb2312', b'iso-8859-1', b'windows-1252') else 'utf-8', 'replace')
                t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'(?is)<(script|style)\b.*?</\1>', ' ', t)))
            if len(t) > 500: break
    _PG[url] = t; return t
def inpage(text, quote):
    """原文在不在頁面裡：只比字母數字；換行、標點、註腳號造成的小差異容許一成五。"""
    nz = lambda t: re.sub(r'[\W_]+', '', re.sub(r'\[[\d,\s–-]+\]', '', unicodedata.normalize('NFKC', t))).lower(); P = nz(text)
    ps = [q for q in (nz(x) for x in re.split(r'\.{3,}|…+|\[\s*\]', quote)) if q]
    if sum(map(len, ps)) < 12: return False
    def one(q):
        if q in P: return True
        g = [q[i:i + 12] for i in range(len(q) - 11)]; return bool(g) and sum(x in P for x in g) / len(g) >= .85
    return all(one(q) for q in ps)
def srcs(x):
    """逐個來源核對。回 (都過才 True, 不過的原因)，結果寫回 src[i]['ok']。"""
    ss = [s for s in x.get('src') or [] if isinstance(s, dict) and s.get('url') and s.get('quote')]
    if not ss: return False, '沒有附來源'
    for s in ss:
        if NOSRC.search((re.match(r'https?://([^/:?#]+)', s['url']) or ['', ''])[1]): s['ok'] = '不收的網站'; continue
        t = page(s['url']); s['ok'] = '頁面抓不到' if not t else 'ok' if inpage(t, s['quote']) else '頁面裡找不到那句'
    bad = [s['ok'] for s in ss if s['ok'] != 'ok']
    return (False, '；'.join(dict.fromkeys(bad))) if bad else (True, '')
def webnum(x, src, block):
    """改出來的新數字，在題目、舊詳解、引文（和引文所在法條的條號）裡都找不到的。"""
    qs = ' '.join(s['quote'] + ''.join(f' 第{n}條' for n in re.findall(r'^https://law\.moj\.gov\.tw/\S*[?&]flno=([\d-]+)', s['url'], re.I)) for s in src); qs += ' ' + ' '.join(str(EN[t]) for t in re.findall('[a-z]+', qs.lower()) if t in EN)
    nn = newnum(x['old'], x['exp'], block + ' ' + re.sub(r'(?<=\d),(?=\d{3})', '', qs))
    qs = re.sub(r'(?<=\d):(?=\d)', '', qs); return [t for t in nn if not re.search(rf'(?<![\d.]){re.escape(t)}(?![\d]|\.\d)', qs)]   # HLA-B*13:01＝1301、naloxone-3- 的 3
def marked():
    """站上會掛警語的存疑題（條件同 tools/exp-doubt-live.js）：重級、輕級兩次盲評都判錯的，加上官方答案存疑的。
    帶種類，重降成輕也算有變（2026-12-27 夜檢：以前只看重級，輕級與正解存疑變了站上標示沒跟上）"""
    return {(x['pid'], x['n'], k) for x in jload(DOUBTS, []) for k in (['輕'] if x.get('hand') else [x['sev']] if x.get('sev') in ('重', '輕') and [j.get('old') for j in x.get('judge') or []] == ['err', 'err'] else []) + (['正解存疑'] if x.get('cat') == '正解存疑' else [])}
def doubts(pids):
    """這幾卷可以送查證的存疑：至少一次盲評說舊的錯、題庫還是舊的、沒查過。"""
    seen = {(x['pid'], x['n']) for f in os.listdir(ST + '/verify') if f.endswith('.json') for x in (jload(f'{ST}/verify/{f}') or {}).get('rows', [])}; o = []
    for p in pids:
        r = jload(f'{ST}/review/{p}.json') or {}
        o += [{'pid': p, 'n': f['n'], 'at': r['at'], **{k: f.get(k) for k in ('cat', 'sev', 'wrong', 'why', 'old', 'exp', 'judge')}, 'both': all(j['old'] == 'err' and j['new'] == 'ok' for j in f['judge'])}
              for f in r.get('findings', []) if not f['take'] and any(j['old'] == 'err' for j in f.get('judge') or []) and (p, f['n']) not in seen]
    return sorted(o, key=lambda x: x['at'])
def verify(key, lst):
    T = tempfile.mkdtemp(prefix='exp-review-', dir=os.environ.get('XDG_RUNTIME_DIR', '/tmp')); use = {}
    try:
        jsave(T + '/items.json', [{'pid': x['pid'], 'n': x['n']} for x in lst]); items = njson('node', 'tools/exp-review-dump.js', '--items', T + '/items.json'); by = {(i['pid'], i['n']): i for i in items}
        rows, b = [], ''
        for k, x in enumerate((x for x in lst if by.get((x['pid'], x['n']), {}).get('exp') == x['old']), 1):
            x = {**x, 'k': k, 'flip': random.random() < .5}; rows.append(x); q = by[x['pid'], x['n']]; a = (x['old'], x['exp']) if x['flip'] else (x['exp'], x['old'])
            b += f'（出自：{q["title"]}）\n' + qtext(q, k) + f'--- 甲 ---\n{a[0]}\n--- 乙 ---\n{a[1]}\n\n'
        if rows:
            res, u = ask('review-verify-prompt.md', T, {'TITLE': key + ' 查證', 'QUESTIONS': b}, ['web'], 40, [x['k'] for x in rows], web=True); add(use, u)
            if res is None: return None
            m = {y.get('k'): y for y in res[0] if isinstance(y, dict)}
        for x in rows:
            y = m[x['k']]; g, w = srcs(y) if y.get('pick') in ('jia', 'yi', 'both') else (False, '查不到直接寫到的來源')
            pk = {'jia': 'old' if x['flip'] else 'new', 'yi': 'new' if x['flip'] else 'old'}.get(y.get('pick'), y.get('pick'))
            if g and y.get('direct') is not True: g, w = False, '來源只能間接推論'
            if g and pk == 'new':
                nn = webnum(x, y['src'], by[x['pid'], x['n']]['block'])
                if nn: g, w = False, '新數字不在來源原文裡：' + '、'.join(nn)
                elif not x['both'] and not any(s.get('type') in ('label', 'gov', 'guideline', 'textbook') for s in y['src']): g, w = False, '盲評意見不一，來源又不是仿單／政府／指引／教科書'
            x['web'] = {'pick': pk, 'point': y.get('point', ''), 'why': y.get('why', ''), 'src': y.get('src') or []}
            x['take'] = g and pk == 'new'; x['end'] = pk if g else 'open'; x['bad'] = '上網查證：' + w if w else ''; x['p'] = {'pid': x['pid'], 'n': x['n'], 'exp': x['exp']}
            for d in ('flip', 'at', 'k'): x.pop(d)
        return {'pid': key, 'at': now('%Y-%m-%d %H:%M'), 'n': len(rows), 'use': use or {'cost': 0, 'sec': 0}, 'rows': rows}
    finally: shutil.rmtree(T, ignore_errors=True)

def blank(key, lst):
    T = tempfile.mkdtemp(prefix='exp-review-', dir=os.environ.get('XDG_RUNTIME_DIR', '/tmp')); PF = f'{ST}/blank/{key}.part'; pt = jload(PF) or {}; use = pt.get('use', {})
    try:
        jsave(T + '/items.json', lst); items = njson('node', 'tools/exp-review-dump.js', '--items', T + '/items.json')
        for k, it in enumerate(items, 1): it['k'] = k
        for it, x in zip(items, lst): it['why'] = x.get('why', '')     # 重排的存疑題帶上次的審題意見
        by = {it['k']: it for it in items}; fig = any(it['figs'] for it in items)
        rows = pt.get('rows'); day = now('%Y-%m-%d')
        body = lambda b, why={}: '\n'.join(f'（出自：{it["title"]}）\n' + qtext(it, k) + f'  當時跳過的理由：{it["reason"]}\n' + (f'  {why[k]}\n' if k in why else '') for k, it in b.items())
        def parse(res):
            rows = []
            for kd, a in zip(('exp', 'note', 'skip'), res):
                for x in a:
                    it = by.get(x.get('k'))
                    if not it or any(r['k'] == it['k'] for r in rows): continue
                    p = {'pid': it['pid'], 'n': it['n'], **({'exp': x.get('exp', '')} if kd == 'exp' else {'note': x.get('note', ''), 'ref': [re.sub(r'\s*第\s*(\d+)\s*條(?:\s*之\s*(\d+))?', lambda m: ' ' + m[1] + ('-' + m[2] if m[2] else ''), str(v)).strip() for v in x.get('ref') or []], 'basis': x.get('basis', ''), 'src': x.get('src', ''), 'checked': day} if kd == 'note'
                         else {'kind': x.get('kind', ''), 'reason': x.get('reason', '')})}
                    rows.append({'k': it['k'], 'way': kd, 'waskind': it['kind'], 'reason': it['reason'], 'p': p})
            for kd in ('exp', 'note'):
                b = chk(kd, [r for r in rows if r['way'] == kd])
                for r in rows:
                    if r['way'] == kd and r['k'] in b: r['bad'] = b[r['k']]
            for r in rows:            # 抽驗第 9 份：引研究卻編數字（12/23）
                if r['way'] == 'skip' or r.get('bad'): continue
                t = r['p'].get('exp') or r['p'].get('note') or ''; al, st = fresh(t, by[r['k']]['block'] + (r['reason'] or '') + arts(by[r['k']]['block'] + '\n' + t))
                if al: r['nums'] = al
                if st and r['way'] == 'exp': r['bad'] = '引用研究時寫了題目與跳過理由裡沒有的數字：' + '、'.join(st) + '；只寫結論方向'
            return rows
        def judge(rows, tag):
            jd = [r for r in rows if r['way'] != 'skip' and not r.get('bad') and 'v' not in r]
            if not jd: return True
            b = '\n'.join(qtext(by[r['k']], r['k']) + f'--- 要審的文字 ---\n{r["p"].get("exp") or r["p"].get("note")}\n' + (f'要逐一確認的數字：{"、".join(r["nums"])}\n' if r.get('nums') else '') for r in jd)
            res, u = ask('blank-judge-prompt.md', T, {'TITLE': key + tag, 'OUT': 'judge.json', 'LAWS': laws([(by[r['k']]['block'], r['p'].get('exp') or r['p'].get('note') or '') for r in jd]), 'QUESTIONS': b}, ['judge.json'], 3 if fig else 2, [r['k'] for r in jd])
            add(use, u); st = {'lst': lst, 'rows': rows, 'use': use, **({'redone': 1} if tag == ' 再審' or pt.get('redone') else {})}
            if res is None: jsave(PF, st); return False
            m = {x.get('k'): x for x in res[0]}
            for r in jd: r['v'] = m.get(r['k'], {}).get('v', 'none'); r['why'] = m.get(r['k'], {}).get('why', '')
            jsave(PF, st); return True
        if rows is None:
            res, u = ask('blank-prompt.md', T, {'TITLE': key, 'LAWS': laws([(it['block'], it['reason'] or '') for it in items]), 'QUESTIONS': body(by, {k: '上次寫的被退回：' + it['why'] for k, it in by.items() if it.get('why')})}, ['patch.json', 'note.json', 'skip.json'], 3 if fig else 2)
            add(use, u)
            if res is None: return None
            rows = parse(res)
            jsave(PF, {'lst': lst, 'rows': rows, 'use': use})
        if not judge(rows, ' 審'): return None      # 沒審到的不算做完，下次只補審
        redo = {r['k']: '上次寫的被退回：' + (r.get('bad') or r.get('why') or '審題沒把握') + '\n  上次寫的：' + (r['p'].get('exp') or r['p'].get('note') or '') for r in rows if r['way'] != 'skip' and r.get('v') != 'ok'}
        redo.update({k: '上次漏寫' for k in by if not any(r['k'] == k for r in rows)})
        if redo and not pt.get('redone'):        # 退回與漏寫的重寫一次、再審一次；還不過就列跳過（2026-12-23 夜檢）
            res, u = ask('blank-prompt.md', T, {'TITLE': key + ' 重寫', 'LAWS': laws([(by[k]['block'], by[k]['reason'] or '') for k in redo]), 'QUESTIONS': body({k: by[k] for k in redo}, redo)}, ['patch.json', 'note.json', 'skip.json'], 3 if fig else 2)
            add(use, u)
            if res is None: return None
            new = [r for r in parse(res) if r['k'] in redo]
            for r in new: r['redo'] = redo[r['k']].split('\n')[0]
            rows = [r for r in rows if r['k'] not in {x['k'] for x in new}] + new; jsave(PF, {'lst': lst, 'rows': rows, 'use': use, 'redone': 1})
            if not judge(rows, ' 再審'): return None
        for r in rows:
            if r['way'] != 'skip' and r.get('v') != 'ok':
                r.update(way='skip', was=r['p'], p={'pid': r['p']['pid'], 'n': r['p']['n'], 'kind': r['waskind'] if r['waskind'] in KINDS else 'basis', 'reason': '重寫後仍沒過審：' + (r.get('bad') or r.get('why') or '審題沒把握')})
        for r in rows: r['take'] = r.get('v') == 'ok'
        return {'pid': key, 'at': now('%Y-%m-%d %H:%M'), 'n': len(items), 'use': use, 'rows': rows, 'missing': [by[k]['pid'] + '#' + str(by[k]['n']) for k in by if not any(r['k'] == k for r in rows)]}
    finally: shutil.rmtree(T, ignore_errors=True)

isdoubt = lambda f: f['end'] == 'open' if 'end' in f else not f['take'] and f.get('way') != 'skip'
GEN = ['js/data/exams.js', 'js/data/noexp.js', 'index.html', 'llms.txt', 'sitemap.xml', 'tools/exp-skips.json']
def dirty(): return changed('-uno', '--', *GEN, 'js/data/exam')
def ready(tries, gap=30):
    """有人改到一半（例：線本體在改 index.html）就等，不要當失敗丟掉。12/23 06:52 一次 62 份沒套用就是這樣。"""
    for i in range(tries):
        if not dirty(): return True
        if i < tries - 1: time.sleep(gap)
    return False
def apply(mode, recs):
    try: ok = _apply(mode, recs)
    except Exception as e: log(f'🔴 寫進題庫時出錯，這批沒寫：{e}'); ok = []
    if ok or len(recs) < 2 or os.path.exists(STOP): return ok
    m = len(recs) // 2; log(f'{len(recs)} 份整批沒寫成，拆半再試'); return apply(mode, recs[:m]) + apply(mode, recs[m:])
def _apply(mode, recs):
    """一次寫一批（多卷一個 commit，少部署幾次）；整批不過就對半拆，找出是哪一卷。回寫成功的紀錄。寫進題庫：拿提交鎖 → set-exp／set-note → build-index → test → 靜態頁 → commit、push。測試不過就還原。"""
    with open(H + '/.cache/kaohero-exp-commit.lock', 'w') as L:
        fcntl.flock(L, fcntl.LOCK_EX)
        if mode == 'review':
            cur = {(it['pid'], it['n']): it['exp'] for r in recs if any(f['take'] for f in r['findings']) for it in njson('node', 'tools/exp-review-dump.js', r['pid'])}
            for r in recs:            # 複查之後有人改過那題，就不蓋
                for f in r['findings']:
                    if f['take'] and cur.get((r['pid'], f['n'])) != f['old']: f['take'] = False; f['bad'] = '複查後題庫已被改過'
            ex = [{'pid': rec['pid'], 'n': f['n'], 'exp': f['exp']} for rec in recs for f in rec['findings'] if f['take']]; nt = []
            db = [{'pid': rec['pid'], 'n': f['n'], **{k: f.get(k) for k in ('cat', 'sev', 'wrong', 'why', 'exp', 'judge', 'bad')}} for rec in recs for f in rec['findings'] if not f['take']]
        elif mode == 'verify':
            rs = [r for rec in recs for r in rec['rows']]; jsave(ST + '/tmp-verify.json', [r['p'] for r in rs])
            cur = {(it['pid'], it['n']): it['exp'] for it in njson('node', 'tools/exp-review-dump.js', '--items', ST + '/tmp-verify.json')}
            for r in rs:
                if r['take'] and cur.get((r['pid'], r['n'])) not in (r['old'], r['exp']): r['take'] = False; r['end'] = 'changed'
            ex = [r['p'] for r in rs if r['take']]; nt = []; gone = {(r['pid'], r['n']) for r in rs}
            db = [{**{k: r.get(k) for k in ('pid', 'n', 'cat', 'sev', 'wrong', 'why', 'exp', 'judge', 'bad')}, 'web': r['web']} for r in rs if r['end'] == 'open']
        else:
            ex = [r['p'] for rec in recs for r in rec['rows'] if r['take'] and r['way'] == 'exp']; nt = [r['p'] for rec in recs for r in rec['rows'] if r['take'] and r['way'] == 'note']
            db = [{**r['p'], 'cat': 'blank', **{k: r.get(k) for k in ('v', 'why', 'bad')}} for rec in recs for r in rec['rows'] if not r['take'] and r['way'] != 'skip']
            sks = [r['p'] | {'kind': r['p']['kind'] if r['p']['kind'] in KINDS else 'basis'} for rec in recs for r in rec['rows'] if r['way'] == 'skip']; gone = {(r['p']['pid'], r['p']['n']) for rec in recs for r in rec['rows']}
        if mode != 'blank': sks = []
        name = recs[0]['pid'] + (f' 等 {len(recs)} 份' if len(recs) > 1 else '')
        pids = sorted({x['pid'] for x in ex + nt}); T = tempfile.mkdtemp()
        gen = GEN[:4]
        live = [p for p in pids if os.path.isdir('exam/' + p)]; own = [*gen, 'sitemap.xml', 'tools/exp-skips.json', *[f'js/data/exam/{p}.js' for p in pids], *['exam/' + p for p in live]]
        back = lambda why: (run('git', 'checkout', '--', *own), log(f'🔴 {name} 套用失敗，已還原：{why[-250:]}'))
        if (pids or sks) and changed('--', *own):
            log(f'🔴 {name} 沒套用：題庫檔有別人沒 commit 的改動'); return []
        for a, kd in ((ex, 'exp'), (nt, 'note')):
            if not a: continue
            jsave(f'{T}/{kd}.json', a); r = run('node', f'tools/set-{kd}.js', f'{T}/{kd}.json', '--write')
            if r.returncode: back(r.stdout + r.stderr); return []
        if pids or sks:
            if mode == 'blank':   # 寫了的題從跳過清單拿掉，仍跳過的換成新理由
                sk = jload('tools/exp-skips.json'); done = {(x['pid'], x['n']) for x in ex}
                for p in pids:
                    if p in sk:
                        sk[p] = [s for s in sk[p] if (p, s['n']) not in done]
                        if not sk[p]: del sk[p]
                for x in sks: sk[x['pid']] = sorted([s for s in sk.get(x['pid'], []) if s['n'] != x['n']] + [{'n': x['n'], 'kind': x['kind'], 'reason': x['reason'][:120], 'at': now('%Y-%m-%d')}], key=lambda s: s['n'])
                raw = open('tools/exp-skips.json', encoding='utf-8').read(); ind = 1 if raw.startswith('{\n ') and not raw.startswith('{\n  ') else 2 if raw.startswith('{\n') else None
                open('tools/exp-skips.json', 'w', encoding='utf-8').write(json.dumps(sk, ensure_ascii=False, indent=ind) + ('\n' if raw.endswith('\n') else ''))
            # 先產索引與靜態頁再測（test.js 會逐卷比對靜態頁）；任一步失敗就連靜態頁一起還原
            for c in (('tools/build-index.js', '--write'), *([('tools/build-pages.js', '--only', ','.join(live), '--write')] if live else []), ('test/test.js',)):
                r = run('node', *c)
                if r.returncode: back(c[0] + '：' + r.stdout + r.stderr); return []
        try: cur = nowexp({r['pid'] for r in recs}) if mode == 'review' else {}
        except Exception as e: back(f'讀現在的詳解：{e}'); return []      # 詳解已寫進檔案、還沒提交，要還原
        hv0 = marked()
        jsave(DOUBTS, mergedoubt(jload(DOUBTS, []), db, gone if mode != 'review' else set(), {(r['pid'], f['n']) for r in recs for f in r['findings'] if f['take']} if mode == 'review' else set(), cur))
        with open(HIST, 'a', encoding='utf-8') as h:
          for rec in recs:
            fs = rec.get('findings', rec.get('rows')); ch = [f"{rec['pid']}#{f['n']}" if mode == 'review' else f"{f['p']['pid']}#{f['p']['n']}" for f in fs if f['take']]
            web = {'web': [{'q': f'{f["pid"]}#{f["n"]}', 'end': f['end'], 'src': [{k: s.get(k) for k in ('url', 'quote')} for s in f['web']['src']]} for f in fs if f['end'] in ('new', 'old', 'both')]} if mode == 'verify' else {}
            h.write(json.dumps({'mode': mode, **web, 'pid': rec['pid'], 'at': rec['at'], 'n': rec['n'], 'changed': ch, 'doubt': sum(isdoubt(f) for f in fs),
                                'cats': collections.Counter(f['cat'] for f in rec.get('findings', []) if f['take']),
                                'by': '、'.join(rec['use'].get('models') or {}), 'usd': round(rec['use']['cost'], 2), 'min': round(rec['use']['sec'] / 60, 1)}, ensure_ascii=False) + '\n')
        paths = [DOUBTS, HIST, *(own if pids or sks else [])]
        # 複查完的卷（改 0 題的也算）首頁那行「尚未複查」要跟著拿掉：紀錄寫完才產索引與靜態頁（2027-01-01 夜檢）
        rv = sorted({r['pid'] for r in recs if os.path.isdir('exam/' + r['pid'])}) if mode == 'review' else []
        mv = sorted({'exam/' + p for p, *_ in marked() ^ hv0 if os.path.isdir('exam/' + p)} | {'exam/' + p for p in rv})
        if rv or marked() != hv0:   # 存疑變了，站上的警語（noexp.js 的 dbt／adbt／dlt）與靜態頁跟著重產（2026-12-25 夜檢）
            r = run('node', 'tools/build-index.js', '--write')
            if rv and not r.returncode: r = run('node', 'tools/build-pages.js', '--only', ','.join(rv), '--write')
            if r.returncode:   # 清單改了、標示沒跟上會變成兩邊不一致，整批還原、下次再套（2026-12-26 夜檢）
                run('git', 'checkout', '--', DOUBTS, HIST, *GEN, *mv); back('存疑標示重產：' + r.stdout + r.stderr); return []
            paths += [*GEN, *mv]
        r = run('bash', 'tools/gadd.sh', *paths)
        tn = sum(x['n'] for x in recs); what = f'詳解複查 {recs[0]["title"]}{" 等 %d 卷" % len(recs) if len(recs) > 1 else ""}：{tn} 題改 {len(ex)} 題' if mode == 'review' else f'存疑上網查證 {tn} 題：改 {len(ex)} 題、舊的沒錯移出 {sum(r["end"] in ("old", "both") for r in rs)} 題' if mode == 'verify' else f'空白題補寫 {name}（{tn} 題）：詳解 {len(ex)}、勘誤 {len(nt)}、跳過 {len(sks)}'
        by = {m for x in recs for m in x['use'].get('models') or {}}; who = '+'.join(sorted(by & {'codex', 'gemini'})) or 'claude'
        c = run('git', 'commit', '-q', '-m', f'[kaohero/{who}] {what}，存疑 {len(db)}' + ('\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>' if who == 'claude' else ''))
        if r.returncode or c.returncode: log(f'🔴 {name} commit 失敗：{(r.stderr + c.stdout + c.stderr)[-250:]}'); tg(f'🔴 複查批次停下：{name} commit 失敗，看 ~/.claude/exp-review.log'); open(STOP, 'w').close(); return []
        for _ in range(3):
            if run('git', 'push', '-q').returncode == 0: break
            run('git', 'pull', '--rebase', '--autostash', '-q')
        else: log(f'🔴 {name} push 失敗'); return recs   # 已 commit，下一批會一起推
        return recs

def diff(a, b):
    """舊新兩份只印有改的行，改的片段用【】框起來。"""
    A, B, o = a.split('\n'), b.split('\n'), []
    for i in range(max(len(A), len(B))):
        x, y = (A[i] if i < len(A) else ''), (B[i] if i < len(B) else '')
        if x == y: continue
        p = q = ''
        for t, i1, i2, j1, j2 in difflib.SequenceMatcher(None, x, y, False).get_opcodes():
            p += x[i1:i2] if t == 'equal' else f'【{x[i1:i2]}】' if i2 > i1 else ''; q += y[j1:j2] if t == 'equal' else f'【{y[j1:j2]}】' if j2 > j1 else ''
        o.append(f'舊 {p}\n新 {q}')
    return '\n'.join(o)
def strat(xs):
    """空白題依（原本跳過的種類, 詳解或勘誤）分層抽：每層至少 2 題，其餘照比例。"""
    g = collections.defaultdict(list)
    for x in xs: g[(x[2].get('waskind'), x[2]['way'])].append(x)
    o = []
    for v in g.values(): o += random.sample(v, min(len(v), max(2, round(BLANK_PICK * len(v) / len(xs)))))
    return o
taken = lambda pool: sum(sum(bool(x['take']) for x in (jload(f'{ST}/{m}/{k}.json') or {}).get('rows', [])) for m, k in pool)
def mkcheck(pool, seen=(), k=EVERY):
    """這 40 份的改動隨機抽 40 題，連原文寫成 check/NN.txt，叫醒本線逐題對。"""
    c = jload(CHECK) or {'list': []}; i = len(c['list']) + 1; L = _law(); xs = []
    for mode, key in pool:
        r = jload(f'{ST}/{mode}/{key}.json') or {}
        xs += [(mode, r['pid'] if mode == 'review' else x['p']['pid'], x) for x in r.get('findings', r.get('rows', [])) if x['take'] and f"{r['pid'] if mode == 'review' else x['p']['pid']}#{x.get('n') or x['p']['n']}" not in seen]
    if seen and not xs: return print('那批卷的改動已經全部看過，沒有可以加抽的')
    all_ = len(xs); xs = strat(xs) if not seen and pool and all(m == 'blank' for m, _ in pool) else random.sample(xs, min(k, all_)); out = [f'抽驗第 {i} 份：{len(pool)} 份共改 {all_} 題，抽 {len(xs)} 題。逐題對原文，錯 1 題而且佔 5% 以上 → 改好再加抽 20 題（check more N）；錯 2 題以上 → check bad。']; its = []
    for mode, pid, x in xs:
        n = x.get('n') or x['p']['n']; its.append(f'{pid}#{n}'); jsave(f'{ST}/tmp-items.json', [{'pid': pid, 'n': n}])
        d = njson('node', 'tools/exp-review-dump.js', '--items', f'{ST}/tmp-items.json')[0]
        new = x['exp'] if mode == 'review' else x['p'].get('exp') or x['p'].get('note'); df = diff(x['old'], new) if 'old' in x else new
        with _LK: ks = L[0].cited(d['block'] + '\n' + df.replace('【', '').replace('】', ''), L[1])
        out.append(f'\n===== {pid}#{n} {x.get("cat", x.get("way"))} {"／".join(j.get("src", "") for j in x.get("judge", []))}{"" if mode != "blank" else x.get("waskind", "") + "；當初跳過：" + (x.get("reason") or "")}\n{d["block"]}\n正解={d["ans"]}\n{df}\n理由：{x.get("why", "")}\n' + ''.join(f'來源 {s["url"]}\n「{s["quote"]}」\n' for s in x.get('web', {}).get('src', []))
                   + ''.join(f'〔{a} {b}〕{L[1][a]["arts"].get(b, "查無此條")[:900]}\n' for a, b in dict.fromkeys(ks) if a in L[1]))
    p = f'{ST}/check/{i:03d}.txt'; os.makedirs(ST + '/check', exist_ok=True); open(p, 'w', encoding='utf-8').write('\n'.join(out))
    c['list'].append({'id': i, 'at': now(), 'status': 'open', 'papers': [f'{m}/{k}' for m, k in pool], 'changed': all_, 'items': its, 'file': p}); jsave(CHECK, c); log(f'抽驗第 {i} 份：{all_} 題抽 {len(xs)} → {p}')
    if not FAST: run('bash', WAKE, 'kaohero', '--say', f'【exp-review 抽驗第 {i} 份】讀 {p}，逐題對原文；一題記一筆 {{"q":"pid#n","src":"出處","quote":"那裡的原句或算式"}} 存成 json；全對或錯 1 題（改好它）→ python3 tools/exp-review.py check ok {i} <那個 json> "備註"；錯 2 題以上 → check bad {i} "pid#n …"（會停下整批，再收緊做法、那 40 份整批重核）。有 2 份沒簽批次就不開新卷。')
PROOF = (['hand'], ['pre'])   # 全部列出來的單，沒有可以加抽的
def handadd(items):
    """手改（tools/hand-fix.py）的題也要有人抽驗：累計滿 40 題就開一份，全部看。回還沒開單的題數。"""
    c = jload(CHECK) or {'list': []}; h = c.get('hand', []); h += [x for x in items if x not in h]; c['hand'] = [] if len(h) >= EVERY else h; jsave(CHECK, c)
    if len(h) < EVERY: return len(h)
    sheet('hand', h); return 0
def sheet(kind, h, **more):
    """要逐題附證據才能簽的單：hand＝手改；pre＝未來 7 天要上架的卷每週抽 40 題（2026-12-27 夜檢，四個案子提的抽驗併成這一套）。"""
    word = {'hand': '手改', 'pre': '上架前'}[kind]; c = jload(CHECK) or {'list': []}
    i = len(c['list']) + 1; p = f'{ST}/check/{i:03d}.txt'; os.makedirs(ST + '/check', exist_ok=True); L = _law(); out = [f'抽驗第 {i} 份：{word} {len(h)} 題，全部看。逐題重開出處，核對那句話真的寫在那裡、官方答案沒抄錯。']
    jsave(f'{ST}/tmp-items.json', [{'pid': x.split('#')[0], 'n': int(x.split('#')[1])} for x in h]); now_ = njson('node', '-e', 'const L=require("./tools/bank-lib.js"),I=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log(JSON.stringify(I.map(x=>L.get(x.pid).b[x.n])))', f'{ST}/tmp-items.json')
    kept = set()   # 最後一次手查判「原文沒錯」的
    for l in open(HIST, encoding='utf-8') if os.path.exists(HIST) else []:
        if '"mode": "hand"' in l: r = json.loads(l); kept = (kept - set(r.get('changed') or [])) | set(r.get('kept') or [])
    sk = jload('tools/exp-skips.json', {})
    for x, d, q in zip(h, njson('node', 'tools/exp-review-dump.js', '--items', f'{ST}/tmp-items.json'), now_):
        t = q.get('exp') or q.get('note') or '（已撤回）' + next((s['reason'] for s in sk.get(x.split('#')[0], []) if s['n'] == int(x.split('#')[1])), '')
        kd = ('詳解' if q.get('exp') else '勘誤' if q.get('note') else '撤回勘誤，看撤回的理由對不對') + ('（判定原文沒錯，看判得對不對）' if x in kept else '')
        with _LK: ks = L[0].cited(d['block'] + '\n' + t + '\n' + '；'.join(q.get('ref') or []), L[1])
        out.append(f'\n===== {x} {kd}\n{d["block"]}\n正解={d["ans"]}\n{t}\n依據：{"；".join(q.get("ref") or [])} {q.get("src", "")}\n' + ''.join(f'〔{a} {b}〕{L[1][a]["arts"].get(b, "查無此條")[:900]}\n' for a, b in dict.fromkeys(ks) if a in L[1]))
    open(p, 'w', encoding='utf-8').write('\n'.join(out)); c = jload(CHECK); c['list'].append({'id': i, 'at': now(), 'status': 'open', 'papers': [kind], 'changed': len(h), 'items': h, 'file': p, **more}); jsave(CHECK, c); print(f'{word}抽驗第 {i} 份，{len(h)} 題 → {p}')
    if not FAST: run('bash', WAKE, 'kaohero', '--say', f'【{word}抽驗第 {i} 份】讀 {p}，{len(h)} 題逐題重開出處（條文、教科書頁、算式重算），一題記一筆 {{"q":"pid#n","src":"出處","quote":"那裡的原句或算式"}} 存成 json → python3 tools/exp-review.py check ok {i} <那個 json> "備註"；有錯先用 hand-fix.py 改好再簽。')
def upcoming(days=7, per=2, ex=None):
    """未來 7 天會上架、還沒複查過的題：{pid#n: 那組的名稱}（順序照 release-order.js）。ex＝只看這幾種考試（pid 第一段）。"""
    # 加抽需涵蓋已擋下的組；一般週檢依實際放行順序。
    selector = ['tools/release-order.js'] if ex else ['tools/release-next.js', '--ready-groups']
    q = njson('node', *selector, str(days * per))
    own = {p: g['name'] for g in q for p in g['pids'] if (not ex or p.split('-')[0] in ex) and not os.path.exists(f'{ST}/review/{p}.json')}
    return {q: (own[q.split('#')[0]], e) for q, e in exps(list(own)).items()}
def exps(pids):
    js = 'const L=require("./tools/bank-lib.js"),o=[];for(const p of JSON.parse(require("fs").readFileSync(0))){const b=L.get(p).b;for(const n in b)if(b[n].exp)o.push([p,+n,b[n].exp])}console.log(JSON.stringify(o))'
    return {f'{p}#{n}': e for p, n, e in njson('node', '-e', js, input=json.dumps(pids))}
def gated(done):
    """照上架順序，逐一給出關卡還沒抽滿的考試：(鍵, 還差幾題, {pid#n: 詳解})。鍵＝考試或考試-年度。"""
    G = jload('tools/release-gate.json', {}); by = {}
    for g in njson('node', 'tools/release-order.js'):
        for p in g['pids']:
            e, y = p.split('-')[:2]
            for k in (e, f'{e}-{y}'):
                if k in G: by.setdefault(k, []).append(p)
    for k, ps in by.items():
        need = G[k] - sum(q.startswith(k + '-') for q in done)
        if need > 0: yield k, need, exps(ps)
RISK = re.compile(r'第\s*[\d-]+\s*條|指引|準則|規範|要點|公約|\d')
def pre(a):
    """check pre：抽 40 題，優先抽寫到法條、數字、規範的（錯最多的三種）。check pre 題號.json：指定題。
    check pre more N：第 N 份錯 2 題以上 → 錯的那幾種考試再抽 40 題，整個佇列裡同一種考試（不分年度、次別）先不上架，簽完才放。"""
    more = a[:1] == ['more']; U = {} if more else upcoming(); c = jload(CHECK) or {'list': []}; seen = {q for x in c['list'] if x['papers'] == ['pre'] for q in x['items']}
    if more:
        if len(a) < 3: sys.exit('用法：check pre more N "pid#n pid#n"（錯的題號）')
        ex = {q.split('-')[0] for q in a[2].split()}; U = upcoming(9999, ex=ex); xs = [q for q in U if q.split('-')[0] in ex and q not in seen]   # 2026-12-28 夜檢：以前只擋同一年次
        src = next((x for x in c['list'] if x['id'] == int(a[1])), {})
        if src.get('year'):
            prefix = src['year']
            xs = [q for q in xs if q.startswith(prefix)]
            if not xs: sys.exit('該年度已無可加抽題目，須人工複核')
            pids = {p for g in jload('tools/release-queue.json')['queue'] for p in g['pids'] if p.startswith(prefix)}
            return sheet('pre', sorted(random.sample(xs, min(EVERY, len(xs)))), hold=sorted(pids), of=int(a[1]))
        return sheet('pre', sorted(random.sample(xs, min(EVERY, len(xs)))), hold=sorted({q.split('#')[0] for q in U if q.split('-')[0] in ex}), of=int(a[1])) if xs else print('這幾種考試沒有還沒抽到的題')
    if a: return sheet('pre', jload(a[0]))
    # 新收的考試（release-gate.json）要先抽滿題數才放行：照上架順序一次開一張，關務按年度、其餘整種考試一起抽；整卷複查過的也要抽
    # （2027-01-02：112 年關務整組複查過，而且沒過關卡的組不在「準備好」清單，原本兩頭都抽不到、關卡永遠過不了）。上一張還沒簽就不開下一張。
    if any(x.get('gate') and x['status'] == 'open' for x in c['list']): print('新考試抽驗還有一張沒簽，簽完再開下一張')
    else:
        done = {q for x in c['list'] if x['papers'] == ['pre'] and x['status'] == 'ok' for q in x['items']}
        for key, need, E in gated(done):
            pool = [q for q in E if q not in seen]; risk = [q for q in pool if RISK.search(E[q].split('📚')[0])]
            pick = random.sample(risk, min(need, len(risk))); rest = sorted(set(pool) - set(pick)); pick += random.sample(rest, min(need - len(pick), len(rest)))
            if pick: return sheet('pre', sorted(pick), gate=key, **({'year': key + '-'} if '-' in key else {}))
    xs = [q for q, (_, e) in U.items() if q not in seen and RISK.search('\n'.join(l for l in e.split('\n') if not l.startswith('📚')))]
    return sheet('pre', sorted(random.sample(xs, min(EVERY, len(xs))))) if xs else print('未來 7 天沒有要抽的')
def evidence(x, f):
    """手改單要簽 ok，每題都要有出處與原句（2026-12-26 夜檢：第 120、121 份開單 1–4 分鐘就簽、沒留證據）。
    src 是法規條號的（「民法 1」「民法第 1 條」「民法第 28 條之 1」都認），直接拿條文原文比；其餘看有沒有寫。
    舊條文、已廢止的法規對不到現行條文：src 附上網址就不比。回問題清單。"""
    E = {e.get('q'): e for e in jload(f) or []}; L = _law(); nz = lambda s: re.sub(r'\s', '', s or ''); bad = []
    for q in x['items']:
        e = E.get(q) or {}; s = (e.get('src') or '').strip(); m_ = re.match(r'^(\S+) ([\d-]+)$', s); web = 'http' in s
        ks = [] if web else [(m_[1], m_[2])] if m_ and m_[1] in L[1] else L[0].cited(s, L[1])
        if len(nz(e.get('src'))) < 2 or len(nz(e.get('quote'))) < 6: bad.append(f'{q} 沒寫出處或原句')
        elif ks and not any(nz(e['quote']) in nz(L[1][a]['arts'].get(b, '')) for a, b in ks): bad.append(f'{q} 原句不在 {s}')
        elif not ks and not web and re.search(r'第\s*[\d-]+\s*條', s): bad.append(f'{q} 對不到「{s}」這一條：法規寫全名，舊條文或已廢止的附網址')
    return bad
def check(a):
    c = jload(CHECK) or {'list': []}
    if not a:
        for x in c['list']: print(x['id'], x['at'], x['status'], f'{len(x["papers"])} 份改 {x["changed"]} 題抽 {len(x["items"])}', x.get('note', ''), x['file'] if x['status'] == 'open' else '')
        return
    if a[0] == 'pre': return pre(a[1:])
    if a[0] == 'open':            # 還沒湊滿的先開單
        p = c.get('pool', []); c['pool'] = []; jsave(CHECK, c); return mkcheck(p) if p else print('沒有要開的')
    if a[0] == 'more' and len(a) == 2:   # 錯誤率達 5% 又還有沒抽到的：同一批卷再抽 20 題
        x = next(x for x in c['list'] if x['id'] == int(a[1]))
        if x['papers'] in PROOF: return print('這種單本來就全部列出，已全看，沒有可以加抽的')
        return mkcheck([p.split('/', 1) for p in x['papers']], set(x['items']), 20)
    if a[0] not in ('ok', 'bad') or len(a) < 3: sys.exit('用法：check open｜check more N（加抽 20 題）｜check ok N 證據.json "備註"｜check bad N "備註"｜check pre（每週抽上架前 40 題）')
    x = next(x for x in c['list'] if x['id'] == int(a[1]))
    if a[0] == 'ok':   # 哪一種單都要附（2027-01-01 夜檢：空白題的單以前照內容判讀就能簽，對外卻寫每題都附原句）
        if not a[2].endswith('.json'): sys.exit('要附證據：check ok N 證據.json "備註"，每題一筆 {"q":"pid#n","src":"出處","quote":"原句或算式"}')
        bad = evidence(x, a[2])
        if bad: sys.exit(f'還不能簽，{len(bad)} 題證據不齊：' + '；'.join(bad[:10]))
        jsave(f'{ST}/check/{x["id"]:03d}.evidence.json', jload(a[2])); a = [*a[:2], f'證據 {len(x["items"])} 題', *a[3:]]
    x.update(status=a[0], note=' '.join(a[2:]), signed=now()); jsave(CHECK, c); log(f'抽驗第 {x["id"]} 份 {a[0]}：{x["note"]}')
    if a[0] == 'bad' and x['papers'] != ['pre']: open(STOP, 'w').close(); print('整批已叫停；重核這些卷：', ' '.join(x['papers']))
def stat(mode):
    rs = [jload(f'{ST}/{mode}/{f}') for f in sorted(os.listdir(f'{ST}/{mode}')) if f.endswith('.json')]
    T3 = collections.Counter()
    for r in rs:
        u = r['use']; tail = f'${u["cost"]:.2f} {u["sec"] / 60:.1f} 分（各 session 加總） {r["at"]}'
        if mode == 'review': f = r['findings']; print(f'{r["pid"]} {r["n"]} 題 報錯 {len(f)} 套用 {sum(x["take"] for x in f)} 盲解不同 {len(r["ansdiff"])} {tail}')
        elif mode == 'verify': c = collections.Counter(x['end'] for x in r['rows']); T3 += c; print(r['pid'], r['n'], '題', dict(c), tail)
        else: c = collections.Counter(x['way'] + ('' if x['take'] or x['way'] == 'skip' else '退') for x in r['rows']); print(r['pid'], r['n'], '題', dict(c), tail)
    if rs: n = sum(r['n'] for r in rs); print(f'合計 {len(rs)} 筆 {n} 題 ${sum(r["use"]["cost"] for r in rs):.2f}（每題 ${sum(r["use"]["cost"] for r in rs) / n:.4f}）' + (f' {dict(T3)}（new 改、old／both 舊的沒錯、open 留存疑）' if T3 else ''))

def main():
    if sys.argv[1:2] == ['check']: return check(sys.argv[2:])
    ap = argparse.ArgumentParser(); ap.add_argument('mode', choices=['review', 'blank', 'verify', 'stat']); ap.add_argument('which', nargs='?', default='review')
    ap.add_argument('--match', default='.'); ap.add_argument('--pids'); ap.add_argument('--items'); ap.add_argument('--par', type=int, default=2); ap.add_argument('--max', type=int, default=0); ap.add_argument('--stage'); ap.add_argument('--push', type=float, default=30); ap.add_argument('--limit', type=int, default=0); ap.add_argument('--apply', action='store_true')
    a = ap.parse_args()
    if a.mode == 'stat': return stat(a.which)
    if os.uname().nodename != 'claudebot500': sys.exit('只能在 brain 跑（shared.md §12.1）')
    os.makedirs(f'{ST}/{a.mode}', exist_ok=True); isdone = lambda k: (jload(f'{ST}/{a.mode}/{k}.json') or {}).get('applied'); run_l = open(f'{ST}/{a.mode}.lock', 'w')
    try: fcntl.flock(run_l, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: sys.exit('同一種批次已經在跑')
    if os.path.exists(STOP): os.remove(STOP)
    if a.mode != 'blank':
        pids = a.pids.split(',') if a.pids else [x['pid'] for x in njson('node', 'tools/exp-review-dump.js', '--order') if x['stage'] == a.stage] if a.stage else sorted((f[:-3] for f in os.listdir('js/data/exam') if re.search(a.match, f[:-3])), key=lambda p: [-int(x) if x.isdigit() else 0 for x in p.split('-')[1:3]] + [p])
        jobs = [(p, None) for p in pids if not (a.apply and isdone(p))]
        if a.mode == 'verify':        # 先接查完還沒進題庫的，再查新的
            D = f'{ST}/verify'; jobs = [(x[:-5], None) for x in sorted(os.listdir(D)) if a.apply and x.endswith('.json') and not isdone(x[:-5])]
            ds = doubts(pids); ds = ds[:a.limit] if a.limit else ds; a.limit = 0
            jobs += [(f'{ds[i]["pid"]}_{ds[i]["n"]}+{len(ds[i:i + 8])}', ds[i:i + 8]) for i in range(0, len(ds), 8)]
    else:
        lst = json.load(open(a.items)) if a.items else [x for x in njson('node', 'tools/exp-review-dump.js', '--blank', a.match)]
        if not a.items:   # 重跑時跳過做過的題
            seen = {(r['p']['pid'], r['p']['n']) for f in os.listdir(f'{ST}/blank') if f.endswith('.json') for r in (jload(f'{ST}/blank/{f}') or {}).get('rows', [])}
            seen |= {(y['pid'], y['n']) for x in blocked().values() if x['mode'] == 'blank' for y in x.get('lst') or []}     # 被擋的先排除再分份
            lst = [x for x in lst if (x['pid'], x['n']) not in seen]
        pre = []
        if not a.items:           # 先接：審到一半的（.part）、寫好還沒進題庫的
            D = f'{ST}/blank'; pre = [(x[:-5], (jload(f'{D}/{x}') or {}).get('lst')) for x in sorted(os.listdir(D)) if x.endswith('.part')]
            half = {(y['pid'], y['n']) for _, l in pre for y in l or []}; lst = [x for x in lst if (x['pid'], x['n']) not in half]
            if a.apply: pre += [(x[:-5], None) for x in sorted(os.listdir(D)) if x.endswith('.json') and not isdone(x[:-5])]
        jobs = []
        for i in range(0, len(lst), BLANK_N):
            k = f'{lst[i]["pid"]}_{lst[i]["n"]}+{len(lst[i:i + BLANK_N])}'
            while os.path.exists(f'{ST}/blank/{k}.json'): k += 'b'     # 上次漏寫的題重排，檔名撞到舊紀錄就換名
            jobs.append((k, lst[i:i + BLANK_N]))
        jobs = pre + jobs
    if not a.items and not a.pids:     # 兩顆模型都擋過的不自動重送；要重試用 --items／--pids 指名
        bl = blocked(); bq = {(y['pid'], y['n']) for x in bl.values() if x['mode'] == a.mode for y in x.get('lst') or []}; n0 = len(jobs)
        jobs = [j for j in jobs if f'{a.mode}/{j[0]}' not in bl and not (a.mode == 'blank' and j[1] and all((y['pid'], y['n']) in bq for y in j[1]))]
        if n0 > len(jobs): log(f'略過 {n0 - len(jobs)} 份：安全防護擋住、等 Tony 決定（blocked.json）')
    if a.limit: jobs = jobs[:a.limit]
    if not jobs: return log(f'{a.mode} {a.stage or a.match}：沒有要做的')
    t0 = time.time(); tot = collections.Counter(); usd = [0.0]; w0 = week()[0]
    word = {'pha': '藥師詳解複查', 'jan': '1 月考科詳解複查', 'law': '法規科目詳解複查', 'rest': '其餘科目詳解複查', 'held': '待上架卷詳解複查'}.get(a.stage, '詳解複查') if a.mode == 'review' else '存疑題上網查證' if a.mode == 'verify' else '空白題補寫'
    log(f'開跑 {word} {len(jobs)} 份、{a.par} 條、{"套用" if a.apply else "只留紀錄"}')
    pend, cats, al, over = [], collections.Counter(), threading.Lock(), threading.Event(); said = ['']; active = [0]
    prog = lambda: f'{tot["份"]}／{len(jobs)} 份（剩 {max(0, len(jobs) - tot["份"])} 份）、看 {tot["題"]} 題、改 {tot["改"]} 題（已上站 {tot["上"]}）、存疑 {tot["疑"]}' + (f'、失敗 {tot["失敗"]}' if tot['失敗'] else '') + (f'、安全防護擋住 {tot["擋"]}' if tot['擋'] else '') + (f'；最常錯在：{"、".join(f"{k} {v}" for k, v in cats.most_common(3))}' if cats else '')
    if a.apply: tg(f'📝 {now()} {word}開跑（{engine() or "不明"}、{a.par} 條）：{len(jobs)} 份，先 {a.par} 條、記憶體夠加到 {max(a.par, a.max)} 條，每 {a.push:.0f} 分鐘上站一次。之後每小時報一次。')
    def flush(last=False):
        """寫進題庫。回 False＝工作區有沒 commit 的改動，這批留在 pend，一分鐘後再試（收工時最多等 10 分）。"""
        if pend and not ready(20 if last else 1) and not last: return False
        with al: rs = pend[:]; del pend[:]
        if not rs: return
        for rec in apply(a.mode, rs):
            rec['applied'] = now('%Y-%m-%d %H:%M'); jsave(f'{ST}/{a.mode}/{rec["pid"]}.json', rec); tot['上'] += sum(x['take'] for x in rec.get('findings', rec.get('rows')))
        bad = [r['pid'] for r in rs if not r.get('applied')]
        if bad: tot['失敗'] += len(bad); log(f'🔴 沒寫進題庫（紀錄還在，重跑會再試）：{"、".join(bad)}'); tg(f'⚠️ {word}有 {len(bad)} 份沒寫進題庫，看 ~/.claude/exp-review.log')
    def note20():
        """藥師頭 20 卷的花費與週額度，記進回收單（主線估重置時間用）。"""
        c = jload(CHECK) or {'list': []}
        if a.stage != 'pha' or c.get('r20') or not a.apply: return
        rs = sorted((r for r in (jload(f'{ST}/review/{x}') for x in os.listdir(f'{ST}/review') if x.startswith('pha-') and x.endswith('.json')) if r and r['at'] >= '2026-12-22 21:58'), key=lambda r: r['at'])[:20]
        w, at = week()
        if len(rs) < 20 or at <= rs[-1]['at'][5:].replace('-', '/'): return      # 等額度紀錄更新到第 20 卷之後
        m = f'藥師頭 20 卷（{rs[0]["at"][11:]}～{rs[-1]["at"][11:]}）US${sum(r["use"]["cost"] for r in rs):.2f}、{sum(r["n"] for r in rs)} 題改 {sum(f["take"] for r in rs for f in r["findings"])} 題；週額度主桶 {w0}% → {w}%（{at} 讀，含其他線的用量）'
        run(SH + '/tools/dispatch/receipt', '1222-2157-89', '進度', '--eta', '12/31', m); log(m); c = jload(CHECK) or {'list': []}; c['r20'] = m; jsave(CHECK, c)
    def ticker():
        lf = lr = time.time()
        while not over.wait(20):
            try:
                if a.apply and time.time() - lf > a.push * 60: lf = time.time() if flush() is not False else time.time() - a.push * 60 + 60
                if a.apply and time.time() - lr > REPORT_SEC: lr = time.time(); tg(f'📝 {now()} {word}進度（{engine() or "不明"}、{active[0]}/{max(a.par, a.max)} 條在跑）：{prog()}' + (f'\n⏸ 等候中：{said[0] or GWAIT[0]}。條件到了自動接著做。' if (said[0] or GWAIT[0]) else '') + drift())
                note20()
            except Exception as e: log(f'🔴 定時工作例外：{e!r}')
    def halt(why): open(STOP, 'w').close(); log(why); tg(f'⏸ {word}停下：{why}')
    def one(job):
        key, lst = job; f = f'{ST}/{a.mode}/{key}.json'; rec = jload(f)
        try:
            if rec is None:
                s0 = time.time(); rec = review(key) if a.mode == 'review' else verify(key, lst) if a.mode == 'verify' else blank(key, lst)
                if rec is None:
                    if not os.path.exists(STOP): tot['失敗'] += 1; tot['連敗'] += 1; log(f'{key} 沒做完，留著下次補')
                    if tot['連敗'] >= 5 and not os.path.exists(STOP): halt('連續 5 份失敗，看 ~/.claude/exp-review.log')
                    return
                tot['連敗'] = 0; rec['wall'] = round(time.time() - s0); jsave(f, rec); usd[0] += rec['use']['cost']
                if os.path.exists(f[:-5] + '.part'): os.remove(f[:-5] + '.part')
                fs = rec.get('findings', rec.get('rows')); log(f'{key} {rec["n"]} 題 報 {len(fs)} 取 {sum(x["take"] for x in fs)} ${rec["use"]["cost"]:.2f} {rec["wall"] / 60:.1f} 分' + ('' if set(rec['use'].get('models') or {}) <= {MODEL} else '，實際模型 ' + '、'.join(rec['use']['models'])))
                if a.apply or FAST:
                    with al:
                        c = jload(CHECK) or {'list': []}; c.setdefault('pool', []).append([a.mode, key]); full = c['pool'] if (taken(c['pool']) >= BLANK_CHECK if a.mode == 'blank' else len(c['pool']) >= EVERY and taken(c['pool']) >= MINPICK) else []
                        if full: c['pool'] = []
                        jsave(CHECK, c)
                        if full: mkcheck(full)
            fs = rec.get('findings', rec.get('rows'))
            with al:
                tot['份'] += 1; tot['題'] += rec['n']; tot['改'] += sum(x['take'] for x in fs); tot['疑'] += sum(isdoubt(x) for x in fs)
                cats.update(x['cat'] for x in fs if x['take'] and 'cat' in x)
                if a.apply and not rec.get('applied'): pend.append(rec)
        except Blocked as e:          # 不算失敗、不算連敗
            with al: b = blocked(); b[f'{a.mode}/{key}'] = {'mode': a.mode, 'key': key, 'lst': lst, 'at': now('%Y-%m-%d %H:%M'), 'models': list(dict.fromkeys([MODEL, ALT])), 'msg': str(e)}; jsave(f'{ST}/blocked.json', b)
            tot['擋'] += 1; log(f'{key} 被安全防護擋住（{ALT} 也擋），列進 blocked.json、不再自動重送')
        except Exception as e:
            tot['失敗'] += 1; tot['連敗'] += 1; log(f'{key} 例外：{e!r} @ {traceback.extract_tb(e.__traceback__)[-1][:3]}←{[x.lineno for x in traceback.extract_tb(e.__traceback__) if "exp-review" in x.filename]}')
            if tot['連敗'] >= 5 and not os.path.exists(STOP): halt('連續 5 份失敗，看 ~/.claude/exp-review.log')
    q = collections.deque(jobs); full = ['']
    def worker(i):
        while i >= a.par:             # 第 par+1 條起：跑滿 10 分、記憶體還有 5 GB 以上才加入
            if not q or os.path.exists(STOP): return
            if time.time() - t0 > 600 + 60 * (i - a.par) and int(re.search(r'MemAvailable:\s+(\d+)', open('/proc/meminfo').read())[1]) > 5000 * 1024: log(f'加開第 {i + 1} 條'); break
            time.sleep(0.2 if FAST else 30)
        while not os.path.exists(STOP) and not full[0]:
            e = '' if FAST and not MARKS or engine() != 'claude' else spent()
            if e:                     # 手上的做完就收工；停檔最後才放，先放的話審到一半的會變成 .part
                with al:
                    if not full[0]: full[0] = e; log(f'收工：{e}。手上的做完就結束，不開新卷')
                return
            w = '' if FAST else hold()
            if w:
                with al:
                    if re.sub(r'[\d.]+%', '', w) != re.sub(r'[\d.]+%', '', said[0]): log('不開新卷：' + w)
                    said[0] = w
                if not q: return
                time.sleep(60); continue
            said[0] = ''
            try: job = q.popleft()
            except IndexError: return
            with al: active[0] += 1
            try: one(job)
            finally:
                with al: active[0] -= 1
    ts = [threading.Thread(target=worker, args=(i,)) for i in range(max(a.par, a.max))]; tk = threading.Thread(target=ticker); tk.start()
    for t in ts: t.start()
    for t in ts: t.join()
    over.set(); tk.join()
    if full[0]: open(STOP, 'w').close()
    if a.apply: flush(True)
    if a.apply and a.mode == 'blank' and not os.path.exists(STOP):     # 段末：不滿 300 題的也開單；還有存疑就叫醒本線
        c = jload(CHECK) or {'list': []}; p = [x for x in c.get('pool', []) if x[0] == 'blank']
        if p: c['pool'] = [x for x in c['pool'] if x[0] != 'blank']; jsave(CHECK, c); mkcheck(p)
        d = [x for x in jload(DOUBTS, []) if x.get('cat') == 'blank']
        if d and not FAST: run('bash', WAKE, 'kaohero', '--say', f'【exp-review】空白題補寫做完，還有 {len(d)} 題存疑（tools/exp-review-doubts.json，cat=blank），逐題查證後改寫或記跳過。')
    st = os.path.exists(STOP); log(f'{word} {"停下" if st else "收工"}：{prog()} ${usd[0]:.2f} {(time.time() - t0) / 60:.0f} 分')
    if tot['擋'] and not FAST: run('bash', WAKE, 'kaohero', '--say', f'【exp-review】{word}有 {tot["擋"]} 份兩顆模型都被安全防護擋住（~/.cache/kaohero/review/blocked.json），寫進 PROGRESS 與案子頁、問 Tony 怎麼處理。')
    if a.apply: tg(f'📝 {now()} {word}{"停下" if st else "做完"}：{prog()}' + (f'\n原因：{full[0]}' if full[0] else '') + drift())
    if st: sys.exit(3)                # 3＝被叫停（exp-review-all.sh 收成 0，不讓 systemd 記失敗）
if __name__ == '__main__': main()
