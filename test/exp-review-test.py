#!/usr/bin/env python3
"""exp-review.py 的測試：假模型、暫存的狀態目錄，不動題庫（不帶 --apply）、不花額度。python3 test/exp-review-test.py（約 5 秒）"""
import fcntl, importlib.util, json, os, stat, subprocess, sys, tempfile
os.environ['TMPDIR'] = '/var/tmp'
# 兩套大測試疊在一起會撞本線 4 GB 上限（連三天），所以搶同一把鎖：release-test.sh 在跑就等它跑完。
# KH_BIGTEST 讓自己叫起來的 test.js 認得出來、不擋。鎖檔內容是誰拿著、在哪個記憶體格子（test.js 會看）
def biglock():
    f = open(os.environ.get('KH_BIGLOCK') or os.path.expanduser('~/.cache/kaohero/work/release-test.lock'), 'a+')
    try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        f.seek(0); print(f'⏳ {(f.readline().strip() or "另一套大測試")} 在跑，等它跑完再開始', flush=True); fcntl.flock(f, fcntl.LOCK_EX)
    f.truncate(0); f.write('exp-review-test\n' + open('/proc/self/cgroup').read()); f.flush(); os.environ['KH_BIGTEST'] = '1'; return f
_big = biglock()
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); _tmp = tempfile.TemporaryDirectory(prefix='exp-review-test-', dir='/var/tmp'); T = _tmp.name; n = 0
def ok(c, m):
    global n; n += 1
    if not c: sys.exit(f'✗ {m}（{T}）')
