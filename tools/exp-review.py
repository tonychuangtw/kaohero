#!/usr/bin/env python3
"""exp-review.py — 詳解總複查／空白題補寫的批次（2026-12-22 主線派工 1222-2143-h5）。

  python3 tools/exp-review.py review --match '^pha-' [--par 6 --max 10] [--push 10] [--limit N] [--apply]   近年的先
  python3 tools/exp-review.py review --pids a,b,c      指定卷
  python3 tools/exp-review.py blank  --match '.' [--par 3] [--limit N 批] [--apply]
  python3 tools/exp-review.py blank  --items f.json    指定題 [{pid,n}]
  python3 tools/exp-review.py stat [review|blank]      彙總錯誤率、費用、時間

外殼跟 exp-worker 同一套：每卷全新 claude -p（Opus、只走訂閱 CLAUDE_CREDIT=off）、只在 brain 跑、本線由 claude 當班才跑、
每卷前看額度暫停記號與可用記憶體（< MEM_MIN 就等），一卷一個紀錄檔（~/.cache/kaohero/review/<模式>/<卷>.json），重跑自動跳過做完的。
停：touch ~/.claude/exp-review.stop（做完手上這卷）。紀錄 ~/.claude/exp-review.log。
不帶 --apply 只留紀錄，不動題庫。之後補 --apply 重跑同一範圍，會直接套用已有紀錄，不再花額度。

review 一卷三步：① 盲解：先寫自己的答案，才讀正解與現有詳解，逐題找事實錯誤、出改好的整段
  ② 盲評兩次：各一個全新 session，甲乙隨機排、第二次對調，不說哪個是新的
  ③ 複查＋盲評都說舊的有錯、而且沒有一次說新的有錯才套用，其餘進存疑清單 tools/exp-review-doubts.json
blank 一批約 20 題：寫詳解／勘誤／跳過 → 全新 session 審一次，ok 才寫進題庫，其餘維持空白、記進存疑清單。"""
import argparse, collections, concurrent.futures as cf, datetime, fcntl, importlib.util, json, math, os, random, re, shutil, subprocess, sys, tempfile, threading, time
H = os.path.expanduser('~'); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SH = H + '/TelegramClaude/claude-shared'; ST = os.environ.get('REVIEW_STATE', H + '/.cache/kaohero/review')
CLAUDE = os.environ.get('EXP_CLAUDE_BIN', SH + '/tools/claude-credit.sh'); MODEL = os.environ.get('EXP_MODEL', 'claude-opus-5-6')
LOG = H + '/.claude/exp-review.log'; STOP = H + '/.claude/exp-review.stop'; MEM_MIN = int(os.environ.get('MEM_MIN', '3600'))
DOUBTS, HIST = 'tools/exp-review-doubts.json', 'tools/exp-review-log.jsonl'
TG = SH + '/machines/claudebot500/tg-sessions/tg-send.sh'
lk = threading.Lock(); GL = threading.Lock(); BLANK_N = 20; FAST = 'EXP_CLAUDE_BIN' in os.environ
QUOTA = re.compile(r'usage limit|rate limit|overloaded|login|credit balance|authentication|hit your|Connection (refused|closed|error)', re.I)

def now(f='%m/%d %H:%M'): return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime(f)
def log(s):
    with lk: open(LOG, 'a').write(f'{now()} {s}\n'); print(now(), s, flush=True)
