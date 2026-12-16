#!/usr/bin/env bash
# 每週日抽 30 頁藥師卷頁問 Google 收錄了沒（2026-12-16 Tony 回「好」，推廣企劃第 2 輪第 3 題）。
# 純腳本 0 token：index-baseline.py 唯讀打 GSC URL Inspection API，結果存 tools/index-baseline.json，
# 收錄數回報本線頻道。判定起點＝H1 上線日 2026-12-16；第 4 週（台北 2027-01-13 之後的那一次）起，
# 收錄 ≥ 10 頁算有效，0 頁就停下回報、不再擴大（照企劃第 3 題）。
# 手動跑：bash tools/index-watch.sh（會寫 json、會發訊息）；只看不寫：python3 tools/index-baseline.py --pha 30 --n 0
set -u
cd "$(dirname "$0")/.." || exit 1
LOG=~/.claude/index-watch.log
exec >>"$LOG" 2>&1
echo "=== $(TZ=Asia/Taipei date '+%m/%d %H:%M') 開跑"

OUT=$(python3 tools/index-baseline.py --save --pha 30 --n 0 2>&1)
echo "$OUT"
LINE=$(echo "$OUT" | grep '^抽測' | tail -1)
IDX=$(echo "$LINE" | sed -n 's/.*收錄 \([0-9]*\).*/\1/p')

# H1 上線日起算第幾週
START=2026-12-16
WK=$(( ( $(date -d "$(TZ=Asia/Taipei date +%F)" +%s) - $(date -d "$START" +%s) ) / 604800 + 1 ))

MSG="📊 藥師頁收錄追蹤（H1 第 ${WK} 週）：抽 30 頁藥師卷頁，Google 收錄 ${IDX:-?} 頁。"
if [ "${IDX:-0}" -ge 10 ] 2>/dev/null; then
  MSG="$MSG 已達「4 週收錄 ≥ 10 頁」的有效標準，可以談下一步（放回更多考試的頁）。"
elif [ "$WK" -ge 4 ]; then
  if [ "${IDX:-0}" -eq 0 ] 2>/dev/null; then
    MSG="$MSG 滿 4 週仍是 0 頁 → 照企劃停下回報，不再擴大，等你決定要不要換方向。"
  else
    MSG="$MSG 滿 4 週但不到 10 頁，照企劃先不擴大，等你決定。"
  fi
fi
~/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh kaohero <<MSGEOF
$MSG
MSGEOF

# 有新資料就提交（只動這一個檔）
if ! git diff --quiet tools/index-baseline.json; then
  git add tools/index-baseline.json && git commit -q -m "[kaohero] 藥師頁收錄追蹤 第 ${WK} 週：收錄 ${IDX:-?}／30

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>" && git push -q
fi
echo "收工：$MSG"
