#!/usr/bin/env bash
# essay-ref-resume-check.sh — 該不該恢復寫申論參考架構？（純腳本 0 token，2026-12-11 夜檢）
#   背景：12/11 Tony 指示 115 年參考架構暫停，只在「當週額度快重置、而且還剩很多」時才恢復寫。
#         這件事不能靠記憶，所以每天 07:00 daily-release.sh 結尾叫一次，條件成立就在本線頻道提醒一次。
#   讀 ~/.claude/weekly-limit-alert.state（brain 的 Claude 週額度：pct＝已用 %、reset＝重置時間 epoch，
#   ai-quota-ok.sh 讀的同一份）。條件：離重置 ≤ RESUME_HOURS（預設 36）小時、已用 ≤ RESUME_MAX_PCT（預設 60）%。
#   同一個重置週期只通知一次（記在 ~/.cache/kaohero/essay-ref-resume.notified）。
#   用法：tools/essay-ref-resume-check.sh [--dry]   --dry 只印判斷、不送訊息不記檔
#   離開碼：0＝條件成立（已通知或 --dry）；1＝不成立或沒有能寫的題；2＝讀不到額度檔，或數不出還剩幾題
set -u
DRY=0; [ "${1:-}" = --dry ] && DRY=1
ST="${CLAUDE_WEEK_STATE:-$HOME/.claude/weekly-limit-alert.state}"
MARK="${RESUME_MARK:-$HOME/.cache/kaohero/essay-ref-resume.notified}"
HRS="${RESUME_HOURS:-36}"; MAXP="${RESUME_MAX_PCT:-60}"
TGSEND="${RESUME_TGSEND:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# 本線暫停或卡住時不提醒（2026-12-23 夜檢）：Tony 叫暫停後不拿新工作去問他
stt=$(sed -n 's/^STATUS:[[:space:]]*\([a-z-]*\).*/\1/p' "${RESUME_PROGRESS:-$ROOT/PROGRESS.md}" 2>/dev/null | head -1)
case "$stt" in blocked|paused) echo "不提醒：PROGRESS.md 是 $stt"; exit 1 ;; esac

pct=$(sed -n 's/^pct=//p' "$ST" 2>/dev/null | head -1)
reset=$(sed -n 's/^reset=//p' "$ST" 2>/dev/null | head -1)
[ -n "$pct" ] && [ -n "$reset" ] || { echo "讀不到 Claude 週額度（$ST）"; exit 2; }
now=$(date +%s); left_h=$(( (reset - now) / 3600 ))
when=$(TZ=Asia/Taipei date -d "@$reset" '+%m/%d %H:%M')
# 全部年度都數，不寫死 115：新年度收進來也要提醒（2026-12-22 夜檢）。跟寫的批次同一套規則數（essay-ref.py count：排除已判 skip、本機 Claude 寫得了的圖表題算進來；2026-12-13 夜檢）
left_q="${RESUME_LEFT-$(cd "$ROOT" && ESSAY_WARN_OK="${ESSAY_WARN_OK:-fig,math,pua}" python3 tools/essay-ref.py count --years 2>/dev/null || echo '?')}"   # RESUME_LEFT：測試代入用，格式同 --years（115:12,116:3；沒有＝0）
yrs=$(sed -E 's/([0-9]+):([0-9]+)/\1 年 \2 題/g; s/,/、/g' <<< "$left_q")

msg="已用 ${pct}%、離重置 ${left_h} 小時（台北 $when）；參考架構還沒寫：$yrs"
if [ "$left_h" -lt 0 ] || [ "$left_h" -gt "$HRS" ] || [ "$pct" -gt "$MAXP" ]; then
  echo "不提醒：$msg（條件：離重置 ≤ ${HRS} 小時且已用 ≤ ${MAXP}%）"; exit 1
fi
[[ "$left_q" =~ ^(0|[0-9]+:[0-9]+(,[0-9]+:[0-9]+)*)$ ]] || { echo "不提醒：數不出還剩幾題（$msg）"; exit 2; }
[ "$left_q" = 0 ] && { echo "不提醒：參考架構已沒有能寫的題（$msg）"; exit 1; }
if [ $DRY = 1 ]; then echo "會提醒：$msg"; exit 0; fi
# 同一週期只提醒一次：重置時間會飄幾分鐘到幾小時，新 reset 不超過上次記的 +6 小時就當同一週期
last=$(cat "$MARK" 2>/dev/null)
[ -n "$last" ] && [ "$reset" -le $(( last + 6*3600 )) ] && { echo "本週期已提醒過：$msg"; exit 0; }
mkdir -p "$(dirname "$MARK")"
"$TGSEND" kaohero <<MSG && echo "$reset" > "$MARK"
📝 申論參考架構可以恢復寫了嗎？Claude 週額度$msg。
照 12/11 的指示，這種時候才寫。要寫就回「寫」，我用訂閱寫到重置前、不碰 API 贈額；不回就照舊暫停。
MSG
echo "已提醒：$msg"
