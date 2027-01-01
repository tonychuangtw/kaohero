#!/usr/bin/env python3
"""匿名流量報表（推廣企劃 D1 路線，2026-12-13）：讀後端 SQLite progress.db 的 kgh_hits（唯讀）。
用法：python3 tools/traffic.py [天數，預設 7]
每日訪客＝當天不同訪客代號數（代號每天換鹽，跨天不能合併，所以「週訪客」是每日訪客加總的上限）。
本機測試流量（ref 是 127.0.0.1／localhost）一律排除，不計入訪客與瀏覽（2026-12-15 夜檢：基準數被自家 smoke 測試墊高）。
藥師訪客＝當天看過任何一頁藥師靜態頁（考試頁、卷頁、模考頁、考後答案頁）的訪客；推廣目標看它的 7 天平均。
2026-12-18 起站內作答頁也記卷號／考試（#/paper/pha-…、#/exam/pharm、#/mock/pharm），一起算進藥師訪客；12/18 之前只記頁型，那幾天偏低。
平均固定取昨天往前 7 天（12/13 開始記，之前的不算），沒人來的日子以 0 計入分母。
「看 2 頁以上」＝當天瀏覽 2 頁以上的訪客，當作真正讀過內容的人數。
「疑似爬蟲」＝當天只有一筆、電腦、沒有來源、落在靜態頁（不是首頁或站內 #/ 頁）的代號。12/23 一夜 84 個、每個看不同頁，
平常一天 0～9 個。Anki 牌組卡背的連結帶 #/anki，這種只看一頁也算真人，不扣，另外單列人數（12/24）；推廣判定看「扣掉疑似爬蟲」那組平均，不然會被灌到達標（可能誤扣少數直接開網址的真人）。
「重開分頁」＝電腦、沒有來源、當天只有一筆，而且同一個站內頁（/#/…）在昨天往前 7 天內有 6 個以上這種代號、分在 3 天以上：
同一台瀏覽器每天重開舊分頁，代號每天、每次連線會變，看起來像很多人（12/25 查 #/paper/pt-115-2-pt3：6 天 21 個代號，
Clarity 是 1 個使用者；brain、runner、scout 的瀏覽紀錄都沒有這頁）。跟疑似爬蟲一起扣。
固定看昨天往前 7 天（2026-12-26 夜檢：以前看整個查詢期間，查的天數不同、扣的頁就不同），被扣的頁會印出來。
自家逛站：12/24 19:38 與 12/25 09:34 兩筆各 20 次瀏覽，對得上兩次逛站時間（修正在同晚 20:51、當天 10:44 上線），列在 OWN 排除；
以後逛站開 https://kaohero.com/?nohit，整個分頁都不計數（js/hit.js）。"""
import sqlite3, sys, os, re
from collections import Counter
DB = os.path.expanduser('~/TelegramClaude/claude-shared/projects/LanExamMock/backend/progress.db')
days = int(sys.argv[1]) if len(sys.argv) > 1 else 7
c = sqlite3.connect(f'file:{DB}?mode=ro', uri=True)
since = c.execute("select date('now','+8 hours',?)", (f'-{days-1} days',)).fetchone()[0]
win = [c.execute("select date('now','+8 hours',?)", (f'-{k} days',)).fetchone()[0] for k in range(7, 0, -1)]   # 昨天往前 7 天
win = [d for d in win if d >= '2026-12-13']   # 12/13 才開始記
q0 = min([since] + win[:1])
rows = c.execute('select day,vid,path,ev,ref,mob from kgh_hits where day>=? order by ts', (q0,)).fetchall()
LOCAL = ('127.0.0.1', 'localhost', '[::1]')
drop = {r[1] for r in rows if r[4] and any(h in r[4] for h in LOCAL)}   # 整個代號都排除：同一位測試者後續的頁面沒有 ref
OWN = (('2026-12-31', '8e8834fc'), ('2026-12-24', 'c345218f'), ('2026-12-25', 'ffb64ae7'))   # 自家逛站（時間對過），代號前 8 碼
own = {(r[0], r[1]) for r in rows if (r[0], r[1][:8]) in OWN}
rows = [r for r in rows if r[1] not in drop and (r[0], r[1]) not in own]
if own: print(f'（排除自家逛站：{len(own)} 個訪客代號）')
if drop: print(f'（排除本機測試流量：{len(drop)} 個訪客代號）')
print(f'近 {days} 天（台北 {since} 起）：瀏覽 {sum(1 for r in rows if not r[3] and r[0] >= since)}、事件 {sum(1 for r in rows if r[3] and r[0] >= since)}')
PHA = re.compile(r'/(exam|answer|paper)/pha-|/(exam|mock)/pharm(/|$)|#/sprint(/pharm)?$')   # 衝刺卷 12/28 前只記 /#/sprint，那時只有藥師一種
SPRINT = re.compile(r'#/sprint(/pharm)?$')
pha, anki = {}, {}
for d, v, p, e, ref, m in rows:
    if '#/anki' in (p or ''): anki.setdefault(d, set()).add(v)
    if PHA.search(p or ''): pha.setdefault(d, set()).add(v)
