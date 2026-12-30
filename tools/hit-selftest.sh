#!/usr/bin/env bash
export TMPDIR=/var/tmp
# 流量計數站外實測（2026-12-21 夜檢 12/20）：用手機 UA 的真 Chrome 開正式站幾個藥師頁，
# 再查後端 kgh_hits 有沒有記到、路徑能不能被 traffic.py 的藥師規則認出來。0 token。
#
# 為什麼不灌數字：每頁都從本機 http://127.0.0.1:<埠>/go.html 跳過去，第一筆 ref＝127.0.0.1，
# traffic.py 會把整個訪客代號排除（本機測試流量）。
# 為什麼擋 clarity.ms：這支不能帶 ?nohit（就是要驗計數），不擋會被 Clarity 當訪客錄進去（2026-12-28）。
# 為什麼要手機 UA：後端擋 headless／bot 字樣的 UA，用預設 UA 送出去會被丟掉、看起來像「沒記到」。
#
# 用法：bash tools/hit-selftest.sh        （約 1 分鐘；全部記到離開碼 0，少記離開碼 1 並印哪頁）
set -u
cd "$(dirname "$0")/.."
CHROME=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome 2>/dev/null | sort | tail -1)
[ -x "$CHROME" ] || { echo "🔴 找不到 Chromium（~/.cache/ms-playwright/chromium-*）"; exit 2; }
DB=~/TelegramClaude/claude-shared/projects/LanExamMock/backend/progress.db
PAPER=$(ls -d exam/pha-* | sort | tail -1 | cut -d/ -f2)
ANS=$(ls -d answer/pha-* | sort | tail -1 | cut -d/ -f2)
# 要開的網址｜後端應該記到的路徑
CASES=(
  "https://kaohero.com/exam/pharm/|/exam/pharm/"
  "https://kaohero.com/exam/$PAPER/|/exam/$PAPER/"
  "https://kaohero.com/answer/$ANS/|/answer/$ANS/"
  "https://kaohero.com/mock/pharm/|/mock/pharm/"
  "https://kaohero.com/#/paper/$PAPER|/#/paper/$PAPER"
)
W=$(mktemp -d); PROF=$(mktemp -d)
trap 'kill $SRV 2>/dev/null; rm -rf "$W" "$PROF"' EXIT
cat > "$W/go.html" <<'EOF'
<!doctype html><meta name="referrer" content="unsafe-url"><script>location.href=decodeURIComponent(location.hash.slice(1))</script>
EOF
PORT=$((20000 + $$ % 20000))
python3 -m http.server "$PORT" -b 127.0.0.1 -d "$W" >/dev/null 2>&1 & SRV=$!
sleep 1
T0=$(date +%s%3N)
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
for c in "${CASES[@]}"; do
  u=${c%%|*}
  enc=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$u")
  timeout 40 "$CHROME" --headless --no-sandbox --disable-gpu --host-resolver-rules="MAP *.clarity.ms ~NOTFOUND" --user-data-dir="$PROF" --user-agent="$UA" \
    --virtual-time-budget=15000 --dump-dom "http://127.0.0.1:$PORT/go.html#$enc" >/dev/null 2>&1 </dev/null
done
sleep 3
python3 - "$DB" "$T0" "${CASES[@]}" <<'PY'
import sqlite3, sys, re
db, t0, cases = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
c = sqlite3.connect(f'file:{db}?mode=ro', uri=True)
rows = c.execute('select vid,path,ref,mob from kgh_hits where ts>=? and ev is null', (t0,)).fetchall()
vids = {v for v, p, r, m in rows if r and '127.0.0.1' in r}
got = {p for v, p, r, m in rows if v in vids}
PHA = re.compile(r'/(exam|answer|paper)/pha-|/(exam|mock)/pharm(/|$)')   # 與 tools/traffic.py 同一條
bad = 0
for cs in cases:
    u, p = cs.split('|')
    ok = p in got
    pha = bool(PHA.search(p))
    print(('✅' if ok and pha else '❌'), p, '' if ok else '← 後端沒記到', '' if pha else '← traffic.py 藥師規則認不出')
    bad += not (ok and pha)
if not vids: print('（一筆都沒記到：先看 api.kaohero.com 通不通、後端有沒有在跑）')
mob = {m for v, p, r, m in rows if v in vids}
if vids and mob != {1}: print('❌ 手機欄沒記成 1'); bad += 1
print(f'測試訪客代號 {len(vids)} 個，ref＝127.0.0.1，traffic.py 會自動排除')
sys.exit(1 if bad else 0)
PY
