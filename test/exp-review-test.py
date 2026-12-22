#!/usr/bin/env python3
"""exp-review.py 的測試：假模型、暫存的狀態目錄，不動題庫（不帶 --apply）、不花額度。python3 test/exp-review-test.py（約 10 秒，只能在 brain）"""
import importlib.util, json, os, stat, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T = tempfile.mkdtemp(prefix='exp-review-test-'); n = 0
def ok(c, m):
    global n; n += 1
    if not c: sys.exit(f'✗ {m}（{T}）')
FAKE = r'''#!/usr/bin/env python3
import json, os, re, sys
p = sys.stdin.read(); S = os.environ['FAKE_DIR']; w = lambda f, o: json.dump(o, open(f, 'w'), ensure_ascii=False)
ks = [int(x) for x in re.findall(r'^#(\d+) ', p.split('=== 題目 ===')[-1], re.M)]; out = re.findall(r'(/[^\s、：，]+/)(\w+\.json)', p); D = out[0][0] if out else ''
kind = 'web' if not out else 'judge' if 'judge' in out[0][1] else 'blank' if 'patch.json' in p else 'first'
open(S + '/calls', 'a').write(kind + '\n')
if '查證員' in p:
    b = re.split(r'^#(\d+) ', p.split('=== 題目 ===')[-1], flags=re.M); neu = lambda t: '（補一句）' in t.split('--- 乙 ---')[0]; m = os.environ.get('FAKE_WEB', 'new'); r = []
    assert '--tools' in sys.argv and '--dangerously-skip-permissions' not in sys.argv
    for k, t in zip(b[1::2], b[2::2]): r.append({'k': int(k), 'pick': 'both' if m == 'both' else 'jia' if neu(t) == (m != 'old') else 'yi', 'direct': True, 'why': 't', 'src': [{'url': 'https://yamol.tw/x' if m == 'bad' else 'https://dailymed.nlm.nih.gov/x', 'type': 'label', 'quote': 'half-life is about 19 days' if m != 'miss' else 'half-life is about two weeks in adults'}]})
    print(json.dumps({'total_cost_usd': 1, 'usage': {}, 'result': '結果：' + json.dumps(r)})); sys.exit()
if kind == 'first':
    ex = {int(m[1]): m[2].strip() for f in set(re.findall(r'/[^\s、：，]+/exp-\d+\.txt', p)) for m in re.finditer(r'(?ms)^#(\d+) 正解=\S+\n(.*?)(?=^#\d+ 正解=|\Z)', open(f).read())}
    w(D + 'answers.json', [{'k': k, 'mine': 'A', 'sure': '高', 'key': ''} for k in ks])
    w(D + 'findings.json', [{'k': k, 'cat': '錯選項理由', 'sev': '輕', 'wrong': '', 'why': 't', 'exp': ex[k].replace('\n📚', '（補一句）\n📚')} for k in ks[:3]])
elif kind == 'blank':
    w(D + 'patch.json', []); w(D + 'skip.json', []); w(D + 'note.json', [{'k': k, 'note': '⚠ 官方公布的答案是這一個，但另一個選項在現行規定下也說得通，考試時請以官方答案作答，複習時兩個選項的條件都要會分辨。', 'ref': [], 'basis': '教科書'} for k in ks])
else:
    if os.path.exists(S + '/short'): os.remove(S + '/short'); ks = ks[:-1]      # 少寫一題 → 要重試
    neu = lambda t: '（補一句）' in t
    b = re.split(r'^#(\d+) ', p.split('=== 題目 ===')[-1], flags=re.M); r = []
    for k, t in zip(b[1::2], b[2::2]):
        if int(k) not in ks: continue
        a = t.split('--- 乙 ---')[0]; r.append({'k': int(k), 'v': 'ok', 'jia': 'ok' if neu(a) else 'err', 'yi': 'err' if neu(a) else 'ok', 'src': os.environ.get('FAKE_SRC', 'core'), 'why': 't'})
    w(D + out[0][1], r)
if os.path.exists(S + '/stop_after_' + kind): open(S + '/stop', 'w').close(); os.remove(S + '/stop_after_' + kind)
print(json.dumps({'total_cost_usd': 1, 'usage': {'output_tokens': 1}}))
'''
open(T + '/fake', 'w').write(FAKE); os.chmod(T + '/fake', 0o755); os.makedirs(T + '/st')
env = {**os.environ, 'EXP_CLAUDE_BIN': T + '/fake', 'REVIEW_STATE': T + '/st', 'REVIEW_LOG': T + '/log', 'REVIEW_STOP': T + '/stop', 'FAKE_DIR': T}
def go(*a, **e): return subprocess.run([sys.executable, ROOT + '/tools/exp-review.py', *a], env={**env, **e}, capture_output=True, text=True)
calls = lambda: open(T + '/calls').read().split() if os.path.exists(T + '/calls') else []
touch = lambda f: open(T + '/' + f, 'w').close()
J = lambda f: json.load(open(T + '/st/' + f)); E = lambda f: os.path.exists(T + '/st/' + f); P = 'pha-115-2-ph1'
# 1. 第一步之後停檔：不算做完、不進紀錄；重跑只補兩次盲評
touch('stop_after_first'); r = go('review', '--pids', P); ok(r.returncode == 3, '停檔要回 3'); ok(E(f'review/{P}.part') and not E(f'review/{P}.json'), '停檔後只該留 .part')
r = go('review', '--pids', P); ok(r.returncode == 0, r.stderr); d = J(f'review/{P}.json')
ok(calls() == ['first', 'judge', 'judge'], f'重跑應只補盲評：{calls()}'); ok(not E(f'review/{P}.part'), '做完要清掉 .part')
ok(len(d['findings']) == 3 and all(f['take'] and len(f['judge']) == 2 for f in d['findings']), '補完盲評要能套用'); ok(d['use']['cost'] == 3, '費用要含第一步')
# 2. 盲評漏寫一題：重試，不留 none
touch('short'); go('review', '--pids', 'pha-115-2-ph2'); ok(all(x['old'] == 'err' for f in J('review/pha-115-2-ph2.json')['findings'] for x in f['judge']), '漏寫的題不能變成 none')
# 3. 查不到原文的（lit）不套用
go('review', '--pids', 'pha-115-2-ph3', FAKE_SRC='lit'); ok(not any(f['take'] for f in J('review/pha-115-2-ph3.json')['findings']), 'lit 不能套用')
# 3b. 存疑上網查證：來源支持新的才改；支持舊的移出；對不到原文、不收的網站留存疑
open(T + '/page', 'w').write('<p>The terminal half-life  is about\n19 days.</p>' * 20); RV = lambda: [x for g in os.listdir(T + '/st/verify') if g.endswith('.json') for x in J('verify/' + g)['rows']]
for m, end in (('new', 'new'), ('old', 'old'), ('both', 'both'), ('miss', 'open'), ('bad', 'open')):
    subprocess.run(['rm', '-rf', T + '/st/verify']); r = go('verify', '--pids', 'pha-115-2-ph3', FAKE_WEB=m); v = RV(); ok(len(v) == 3 and all(x['end'] == end and x['take'] == (end == 'new') for x in v), f'查證 {m}：{r.stderr}{[(x["end"], x["bad"]) for x in v]}')
