#!/usr/bin/env python3
"""PROGRESS.md 的 BLOCKERS 要跟 tony-plans 本線各頁的「待確認（等 Tony）」對得上（2026-12-18 夜檢）。
起因：案子頁的待確認改寫或拆成兩件了，PROGRESS 還寫舊的（「按 10 次」、Anki 合成一件、漏了指標那件），
04:00 重啟後的 session 照 PROGRESS 做就會跟 Tony 看到的不一樣。
規則：每件待確認的代號（build.py 算的 #XXXX）都要出現在 BLOCKERS；BLOCKERS 裡的代號也都要還在等。
用法：python3 tools/blockers-check.py   （純腳本 0 token；不一致離開碼 1，印出要補或要刪的條目）
--summary 只比 explanations、kaohero-site 兩頁的總數（exp-review 批次每次報進度時跑，不符只在訊息裡提一句）"""
import datetime, json, os, re, subprocess, sys
import batch_now
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLANS = os.path.expanduser(os.environ.get('KH_PLANS', '~/TelegramClaude/plans'))
if not os.path.exists(os.path.join(PLANS, 'build.py')):
    print(f'（跳過：找不到 {PLANS}/build.py）'); sys.exit(0)
ONLY = '--summary' in sys.argv
NA_MAX, PG_MAX = 1500, 40000   # 交接檔太長，重啟後讀不到重點
out = None if ONLY else subprocess.run([sys.executable, 'build.py', '--asks-json'], cwd=PLANS, capture_output=True, text=True, timeout=300)
if out and out.returncode:
    print('build.py --asks-json 失敗：' + out.stderr[-300:]); sys.exit(1)
d = json.loads(out.stdout) if out else []
asks = {a['code']: a for a in (d if isinstance(d, list) else d.get('asks', [])) if a['line'] == 'kaohero'}
txt = open(os.path.join(ROOT, 'PROGRESS.md'), encoding='utf-8').read()
m = re.search(r'^BLOCKERS:(.*)$', txt, re.M)
if not m:
    print('PROGRESS.md 沒有 BLOCKERS 行'); sys.exit(1)
have = set(re.findall(r'#([A-Z2-7]{4,5})\b', m.group(1)))
miss = [c for c in asks if c not in have]
gone = [] if ONLY else sorted(have - set(asks))
for c in miss:
    a = asks[c]; print(f'❌ 待確認 #{c}（{a["src"]}）沒寫進 BLOCKERS：{a["text"][:60]}')
for c in gone:
    print(f'❌ BLOCKERS 的 #{c} 已不在任何頁的待確認（Tony 回了、改寫了或拆了）→ 刪掉或換成新代號')
# 案子頁 summary 裡的題數要等於 exp-stats.js --summary-line（2026-12-21 夜檢：人工貼的數字同一天就對不上；
# 12/24 夜檢：總覽頁 kaohero-site 沒查到，舊數字放了一天 → 兩頁都比）
bad = False
cur = subprocess.run(['node', 'tools/exp-stats.js', '--summary-line'], cwd=ROOT, capture_output=True, text=True, timeout=300).stdout.strip()
for page in ('explanations', 'kaohero-site'):
    try:
        pg = open(os.path.join(PLANS, f'kaohero/{page}.md'), encoding='utf-8').read()
    except OSError:
        continue
    sm = re.search(r'^summary:\s*(.*)$', pg, re.M)
    if cur and not (sm and cur in sm.group(1)):
        bad = True
        print(f'❌ 案子頁 {page} 的 summary 跟現值對不上')
        print('   頁上：' + (sm.group(1)[:200] if sm else '（沒有 summary）')); print('   現值：' + cur)
        print('   怎麼修：summary 裡的題數整段換成 node tools/exp-stats.js --summary-line 的輸出，前後的說明文字留著')
# 未複查卷數、各考試存疑題數：頁上的 <!-- exp-now --> 區段要等於 exp-stats.js --status-line（2026-12-28 夜檢：頁上 1,792／2,146，實際 1,825／2,113）
now_ = subprocess.run(['node', 'tools/exp-stats.js', '--status-line'], cwd=ROOT, capture_output=True, text=True, timeout=300).stdout.strip()
for page in () if ONLY else ('explanations', 'data-quality'):
    try:
        pg = open(os.path.join(PLANS, f'kaohero/{page}.md'), encoding='utf-8').read()
    except OSError:
        continue
    sm = re.search(r'<!-- exp-now -->(.*?)<!-- /exp-now -->', pg, re.S)
    if now_ and not (sm and now_ in sm.group(1)):
        bad = True
        print(f'❌ 案子頁 {page} 的未複查卷數或存疑題數不是現值'); print('   現值：' + now_)
        print('   怎麼修：python3 tools/plan-sync.py（會推 plans repo），或把 <!-- exp-now --> 區段換成現值')
# 總複查已暫停，頁上卻還寫接著跑（12/24 夜檢：data-quality 的「現況」收工後沒改）。只看維護記錄以前的段落，歷史紀錄不算
switch = lambda name: os.path.exists(os.path.expanduser('~/.claude/exp-' + name))
if not ONLY and (switch('review.stop') or (not switch('review.go') and '詳解複查與新題詳解】Tony' in txt)):
    for page in ('explanations', 'data-quality', 'kaohero-site', 'promotion', 'daily-update'):
        try:
            head = open(os.path.join(PLANS, f'kaohero/{page}.md'), encoding='utf-8').read().split('\n## 維護記錄')[0]
        except OSError:
            continue
        for x in re.finditer(r'總複查[^。\n]{0,30}?(接著跑|還在跑|正在跑|進行中|已繼續|已復工|已重開|開 ?\d+ ?條)|解除暫停[^。\n]{0,10}總複查', head):
            bad = True
            print(f'❌ 案子頁 {page} 寫總複查還在跑，但複查已停：「{x.group(0)}」→ 改成停在哪、剩幾份')
