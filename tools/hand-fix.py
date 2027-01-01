#!/usr/bin/env python3
"""線本體手工查證後改題的統一入口（2026-12-25 夜檢；0 token）。
用法：python3 tools/hand-fix.py <patch.json> "<一句說明>" [--dry]
  patch：[{pid,n,exp}]                                改詳解（格式照 set-exp.js）
         [{pid,n,note,ref,checked,basis,src}]         改成勘誤（已有詳解會一起拿掉，照 set-note.js）
         [{pid,n,drop:"原因",kind:"dispute"}]         撤回勘誤，改記跳過
         [{pid,n,ok:true}]                            查過、現有內容沒錯
         [{pid,n,open:"查了什麼、為什麼還不能定"}]    查過、找不到可靠出處：存疑清單留著、標上查證日
exp／note／ok 每題都要帶出處（2026-12-28 夜檢：手改在抽驗又被改，寫入前先驗）：
  "ev":{"src":"民法 188","quote":"那條的原句"}   法條自動比原文；src 附網址就去抓那頁比原句；算式、書就照寫。
  ev 還要寫 "level"（2027-01-01 夜檢：第 193、199 份約 20 題拿間接的句子撤了警語）：
    直接＝原句就寫到詳解那句話；算式＝題目自己算得出來；間接＝要推一步才接得上 → 刪掉那句改標直接，
    或加 "doubt":"詳解現文裡還沒有直接依據的那句（照抄 12 字以上）"，站上會掛輕級警語，不會撤掉。
  網頁擋程式抓不到、但自己看過的，加 "seen":"怎麼看到的"。改詳解的條號另外過 cite-check，A 類有疑就不寫（確定沒錯加 "citeok":"原因"）。
一次做完：驗出處 → 拿提交鎖 → 寫題庫 → 從存疑清單與重判名單移出 → 記 exp-review-log.jsonl → 重產索引與靜態頁 → 測試 → 提交、推送。
任一步失敗就全部還原。手改累計滿 40 題會自動開一份抽驗單（exp-review.py check），以前手改完全沒有人抽驗。"""
import fcntl, json, os, re, subprocess, sys, importlib.util
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
DRY = '--dry' in sys.argv; A = [a for a in sys.argv[1:] if a != '--dry']
if len(A) < 2: sys.exit(__doc__)
sp = importlib.util.spec_from_file_location('er', 'tools/exp-review.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
P = json.load(open(A[0], encoding='utf-8')); K = [(p['pid'], p['n']) for p in P]
kinds = lambda p: [k for k in ('exp', 'note', 'drop', 'ok', 'open') if p.get(k)]
bad = [p for p in P if len(kinds(p)) != 1]
if bad or len(set(K)) != len(K): sys.exit(f'每題只能有 exp／note／drop／ok／open 其中一種，而且不能重複：{bad[:3]}')
nz = lambda s: re.sub(r'\s', '', s or '')
def hung(p):
    """間接依據的題：doubt 那句真的在（改寫後的）詳解裡才算，警語要比對得到"""
    t = p.get('exp') or (m.nowexp([p['pid']]).get((p['pid'], p['n'])) if p.get('ok') else ''); d = nz(p.get('doubt'))
    return len(d) >= 12 and d in nz(t)
def proof():
    """寫入前驗出處原句，回問題清單；過了把證據存起來，抽驗時可以直接對"""
    W = [p for p in P if kinds(p)[0] in ('exp', 'note', 'ok')]; q = lambda p: f'{p["pid"]}#{p["n"]}'
    lv = [f'{q(p)} ev 沒寫 level（直接／算式／間接）' for p in W if (p.get('ev') or {}).get('level') not in ('直接', '算式', '間接')]
    lv += [f'{q(p)} 只有間接依據：刪掉那句改標直接，或加 "doubt"（現文照抄 12 字以上）掛輕級警語' for p in W if (p.get('ev') or {}).get('level') == '間接' and not hung(p)]
    E = [{'q': q(p), **(p.get('ev') or {})} for p in W]; f = os.path.expanduser('~/.cache/kaohero/work/hand-ev.json'); m.jsave(f, E)
    bad = lv + m.evidence({'items': [q(p) for p in W]}, f)
    for p, e in zip(W, E):
        u = re.search(r'https?://[^\s，。；）)]+', e.get('src') or '')
        if u and not (p.get('ev') or {}).get('seen'):
            t = m.page(u[0])
            if not t: bad.append(f'{e["q"]} 網頁抓不到（自己看過就在 ev 加 "seen"）：{u[0][:80]}')
            elif not m.inpage(t, e.get('quote') or ''): bad.append(f'{e["q"]} 那頁找不到這句：{(e.get("quote") or "")[:40]}')
    if G['exp']:
        c = importlib.util.spec_from_file_location('cc', 'tools/cite-check.py'); cc = importlib.util.module_from_spec(c); c.loader.exec_module(cc)
        for p in G['exp']:
            for g, _, k, why, ln in cc.check(q(p), p['exp'].split('\n')):
                if g == 'A' and not p.get('citeok'): bad.append(f'{k} 條號可疑：{why}｜{ln[:60]}')
                else: print('（參考）', g, k, why)
    if not bad and not DRY:
        with open(f'{m.ST}/hand-evidence.jsonl', 'a', encoding='utf-8') as h: h.writelines(json.dumps({**e, 'at': m.now('%Y-%m-%d %H:%M')}, ensure_ascii=False) + '\n' for e in E)
    return bad
G = {k: [p for p in P if kinds(p) == [k]] for k in ('exp', 'note', 'drop', 'ok', 'open')}
TMP = os.path.expanduser('~/.cache/kaohero/work'); os.makedirs(TMP, exist_ok=True)
def sh(*a, die=True):
    r = subprocess.run(a, capture_output=True, text=True)
    if r.returncode and die: raise RuntimeError(f'{" ".join(a)[:120]}\n{(r.stdout + r.stderr)[-1500:]}')
    return r
def patch(rows, name):
    f = f'{TMP}/hand-{name}.json'; json.dump(rows, open(f, 'w', encoding='utf-8'), ensure_ascii=False); return f
def setter(js, rows, *flag):
    """先試跑：set-*.js 有問題時整批不寫，但離開碼不一定非 0，所以看有沒有 ✗"""
    f = patch(rows, js[:-3])
    for w in ((), ('--write',)):
        if w and DRY: return
        r = sh('node', 'tools/' + js, f, *flag, *w)
        if '✗' in r.stdout: raise RuntimeError(r.stdout[-1500:])
def drops(rows):
    """撤回勘誤：拿掉 note 一組欄位，記進 exp-skips.json"""
    f = patch(rows, 'drop')
    sh('node', '-e', r'''const fs=require("fs"),L=JSON.parse(fs.readFileSync(process.argv[1])),by={};global.window={};L.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x));
      const S="tools/exp-skips.json",raw=fs.readFileSync(S,"utf8"),sk=JSON.parse(raw),at=new Date(Date.now()+288e5).toISOString().slice(0,10);
      for(const pid in by){const f="js/data/exam/"+pid+".js",src=fs.readFileSync(f,"utf8");window.APP_EXAM_PAPERS={};(0,eval)(src);const p=window.APP_EXAM_PAPERS[pid];
        for(const x of by[pid]){const q=p.qs.find(q=>q.n===x.n);if(!q.note)throw Error(pid+"#"+x.n+" 沒有勘誤可撤");for(const k of ["note","ref","checked","basis","src","nosrc"])delete q[k];
          sk[pid]=(sk[pid]||[]).filter(s=>s.n!==x.n).concat({n:x.n,kind:x.kind||"dispute",reason:x.drop.slice(0,120),at}).sort((a,b)=>a.n-b.n)}
        const i=src.indexOf("window.APP_EXAM_PAPERS['"+pid+"']");if(i<0)throw Error(pid+" 檔頭認不出來");
        fs.writeFileSync(f,src.slice(0,i)+"window.APP_EXAM_PAPERS['"+pid+"'] = "+JSON.stringify(p,null,1)+";\n")}
      const ind=/^\{\n {2}/.test(raw)?2:/^\{\n /.test(raw)?1:0;fs.writeFileSync(S,JSON.stringify(sk,null,ind)+(raw.endsWith("\n")?"\n":""))''', f)
wr = sorted({p['pid'] for k in ('exp', 'note', 'drop', 'ok') for p in G[k]}); live = [p for p in wr if os.path.isdir('exam/' + p)]
own = ['exam/explanations', 'exam/pharm/disputed'] + [f'js/data/exam/{p}.js' for p in wr] + [f'exam/{p}' for p in live] + ['js/data', 'sitemap.xml', 'tools/exp-skips.json', 'tools/exp-rejudge.json', 'index.html', 'llms.txt']
bad = proof()
if bad: sys.exit(f'🔴 沒寫：{len(bad)} 處出處或條號不過\n' + '\n'.join(bad))
hang = [{'pid': p['pid'], 'n': p['n'], 'cat': '事實', 'sev': '輕', 'wrong': p['doubt'], 'why': f'手查只找到間接依據：{p["ev"]["src"][:120]}', 'hand': m.now('%Y-%m-%d')} for p in P if (p.get('ev') or {}).get('level') == '間接']
for p in P:
    for k in ('ev', 'citeok', 'doubt'): p.pop(k, None)
with open(os.path.expanduser('~/.cache/kaohero-exp-commit.lock'), 'w') as lk:
    fcntl.flock(lk, fcntl.LOCK_EX)
    dirty = sh('git', 'status', '--porcelain', '--', *[o for o in own if os.path.exists(o)], m.DOUBTS, m.HIST).stdout
    if dirty and not DRY: sys.exit('這些檔有沒提交的改動，先處理：\n' + dirty[:800])
    try:
        if G['exp']: setter('set-exp.js', G['exp'])
        if G['note']: setter('set-note.js', G['note'], '--replace-exp')
        if DRY: print('試跑通過：', {k: len(v) for k, v in G.items() if v}); sys.exit()
        if G['drop']: drops(G['drop'])
        day = m.now('%Y-%m-%d'); gone = {(p['pid'], p['n']) for k in ('exp', 'note', 'drop', 'ok') for p in G[k]}; op = {(p['pid'], p['n']): p['open'] for p in G['open']}
        d = [x for x in m.jload(m.DOUBTS, []) if (x['pid'], x['n']) not in gone]; have = {(x['pid'], x['n']) for x in d}
        for x in d:
            if (x['pid'], x['n']) in op: x['checked'] = day; x['checkedwhy'] = op[x['pid'], x['n']]
        miss = [k for k in op if k not in have]
        if miss: raise RuntimeError(f'open 的題不在存疑清單：{miss[:5]}')
        m.jsave(m.DOUBTS, d + hang)
        q = lambda k: [f'{p["pid"]}#{p["n"]}' for p in G[k]]
        with open(m.HIST, 'a', encoding='utf-8') as h: h.write(json.dumps({'mode': 'hand', 'pid': 'hand', 'at': m.now('%Y-%m-%d %H:%M'), 'n': len(P), 'changed': q('exp'), 'note': q('note'), 'kept': q('ok'), 'drop': q('drop'), 'open': q('open'), 'what': A[1]}, ensure_ascii=False) + '\n')
        sh('python3', 'tools/answer-doubt.py', '--write')
        if wr:
            sh('node', 'tools/build-index.js', '--write')
            if live: sh('node', 'tools/build-pages.js', '--only', ','.join(live), '--write', '--special')   # 說明頁、藥師爭議題頁一起重產（2026-12-28 夜檢）
            sh('node', 'test/test.js'); r = sh('node', 'test/lint.js')   # lint 有列出東西就是轉檔毛病，擋掉（2026-12-26 夜檢）
            if any(p in r.stdout for p in wr): raise RuntimeError('lint：' + r.stdout[-800:])
    except (RuntimeError, OSError, KeyError) as e:
        if not DRY: sh('git', 'checkout', '--', *[o for o in own if os.path.exists(o)], m.DOUBTS, m.HIST, 'docs/answer-doubt.md', die=False)
        sys.exit(f'🔴 沒寫成，已還原：{e}')
    sh('bash', 'tools/gadd.sh', *own, m.DOUBTS, m.HIST, 'docs/answer-doubt.md')
    cnt = '、'.join(f'{t} {len(G[k])}' for k, t in (('exp', '改詳解'), ('note', '改勘誤'), ('drop', '撤回勘誤'), ('ok', '沒錯'), ('open', '查過仍存疑')) if G[k])
    tag = os.environ.get('HAND_COMMIT_TAG', 'kaohero/claude')
    msg = f'[{tag}] 手查 {len(P)} 題（{cnt}）：{A[1]}' + ('\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>' if tag == 'kaohero/claude' else '')
    sh('git', 'commit', '-q', '-m', msg)
    if sh('git', 'push', '-q', die=False).returncode: sh('git', 'pull', '--rebase', '--autostash', '-q'); sh('git', 'push', '-q')
if live:   # 部署上線後由 cf-deploy.sh 通知搜尋引擎（2026-12-28 夜檢 seo 3）
    c = sh('git', 'rev-parse', 'HEAD').stdout.strip(); q = os.path.expanduser('~/.cache/kaohero/indexnow-queue')
    with open(q, 'a') as fh: fh.writelines(f'{c} /exam/{p}/\n' for p in live)
n = m.handadd([f'{p["pid"]}#{p["n"]}' for k in ('exp', 'note', 'ok', 'drop') for p in G[k]])   # 查過沒錯、撤回勘誤的也要抽驗（2026-12-27 夜檢）
print(f'已提交：{cnt}；手改待抽驗累計 {n} 題（滿 {m.EVERY} 題自動開單）')
r = sh('python3', 'tools/plan-sync.py', die=False)   # 案子頁的存疑數、原因表跟著換（2027-01-02 夜檢：手改後頁上還是舊數字）
print('案子頁數字已更新（本機 plans 要 git pull）' if r.returncode == 0 else f'⚠ 案子頁數字沒更新成功，手動跑 python3 tools/plan-sync.py：{(r.stderr or r.stdout)[-200:]}')
late = sh('node', 'tools/exp-stats.js', '--late', die=False).stdout.strip()
if late: print('⚠ ' + late + '（回報時要寫進去）')