FAKE = r'''#!/usr/bin/env python3
import json, os, re, sys
p = sys.stdin.read(); S = os.environ['FAKE_DIR']; w = lambda f, o: json.dump(o, open(f, 'w'), ensure_ascii=False)
ks = [int(x) for x in re.findall(r'^#(\d+) ', p.split('=== 題目 ===')[-1], re.M)]; out = re.findall(r'(/[^\s、：，]+/)(\w+\.json)', p); D = out[0][0] if out else ''
kind = 'web' if not out else 'judge' if 'judge' in out[0][1] else 'blank' if 'patch.json' in p else 'first'
open(S + '/calls', 'a').write(kind + '\n')
mdl = sys.argv[sys.argv.index('--model') + 1]; open(S + '/models', 'a').write(mdl + '\n')
if mdl in os.environ.get('FAKE_FLAG', '').split(','):
    print(json.dumps({'subtype': 'success', 'total_cost_usd': 0, 'usage': {}, 'modelUsage': {'claude-opus-5': {'outputTokens': 0}}, 'result': "API Error: Opus 5's safeguards flagged this message. " + 'x' * 300 + ' END'})); sys.exit()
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
    if os.path.exists(S + '/miss'): os.remove(S + '/miss'); ks = ks[:-1]      # 漏寫一題
    w(D + 'patch.json', []); w(D + 'skip.json', []); w(D + 'note.json', [{'k': k, 'note': '⚠ 官方公布的答案是這一個，但另一個選項在現行規定下也說得通，考試時請以官方答案作答，複習時兩個選項的條件都要會分辨。', 'ref': [], 'basis': '教科書', 'src': '《內科學》第 3 章'} for k in ks])
else:
    if os.path.exists(S + '/short'): os.remove(S + '/short'); ks = ks[:-1]      # 少寫一題 → 要重試
    neu = lambda t: '（補一句）' in t
    b = re.split(r'^#(\d+) ', p.split('=== 題目 ===')[-1], flags=re.M); r = []
    for k, t in zip(b[1::2], b[2::2]):
        if int(k) not in ks: continue
        a = t.split('--- 乙 ---')[0]; r.append({'k': int(k), 'v': 'no' if os.environ.get('FAKE_NO') == 'all' or os.environ.get('FAKE_NO') == 'once' and open(S + '/calls').read().split().count('judge') == 1 else 'ok', 'jia': 'ok' if neu(a) else 'err', 'yi': 'err' if neu(a) else 'ok', 'src': os.environ.get('FAKE_SRC', 'core'), 'why': 't'})
    w(D + out[0][1], r)
if os.path.exists(S + '/stop_after_' + kind): open(S + '/stop', 'w').close(); os.remove(S + '/stop_after_' + kind)
print(json.dumps({'total_cost_usd': 1, 'usage': {'output_tokens': 1}, 'modelUsage': {mdl: {'outputTokens': 1}}}))
'''
open(T + '/fake', 'w').write(FAKE); os.chmod(T + '/fake', 0o755); os.makedirs(T + '/st')
env = {**os.environ, 'EXP_CLAUDE_BIN': T + '/fake', 'REVIEW_STATE': T + '/st', 'REVIEW_LOG': T + '/log', 'REVIEW_STOP': T + '/stop', 'FAKE_DIR': T, 'REVIEW_GUARD': '90|2026-12-24 17:40|2026-12-25 04:00'}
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
# 4b. 漏寫的重排；退回的重寫一次；兩次都退回就列跳過、寫明理由，不留存疑
def bk(**e): subprocess.run(['rm', '-rf', T + '/st/blank', T + '/calls']); r = go('blank', '--items', T + '/it.json', **e); ok(E(K + '.json'), r.stderr[-300:]); return J(K + '.json')
touch('miss'); d = bk(); ok(calls() == ['blank', 'judge', 'blank', 'judge'] and len(d['rows']) == 2 and not d['missing'] and all(x['take'] for x in d['rows']), f'漏寫要重排：{calls()}')
d = bk(FAKE_NO='once'); ok(calls() == ['blank', 'judge', 'blank', 'judge'] and all(x['take'] and x['redo'] for x in d['rows']), '退回要重寫再審')
d = bk(FAKE_NO='all'); ok(calls() == ['blank', 'judge', 'blank', 'judge'] and all(x['way'] == 'skip' and not x['take'] and x['p']['reason'].startswith('重寫後仍沒過審') and x['p']['kind'] for x in d['rows']), '兩次都退回要列跳過')
# 4c. 安全防護擋住：同一顆不重送，直接換 5.5 一次；5.5 也擋就列進 blocked.json，不算失敗、不再自動重送
O6, O5 = 'claude-opus-5-6', 'claude-opus-5-5'; mods = lambda: open(T + '/models').read().split(); cut = lambda *f: [os.path.exists(T + '/' + x) and os.remove(T + '/' + x) for x in f]
cut('models'); d = bk(FAKE_FLAG=O6); ok(mods() == [O6, O5, O6, O5] and d['use']['models'][O5] == 2 and all(x['take'] for x in d['rows']), f'5.6 被擋要換 5.5：{mods()}')
ok(' END' in open(T + '/log').read() and '實際 claude-opus-5）' in open(T + '/log').read(), '錯誤訊息要留完整、要記實際模型')
subprocess.run(['rm', '-rf', T + '/st/blank']); cut('models', 'log'); r = go('blank', '--items', T + '/it.json', FAKE_FLAG=O6 + ',' + O5); b = J('blocked.json'); lg = open(T + '/log').read()
ok(r.returncode == 0 and mods() == [O6, O5] and list(b) == ['blank/' + K[6:]] and b['blank/' + K[6:]]['lst'] and not E(K + '.json'), f'兩顆都擋要列清單、各只送一次：{mods()}')
ok('安全防護擋住 1' in lg and '失敗' not in lg.split('停下')[-1].split('收工')[-1], '被擋不算失敗')
go('blank', '--match', '^' + bl[0]['pid'] + '$'); hit = [(x['p']['pid'], x['p']['n']) for f in os.listdir(T + '/st/blank') if f.endswith('.json') for x in J('blank/' + f)['rows']]
ok(not {(x['pid'], x['n']) for x in bl} & set(hit), '被擋的題不能自動重送'); os.remove(T + '/st/blocked.json')
subprocess.run(['rm', '-rf', T + '/st/verify'])
# 5. 判準、抽驗、週額度分段
os.environ.update({k: env[k] for k in ('EXP_CLAUDE_BIN', 'REVIEW_STATE', 'REVIEW_LOG', 'REVIEW_STOP', 'REVIEW_GUARD')}); sp = importlib.util.spec_from_file_location('er', ROOT + '/tools/exp-review.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
f = lambda new, s='law': {'old': '保存 10 年', 'exp': new, 'judge': [{'old': 'err', 'new': 'ok', 'src': s}] * 2}
ok(m.verdict(f('至少保存 7 年'), '病歷應至少保存七年')[0], '條文是中文數字也要認得'); ok(not m.verdict(f('保存 8 年'), '病歷應至少保存七年')[0], '原文沒有的新數字不能套用')
ok(m.verdict(f('抑制 5-HT 與 COX2 受體'), '')[0], '名稱裡的數字不算新數字'); ok([m.cn(x) for x in (10, 15, 105, 120, 1030)] == ['十', '十五', '一百零五', '一百二十', '一千零三十'], '中文數字')
gw = lambda w: m.verdict({**f('②④免沖銷'), 'why': w}, '')[0]; ok(not gw('③④的區分是依原則並配合正解項數推得，未取得逐項列舉的原文'), '照正解湊出來的理由不能套用'); ok(gw('由一般原則推得通則，與正解無關'), '正常理由照樣套用')
gj = lambda i, **e: (lambda x: (x['judge'][i].update(e), m.verdict(x, '')[0])[1])({**f('②④免沖銷'), 'judge': [{'old': 'err', 'new': 'ok', 'src': 'law'} for _ in 'ab']})
ok(gj(0) and not gj(1, fit=True) and not gj(1, why='新版的分類是為了符合正解才這樣列'), '盲評說改稿是倒著湊的（fit 或理由寫明）也不能套用')
# 存疑清單合併：重核完的卷要清掉同題舊存疑；錯句還在現文裡的留著；手查標記不能被洗掉
D0 = [dict(pid='a', n=1, cat='法條', wrong='這是舊 句'), dict(pid='a', n=2, cat='法條', wrong='還在的句'), dict(pid='a', n=3, cat='正解存疑', wrong='', checked='2026-12-25', checkedwhy='查過'), dict(pid='b', n=1, cat='法條', wrong='舊句'), dict(pid='a', n=5, cat='出處', wrong='這句沒了'), dict(pid='a', n=6, cat='出處', wrong='還在')]
md = m.mergedoubt(json.loads(json.dumps(D0)), [dict(pid='a', n=1, cat='出處', wrong='新報'), dict(pid='a', n=3, cat='正解存疑', wrong='')], set(), {('a', 6)}, {('a', 1): '舊句', ('a', 2): '這裡有還在的句', ('a', 5): 'x', ('a', 6): '還在'}); mk = {(x['pid'], x['n']): x for x in md}
ok(sorted(mk) == [('a', 1), ('a', 2), ('a', 3), ('b', 1)] and len(md) == 4 and mk['a', 1]['wrong'] == '新報' and mk['a', 3].get('checked') == '2026-12-25', f'存疑合併：{md}')
# 跟站上掛標示同一套判法：引句只有開頭照抄、或用／… 接起來的，錯句還在就不能移出（2026-12-26 夜檢，整段比會誤刪 161 筆）
ok([x['n'] for x in m.mergedoubt([dict(pid='a', n=1, wrong='沒有這一句／分泌性腹瀉是滲透壓造成的等等'), dict(pid='a', n=2, wrong='早就改掉的那一句話')], [], set(), set(), {('a', 1): '✅ 分泌性腹瀉是 滲透壓造成的，所以', ('a', 2): 'x'})] == [1], '錯句換個引法就被當成改掉')
sm = json.loads(subprocess.run(['node', '-e', 'const D=require("./tools/exp-doubt-live.js");const E={};console.log(JSON.stringify(D.load(".").filter(x=>x.wrong).slice(0,400).map((x,i,a)=>{const exp=i%2?x.wrong:a[(i+7)%a.length].wrong;return [x.wrong,exp,D.still(x,{exp})]})))'], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
ok(all(bool(m.still(w, e)) == s for w, e, s in sm) and len(sm) > 100, 'still() 跟 exp-doubt-live.js 判得不一樣')
ok([x['n'] for x in m.mergedoubt([dict(pid='a', n=1, wrong='x'), dict(pid='a', n=2, wrong='')], [], {('a', 1)}, set(), {})] == [2], '不是重核（上網查證、空白題）只移出處理掉的')
ok(m.inpage('… 5-FU, (dose) 425 mg/m2 [1] per day for adults', '5-FU (dose) 425 mg/m2 per day') and not m.inpage('The half-life of the drug is 19 days in most adults', 'The half-life of the drug is 14 hours in children'), '原文比對')
# 只寫法規名、名稱寫錯的也要附條文（12/23 夜檢 X4：藥師法規題就是這樣漏掉的）
lw = m.laws([('擬訂會議多久召開一次？ | 每季一次', '✅ (C) x\n📚 出處：全民健康保險藥物給付項目及支付標準共同擬訂會議設置辦法，藥事法規')])
ok('至少每二個月召開一次' in lw and '查' not in lw.split('【')[1] and '最像的現行法規：全民健康保險藥物給付項目及支付標準共同擬訂辦法' in lw, f'名稱寫錯要附最像的那部法：{lw[:300]}')
lw = m.laws([('教師對學生性騷擾依何法調查？', '✅ (A) 性別平等教育法所稱校園性騷擾，是指一方為教師\n📚 出處：性別平等教育法第 2 條')])
ok('（這部法的定義條）' in lw and '職員、工友或學生，他方為學生' in lw, '引錯條號時仍附得到該法的定義條')
lw = m.laws([('要保人對於下列何者之生命或身體有保險利益？', '✅ (A) 本人\n📚 出處：保險法規')], fix=m.fixlaws('ins-115-1-ins005'))
ok('【保險法 第 16 條' in lw and m.fixlaws('gao-115-1-g006') == [], '沒寫條號的保險題要附科目固定法規裡最像的條文')
ok('定義條' not in m.laws([('主管機關是誰？', '✅ (A) 教育部\n📚 出處：性別平等教育法第 2 條')]), '沒講到定義的不多附')
ok(m.laws([('阿斯匹靈的機轉', '✅ (A) x\n📚 出處：Goodman & Gilman')]) == '', '跟法規無關的不附條文')
# 手冊不在全國法規裡：引錯點號時要附得到對的那點（12/23 第 92 份：寫第 84 點，移送其實在第 197 點）
hb = m.hbook([('全案雖未調查完畢，但經提起自訴，應如何移送？', '✅ (A) x\n📚 出處：警察偵查犯罪手冊第 84 點、第 86 點')])
ok(all(f'（108 年版） 第 {n} 點' in hb for n in (84, 86, 197)) and '（現行版） 第 212 點' in hb, f'手冊兩版的點都要附：{hb[:200]}')
ok(m.hbook([('民法', 'x')]) == '' and not any('偵查犯罪手冊' in n for n in m._law()[1]), '沒引手冊的不附、也不混進法規整包')
# 報案三聯單的規定、已廢止的法規（12/23 第 104 份）
pr = m.prules([('同一案件分別向數警察機關重複報案，三聯單如何開立？', '✅ (A) x\n📚 出處：受理報案 e 化平臺一般刑案作業規定第 18 點')])
ok('重複開立三聯單，並於受理後以最速件' in pr and '得以書函等書面文件，核實答覆' in pr and '第 23 點' in pr, f'三聯單要附 103 年版與現行版原文：{pr[:200]}')
ok(m.prules([('民法', 'x')]) == '' and not any('一般刑案作業規定' in n for n in m._law()[1]), '沒講到報案的不附、也不混進法規整包')
lw = m.laws([('解送人犯應注意何事？', '✅ (A) x\n📚 出處：解送人犯辦法第 2 條')])
ok('【解送人犯辦法 第 2 條】（⚠ 這部法已於 110 年 12 月 13 日廢止）' in lw, f'已廢止的法規要標出來：{lw[:200]}')
ok('廢止）' not in m.laws([('契約', '✅ (A) x\n📚 出處：民法第 153 條')]), '沒廢止的不標')
# 大法官解釋與少見的行政規則名稱（12/23 第 98 份：釋字 613 是停止職務不是免職；失蹤人口查訪搜尋處理作業規定是編的）
JP = importlib.util.spec_from_file_location('jud', ROOT + '/tools/jud.py'); jm = importlib.util.module_from_spec(JP); JP.loader.exec_module(jm)
ok(jm.cited('釋字第 443、585 號，釋字 613 號、第 748 號；釋字第 9999 號') == [443, 585, 613, 748], '解釋字號的各種寫法')
if jm.get(613): ok('先行停止其職務' in m.juds([('獨立機關委員受任期保障，行政院院長仍得行使最低人事監督權', '✅ (A) x\n📚 出處：司法院釋字第 613 號解釋')]), '釋字附得到理由書那段')
rr = m.rare([('受理失蹤人口應核對證件', '❌ (D) 依失蹤人口查訪搜尋處理作業規定，應核對。\n📚 出處：警察機關受理民眾報案精進作為、失蹤人口查尋作業要點')])
ok('失蹤人口查訪搜尋處理作業規定（名稱最像的常見規定：失蹤人口查尋作業要點）' in rr and '精進作為' in rr and '；失蹤人口查尋作業要點' not in rr, f'少見名稱：{rr[:200]}')
ok(m.rare([('依海岸巡防機關甲乙丙丁作業規定應如何', '✅ (A) 海岸巡防機關甲乙丙丁作業規定')]) == '' and m.juds([('民法', 'x')]) == '', '題目自己寫到的名稱不列；沒引解釋的不附')
ok(all(x in m.rare([('攔檢車輛', '✅ (C) x\n📚 出處：警察人員執勤安全規範；水下搜救與潛水作業安全規範。')]) for x in ('警察人員執勤安全規範', '水下搜救與潛水作業安全規範')), '第 99 份：執勤安全規範也是查無的名稱')
# 讀題程式被系統停掉（記憶體不夠）不能當成空清單繼續做（12/31 主線指出；以前寫 stdout or '[]'）
def raises(fn):
    try: fn(); return ''
    except Exception as e: return str(e) or repr(e)
run0, jd0, log0 = m.run, dict(m._JD), m.log; CP = subprocess.CompletedProcess
for rc_, so in ((-9, ''), (137, '[["半'), (1, '[]'), (0, '')):
    m._JD.pop('c', None); m.run = lambda *a, **k: CP(a, rc_, so, 'x')
    ok(all('沒跑成' in raises(f) for f in (lambda: m.nowexp({P}), lambda: m.njson('node'))), f'離開碼 {rc_}、輸出 {so!r} 要報錯')
# 全站名稱表改成一行一題邊讀邊用（1/2）：讀到一半被停掉、只有半行、一行都沒有，一樣要報錯，讀到的那部分不能留著用
nd0, one = m.NDUMP, "process.stdout.write(JSON.stringify(['甲','乙'])+'\\n');"
for js, why in ((one + "setTimeout(()=>process.kill(process.pid,'SIGKILL'),50)", '記憶體不夠'), (one + 'process.exitCode=1', '離開碼 1'), (one + "process.stdout.write('[\"半')", '半行'), ('', '沒有輸出')):
    m._JD.pop('c', None); m.NDUMP = js; e_ = raises(lambda: m.rare([('q', 'e')])); ok('沒跑成' in e_ and why in e_ and 'c' not in m._JD, f'名稱表沒讀完要報錯（{why}）：{e_}')
m.NDUMP = one; m._JD.pop('c', None); ok(m.rare([('q', 'e')]) == '' and 'c' in m._JD, '讀完才存名稱表'); m._JD.pop('c', None); m.NDUMP = nd0
ok('記憶體不夠' in raises(lambda: m.njson('node') if not setattr(m, 'run', lambda *a, **k: CP(a, -9, '', '')) else 0), '被停掉要寫明原因'); ok(m.dirty(), 'git 沒跑成要當成有改動')
# 詳解寫進檔案之後才讀不到：要還原、不提交；兩份以上會拆開再試，不往外丟例外
def fake_run(*a, **k):
    ran.append(a); dump = a[1:2] == ('tools/exp-review-dump.js',); wrote = any(x[1:2] == ('tools/set-exp.js',) for x in ran[-9:])
    return CP(a, -9, '', '') if dump and wrote else CP(a, 0, json.dumps([{'pid': a[2], 'n': 1, 'exp': '舊'}]) if dump else '', '')
RC = lambda p: {'pid': p, 'title': p, 'n': 1, 'at': '', 'use': {'models': {}, 'cost': 0, 'sec': 0}, 'findings': [{'n': 1, 'take': True, 'old': '舊', 'exp': '新', 'cat': '法條'}]}
ran, lg_, js0 = [], [], m.jsave; m.run = fake_run; m.log = lg_.append; m.jsave = lambda f, o: js0(f, o) if f.startswith('/var/tmp/') else sys.exit('✗ 不該寫 ' + f)
ok(m.apply('review', [RC(P)]) == [] and any(x[:3] == ('git', 'checkout', '--') and f'js/data/exam/{P}.js' in x for x in ran) and not any(x[:2] == ('git', 'commit') for x in ran) and '已還原' in ''.join(lg_), f'寫到一半讀不到要還原：{lg_}')
ran, lg_[:] = [], []; m.run = lambda *a, **k: CP(a, -9, '', ''); ok(m.apply('review', [RC(P), RC('pha-115-2-ph2')]) == [] and '沒寫' in ''.join(lg_), '一開始就讀不到，整批不寫也不當掉')
m.run, m.log, m.jsave = run0, log0, js0; m._JD.clear(); m._JD.update(jd0)
# 引用研究卻編數字（第 9 份抽驗）：研究句裡、題目與理由都沒有的數字要抓到；題目已有、年份、出處行不抓
fz = lambda t, src='': m.fresh(t, src); ok(fz('Schairer 等人 2007 年研究寫約低 10 dB。', '2007 年研究') == (['10'], ['10']), f"研究句的新數字要抓到：{fz('Schairer 等人 2007 年研究寫約低 10 dB。')}")
ok(fz('研究顯示約低 10 dB', '題目寫 10 dB') == ([], []) and fz('正常。\n📚 出處：某研究第 12 章') == ([], []) and fz('研究在 1998 年發表') == ([], []), '題目已有、出處行、年份不抓')
ok(fz('水溫 11 度以上。研究方向一致。') == (['11'], []), '不在研究句的新數字只附給審題確認，不退回')
m.mkcheck([['review', P]]); m.mkcheck([['review', 'pha-115-2-ph2']]); ok('（補一句）' in open(m.jload(m.CHECK)['list'][0]['file']).read() and '抽驗' in m.hold(), '兩份沒簽要擋')
it1 = m.jload(m.CHECK)['list'][0]['items']; json.dump([{'q': q, 'src': '算式', 'quote': '10 mg × 2 = 20 mg'} for q in it1], open(T + '/ev1.json', 'w'))
try: m.check(['ok', '1', '看過了']); ok(False, '批次的抽驗單沒附證據也簽得過')
except SystemExit: pass
m.check(['ok', '1', T + '/ev1.json', 'x'])
n0 = len(m.jload(m.CHECK)['list']); hs = [f'pha-115-2-ph1#{i}' for i in range(1, 42)]; ok(m.handadd(hs[:39]) == 39 and m.handadd(hs[:39]) == 39 and len(m.jload(m.CHECK)['list']) == n0, '手改不滿 40 題不開單、同題不重複算')
ok(m.handadd(hs[39:]) == 0, '滿 40 題要開單'); c = m.jload(m.CHECK); ok(c['hand'] == [] and c['list'][-1]['items'] == hs and '===== pha-115-2-ph1#41 詳解' in open(c['list'][-1]['file']).read(), '手改抽驗單要全部列出')
hid = c['list'][-1]['id']; m.check(['more', str(hid)]); ok(len(m.jload(m.CHECK)['list']) == len(c['list']), '手改單不能加抽')
ev = T + '/ev.json'; put = lambda L: json.dump(L, open(ev, 'w')); full = [{'q': q, 'src': '算式', 'quote': '10 mg × 2 = 20 mg'} for q in hs]
def tryok(*a):
    try: m.check(['ok', str(hid), *a]); return True
    except SystemExit: return False
put(full[1:]); ok(not tryok('看過了') and not tryok(ev), '手改單沒附證據、少一題都不能簽')
put([{'q': hs[0], 'src': '民法 1', 'quote': '民事，條文沒有這樣寫的'}] + full[1:]); ok(not tryok(ev), '原句不在條文裡不能簽')
put([{'q': hs[0], 'src': '民法 1', 'quote': '民事，法律所未規定者，依習慣'}] + full[1:]); ok(tryok(ev, 'x') and m.jload(m.CHECK)['list'][-1]['status'] == 'ok', '證據齊全可以簽')
evs = lambda src, quote: m.evidence({'items': ['a#1']}, (put([{'q': 'a#1', 'src': src, 'quote': quote}]), ev)[1])
for s_ in ('民法第 1 條', '民法第1條', '民法第 1 條前段'): ok(evs(s_, '民事，法律所未規定者，依習慣') == [] and evs(s_, '民事，條文沒有這樣寫的'), f'「{s_}」要拿條文原文比')
ok(evs('民法第 9999 條', '民事，法律所未規定者，依習慣') and not evs('民法第 9999 條（舊條文）https://law.moj.gov.tw/x', '舊條文的原句在這裡'), '對不到的條號要退，附網址的舊條文不比')
q0 = next((p, [s]) for p, v in json.load(open(ROOT + '/tools/exp-skips.json')).items() for s in v if s.get('nonote') and s['kind'] == 'basis'); x0 = f"{q0[0]}#{q0[1][0]['n']}"   # 看過不寫勘誤的題，題庫裡沒有詳解也沒有勘誤
c = m.jload(m.CHECK); hs2 = [x0] + [f'pha-115-2-ph3#{i}' for i in range(1, 40)]; ok(m.handadd(hs2) == 0, '第二張手改單'); tx = open(m.jload(m.CHECK)['list'][-1]['file']).read()
ok(f'===== {x0} 撤回勘誤' in tx and q0[1][0]['reason'][:20] in tx, '撤回勘誤的題要寫明並附理由'); m.jsave(m.CHECK, c)
m.check(['more', '1']); ok(len(m.jload(m.CHECK)['list']) == n0 + 1, '全部看過的那批沒有可以加抽的，不開空單')
# 上架前每週抽 40 題（12/27 夜檢）：優先抽寫到數字與條文的、不重抽、要附證據、加抽時那幾組先不放、bad 不叫停批次
sv = (m.jload(m.CHECK), m.upcoming, m.gated); m.gated = lambda d: []; m.upcoming = lambda *a, **k: {**{f'pha-115-2-ph1#{i}': ('甲', '✅ (A) 依民法第 1 條') for i in range(1, 51)}, **{f'pha-115-2-ph2#{i}': ('甲', '✅ (A) 沒有\n📚 出處：某書第 3 版') for i in range(1, 60)}, 'pha-113-1-ph1#1': ('丙', '沒有'), 'zz-1-a#1': ('乙', '沒有')}
rn = lambda p: os.path.exists(m.CHECK) and json.loads(m.run('node', '-e', 'const s=require("fs").readFileSync("tools/release-next.js","utf8");const i=s.indexOf("function unsigned"),f=s.slice(i,s.indexOf("\\n}",i)+2);const fs=require("fs"),path=require("path");console.log(JSON.stringify(eval("("+f+")")(JSON.parse(process.argv[1]))))', json.dumps(p)).stdout)
m.check(['pre']); w = m.jload(m.CHECK)['list'][-1]; ok(w['papers'] == ['pre'] and len(w['items']) == 40 and not any('ph2' in q for q in w['items']), '上架前抽驗只抽寫到條文、數字的（出處行的版次不算）')
ok(rn(['pha-115-2-ph1']) == [], '第一張單沒簽不擋上架')
try: m.check(['ok', str(w['id']), '看過了']); ok(False, '上架前的單沒附證據也簽得過')
except SystemExit: pass
m.check(['pre', 'more', str(w['id']), w['items'][0]]); w2 = m.jload(m.CHECK)['list'][-1]; ok(w2['of'] == w['id'] and not set(w2['items']) & set(w['items']) and 'zz-1-a' not in w2['hold'] and rn(['pha-115-2-ph1', 'pha-113-1-ph1', 'zz-1-a']) == ['pha-115-2-ph1', 'pha-113-1-ph1'], '加抽：不重抽、扣住同一種考試的所有年度、不扣別種')
put([{'q': q, 'src': '算式', 'quote': '10 mg × 2 = 20 mg'} for q in w2['items']]); m.check(['ok', str(w2['id']), ev, 'x']); ok(rn(['pha-115-2-ph1', 'pha-113-1-ph1']) == [], '加抽的單簽完就放行')
# 新考試關卡（2027-01-02）：沒過關卡、整卷複查過的也要抽；照上架順序、一次一張；抽滿就換下一種
m.gated = sv[2]; gs = [(k, v) for k, v, _ in m.gated(set())]; ok(gs and all(v > 0 for _, v in gs) and not m.gated.__doc__ is None, '待抽清單空的'); g0 = m.gated
Q1, Q2 = [[f'{p}#{i}' for p in ps for i in range(1, 11)] for ps in (['pha-115-2-ph1', 'pha-115-2-ph2', 'pha-115-2-ph3', 'pha-115-2-ph4', 'pha-115-2-ph5'], ['pha-114-2-ph1', 'pha-114-2-ph2', 'pha-114-2-ph3', 'pha-114-2-ph4', 'pha-114-2-ph5'])]
m.gated = lambda done: [(k, 40 - len(set(Q) & done), {q: '✅ (A) 依民法第 1 條' for q in Q}) for k, Q in (('pha-115', Q1), ('pha', Q2)) if len(set(Q) & done) < 40]
m.jsave(m.CHECK, {'list': []}); m.check(['pre']); w = m.jload(m.CHECK)['list'][-1]; ok(w['gate'] == 'pha-115' and w['year'] == 'pha-115-' and len(w['items']) == 40 and set(w['items']) <= set(Q1), '照順序先開第一種')
m.check(['pre']); ok(sum(1 for x in m.jload(m.CHECK)['list'] if x.get('gate')) == 1, '沒簽完不開下一種')
put([{'q': q, 'src': '算式', 'quote': '10 mg × 2 = 20 mg'} for q in w['items']]); m.check(['ok', str(w['id']), ev, 'x']); m.check(['pre']); w = m.jload(m.CHECK)['list'][-1]; ok(w['gate'] == 'pha' and 'year' not in w and set(w['items']) <= set(Q2), '簽完換下一種')
m.gated = g0
m.jsave(m.CHECK, sv[0]); m.upcoming = sv[1]
xs = [('blank', 'k', {'waskind': k, 'way': w}, 0) for k, w, c in (('dispute', 'exp', 200), ('basis', 'exp', 90), ('law', 'exp', 8), ('dispute', 'note', 2)) for _ in range(c)]
c = m.collections.Counter((x[2]['waskind'], x[2]['way']) for x in m.strat(xs)); ok(len(c) == 4 and min(c.values()) >= 2 and 18 <= sum(c.values()) <= 26, f'空白題抽驗要分層：{c}')
# 5b. 寫進題庫的順序與還原：假的 git／node，在暫存目錄裡跑
R = T + '/repo'; P2 = 'xx-1-1-a'; cwd = os.getcwd()
for d in ('tools', 'js/data/exam', 'exam/' + P2): os.makedirs(f'{R}/{d}')
SK = R + '/tools/exp-skips.json'; sk0 = {P2: [{'n': 1, 'kind': 'basis', 'reason': '舊', 'at': 'x'}, {'n': 2, 'kind': 'law', 'reason': '舊', 'at': 'x'}]}
row = lambda n, way, take, **p: {'k': n, 'way': way, 'take': take, 'v': 'ok' if take else 'no', 'p': {'pid': P2, 'n': n, **p}}
rec = lambda *r: {'pid': 'k', 'at': 'x', 'n': len(r), 'use': {'cost': 0, 'sec': 0}, 'rows': list(r)}
def ap(fail, *rows):
    seq = []; json.dump(sk0, open(SK, 'w')); json.dump([{'pid': P2, 'n': 2, 'cat': 'blank'}], open(R + '/' + m.DOUBTS, 'w'))
    def fake(*a, **k): seq.append(a); return subprocess.CompletedProcess(a, 1 if a[1] == fail else 0, '', '')
    real, m.run = m.run, fake; os.chdir(R)
    try: r = m._apply('blank', [rec(*rows)])
    finally: m.run = real; os.chdir(cwd)
    return r, [a[1] for a in seq if a[0] == 'node'], [a for a in seq if a[:2] == ('git', 'checkout')], json.load(open(SK)), json.load(open(R + '/' + m.DOUBTS))
A = (row(1, 'exp', True, exp='e'), row(2, 'skip', False, kind='dispute', reason='新理由'))
r, nd, ck, sk, db = ap('', *A); ok(r and nd == ['tools/set-exp.js', 'tools/build-index.js', 'tools/build-pages.js', 'test/test.js'] and not ck, f'要先產靜態頁再測：{nd}')
ok([(s['n'], s['kind'], s['reason']) for s in sk[P2]] == [(2, 'dispute', '新理由')] and db == [], f'新跳過理由要寫回、存疑要移出：{sk}{db}')
for bad in ('tools/build-index.js', 'tools/build-pages.js', 'test/test.js'):
    r, nd, ck, *_ = ap(bad, *A); ok(r == [] and len(ck) == 1 and {'exam/' + P2, 'sitemap.xml', 'tools/exp-skips.json'} <= set(ck[0]), f'{bad} 失敗要連靜態頁一起還原')
r, nd, ck, sk, _ = ap('', A[1]); ok(r and nd == ['tools/build-index.js', 'test/test.js'] and sk[P2][1]['reason'] == '新理由', f'整批都跳過也要寫回：{nd}')
def mk(old, new):
    """存疑清單從 old 變成 new，站上標示有沒有跟著重產"""
    real, m.mergedoubt = m.mergedoubt, lambda *a, **k: new
    try:
        global sk0; s0 = json.dumps(sk0); seq = []
        json.dump(sk0, open(SK, 'w')); json.dump(old, open(R + '/' + m.DOUBTS, 'w'))
        def fake(*a, **k): seq.append(a); return subprocess.CompletedProcess(a, 0, '[]' if 'exp-review-dump' in a[1] else '', '')
        r0, m.run = m.run, fake; os.chdir(R)
        try: m._apply('verify', [{**rec(), 'rows': []}])
        finally: m.run = r0; os.chdir(cwd)
    finally: m.mergedoubt = real
    return any(a[:2] == ('node', 'tools/build-index.js') for a in seq), any('exam/' + P2 in a for a in seq if a[:2] == ('bash', 'tools/gadd.sh'))
dz = lambda sev, cat='事實': [{'pid': P2, 'n': 1, 'cat': cat, 'sev': sev, 'judge': [{'old': 'err'}, {'old': 'err'}]}]
ok(mk(dz('輕'), []) == (True, True) and mk([], dz('重')) == (True, True) and mk(dz('重'), dz('輕')) == (True, True), '只動輕級、或重降成輕，標示與靜態頁也要重產並提交')
ok(mk([{'pid': P2, 'n': 1, 'cat': '正解存疑'}], []) == (True, True) and mk(dz('輕'), dz('輕')) == (False, False), '官方答案存疑變了要重產；沒變不重產')
# 複查 0 改動的卷也要在寫完紀錄後重產索引與靜態頁（卷首「尚未複查」才會拿掉），跟紀錄一起提交；產頁失敗整批還原
def rv0(fail=''):
    seq = []; json.dump(sk0, open(SK, 'w')); json.dump([], open(R + '/' + m.DOUBTS, 'w')); open(R + '/' + m.HIST, 'w').close()
    def fake(*a, **k): seq.append(a + (os.path.getsize(m.HIST),)); return subprocess.CompletedProcess(a, 1 if a[1] == fail else 0, '[]' if 'exp-review-dump' in a[1] else '', '')
    real, m.run = m.run, fake; os.chdir(R)
    try: return m._apply('review', [{'pid': P2, 'title': 't', 'at': 'x', 'n': 1, 'use': {'cost': 0, 'sec': 0}, 'findings': []}]), seq
    finally: m.run = real; os.chdir(cwd)
r, sq = rv0(); nd = [a for a in sq if a[1] in ('tools/build-index.js', 'tools/build-pages.js')]
ok(r and [a[1] for a in nd] == ['tools/build-index.js', 'tools/build-pages.js'] and all(a[-1] > 0 for a in nd) and P2 in nd[1] and any('exam/' + P2 in a and 'sitemap.xml' in a for a in sq if a[:2] == ('bash', 'tools/gadd.sh')), f'0 改動的卷要重產並一起提交：{nd}')
r, sq = rv0('tools/build-pages.js'); ok(r == [] and any(a[:2] == ('git', 'checkout') and 'exam/' + P2 in a and m.HIST in a for a in sq) and not any(a[:2] == ('git', 'commit') for a in sq), '產頁失敗要連紀錄一起還原')
def rd(tries, *outs):
    o = list(outs); real, m.run = m.run, lambda *a, **k: subprocess.CompletedProcess(a, 0, o.pop(0), '')
    try: return m.ready(tries, 0), len(o)
    finally: m.run = real
ok(rd(1, '') == (True, 0) and rd(1, ' M index.html') == (False, 0) and rd(3, ' M index.html', '', 'x') == (True, 1), '題庫檔有人改到一半要等，乾淨了才寫')
src = open(m.__file__).read(); ok("flush() is not False" in src and "flush(True)" in src, '撞到別人的改動要留到下一輪、收工前再等')
D = lambda x, y=2026: m.datetime.datetime.strptime(f'{y}-{x}', '%Y-%m-%d %H:%M')
ML = lambda a, p: f'{a} ok: 主桶 {p}% / Fable 桶 64% / session ?% / 模型 claude-fable-5 / 週重置 12-25 04:00\n'
def at(fn, t, *L):
    """在 t 這個時間、讀數依序是 L（(時間, %)）時，fn() 回什麼。"""
    t = D(t); m.tpe = lambda: t; m.marks = lambda: [ML(*x) for x in L]; return fn()
S = lambda *a: at(m.spent, *a)
ok(not S('12-24 17:50', ('12-24 17:41', 78)) and not S('12-24 19:30', ('12-24 19:21', 89)), '90% 以下照開')
ok('到上限 90%' in S('12-24 19:30', ('12-24 19:21', 90)) and '到上限 90%' in S('12-25 03:59', ('12-25 03:51', 97)), '到 90% 收工，18:00 前後同一個數字')
ok('換週' in S('12-25 04:00', ('12-25 03:51', 80)) and '換週' in S('12-28 12:00', ('12-28 11:51', 0)), '換週後讀數再低也不做')
ok('重置過' in S('12-24 20:00', ('12-24 19:41', 85), ('12-24 19:51', 2)) and not S('12-24 20:00', ('12-24 19:41', 85), ('12-24 19:51', 56)), '用重置券掉下來要收工，掉 29 點不算')
ok(not S('12-24 17:50', ('12-23 02:00', 97), ('12-24 17:41', 50)), '這次開跑前的讀數不算')
ck = m.jload(m.CHECK); m.jsave(m.CHECK, {'list': []}); Hd = lambda *a: at(m.hold, *a)
ok(not Hd('12-24 19:30', ('12-24 19:21', 97)) and '沒更新' in Hd('12-24 19:30', ('12-24 17:59', 80)) and '沒更新' in Hd('12-24 19:30'), '讀數太舊或讀不到要等；到上限不歸 hold 管')
# 整批跑一次：開跑後讀數升到 90%，手上那卷要做完整（不留 .part）、不開下一卷、放停檔、離開碼 3
def batch(now, *L):
    subprocess.run(['rm', '-rf', T + '/st/review', T + '/stop']); open(T + '/marks', 'w').writelines(ML(*x) for x in L); open(T + '/log', 'w').close()
    r = go('review', '--pids', P + ',pha-115-2-ph2', '--par', '1', REVIEW_MARKS=T + '/marks', REVIEW_NOW='2026-' + now); d = T + '/st/review'
    return r.returncode, sorted(os.listdir(d)) if os.path.isdir(d) else [], os.path.exists(T + '/stop'), open(T + '/log').read()
rc, fs, st, lg = batch('12-24 19:30', ('12-24 19:21', 90)); ok(rc == 3 and not fs and st and '到上限 90%' in lg, f'一開始就 90% 要直接收工：{rc} {fs} {st}')
rc, fs, st, lg = batch('12-24 19:30', ('12-24 19:21', 89)); ok(rc == 0 and len(fs) == 2 and not st, f'89% 兩卷都要做完：{rc} {fs} {st}')
w = f'{T}/up.sh'; open(w, 'w').write(f"#!/bin/bash\nprintf '%s' '{ML('12-24 19:31', 90)}' >> {T}/marks\nexec {env['EXP_CLAUDE_BIN']} \"$@\"\n"); os.chmod(w, 0o755); old, env['EXP_CLAUDE_BIN'] = env['EXP_CLAUDE_BIN'], w
rc, fs, st, lg = batch('12-24 19:40', ('12-24 19:21', 89)); env['EXP_CLAUDE_BIN'] = old
ok(rc == 3 and fs == [P + '.json'] and st, f'做到一半升到 90%：手上的做完、下一卷不開：{rc} {fs} {st} {lg[-300:]}')
m.jsave(m.CHECK, ck); m.check(['bad', '2', 'x']); ok(os.path.exists(T + '/stop'), 'bad 要叫停')
# 9. codex／gemini 當班：經轉接程式送去 runner（這裡用假的 codex／agy 在本機跑），格式、補題、撞額度、圖檔路徑
RF = r"""#!/usr/bin/env python3
import json, os, re, sys
a = sys.argv; me = os.path.basename(a[0]); S = os.environ['FAKE_DIR']; p = sys.stdin.read() if me == 'codex' else a[a.index('-p') + 1]
sc = json.load(open(a[a.index('--output-schema' if me == 'codex' else '--json-schema') + 1])); o = sc['required']; open(S + '/rcalls', 'a').write(me + ':' + o[0] + '\n')
if os.path.exists(S + '/quota'): os.remove(S + '/quota'); print(json.dumps({'type': 'error', 'message': "You've hit your usage limit"}) if me == 'codex' else ''); sys.stderr.write('Individual quota reached. Resets in 1h'); sys.exit(1)
if os.path.exists(S + '/junk'): os.remove(S + '/junk'); print('{}'); sys.exit(0)
if me == 'codex': assert '-s' in a and a[a.index('-s') + 1] == 'read-only'
else: assert '--dangerously-skip-permissions' not in a
for x in re.findall(r'(/var/tmp/kh-rv-[^\s、：，（]+?/img\d+\.\w+)', p): assert os.path.getsize(x) > 0; open(S + '/rimgs', 'a').write(x + '\n')
b = re.split(r'^#(\d+) ', p.split('=== 題目 ===')[-1], flags=re.M); ks = [int(k) for k in b[1::2]]
if o[0] == 'judge' or o[0].startswith('judge'):
    r = {o[0]: [{'k': int(k), 'jia': 'ok' if '（補一句）' in t.split('--- 乙 ---')[0] else 'err', 'yi': 'err' if '（補一句）' in t.split('--- 乙 ---')[0] else 'ok', 'src': 'calc', 'fit': 'none', 'why': 't'} for k, t in zip(b[1::2], b[2::2])]}
else:
    ex = {int(m[1]): m[2].strip() for f in set(re.findall(r'/var/tmp/kh-rv-[^\s、：，]+/exp-\d+\.txt', p)) for m in re.finditer(r'(?ms)^#(\d+) 正解=\S+\n(.*?)(?=^#\d+ 正解=|\Z)', open(f).read())}
    r = {'answers': [{'k': k, 'mine': 'A', 'sure': '高', 'key': ''} for k in ks], 'findings': [{'k': k, 'cat': '錯選項理由', 'sev': '輕', 'wrong': '', 'why': 't', 'exp': ex[k].replace('\n📚', '（補一句）\n📚')} for k in ks[:3]]}
if me == 'codex':
    open(a[a.index('-o') + 1], 'w').write(json.dumps(r)); print(json.dumps({'type': 'turn.completed', 'usage': {'input_tokens': 5, 'output_tokens': 7}}))
else: print(json.dumps({'structured_output': r, 'usage': {'input_tokens': 5, 'output_tokens': 7}}))
"""
os.makedirs(T + '/home/.npm-global/bin')
for x in ('codex', 'agy'): open(f'{T}/home/.npm-global/bin/{x}', 'w').write(RF); os.chmod(f'{T}/home/.npm-global/bin/{x}', 0o755)
def remote_case(eng, me, case):
    d = f'{T}/r-{eng}-{case}'; os.makedirs(d + '/st'); pid = P if case else 'rad-111-1-rad3'      # 各用各的狀態目錄；每種會開一個吃 1 GB 左右的 node，一次只跑兩種（12/31 六種一起跑超過本線 4 GB，被砍 4 個）
    if case: open(f'{d}/{case}', 'w').close()
    r = go('review', '--pids', pid, REVIEW_ENGINE=eng, EXP_REMOTE_SH=f'env HOME={T}/home bash -c', FAKE_DIR=d, REVIEW_STATE=d + '/st', REVIEW_LOG=d + '/log', REVIEW_STOP=d + '/stop')
    o = f'{d}/st/review/{pid}.json'; return eng, me, case, d, json.load(open(o)) if os.path.exists(o) else None, r.stderr[-300:]
import concurrent.futures as cf
with cf.ThreadPoolExecutor(2) as ex: rs = list(ex.map(lambda x: remote_case(*x), [(e, m_, c) for e, m_ in (('codex', 'codex'), ('gemini', 'agy')) for c in ('', 'quota', 'junk')]))
for eng, me, case, d, o, er in rs:
    ok(o, f'{eng} {case} 要做完：{er}{open(d + "/log").read()[-600:]}'); rc_ = open(d + '/rcalls').read().split()
    ok(len(o['findings']) == 3 and all([(j['old'], j['new']) for j in x['judge']] == [('err', 'ok')] * 2 for x in o['findings']), f'{eng} {case} 三題都要盲評兩次、甲乙要對回新舊'); ok(not os.path.exists(d + '/calls'), f'{eng} 當班不能叫到 claude')
    ok(all(x.startswith(me + ':') for x in rc_) and len(rc_) == (4 if case else 3), f'{eng} {case} 撞額度、沒寫齊要重叫一次，平常不多叫：{rc_}'); ok(list(o['use']['models']) == [eng], '要記是哪家做的')
    if case: ok(all(x['take'] for x in o['findings']), f'{eng} {case} 重叫後照樣採用')
    else: ok(os.path.exists(d + '/rimgs'), f'{eng} 有圖的卷，圖要送得到')
ok(not [x for x in os.listdir('/var/tmp') if x.startswith('kh-rv-') and os.path.exists(f'/var/tmp/{x}/exp-ask-remote.py') and os.stat(f'/var/tmp/{x}').st_mtime > os.stat(T + '/fake').st_mtime], '轉接用的暫存目錄要清掉')
subprocess.run(['rm', '-rf', T]); print(f'exp-review 測試全過（{n} 項）')
