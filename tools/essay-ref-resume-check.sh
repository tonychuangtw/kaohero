#!/usr/bin/env bash
# essay-ref-resume-check.sh — 該不該恢復寫申論參考架構？（純腳本 0 token，2026-12-11 夜檢）
#   背景：12/11 Tony 指示 115 年參考架構暫停，只在「當週額度快重置、而且還剩很多」時才恢復寫。
#         這件事不能靠記憶，所以每天 07:00 daily-release.sh 結尾叫一次，條件成立就在本線頻道提醒一次。
#   讀 ~/.claude/weekly-limit-alert.state（brain 的 Claude 週額度：pct＝已用 %、reset＝重置時間 epoch，
#   ai-quota-ok.sh 讀的同一份）。條件：離重置 ≤ RESUME_HOURS（預設 36）小時、已用 ≤ RESUME_MAX_PCT（預設 60）%。
#   同一個重置週期只通知一次（記在 ~/.cache/kaohero/essay-ref-resume.notified）。
#   用法：tools/essay-ref-resume-check.sh [--dry]   --dry 只印判斷、不送訊息不記檔
#   離開碼：0＝條件成立（已通知或 --dry）；1＝不成立；2＝讀不到額度檔
set -u
DRY=0; [ "${1:-}" = --dry ] && DRY=1
ST="${CLAUDE_WEEK_STATE:-$HOME/.claude/weekly-limit-alert.state}"
MARK="${RESUME_MARK:-$HOME/.cache/kaohero/essay-ref-resume.notified}"
HRS="${RESUME_HOURS:-36}"; MAXP="${RESUME_MAX_PCT:-60}"
TGSEND="${RESUME_TGSEND:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

pct=$(sed -n 's/^pct=//p' "$ST" 2>/dev/null | head -1)
reset=$(sed -n 's/^reset=//p' "$ST" 2>/dev/null | head -1)
[ -n "$pct" ] && [ -n "$reset" ] || { echo "讀不到 Claude 週額度（$ST）"; exit 2; }
now=$(date +%s); left_h=$(( (reset - now) / 3600 ))
when=$(TZ=Asia/Taipei date -d "@$reset" '+%m/%d %H:%M')
left_q=$(cd "$ROOT" && node -e "
const fs=require('fs');const window={APP_ESSAY_PAPERS:{}};let n=0;
for(const f of fs.readdirSync('js/data/essay'))new Function('window',fs.readFileSync('js/data/essay/'+f,'utf8'))(window);
for(const ps of Object.values(window.APP_ESSAY_PAPERS))for(const p of ps)if(p.roc>=115)for(const q of p.qs||[])if(!q.ref)n++;
console.log(n)" 2>/dev/null || echo '?')

msg="已用 ${pct}%、離重置 ${left_h} 小時（台北 $when）；115 年參考架構還沒寫 $left_q 題"
if [ "$left_h" -lt 0 ] || [ "$left_h" -gt "$HRS" ] || [ "$pct" -gt "$MAXP" ]; then
  echo "不提醒：$msg（條件：離重置 ≤ ${HRS} 小時且已用 ≤ ${MAXP}%）"; exit 1
fi
if [ $DRY = 1 ]; then echo "會提醒：$msg"; exit 0; fi
[ "$(cat "$MARK" 2>/dev/null)" = "$reset" ] && { echo "本週期已提醒過：$msg"; exit 0; }
mkdir -p "$(dirname "$MARK")"
"$TGSEND" kaohero <<MSG && echo "$reset" > "$MARK"
📝 申論參考架構可以恢復寫了嗎？Claude 週額度$msg。
照 12/11 的指示，這種時候才寫。要寫就回「寫」，我用訂閱寫到重置前、不碰 API 贈額；不回就照舊暫停。
MSG
echo "已提醒：$msg"
