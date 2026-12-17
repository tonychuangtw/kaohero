#!/usr/bin/env python3
"""匿名流量報表（推廣企劃 D1 路線，2026-12-13）：讀後端 SQLite progress.db 的 kgh_hits（唯讀）。
用法：python3 tools/traffic.py [天數，預設 7]
每日訪客＝當天不同訪客代號數（代號每天換鹽，跨天不能合併，所以「週訪客」是每日訪客加總的上限）。
本機測試流量（ref 是 127.0.0.1／localhost）一律排除，不計入訪客與瀏覽（2026-12-15 夜檢：基準數被自家 smoke 測試墊高）。
藥師訪客＝當天看過任何一頁藥師靜態頁（考試頁、卷頁、模考頁、考後答案頁）的訪客；推廣目標看它的 7 天平均。
站內作答頁（#/exam 等）只記頁型、不記哪一科，所以從首頁進來寫藥師題的人不會算進去，這個數字偏低。
「看 2 頁以上」＝當天瀏覽 2 頁以上的訪客，當作真正讀過內容的人數。"""
import sqlite3, sys, os, re
from collections import Counter
DB = os.path.expanduser('~/TelegramClaude/claude-shared/projects/LanExamMock/backend/progress.db')
days = int(sys.argv[1]) if len(sys.argv) > 1 else 7
c = sqlite3.connect(f'file:{DB}?mode=ro', uri=True)
since = c.execute("select date('now','+8 hours',?)", (f'-{days-1} days',)).fetchone()[0]
rows = c.execute('select day,vid,path,ev,ref,mob from kgh_hits where day>=? order by ts', (since,)).fetchall()
LOCAL = ('127.0.0.1', 'localhost', '[::1]')
drop = {r[1] for r in rows if r[4] and any(h in r[4] for h in LOCAL)}   # 整個代號都排除：同一位測試者後續的頁面沒有 ref
rows = [r for r in rows if r[1] not in drop]
if drop: print(f'（排除本機測試流量：{len(drop)} 個訪客代號）')
print(f'近 {days} 天（台北 {since} 起）：瀏覽 {sum(1 for r in rows if not r[3])}、事件 {sum(1 for r in rows if r[3])}')
PHA = re.compile(r'/(exam|answer)/pha-|/(exam|mock)/pharm(/|$)')
pha = {}
for d, v, p, e, ref, m in rows:
    if PHA.search(p or ''): pha.setdefault(d, set()).add(v)
by = {}
for d, v, p, e, ref, m in rows:
    x = by.setdefault(d, [set(), 0, set(), Counter()]); x[0].add(v); x[1] += 0 if e else 1
    if m: x[2].add(v)
    if not e: x[3][v] += 1
tot = 0
for d in sorted(by):
    u, pv, mob, per = by[d]; tot += len(u)
    deep = sum(1 for v in per.values() if v >= 2)
    print(f'  {d}  訪客 {len(u):4d}（手機 {len(mob)}、看 2 頁以上 {deep}、藥師 {len(pha.get(d, ()))}）  瀏覽 {pv}')
print(f'每日訪客加總 {tot}')
today = c.execute("select date('now','+8 hours')").fetchone()[0]
full = [d for d in sorted(by) if d < today and d > '2026-12-12'][-7:]   # 12/13 才開始記；今天還沒過完不算
if full: print(f"整天平均（{full[0]}～{full[-1]}，{len(full)} 天）：每日訪客 {sum(len(by[d][0]) for d in full) / len(full):.1f}、藥師每日訪客 {sum(len(pha.get(d, ())) for d in full) / len(full):.1f}")
land = {}
for d, v, p, e, ref, m in rows:
    if not e: land.setdefault((d, v), p)
top = lambda cnt, n=10: '\n'.join(f'  {k}  {n_}' for k, n_ in cnt.most_common(n)) or '  （無）'
print('入口頁（每位訪客當天第一頁）：'); print(top(Counter(land.values())))
print('外站來源：'); print(top(Counter(r[4] for r in rows if r[4])))
print('事件：'); print(top(Counter(r[3] for r in rows if r[3])))
# 申論限時作答漏斗（js/essay-write.js 的 essay:start／done／copy，2026-12-13 夜檢）：每個事件數幾位訪客，看開始後有多少人交卷、複製
ess = {k: len({r[1] for r in rows if r[3] == 'essay:' + k}) for k in ('start', 'done', 'copy')}
pct = lambda a, b: f'{a * 100 // b}%' if b else '—'
print(f"申論限時作答（訪客數）：開始 {ess['start']} → 交卷 {ess['done']}（{pct(ess['done'], ess['start'])}） → 複製作答 {ess['copy']}（{pct(ess['copy'], ess['start'])}）")