per_v = {}
for d, v, p, e, ref, m in rows: per_v.setdefault((d, v), []).append((p or '', e, ref, m))
bot = {}
for (d, v), h in per_v.items():
    p, e, ref, m = h[0]
    if len(h) == 1 and not e and not ref and not m and p != '/' and not p.startswith('/#') and '#/anki' not in p: bot.setdefault(d, set()).add(v)
one = {}
for (d, v), h in per_v.items():
    p, e, ref, m = h[0]
    if len(h) == 1 and not e and not ref and not m and p.startswith('/#/') and '#/anki' not in p: one.setdefault(p, []).append((d, v))
tab = {}
for p, x in sorted(one.items()):
    w = [(d, v) for d, v in x if d in win]
    if len(w) >= 6 and len({d for d, _ in w}) >= 3:
        for d, v in x: tab.setdefault(d, set()).add(v)
        print(f'（重開分頁：{p}，7 天 {len(w)} 個代號、{len({d for d, _ in w})} 天，已扣）')
def utmlike(k):
    """帶 utm 進來、但除了 utm 那筆就只有一頁、電腦、沒有來源＝像爬蟲。bot／tab 只抓「當天只有一筆」的，utm 會多記一筆事件，抓不到"""
    h = [x for x in per_v[k] if not (x[1] or '').startswith('utm:')]
    return k[1] in bot.get(k[0], ()) or k[1] in tab.get(k[0], ()) or (len(h) <= 1 and all(not x[1] and not x[2] and not x[3] for x in h))
GHOST = ('/exam/law-108-1-law1b',)   # 報表有人從 Google 進來、但 Search Console 說 Google 不認得這頁（2027-01-02 夜檢）；再遇到別頁就加在這裡
by = {}
for d, v, p, e, ref, m in rows:
    x = by.setdefault(d, [set(), 0, set(), Counter()]); x[0].add(v); x[1] += 0 if e else 1
    if m: x[2].add(v)
    if not e: x[3][v] += 1
tot = 0
for d in sorted(x for x in by if x >= since):
    u, pv, mob, per = by[d]; tot += len(u)
    deep = sum(1 for v in per.values() if v >= 2)
    print(f'  {d}  訪客 {len(u):4d}（手機 {len(mob)}、看 2 頁以上 {deep}、藥師 {len(pha.get(d, ()))}、從 Anki 來 {len(anki.get(d, ()))}、疑似爬蟲 {len(bot.get(d, ()))}、重開分頁 {len(tab.get(d, ()))}）  瀏覽 {pv}')
print(f'每日訪客加總 {tot}')
rows = [r for r in rows if r[0] >= since]   # 底下的入口、來源、事件只看指定天數
if win: print(f"7 天平均（{win[0]}～{win[-1]}，{len(win)} 天，沒人來的日子算 0）：每日訪客 {sum(len(by.get(d, [()])[0]) for d in win) / len(win):.1f}、藥師每日訪客 {sum(len(pha.get(d, ())) for d in win) / len(win):.1f}")
if win:
    b = lambda d: bot.get(d, set()) | tab.get(d, set())
    # 只作敏感度分析，原扣法與門檻不動：另外列出電腦單頁、Google 來源、無互動的申論頁與 GHOST 頁訪客，以及帶 utm 的單頁訪客（2027-01-02 夜檢補後兩類）。
    suspect = {(d, v) for (d, v), h in per_v.items() if d in win and len(h) == 1
               for p, e, ref, m in h if not e and not m and (p.startswith('/essay/') or p.rstrip('/') in GHOST)
               and re.fullmatch(r'(?:www\.)?google\.(?:com|com\.tw|com\.hk|co\.jp)', ref or '', re.I)}
    clean = {(d,v) for d in win if d in by for v in by[d][0] - b(d)}
    pharm = {(d,v) for d,v in clean if v in pha.get(d, ())}
    ut = {k for k in clean if any((x[1] or '').startswith('utm:') for x in per_v[k]) and utmlike(k)}
    print(f"  有疑義但沒認定為爬蟲：Google 來源、電腦只看一頁申論或 {'、'.join(GHOST)} 且無互動 {len(clean & suspect)} 人次；帶 utm、電腦只看一頁 {len(ut)} 人次")
    suspect |= ut
    for visitors, limit, label in [(clean,50,'全站'),(pharm,3,'藥師')]:
        high, low = len(visitors), len(visitors - suspect)
        cut = limit * len(win)
        result = '達標' if low >= cut else '無法判定' if high >= cut else '未達標'
        print(f'  {label}扣掉疑似爬蟲與重開分頁後日均：含上述訪客 {high/len(win):.1f}、不含 {low/len(win):.1f}，門檻 {limit}，{result}（推廣與金流同用）')
    def chan(k):
        h = per_v[k]; u = [x[1][4:] for x in h if (x[1] or '').startswith('utm:')]; r = next((x[2] for x in h if x[2]), '')
        return 'Anki 牌組' if k[1] in anki.get(k[0], ()) else 'utm ' + u[0] if u else 'Google' if 'google.' in r else r or '直接／沒有來源'
    print('  藥師逐日（已扣疑似爬蟲與重開分頁；括號是不含有疑義的）：' + '、'.join(f"{int(d[5:7])}/{int(d[8:])} {sum(k[0] == d for k in pharm)}（{sum(k[0] == d for k in pharm - suspect)}）" for d in win))
    print('  藥師各管道人次：' + ('、'.join(f'{k} {n_}' for k, n_ in Counter(chan(k) for k in pharm).most_common()) or '無'))
