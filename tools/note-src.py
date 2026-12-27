#!/usr/bin/env python3
"""note-src.py — 替沒有出處的勘誤（q.note，ref 與 src 都空）補出處；查不到就撤回、改記跳過（2026-12-22 夜檢 D3）。
  python3 tools/note-src.py list                     還有幾則、照上架順序（未來要上的先、再已上架、最後其他待上架）
  python3 tools/note-src.py run [--limit 題數] [--par 3]   上網查（訂閱、全新 session、一次 8 題），結果存 ~/.cache/kaohero/review/note/
  python3 tools/note-src.py apply [--write]          套用：ok／fix 補出處；good、none 撤回記跳過（good 之後會重寫成詳解）
程式會重抓每個網址，頁面裡比得到那句才算；算式與題目原句由 set-note.js 和這裡比對。查的時候沿用 exp-review.py 的額度與記憶體守門、停檔。"""
import concurrent.futures as cf, fcntl, importlib.util, json, os, re, shutil, subprocess, sys, tempfile
s = importlib.util.spec_from_file_location('er', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exp-review.py')); R = importlib.util.module_from_spec(s); s.loader.exec_module(R)
D = R.ST + '/note'; os.makedirs(D, exist_ok=True)
JS = r"""const fs=require('fs');global.window={};require('./js/data/exams.js');const on=new Set(window.APP_EXAMS.map(e=>e.id)),rq=JSON.parse(fs.readFileSync('tools/release-queue.json','utf8'));require('./tools/release-order.js').sort(rq.queue);
const f=g=>g.flatMap(x=>x.pids||x.papers||x),soon=f(rq.queue.slice(0,14)),rest=[...f(rq.queue.slice(14)),...f(rq.preparing)],out=[];
for(const [w,ps] of [['soon',soon],['live',[...on]],['rest',rest]])for(const p of ps){window.APP_EXAM_PAPERS={};const x='./js/data/exam/'+p+'.js';delete require.cache[require.resolve(x)];require(x);
for(const q of window.APP_EXAM_PAPERS[p].qs)if(q.note&&!(q.ref||[]).length&&!q.src)out.push({pid:p,n:q.n,w,note:q.note,basis:q.basis||''})}
fs.writeFileSync(1,JSON.stringify(out))"""
todo = lambda: json.loads(R.run('node', '-e', JS).stdout)
def saved(): return {(x['pid'], x['n']): x for f in sorted(os.listdir(D)) if f.endswith('.json') for x in R.jload(f'{D}/{f}') or []}
def one(i, lst):
    T = tempfile.mkdtemp(prefix='note-src-', dir=os.environ.get('XDG_RUNTIME_DIR'))
    try:
        R.jsave(T + '/i.json', lst); by = {(x['pid'], x['n']): x for x in json.loads(R.run('node', 'tools/exp-review-dump.js', '--items', T + '/i.json').stdout)}
        b = ''.join(f'（出自：{by[x["pid"], x["n"]]["title"]}）\n' + R.qtext(by[x['pid'], x['n']], k) + f'--- 勘誤 ---\n{x["note"]}\n\n' for k, x in enumerate(lst, 1))
        res, u = R.ask('note-src-prompt.md', T, {'TITLE': f'勘誤補出處 {i}', 'QUESTIONS': b}, ['web'], 40, list(range(1, len(lst) + 1)), web=True)
        if res is None: return print(i, '沒做成', flush=True)
        m = {y.get('k'): y for y in res[0] if isinstance(y, dict)}; o = []
        for k, x in enumerate(lst, 1):
            y = m[k]; end, bad = y.get('end'), ''; me = str(y.get('self') or '').strip()
            if end in ('ok', 'fix'):
                if y.get('src'):
                    g, bad = R.srcs(y)
                    if not g and any(z.get('ok') == 'ok' for z in y['src'] if isinstance(z, dict)): y['src'] = [z for z in y['src'] if isinstance(z, dict) and z.get('ok') == 'ok']; bad = ''   # 有一筆對得上就只留那筆
                elif not me: bad = '沒有出處'
                elif not re.search(r'\d[^\n]*[=＝≈]', me):
                    nz = lambda t: re.sub(r'\W+', '', t); q = re.findall('「([^」]{2,})」', me)
                    if not q or any(nz(z) not in nz(by[x['pid'], x['n']]['block']) for z in q): bad = '引的不是題目原句'
            o.append({**x, 'end': 'none' if bad else end, 'said': end, 'bad': bad, **{z: y.get(z) for z in ('why', 'basis', 'ref', 'self', 'src')}, 'new': y.get('note') if end == 'fix' else x['note']})
        R.jsave(f'{D}/{R.now("%m%d%H%M")}-{i}.json', o)
        print(i, len(o), '則', {e: sum(z['end'] == e for z in o) for e in ('ok', 'fix', 'good', 'none')}, f'${u["cost"]:.2f} {u["sec"] / 60:.1f} 分', flush=True)
    except R.Blocked as e: print(i, '被安全防護擋下，留著不重送', e, flush=True)
    finally: shutil.rmtree(T, ignore_errors=True)
def patch(x):
    src = '；'.join(z['url'] for z in x['src'] or [])[:300] if x['src'] else x['self'][:300]
    return {'pid': x['pid'], 'n': x['n'], 'note': x['new'], 'ref': x['ref'] or [], 'basis': '法規' if x['ref'] else x['basis'], 'src': src, 'checked': R.now('%Y-%m-%d')}
def apply(write):
    with open(R.H + '/.cache/kaohero-exp-commit.lock', 'w') as L:
        fcntl.flock(L, fcntl.LOCK_EX)
        if R.dirty(): sys.exit('題庫檔有沒 commit 的改動，等一下再跑')
        cur = {(x['pid'], x['n']): x['note'] for x in todo()}; sv = [x for k, x in saved().items() if cur.get(k) == x['note']]
        ok = [x for x in sv if x['end'] in ('ok', 'fix')]; bad = R.chk('note', [{'k': i, 'p': patch(x)} for i, x in enumerate(ok)])
        for i, w in bad.items(): print('✗', ok[i]['pid'], ok[i]['n'], w)
        ok = [x for i, x in enumerate(ok) if i not in bad]; out = [x for x in sv if x['end'] in ('good', 'none')]
        print(f'補出處 {len(ok)}（改字 {sum(x["end"] == "fix" for x in ok)}）、撤回 {len(out)}（官方答案成立 {sum(x["end"] == "good" for x in out)}）、格式沒過 {len(bad)}')
        if not write or not ok + out: return
        T = tempfile.mkdtemp(); R.jsave(T + '/n.json', [patch(x) for x in ok]); R.jsave(T + '/d.json', [{k: x[k] for k in ('pid', 'n')} for x in out])
        kind = lambda x: 'basis' if x['end'] == 'good' else 'dispute'
        R.jsave(T + '/s.json', [{'pid': x['pid'], 'n': x['n'], 'kind': kind(x), 'at': R.now('%Y-%m-%d'), 'reason': (('官方答案成立，勘誤已撤回，待重寫詳解：' if x['end'] == 'good' else '勘誤查無可靠出處，已撤回：') + (x['why'] or ''))[:120]} for x in out])
        pids = sorted({x['pid'] for x in ok + out}); live = [p for p in pids if os.path.isdir('exam/' + p)]
        own = [*R.GEN, *[f'js/data/exam/{p}.js' for p in pids], *['exam/' + p for p in live]]
        DROP = r"""const fs=require('fs'),[d,s]=process.argv.slice(1).map(f=>JSON.parse(fs.readFileSync(f,'utf8'))),by={};d.forEach(x=>(by[x.pid]=by[x.pid]||[]).push(x.n));global.window={};
for(const p in by){const f='./js/data/exam/'+p+'.js';require(f);const P=window.APP_EXAM_PAPERS[p];P.qs.forEach(q=>{if(by[p].includes(q.n))for(const k of ['note','ref','checked','basis','src','nosrc'])delete q[k]});
fs.writeFileSync(f,fs.readFileSync(f,'utf8').split('window.APP_EXAM_PAPERS =')[0]+'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n'+`window.APP_EXAM_PAPERS['${p}'] = `+JSON.stringify(P,null,1)+';\n')}
const F='tools/exp-skips.json',raw=fs.readFileSync(F,'utf8'),K=JSON.parse(raw),ind=(raw.match(/^\{\n( +)/)||[0,''])[1].length;s.forEach(({pid,...e})=>{K[pid]=[...(K[pid]||[]).filter(z=>z.n!==e.n),e].sort((a,b)=>a.n-b.n)});fs.writeFileSync(F,JSON.stringify(K,null,ind)+(raw.endsWith('\n')?'\n':''))"""
        cmds = [['node', '-e', DROP, T + '/d.json', T + '/s.json']] + ([['node', 'tools/set-note.js', T + '/n.json', '--write']] if ok else []) + [['node', 'tools/build-index.js', '--write']] + ([['node', 'tools/build-pages.js', '--only', ','.join(live), '--write']] if live else []) + [['node', 'test/test.js']]
        for c in cmds:
            r = R.run(*c)
            if r.returncode: R.run('git', 'checkout', '--', *own); sys.exit('沒套用，已還原：' + ' '.join(c[:2]) + (r.stdout + r.stderr)[-600:])
        R.run('bash', 'tools/gadd.sh', *own)
        c = R.run('git', 'commit', '-q', '-m', f'[kaohero/claude] 勘誤補出處 {len(ok)} 則、查不到或官方答案成立撤回 {len(out)} 則（nightly-review 12/22 D3）\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>')
        if c.returncode: sys.exit('commit 失敗：' + c.stderr)
        if R.run('git', 'push', '-q').returncode: R.run('git', 'pull', '--rebase', '--autostash', '-q'); print(R.run('git', 'push').stderr[-200:])
        print('已提交', R.run('git', 'log', '--oneline', '-1').stdout.strip())
if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda k, d: int(a[a.index(k) + 1]) if k in a else d
    if a[:1] == ['apply']: apply('--write' in a)
    elif a[:1] in (['list'], ['run']):
        done = saved(); t = [x for x in todo() if (x['pid'], x['n']) not in done]; print('沒出處、還沒查：', {w: sum(x['w'] == w for x in t) for w in ('soon', 'live', 'rest')}, '；查過待套用', len(done), flush=True)
        if a[0] == 'run':
            t = t[:opt('--limit', 80)]
            with cf.ThreadPoolExecutor(opt('--par', 3)) as ex: list(ex.map(lambda z: one(*z), enumerate((t[i:i + 8] for i in range(0, len(t), 8)), 1)))
    else: print(__doc__)
