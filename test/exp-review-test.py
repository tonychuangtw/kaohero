#!/usr/bin/env python3
"""exp-review.py 的測試：假模型、暫存的狀態目錄，不動題庫（不帶 --apply）、不花額度。python3 test/exp-review-test.py（約 5 秒）"""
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
os.environ.update({k: env[k] for k in ('EXP_CLAUDE_BIN', 'REVIEW_STATE', 'REVIEW_LOG', 'REVIEW_STOP')}); sp = importlib.util.spec_from_file_location('er', ROOT + '/tools/exp-review.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
f = lambda new, s='law': {'old': '保存 10 年', 'exp': new, 'judge': [{'old': 'err', 'new': 'ok', 'src': s}] * 2}
ok(m.verdict(f('至少保存 7 年'), '病歷應至少保存七年')[0], '條文是中文數字也要認得'); ok(not m.verdict(f('保存 8 年'), '病歷應至少保存七年')[0], '原文沒有的新數字不能套用')
ok(m.verdict(f('抑制 5-HT 與 COX2 受體'), '')[0], '名稱裡的數字不算新數字'); ok([m.cn(x) for x in (10, 15, 105, 120, 1030)] == ['十', '十五', '一百零五', '一百二十', '一千零三十'], '中文數字')
ok(m.inpage('… 5-FU, (dose) 425 mg/m2 [1] per day for adults', '5-FU (dose) 425 mg/m2 per day') and not m.inpage('The half-life of the drug is 19 days in most adults', 'The half-life of the drug is 14 hours in children'), '原文比對')
# 只寫法規名、名稱寫錯的也要附條文（12/23 夜檢 X4：藥師法規題就是這樣漏掉的）
lw = m.laws([('擬訂會議多久召開一次？ | 每季一次', '✅ (C) x\n📚 出處：全民健康保險藥物給付項目及支付標準共同擬訂會議設置辦法，藥事法規')])
ok('至少每二個月召開一次' in lw and '查' not in lw.split('【')[1] and '最像的現行法規：全民健康保險藥物給付項目及支付標準共同擬訂辦法' in lw, f'名稱寫錯要附最像的那部法：{lw[:300]}')
lw = m.laws([('教師對學生性騷擾依何法調查？', '✅ (A) 性別平等教育法所稱校園性騷擾，是指一方為教師\n📚 出處：性別平等教育法第 2 條')])
ok('（這部法的定義條）' in lw and '職員、工友或學生，他方為學生' in lw, '引錯條號時仍附得到該法的定義條')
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
# 引用研究卻編數字（第 9 份抽驗）：研究句裡、題目與理由都沒有的數字要抓到；題目已有、年份、出處行不抓
fz = lambda t, src='': m.fresh(t, src); ok(fz('Schairer 等人 2007 年研究寫約低 10 dB。', '2007 年研究') == (['10'], ['10']), f"研究句的新數字要抓到：{fz('Schairer 等人 2007 年研究寫約低 10 dB。')}")
ok(fz('研究顯示約低 10 dB', '題目寫 10 dB') == ([], []) and fz('正常。\n📚 出處：某研究第 12 章') == ([], []) and fz('研究在 1998 年發表') == ([], []), '題目已有、出處行、年份不抓')
ok(fz('水溫 11 度以上。研究方向一致。') == (['11'], []), '不在研究句的新數字只附給審題確認，不退回')
m.mkcheck([['review', P]]); m.mkcheck([['review', 'pha-115-2-ph2']]); ok('（補一句）' in open(m.jload(m.CHECK)['list'][0]['file']).read() and '抽驗' in m.hold(), '兩份沒簽要擋')
m.check(['ok', '1', 'x'])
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
def rd(tries, *outs):
    o = list(outs); real, m.run = m.run, lambda *a, **k: subprocess.CompletedProcess(a, 0, o.pop(0), '')
    try: return m.ready(tries, 0), len(o)
    finally: m.run = real
ok(rd(1, '') == (True, 0) and rd(1, ' M index.html') == (False, 0) and rd(3, ' M index.html', '', 'x') == (True, 1), '題庫檔有人改到一半要等，乾淨了才寫')
src = open(m.__file__).read(); ok("flush() is not False" in src and "flush(True)" in src, '撞到別人的改動要留到下一輪、收工前再等')
D = lambda x, y=2026: m.datetime.datetime.strptime(f'{y}-{x}', '%Y-%m-%d %H:%M')
def at(t, *L, y=2026, reset='12-25 04:00', age=5):
    """在 t 這個時間、讀數依序是 L（(時間, %)；只給 % 就當 age 分鐘前的）時，hold() 回什麼。"""
    t = D(t, y); L = [x if isinstance(x, tuple) else ((t - m.datetime.timedelta(minutes=age)).strftime('%m-%d %H:%M'), x) for x in L]
    m.tpe = lambda: t; m.marks = lambda: [f'{a} ok: 主桶 {p}% / Fable 桶 64% / session ?% / 模型 claude-fable-5 / 週重置 {reset}\n' for a, p in L]; return m.hold()
ok('上限 80%' in at('12-22 23:30', 80) and not at('12-22 23:30', 79), '① 05:30 前 80%'); ok('上限 80%' in at('12-23 05:29', 85), '① 到 05:29 都算')
ok(not at('12-23 05:30', 97) and not at('12-24 17:00', 97), '② 用券前不設上限'); ok(not at('12-23 09:00', ('12-22 21:50', 90), 20), '② 12/22 22:00 前的讀數不算')
ok(not at('12-23 12:00', ('12-23 09:00', 90), 61) and '上限 75%' in at('12-23 12:00', ('12-23 09:00', 90), ('12-23 09:10', 60), 76), '掉 29 點不算用券、30 點算')
W = (('12-22 22:51', 75), ('12-23 01:50', 80), ('12-23 02:00', 1)); ok(not at('12-23 02:10', *W, 74) and '上限 75%' in at('12-23 02:10', *W, 75) and '上限 75%' in at('12-23 05:29', *W, 79) and '上限 75%' in at('12-23 12:00', *W, 75), '③ 02:00 從 80% 掉到 1%：05:30 前後都是 75%')
W = (('12-23 05:50', 83), ('12-23 06:00', 0)); ok(not at('12-23 06:10', *W, 74) and '上限 75%' in at('12-23 06:10', *W, 75) and '上限 75%' in at('12-24 17:59', *W, 75) and not at('12-24 18:00', *W, 91), '③ 06:00 從 83% 掉到 0%')
W = (('12-22 22:51', 75), ('12-23 02:00', 80), ('12-23 05:00', 83)); ok('上限 80%' in at('12-23 05:20', *W, 83) and not at('12-23 06:00', *W, 90) and not at('12-24 17:59', *W, 97), '一直沒掉：05:30 前 80%、之後不設上限')
V = (('12-23 09:00', 97), ('12-23 09:10', 0)); ok(not at('12-23 12:00', *V, 74) and '上限 75%' in at('12-23 12:00', *V, 75) and '上限 75%' in at('12-24 17:59', *V, 88), '③ 用券後 75%，讀數再升高也不會變回②')
ok(not at('12-24 18:00', *V, 91) and '上限 92%' in at('12-25 03:59', *V, 92), '④ 重置前 92%')
N = dict(reset='01-01 04:00'); ok('上限 0%' in at('12-25 04:05', 0, **N) and '上限 0%' in at('12-25 04:05', 0), '⑤ 剛重置先不開（重置時間還沒換成下一週也一樣）')
ok(not at('12-28 16:00', 39, **N) and '上限 40%' in at('12-28 16:00', 40, **N), '⑤ 過一半＝40%'); ok('過了 85%' in at('12-31 03:00', 80, **N) and not at('12-31 04:01', 91, **N) and '上限 92%' in at('12-31 04:01', 92, **N), '⑤ 最後 24 小時 92%')
ok(not at('01-04 16:00', 39, y=2027, reset='01-08 04:00') and '上限 40%' in at('01-04 16:00', 40, y=2027, reset='01-08 03:59'), '⑤ 跨年'); ok('沒更新' not in at('01-01 00:30', 50, y=2027, age=60, **N), '跨年的讀數不能算成一年前')
ok('沒更新' in at('12-22 23:30') and '沒更新' in at('12-22 23:30', 10, age=91) and not at('12-23 06:00', 10, age=300), '讀不到、太舊要等；沒有上限時不用讀')
m.check(['bad', '2', 'x']); ok(os.path.exists(T + '/stop'), 'bad 要叫停')
subprocess.run(['rm', '-rf', T]); print(f'exp-review 測試全過（{n} 項）')