# 反過來：總複查的開關開著，頁上卻還寫暫停（12/29 夜檢：復工一天，data-quality、kaohero-site 還寫「暫停、Tony 說再做才接」）
if not ONLY and switch('review.go') and not switch('review.stop'):
    for page in ('explanations', 'data-quality', 'kaohero-site', 'promotion', 'daily-update'):
        try:
            head = open(os.path.join(PLANS, f'kaohero/{page}.md'), encoding='utf-8').read().split('\n## 維護記錄')[0]
        except OSError:
            continue
        for x in re.finditer(r'總複查[^\n]{0,60}?(再做才接|暫停中|先暫停|12/24 暫停)', head):
            bad = True
            print(f'❌ 案子頁 {page} 寫總複查暫停，但它的開關開著（~/.claude/exp-review.go）：「{x.group(0)}」→ 改成現況')
# 四頁的現況句由 plan-sync.py 依批次有沒有在跑產生（2027-01-01 夜檢：04:03 停了、四頁還寫「開 6 條」，這支卻報 ✅）
if not ONLY:
    bn = batch_now.line()
    for page in ('explanations', 'kaohero-site', 'daily-update', 'data-quality'):
        try: pg = open(os.path.join(PLANS, f'kaohero/{page}.md'), encoding='utf-8').read()
        except OSError: continue
        if f'<!-- batch-now -->{bn}<!-- /batch-now -->' not in pg:
            bad = True; print(f'❌ 案子頁 {page} 的批次現況不是現值 → python3 tools/plan-sync.py；現值：{bn}')
    hd = txt.split('\n## ')[0]
    for x in re.finditer(r'等 ?Tony ?(?:回|選|決定)[^。；\n]{0,80}', hd):   # 只在頻道問過、/waiting 看不到的
        near = hd[max(0, x.start() - 80):x.end()]
        if not re.search(r'#[A-Z2-7]{4,5}\b', near): bad = True; print(f'❌ PROGRESS 表頭寫等 Tony，卻沒有 #代號：「{x.group(0)[:50]}」→ 寫進案子頁「待確認（等 Tony）」，把代號補在旁邊')
    na = re.search(r'^NEXT_ACTION:(.*)$', txt, re.M)
    if na and len(na.group(1)) > NA_MAX: bad = True; print(f'❌ NEXT_ACTION {len(na.group(1)):,} 字，超過 {NA_MAX:,} → 做完的刪掉，只留下一步')
    if len(txt) > PG_MAX: bad = True; print(f'❌ PROGRESS.md {len(txt):,} 字，超過 {PG_MAX:,} → 已結束的段落移到 docs/progress-archive.md')
# 交接檔表頭：提到的計時器要真的存在、排定的日期不能已經過了（2026-12-25 夜檢：不存在的 stop1225 寫成「留著當保險」、做完的上架還列著）
if not ONLY:
    head = txt.split('\n## ')[0]
    ls = subprocess.run(['systemctl', '--user', 'list-unit-files', '--type=timer', '--no-legend', '--plain'], capture_output=True, text=True)
    lt = subprocess.run(['systemctl', '--user', 'list-timers', '--all', '--no-legend', '--plain'], capture_output=True, text=True)
    timers = set(re.findall(r'([\w@.-]+)\.timer', ls.stdout + lt.stdout))
    if ls.returncode or lt.returncode or not timers:
        print('（跳過計時器檢查：systemctl --user 讀不到）')
    else:
        for t in sorted(set(re.findall(r'([a-z][\w@-]+)\.timer', head)) | set(re.findall(r'(kaohero-once-\w+)', head))):
            if t not in timers:
                bad = True; print(f'❌ PROGRESS 表頭提到 {t}.timer，但系統裡沒有 → 刪掉那句，或重建計時器')
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))
    up = re.search(r'^UPDATED:\s*(\d{4})', txt, re.M); y = int(up.group(1)) if up else now.year
    # 日期型的待辦寫在【已排定…】或「日期型」後面；沒寫年份的照 UPDATED 那年，差半年以上算跨年
    for seg in re.findall(r'(?:【已排定[^】]*】|日期型[^：\n]*：)([^【\n]*)', head):
        for m2 in re.finditer(r'(?:^|[；。：]\s*)(?:(20\d\d)[-/])?(\d{1,2})[-/](\d{1,2})(?!\d)', seg):
            try:
                dt = datetime.date(int(m2.group(1) or y), int(m2.group(2)), int(m2.group(3)))
            except ValueError:
                continue
            if not m2.group(1) and (now.date() - dt).days > 180: dt = dt.replace(year=dt.year + 1)
            if dt < now.date():
                bad = True; print(f'❌ PROGRESS 表頭還排著已經過去的 {dt:%m/%d}：「{seg[m2.start():m2.start() + 40].strip("；。： ")}」→ 做完就刪，沒做就改期')
if miss or gone:
    print('怎麼修：python3 ~/TelegramClaude/plans/build.py --asks-json 看本線每件的代號與內容，BLOCKERS 一件一個 #代號、寫法照案子頁'); sys.exit(1)
if bad and not (miss or gone): sys.exit(1)
print(f'✅ BLOCKERS 與 {len(asks)} 件待確認一致，explanations、kaohero-site 的 summary 是現值，沒有頁把總複查的暫停／在跑寫反，表頭的計時器都在、沒有過期日期')