land = {}
for d, v, p, e, ref, m in rows:
    if not e: land.setdefault((d, v), p)
src = {}   # 每位訪客當天第一筆瀏覽的外站來源
for d, v, p, e, ref, m in rows:
    if not e: src.setdefault((d, v), ref or '（直接／沒有來源）')
top = lambda cnt, n=10: '\n'.join(f'  {k}  {n_}' for k, n_ in cnt.most_common(n)) or '  （無）'
print('入口頁（每位訪客當天第一頁）：'); print(top(Counter(land.values())))
def crosstab(n=15):
    """來源 × 入口頁（12/27 夜檢 seo 8／promotion 8）：扣掉疑似爬蟲與重開分頁，只列有外站來源的；看哪個考試頁有人從搜尋進來"""
    ct = Counter((src[k], land[k]) for k in land if not src[k].startswith('（') and k[1] not in bot.get(k[0], ()) and k[1] not in tab.get(k[0], ()))
    return '\n'.join(f'  {n_:3d}  {r}  →  {p}' for (r, p), n_ in ct.most_common(n)) or '  （無）'
print('來源 × 入口頁（訪客數，已扣疑似爬蟲與重開分頁）：'); print(crosstab())
isans = lambda p: '/answer/' in (p or '')
ansv = {(d, v) for d, v, p, e, ref, m in rows if isans(p)}
ansn = {k for k in ansv if k[1] not in bot.get(k[0], ()) and k[1] not in tab.get(k[0], ())}
print(f"考後答案頁：訪客 {len(ansv)}（扣掉疑似爬蟲與重開分頁 {len(ansn)}）、輸入滿 5 題對分 {len({(r[0], r[1]) for r in rows if r[3] == 'answer_score'})}（12/27 前是整科打完才記）")
hit = lambda e: len({(r[0], r[1]) for r in rows if r[3] == e})   # 訪客代號每天換，跨日同一人會算兩次
print(f"先存作答：公布前存滿 5 題 {hit('answer_save')} 人次、公布後帶回來對分 {hit('answer_back')} 人次（12/29 上線）")
spr = lambda f: len({(r[0], r[1]) for r in rows if f(r)})
print(f"藥師衝刺卷：進頁訪客 {spr(lambda r: SPRINT.search(r[2] or ''))}、做完 50 題 {spr(lambda r: r[3] == 'sprint_done')}（2027/01/22 前不到 20 人做完就不擴到別科，#YORZ）")
print('外站來源：'); print(top(Counter(r[4] for r in rows if r[4])))
print('事件（次數，不是人數）：'); print(top(Counter(r[3] for r in rows if r[3])))
utm = {}   # 12/28 夜檢 promotion 7：事件次數不是人數，同一人重新整理會重複記，改用（日期, 訪客代號）去重
for r in rows:
    if (r[3] or '').startswith('utm:'): utm.setdefault(r[3][4:], set()).add((r[0], r[1]))
print('utm 來源（訪客數；括號是扣掉像爬蟲的）：')
print('\n'.join(f'  {k}  {len(v)}（{sum(1 for x in v if not utmlike(x))}）' for k, v in sorted(utm.items(), key=lambda x: -len(x[1]))) or '  （無）')
# 申論限時作答漏斗（js/essay-write.js 的 essay:start／done／copy，2026-12-13 夜檢）：每個事件數幾位訪客，看開始後有多少人交卷、複製
ess = {k: len({r[1] for r in rows if r[3] == 'essay:' + k}) for k in ('start', 'done', 'copy')}
pct = lambda a, b: f'{a * 100 // b}%' if b else '—'
print(f"申論限時作答（訪客數）：開始 {ess['start']} → 交卷 {ess['done']}（{pct(ess['done'], ess['start'])}） → 複製作答 {ess['copy']}（{pct(ess['copy'], ess['start'])}）")