def tg(s): subprocess.run([TG, 'kaohero'], input=s.encode(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def run(*a, **k): return subprocess.run(a, capture_output=True, text=True, stdin=subprocess.DEVNULL if 'input' not in k else None, **k)
def jload(f, d=None):
    try: return json.load(open(f, encoding='utf-8'))
    except Exception: return d
def jsave(f, o):
    os.makedirs(os.path.dirname(f) or '.', exist_ok=True); t = f'{f}.{os.getpid()}.{threading.get_ident()}'
    json.dump(o, open(t, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(t, f)

def gate():
    """可以開下一卷就回 True；要停回 False。額度暫停、記憶體不足時在這裡等。"""
    said = ''
    while True:
        if os.path.exists(STOP): return False
        why = ''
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
        if not why: return True
        if why[:6] != said[:6]: log('等：' + why); said = why
        time.sleep(60 if '記憶體' in why else 300)
def duty():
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
def laws(pairs, mx=50000):
    """pairs＝[(題目, 要審的文字)…]。附：引到的條文＋同一部法裡跟題目最像的兩條。"""
    with _LK:
        m, L = _law(); ks, nr = [], []
        for q, t in pairs:
            c = m.cited(q + '\n' + t, L); ks += [x for x in c if x not in ks]
            for n in dict.fromkeys(x[0] for x in c): nr += [(n, a) for a in near(q, n, {x[1] for x in c if x[0] == n})]
        nr = [x for x in dict.fromkeys(nr) if x not in ks]
    if not ks: return ''
    out, used = [], 0
    for tag, lst in (('', ks), ('（沒被引用，但內容跟某題接近）', nr)):
        for n, a in lst:
            t = f'【{n} 第 {a} 條】{tag}\n' + (L[n]['arts'].get(a, '查無此條') if n in L else '查無此法') + '\n'
            if used + len(t) > mx: out.append('（其餘條文太長沒附；沒附的不要判錯）'); return '=== 現行條文（全國法規資料庫原文）===\n' + '\n'.join(out)
            used += len(t); out.append(t)
    return '=== 現行條文（全國法規資料庫原文）===\n' + '\n'.join(out)
def ask(tpl, T, sub, outs, turns):
    """開一個全新 session；outs＝要寫出的檔名。回 (各檔內容, 用量)。撞額度就等了再試。"""
    p = open('tools/' + tpl, encoding='utf-8').read()
    for k, v in {**sub, 'T': T}.items(): p = p.replace(f'__{k}__', v)
    use = {'cost': 0, 'sec': 0, 'out': 0, 'calls': 0}
    for i in range(3):
        for o in outs:
            if os.path.exists(f'{T}/{o}'): os.remove(f'{T}/{o}')
        with GL:                      # 每開一個 session 前都看額度與記憶體；錯開 4 秒，讓前一個吃的記憶體先算進來
            if not gate(): return None, use
            time.sleep(0 if FAST else 4)
        t0 = time.time(); env = {**os.environ, 'CLAUDE_CREDIT': 'off', 'CLAUDE_CREDIT_TAG': 'kaohero-exp-review', 'DISABLE_AUTOUPDATER': '1'}
        env.pop('TELEGRAM_STATE_DIR', None)
        try:
            r = subprocess.run([CLAUDE, '-p', '--model', MODEL, '--allowedTools', 'Read,Write', '--dangerously-skip-permissions', '--no-session-persistence',
                                '--disable-slash-commands', '--output-format', 'json', '--setting-sources', '', '--exclude-dynamic-system-prompt-sections',
                                '--max-turns', str(turns + 3 * i)], input=p, capture_output=True, text=True, timeout=3000, env=env)
            so, se = r.stdout, r.stderr
        except subprocess.TimeoutExpired: so, se = '', 'timeout'
        try: d = json.loads(so)
        except Exception: d = {}
        use['sec'] += time.time() - t0; use['calls'] += 1; use['cost'] += d.get('total_cost_usd') or 0; use['out'] += (d.get('usage') or {}).get('output_tokens', 0)
        res = [jload(f'{T}/{o}') for o in outs]
        if all(isinstance(x, list) for x in res): return res, use
        log(f'  {sub.get("TITLE", tpl)} 第 {i + 1} 次沒寫齊：{(se + str(d.get("subtype", "")) + str(d.get("result", ""))[:150])[-250:]}')
        if QUOTA.search(se + str(d.get('result', ''))): time.sleep(900 if not os.path.exists(STOP) else 0)
    return None, use
def add(a, b):
    for k in b: a[k] = round(a.get(k, 0) + b[k], 3)
def chk(kind, rows):   # 用 set-exp／set-note 驗格式，回 {k: 錯誤}
    bad = {}
    for r in rows:
        with tempfile.NamedTemporaryFile('w', suffix='.json', encoding='utf-8') as f:
            json.dump([r['p']], f, ensure_ascii=False); f.flush(); x = run('node', f'tools/set-{kind}.js', f.name)
        if x.returncode: bad[r['k']] = (x.stdout + x.stderr).strip().split('\n')[0][:200]
    return bad
def qtext(it, k, ans=True): return f'#{k} {it["block"]}' + (f'\n  正解={it["ans"]}' if ans else '') + '\n'

def review(pid):
    items = json.loads(run('node', 'tools/exp-review-dump.js', pid).stdout); by = {it['n']: it for it in items}
    T = tempfile.mkdtemp(prefix='exp-review-', dir=os.environ.get('XDG_RUNTIME_DIR', '/tmp')); use = {}
    try:
        fs = []
        for i in range(0, len(items), 25):
            f = f'{T}/exp-{i // 25 + 1}.txt'; fs.append(f)
            open(f, 'w', encoding='utf-8').write('\n\n'.join(f'#{it["n"]} 正解={it["ans"]}\n{it["exp"]}' for it in items[i:i + 25]))
        body = '\n'.join(qtext(it, it['n'], False) for it in items); fig = any(it['figs'] for it in items)
        lw = laws([(it['block'], it['exp']) for it in items])
        res, u = ask('review-prompt.md', T, {'TITLE': f'{items[0]["title"]}（{pid}，{len(items)} 題）', 'EXPFILES': '、'.join(fs), 'LAWS': lw, 'QUESTIONS': body,
            'FIGSTEP': '先在一則回覆裡一次 Read 全部「圖檔：」。圖看不清楚的題 mine 填 ?。' if fig else ''}, ['answers.json', 'findings.json'], 5 if fig else 4)
        add(use, u)
        if res is None: return None
        ansr, fnd = res; mine = {a.get('k'): a for a in ansr}
        fnd = [f for f in fnd if f.get('k') in by]
        for f in fnd: f['old'] = by[f['k']]['exp']; f['n'] = f['k']
        cand = [f for f in fnd if f.get('exp') and f['exp'] != f['old'] and f.get('cat') != '正解存疑']
        bad = chk('exp', [{'k': f['k'], 'p': {'pid': pid, 'n': f['k'], 'exp': f['exp']}} for f in cand])
        for f in cand:
            if f['k'] in bad: f['bad'] = bad[f['k']]
        cand = [f for f in cand if not f.get('bad')]
        if cand:
            flip = {f['k']: random.random() < .5 for f in cand}
            def judge(r):
                b = ''
                for f in cand:
                    a = (f['old'], f['exp']) if flip[f['k']] ^ (r == 1) else (f['exp'], f['old'])
                    b += qtext(by[f['k']], f['k']) + f'--- 甲 ---\n{a[0]}\n--- 乙 ---\n{a[1]}\n\n'
                return ask('review-judge-prompt.md', T, {'TITLE': f'{pid} 盲評{r + 1}', 'OUT': f'judge{r}.json', 'LAWS': laws([(by[f['k']]['block'], f['old'] + '\n' + f['exp']) for f in cand]), 'QUESTIONS': b}, [f'judge{r}.json'],
                           4 if any(by[f['k']]['figs'] for f in cand) else 2)
            with cf.ThreadPoolExecutor(2) as ex: js = list(ex.map(judge, (0, 1)))
            for r, (res, u) in enumerate(js):
                add(use, u); m = {x.get('k'): x for x in (res[0] if res else [])}
                for f in cand:
                    x = m.get(f['k']) or {}; of = flip[f['k']] ^ (r == 1)   # of：甲＝舊
                    f.setdefault('judge', []).append({'old': x.get('jia' if of else 'yi', 'none'), 'new': x.get('yi' if of else 'jia', 'none'), 'why': x.get('why', '')})
        for f in fnd:
            j = f.get('judge') or []
            f['take'] = len(j) == 2 and all(x['old'] == 'err' and x['new'] == 'ok' for x in j)
        return {'pid': pid, 'title': items[0]['title'], 'at': now('%Y-%m-%d %H:%M'), 'n': len(items), 'use': use, 'findings': fnd,
                'ansdiff': [{'n': k, 'ans': by[k]['ans'], **{x: a.get(x) for x in ('mine', 'sure', 'key')}} for k, a in mine.items() if k in by and a.get('mine') != by[k]['ans']]}
    finally: shutil.rmtree(T, ignore_errors=True)

def blank(key, lst):
    T = tempfile.mkdtemp(prefix='exp-review-', dir=os.environ.get('XDG_RUNTIME_DIR', '/tmp')); use = {}
    try:
        jsave(T + '/items.json', lst); items = json.loads(run('node', 'tools/exp-review-dump.js', '--items', T + '/items.json').stdout)
        for k, it in enumerate(items, 1): it['k'] = k
        by = {it['k']: it for it in items}; fig = any(it['figs'] for it in items)
        body = '\n'.join(f'（出自：{it["title"]}）\n' + qtext(it, it['k']) + f'  當時跳過的理由：{it["reason"]}\n' for it in items)
        res, u = ask('blank-prompt.md', T, {'TITLE': key, 'LAWS': laws([(it['block'], it['reason'] or '') for it in items]), 'QUESTIONS': body}, ['patch.json', 'note.json', 'skip.json'], 3 if fig else 2)
        add(use, u)
        if res is None: return None
        rows = []; day = now('%Y-%m-%d')
        for kd, a in zip(('exp', 'note', 'skip'), res):
            for x in a:
                it = by.get(x.get('k'))
                if not it or any(r['k'] == it['k'] for r in rows): continue
                p = {'pid': it['pid'], 'n': it['n'], **({'exp': x.get('exp', '')} if kd == 'exp' else {'note': x.get('note', ''), 'ref': [re.sub(r'\s*第\s*(\d+)\s*條(?:\s*之\s*(\d+))?', lambda m: ' ' + m[1] + ('-' + m[2] if m[2] else ''), str(v)).strip() for v in x.get('ref') or []], 'basis': x.get('basis', ''), 'checked': day} if kd == 'note'
                     else {'kind': x.get('kind', ''), 'reason': x.get('reason', '')})}
                rows.append({'k': it['k'], 'way': kd, 'waskind': it['kind'], 'p': p})
        for kd in ('exp', 'note'):
            b = chk(kd, [r for r in rows if r['way'] == kd])
            for r in rows:
                if r['way'] == kd and r['k'] in b: r['bad'] = b[r['k']]
        jd = [r for r in rows if r['way'] != 'skip' and not r.get('bad')]
        if jd:
            b = '\n'.join(qtext(by[r['k']], r['k']) + f'--- 要審的文字 ---\n{r["p"].get("exp") or r["p"].get("note")}\n' for r in jd)
            res, u = ask('blank-judge-prompt.md', T, {'TITLE': key + ' 審', 'OUT': 'judge.json', 'LAWS': laws([(by[r['k']]['block'], r['p'].get('exp') or r['p'].get('note') or '') for r in jd]), 'QUESTIONS': b}, ['judge.json'], 3 if fig else 2)
            add(use, u); m = {x.get('k'): x for x in (res[0] if res else [])}
            for r in jd: r['v'] = m.get(r['k'], {}).get('v', 'none'); r['why'] = m.get(r['k'], {}).get('why', '')
        for r in rows: r['take'] = r.get('v') == 'ok'
        return {'pid': key, 'at': now('%Y-%m-%d %H:%M'), 'n': len(items), 'use': use, 'rows': rows, 'missing': [by[k]['pid'] + '#' + str(by[k]['n']) for k in by if not any(r['k'] == k for r in rows)]}
    finally: shutil.rmtree(T, ignore_errors=True)

def apply(mode, recs):
    ok = _apply(mode, recs)
    if ok or len(recs) < 2 or os.path.exists(STOP): return ok
    m = len(recs) // 2; log(f'{len(recs)} 份整批沒寫成，拆半再試'); return apply(mode, recs[:m]) + apply(mode, recs[m:])
def _apply(mode, recs):
    """一次寫一批（多卷一個 commit，少部署幾次）；整批不過就對半拆，找出是哪一卷。回寫成功的紀錄。寫進題庫：拿提交鎖 → set-exp／set-note → build-index → test → 靜態頁 → commit、push。測試不過就還原。"""
    with open(H + '/.cache/kaohero-exp-commit.lock', 'w') as L:
        fcntl.flock(L, fcntl.LOCK_EX)
        if mode == 'review':
            cur = {(it['pid'], it['n']): it['exp'] for r in recs if any(f['take'] for f in r['findings']) for it in json.loads(run('node', 'tools/exp-review-dump.js', r['pid']).stdout)}
            for r in recs:            # 複查之後有人改過那題，就不蓋
                for f in r['findings']:
                    if f['take'] and cur.get((r['pid'], f['n'])) != f['old']: f['take'] = False; f['bad'] = '複查後題庫已被改過'
            ex = [{'pid': rec['pid'], 'n': f['n'], 'exp': f['exp']} for rec in recs for f in rec['findings'] if f['take']]; nt = []
            db = [{'pid': rec['pid'], 'n': f['n'], **{k: f.get(k) for k in ('cat', 'sev', 'wrong', 'why', 'exp', 'judge', 'bad')}} for rec in recs for f in rec['findings'] if not f['take']]
        else:
            ex = [r['p'] for rec in recs for r in rec['rows'] if r['take'] and r['way'] == 'exp']; nt = [r['p'] for rec in recs for r in rec['rows'] if r['take'] and r['way'] == 'note']
            db = [{**r['p'], **{k: r.get(k) for k in ('v', 'why', 'bad')}} for rec in recs for r in rec['rows'] if not r['take'] and r['way'] != 'skip']
        name = recs[0]['pid'] + (f' 等 {len(recs)} 份' if len(recs) > 1 else '')
        pids = sorted({x['pid'] for x in ex + nt}); T = tempfile.mkdtemp()
        gen = ['js/data/exams.js', 'js/data/noexp.js', 'index.html', 'llms.txt']
        back = lambda why: (run('git', 'checkout', '--', *gen, *[f'js/data/exam/{p}.js' for p in pids], 'tools/exp-skips.json'), log(f'🔴 {name} 套用失敗，已還原：{why[-250:]}'))
        if pids and run('git', 'status', '--porcelain', '--', *gen, *[f'js/data/exam/{p}.js' for p in pids], 'tools/exp-skips.json').stdout.strip():
            log(f'🔴 {name} 沒套用：題庫檔有別人沒 commit 的改動'); return []
        for a, kd in ((ex, 'exp'), (nt, 'note')):
            if not a: continue
            jsave(f'{T}/{kd}.json', a); r = run('node', f'tools/set-{kd}.js', f'{T}/{kd}.json', '--write')
            if r.returncode: back(r.stdout + r.stderr); return []
        if pids:
            if mode == 'blank':   # 寫了的題從跳過清單拿掉
                sk = jload('tools/exp-skips.json'); done = {(x['pid'], x['n']) for x in ex}
                for p in pids:
                    if p in sk:
                        sk[p] = [s for s in sk[p] if (p, s['n']) not in done]
                        if not sk[p]: del sk[p]
                raw = open('tools/exp-skips.json', encoding='utf-8').read(); ind = 1 if raw.startswith('{\n ') and not raw.startswith('{\n  ') else 2 if raw.startswith('{\n') else None
                open('tools/exp-skips.json', 'w', encoding='utf-8').write(json.dumps(sk, ensure_ascii=False, indent=ind) + ('\n' if raw.endswith('\n') else ''))
            run('node', 'tools/build-index.js', '--write'); r = run('node', 'test/test.js')
            if r.returncode: back(r.stdout + r.stderr); return []
            for p in pids:
                if os.path.isdir('exam/' + p): run('node', 'tools/build-pages.js', '--only', p, '--write')
        d = jload(DOUBTS, []); d = [x for x in d if (x['pid'], x['n']) not in {(y['pid'], y['n']) for y in db}] + db; jsave(DOUBTS, d)
        with open(HIST, 'a', encoding='utf-8') as h:
          for rec in recs:
            fs = rec.get('findings', rec.get('rows')); ch = [f"{rec['pid']}#{f['n']}" if mode == 'review' else f"{f['p']['pid']}#{f['p']['n']}" for f in fs if f['take']]
            h.write(json.dumps({'mode': mode, 'pid': rec['pid'], 'at': rec['at'], 'n': rec['n'], 'changed': ch, 'doubt': sum(not f['take'] and f.get('way') != 'skip' for f in fs),
                                'cats': collections.Counter(f['cat'] for f in rec.get('findings', []) if f['take']),
                                'usd': round(rec['use']['cost'], 2), 'min': round(rec['use']['sec'] / 60, 1)}, ensure_ascii=False) + '\n')
        paths = [DOUBTS, HIST, *([*gen, 'sitemap.xml', 'tools/exp-skips.json'] if pids else []), *[f'js/data/exam/{p}.js' for p in pids], *['exam/' + p for p in pids]]
        r = run('bash', 'tools/gadd.sh', *paths)
        tn = sum(x['n'] for x in recs); what = f'詳解複查 {recs[0]["title"]}{" 等 %d 卷" % len(recs) if len(recs) > 1 else ""}：{tn} 題改 {len(ex)} 題' if mode == 'review' else f'空白題補寫 {name}（{tn} 題）：詳解 {len(ex)}、勘誤 {len(nt)}'
        c = run('git', 'commit', '-q', '-m', f'[kaohero/claude] {what}，存疑 {len(db)}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>')
        if r.returncode or c.returncode: log(f'🔴 {name} commit 失敗：{(r.stderr + c.stdout + c.stderr)[-250:]}'); tg(f'🔴 複查批次停下：{name} commit 失敗，看 ~/.claude/exp-review.log'); open(STOP, 'w').close(); return []
        for _ in range(3):
            if run('git', 'push', '-q').returncode == 0: break
            run('git', 'pull', '--rebase', '-q')
        else: log(f'🔴 {name} push 失敗'); return recs   # 已 commit，下一批會一起推
        return recs

def stat(mode):
    rs = [jload(f'{ST}/{mode}/{f}') for f in sorted(os.listdir(f'{ST}/{mode}')) if f.endswith('.json')]
    for r in rs:
        u = r['use']; tail = f'${u["cost"]:.2f} {u["sec"] / 60:.1f} 分（各 session 加總） {r["at"]}'
        if mode == 'review': f = r['findings']; print(f'{r["pid"]} {r["n"]} 題 報錯 {len(f)} 套用 {sum(x["take"] for x in f)} 盲解不同 {len(r["ansdiff"])} {tail}')
        else: c = collections.Counter(x['way'] + ('' if x['take'] or x['way'] == 'skip' else '退') for x in r['rows']); print(r['pid'], r['n'], '題', dict(c), tail)
    if rs: n = sum(r['n'] for r in rs); print(f'合計 {len(rs)} 筆 {n} 題 ${sum(r["use"]["cost"] for r in rs):.2f}（每題 ${sum(r["use"]["cost"] for r in rs) / n:.4f}）')

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('mode', choices=['review', 'blank', 'stat']); ap.add_argument('which', nargs='?', default='review')
    ap.add_argument('--match', default='.'); ap.add_argument('--pids'); ap.add_argument('--items'); ap.add_argument('--par', type=int, default=2); ap.add_argument('--max', type=int, default=0); ap.add_argument('--push', type=int, default=10); ap.add_argument('--limit', type=int, default=0); ap.add_argument('--apply', action='store_true')
    a = ap.parse_args()
    if a.mode == 'stat': return stat(a.which)
    if os.uname().nodename != 'claudebot500': sys.exit('只能在 brain 跑（shared.md §12.1）')
    os.makedirs(f'{ST}/{a.mode}', exist_ok=True); run_l = open(f'{ST}/{a.mode}.lock', 'w')
    try: fcntl.flock(run_l, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError: sys.exit('同一種批次已經在跑')
    if os.path.exists(STOP): os.remove(STOP)
    if a.mode == 'review':
        pids = a.pids.split(',') if a.pids else sorted((f[:-3] for f in os.listdir('js/data/exam') if re.search(a.match, f[:-3])), key=lambda p: [-int(x) if x.isdigit() else 0 for x in p.split('-')[1:3]] + [p])
        jobs = [(p, None) for p in pids]
    else:
        lst = json.load(open(a.items)) if a.items else [x for x in json.loads(run('node', 'tools/exp-review-dump.js', '--blank', a.match).stdout)]
        if not a.items:   # 重跑時跳過做過的題
            seen = {(r['p']['pid'], r['p']['n']) for f in os.listdir(f'{ST}/blank') if f.endswith('.json') for r in (jload(f'{ST}/blank/{f}') or {}).get('rows', [])}
            lst = [x for x in lst if (x['pid'], x['n']) not in seen]
        jobs = [(f'{lst[i]["pid"]}_{lst[i]["n"]}+{len(lst[i:i + BLANK_N])}', lst[i:i + BLANK_N]) for i in range(0, len(lst), BLANK_N)]
        if not a.items and a.apply:   # 上次寫好還沒進題庫的先補
            jobs = [(x[:-5], None) for x in sorted(os.listdir(f'{ST}/blank')) if x.endswith('.json') and not (jload(f'{ST}/blank/{x}') or {}).get('applied')] + jobs
    if a.limit: jobs = jobs[:a.limit]
    t0 = time.time(); last = [t0]; tot = collections.Counter(); usd = [0.0]
    log(f'開跑 {a.mode} {len(jobs)} 份、{a.par} 條、{"套用" if a.apply else "只留紀錄"}')
    pend, cats, al, fl = [], collections.Counter(), threading.Lock(), threading.Lock()
    word = '藥師詳解複查' if a.mode == 'review' and all(p.startswith('pha-') for p, _ in jobs) else '詳解複查' if a.mode == 'review' else '空白題補寫'
    prog = lambda: f'{tot["份"]}／{len(jobs)} 份、看 {tot["題"]} 題、改 {tot["改"]} 題（已上站 {tot["上"]}）、存疑或沒過審 {tot["疑"]}、失敗 {tot["失敗"]}' + (f'；最常錯在：{"、".join(f"{k} {v}" for k, v in cats.most_common(3))}' if cats else '')
    if a.apply: tg(f'📝 {now()} {word}開跑：{len(jobs)} 份，先 {a.par} 條、記憶體夠加到 {max(a.par, a.max)} 條，每滿 {a.push} 份上站一次。之後每兩小時報一次。')
    def flush(least):
        with fl:
            with al: rs = pend[:] if len(pend) >= least else []; del pend[:len(rs)]
            if not rs: return
            for rec in apply(a.mode, rs):
                rec['applied'] = now('%Y-%m-%d %H:%M'); jsave(f'{ST}/{a.mode}/{rec["pid"]}.json', rec); tot['上'] += sum(x['take'] for x in rec.get('findings', rec.get('rows')))
            bad = [r['pid'] for r in rs if not r.get('applied')]
            if bad: tot['失敗'] += len(bad); log(f'🔴 沒寫進題庫（紀錄還在，重跑會再試）：{"、".join(bad)}')
    def one(job):
        key, lst = job; f = f'{ST}/{a.mode}/{key}.json'; rec = jload(f)
        try:
            if rec is None:
                if os.path.exists(STOP): return
                if duty() not in ('claude', ''): open(STOP, 'w').close(); log('本線不是 claude 當班，停下'); tg('⏸ 複查批次停下：本線當班換成別家，這支只用 claude'); return
                s0 = time.time(); rec = review(key) if a.mode == 'review' else blank(key, lst)
                if rec is None:
                    if not os.path.exists(STOP): tot['失敗'] += 1; log(f'{key} 失敗，這次沒做成')
                    return
                rec['wall'] = round(time.time() - s0); jsave(f, rec); usd[0] += rec['use']['cost']
                fs = rec.get('findings', rec.get('rows')); log(f'{key} {rec["n"]} 題 報 {len(fs)} 取 {sum(x["take"] for x in fs)} ${rec["use"]["cost"]:.2f} {rec["wall"] / 60:.1f} 分')
            fs = rec.get('findings', rec.get('rows'))
            with al:
                tot['份'] += 1; tot['題'] += rec['n']; tot['改'] += sum(x['take'] for x in fs); tot['疑'] += sum(not x['take'] and x.get('way') != 'skip' for x in fs)
                cats.update(x['cat'] for x in fs if x['take'] and 'cat' in x)
                if a.apply and not rec.get('applied'): pend.append(rec)
            flush(a.push)
        except Exception as e: tot['失敗'] += 1; log(f'{key} 例外：{e!r}')
        if a.apply and time.time() - last[0] > 7200: last[0] = time.time(); tg(f'📝 {now()} {word}進度：{prog()}')
        if tot['失敗'] >= 5 and not os.path.exists(STOP): open(STOP, 'w').close(); tg('⚠️ 複查批次累計 5 次失敗，先停，看 ~/.claude/exp-review.log')
    q = collections.deque(jobs)
    def worker(i):
        while i >= a.par:             # 第 par+1 條起：跑滿 10 分、記憶體還有 5 GB 以上才加入
            if not q or os.path.exists(STOP): return
            if time.time() - t0 > 600 + 60 * (i - a.par) and int(re.search(r'MemAvailable:\s+(\d+)', open('/proc/meminfo').read())[1]) > 5000 * 1024: log(f'加開第 {i + 1} 條'); break
            time.sleep(30)
        while not os.path.exists(STOP):
            try: job = q.popleft()
            except IndexError: return
            one(job)
    ts = [threading.Thread(target=worker, args=(i,)) for i in range(max(a.par, a.max))]
    for t in ts: t.start()
    for t in ts: t.join()
    flush(1)
    s = f'{a.mode} {"停下" if os.path.exists(STOP) else "收工"}：{prog()} ${usd[0]:.2f} {(time.time() - t0) / 60:.0f} 分'; log(s)
    if a.apply: tg(f'📝 {now()} {word}{"停下" if os.path.exists(STOP) else "做完"}：{prog()}')
    if os.path.exists(STOP): sys.exit(3)
if __name__ == '__main__': main()