go('verify', '--pids', 'pha-115-2-ph3'); ok(len(RV()) == 3, '查過的不再查')
# 4. blank 審題前停檔：同樣只補審
bl = json.loads(subprocess.run(['node', '-e', '''global.window = {}; const fs = require('fs'), o = []; for (const f of fs.readdirSync('js/data/exam')) { if (o.length > 1) break; if (!/^rai-/.test(f)) continue;
  require('./js/data/exam/' + f); const p = f.slice(0, -3); for (const q of window.APP_EXAM_PAPERS[p].qs) if (!q.exp && !q.note && !q.void && !q.fig && o.length < 2) o.push({ pid: p, n: q.n }); } console.log(JSON.stringify(o))'''], cwd=ROOT, capture_output=True, text=True).stdout)
if len(bl) < 2: sys.exit('✗ 找不到兩題空白題可測，換一種考試')
json.dump(bl, open(T + '/it.json', 'w')); os.remove(T + '/calls'); touch('stop_after_blank'); K = f'blank/{bl[0]["pid"]}_{bl[0]["n"]}+2'
go('blank', '--items', T + '/it.json'); ok(E(K + '.part') and not E(K + '.json'), 'blank 停檔後只該留 .part')
go('blank', '--items', T + '/it.json'); ok(calls() == ['blank', 'judge'] and all(x['take'] for x in J(K + '.json')['rows']), f'blank 重跑應只補審：{calls()}')
subprocess.run(['rm', '-rf', T + '/st/verify'])
# 5. 判準、抽驗、80% 門檻
os.environ.update({k: env[k] for k in ('EXP_CLAUDE_BIN', 'REVIEW_STATE', 'REVIEW_LOG', 'REVIEW_STOP')}); sp = importlib.util.spec_from_file_location('er', ROOT + '/tools/exp-review.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
f = lambda new, s='law': {'old': '保存 10 年', 'exp': new, 'judge': [{'old': 'err', 'new': 'ok', 'src': s}] * 2}
ok(m.verdict(f('至少保存 7 年'), '病歷應至少保存七年')[0], '條文是中文數字也要認得'); ok(not m.verdict(f('保存 8 年'), '病歷應至少保存七年')[0], '原文沒有的新數字不能套用')
ok(m.verdict(f('抑制 5-HT 與 COX2 受體'), '')[0], '名稱裡的數字不算新數字'); ok([m.cn(x) for x in (10, 15, 105, 120, 1030)] == ['十', '十五', '一百零五', '一百二十', '一千零三十'], '中文數字')
ok(m.inpage('… 5-FU, (dose) 425 mg/m2 [1] per day for adults', '5-FU (dose) 425 mg/m2 per day') and not m.inpage('The half-life of the drug is 19 days in most adults', 'The half-life of the drug is 14 hours in children'), '原文比對')
m.mkcheck([['review', P]]); m.mkcheck([['review', 'pha-115-2-ph2']]); ok('（補一句）' in open(m.jload(m.CHECK)['list'][0]['file']).read() and '抽驗' in m.hold(), '兩份沒簽要擋')
m.check(['ok', '1', 'x']); m.week = lambda: (80, ''); m.HOLD = (80, '2999'); ok('80%' in m.hold(), '到 80% 要等'); m.HOLD = (80, '2000'); ok(not m.hold(), '過了時間要放行')
m.check(['bad', '2', 'x']); ok(os.path.exists(T + '/stop'), 'bad 要叫停')
subprocess.run(['rm', '-rf', T]); print(f'exp-review 測試全過（{n} 項）')
