#!/usr/bin/env python3
"""流量中斷提醒（2026-12-15 夜檢）：D1 匿名流量收不到了也要有人知道。

用法：python3 tools/traffic-watch.py [--dry]
每天台北 08:10 由 traffic-watch.timer 跑（純腳本 0 token，紀錄 ~/.claude/traffic-watch.log）。
只在兩種情況通知本線頻道：
  - 近 24 小時 0 筆（前 7 天有資料才算異常；剛上線還沒資料不吵）
  - 近 24 小時瀏覽數 <= 前 7 天每日中位數的三成
順便做保存期限：90 天前的明細先彙總成每日數字寫進 kgh_hits_daily，再刪掉明細（匿名代號本來就每天換鹽，留著也拼不出個人）。
"""
import sqlite3, sys, os, subprocess, statistics
DB = os.path.expanduser('~/TelegramClaude/claude-shared/projects/LanExamMock/backend/progress.db')
TG = os.path.expanduser('~/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh')
DRY = '--dry' in sys.argv
c = sqlite3.connect(DB)
c.execute('''create table if not exists kgh_hits_daily(
  day text primary key, visitors int, views int, mobile int, deep int)''')
today = c.execute("select date('now','+8 hours')").fetchone()[0]
# ① 保存期限：90 天前的明細彙總後刪除
cut = c.execute("select date('now','+8 hours','-90 days')").fetchone()[0]
old = c.execute('select day from kgh_hits where day<? group by day', (cut,)).fetchall()
for (d,) in old:
    rows = c.execute('select vid,ev,mob from kgh_hits where day=?', (d,)).fetchall()
    per = {}
    for v, e, m in rows:
        if not e: per[v] = per.get(v, 0) + 1
    c.execute('insert or replace into kgh_hits_daily values(?,?,?,?,?)',
              (d, len({r[0] for r in rows}), sum(1 for r in rows if not r[1]),
               len({r[0] for r in rows if r[2]}), sum(1 for n in per.values() if n >= 2)))
    c.execute('delete from kgh_hits where day=?', (d,))
if old and not DRY: c.commit()
# ② 中斷判斷：昨天（台北）與前 7 天比
day = c.execute("select date('now','+8 hours','-1 day')").fetchone()[0]
pv = lambda d: c.execute('select count(*) from kgh_hits where day=? and (ev is null or ev="")', (d,)).fetchone()[0]
yd = pv(day)
prev = [pv(c.execute("select date(?,?)", (day, f'-{i} days')).fetchone()[0]) for i in range(1, 8)]
med = statistics.median(prev) if prev else 0
msg = None
if med > 0 and yd == 0: msg = f'🔴 考英雄流量：{day} 一整天 0 筆瀏覽（前 7 天每日中位數 {med:.0f}）。先看 api.kaohero.com 與 js/hit.js。'
elif med > 0 and yd <= med * 0.3: msg = f'⚠ 考英雄流量：{day} 只有 {yd} 筆瀏覽，不到前 7 天中位數 {med:.0f} 的三成。'
print(f'{day} 瀏覽 {yd}，前 7 天中位數 {med:.0f}，彙總並清掉 {len(old)} 天明細' + (f'；通知：{msg}' if msg else '；正常不通知'))
if msg and not DRY: subprocess.run([TG, 'kaohero'], input=msg, text=True)
