#!/usr/bin/env bash
# engine-relay.sh — 額度用完時幫本線換下一家，批次跟著線走（Tony 2026-12-29 TG 2301：「到codex用98%停. 然後切Gemini再繼續做」）
#   kaohero-relay.timer 每 5 分跑一次，0 token。codex 週額度到 98%（或全線暫停中）→ 切 gemini；gemini 週額度也到 98% → 切 claude（只為了有人回訊息）。
#   只往下一家換，不自動換回；codex 之後重置要不要切回去由 Tony 說。5 小時額度滿不換，批次自己等。
#   複查批次收工了但還沒做完：切好後由這支再開一次（claude 當班不開：總複查吃 Claude 週額度要 Tony 另外說）。
#   停用：touch ~/.claude/kaohero-relay.off    紀錄 ~/.claude/kaohero-relay.log    試跑：--dry
#   lines/kaohero.json 的 autoClaudeOnQuota=false 跟這支是一組：不然線撞到 codex 額度會先被切回 Claude。
set -u
cd "$(dirname "$0")/.."; H=$HOME; SH=$H/TelegramClaude/claude-shared; TS=$SH/machines/claudebot500/tg-sessions
LOG=${RELAY_LOG:-$H/.claude/kaohero-relay.log}; OFF=$H/.claude/kaohero-relay.off; DRY=0; [ "${1:-}" = --dry ] && DRY=1
LE=${RELAY_ENGINE:-$TS/line-engine.sh}; QOK=${RELAY_QOK:-$SH/tools/ai-quota-ok.sh}; AGY=${RELAY_AGY:-$SH/tools/agy-usage.sh}; SEND=${RELAY_SEND:-$TS/tg-send.sh}
say(){ echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" | tee -a "$LOG"; }
[ -e "$OFF" ] && exit 0
exec 9>"${RELAY_LOCK:-$H/.cache/kaohero-relay.lock}"; flock -n 9 || exit 0
now=$(bash "$LE" kaohero --check 2>/dev/null | sed -n 's/.*現在由：*\(claude\|codex\|gemini\).*/\1/p' | head -1)
case "$now" in
  codex)  why=$(bash "$QOK" codex) && why=; next=gemini ;;
  gemini) why=$(bash "$AGY" 2>/dev/null | grep -a '^Gemini' | grep -a 週 | awk '{ if (match($0,/已用 [0-9]+%/)) { p=substr($0,RSTART,RLENGTH); gsub(/[^0-9]/,"",p); if (p+0>=98) print } }' | head -1); next=claude ;;
  *) exit 0 ;;   # claude 當班、切換中、查不到：不動
esac
if [ -n "$why" ]; then
  say "$now → $next：$why"; [ $DRY = 1 ] && exit 0
  # 要換過去的那家也沒額度：gemini 滿就退到 claude（線總要有人回話）；claude 也滿就先不動
  if [ $next = gemini ] && ! n=$(bash "$QOK" agy); then say "gemini 也沒額度，改切 claude：$n"; next=claude; fi
  if [ $next = claude ] && ! n=$(bash "$QOK" claude); then say "claude 也沒額度，先等：$n"; exit 0; fi
  [ $next = claude ] && m="兩家額度都用完了，切回 Claude 回你訊息；詳解複查先停，等你說要不要用 Claude 接著做。" || m="照你說的切到 Gemini 接著做，約 5 分鐘。"
  printf '%s\n' "🔁 $why。$m" | bash "$SEND" kaohero >/dev/null 2>&1
  bash "$LE" kaohero "$next" --by Tony >>"$LOG" 2>&1 || say "🔴 切換指令失敗"
  exit 0
fi
# 複查批次該跑而沒在跑（切換時被停、撞錯收工）→ 再開；做完或人工喊停就不開
if [ -e "$H/.claude/exp-review.go" ] && [ ! -e "$H/.claude/exp-review.stop" ] && ! systemctl --user is-active -q exp-review; then
  say "複查批次沒在跑，重開（$now 當班）"; [ $DRY = 1 ] && exit 0
  systemctl --user reset-failed exp-review 2>/dev/null
  systemd-run --user --collect --unit exp-review -p WorkingDirectory="$PWD" -E PATH="$PATH" bash tools/exp-review-all.sh >>"$LOG" 2>&1
elif ! systemctl --user is-active -q exp-review && [ ! -e "$H/.claude/exp-review.go" ] && [ -e "$H/.claude/exp-expand.go" ] && [ ! -e "$H/.claude/exp-worker.stop" ] && ! systemctl --user is-active -q exp-worker; then
  left=$(node tools/exp-next.js 2>/dev/null | head -1)
  if [ -n "$left" ]; then
    say "詳解複查已完成，自動接續 6 條 exp-worker 寫新擴題詳解（$now 當班）"; [ $DRY = 1 ] && exit 0
    rm -f "$H/.claude/exp-expand.go"
    bash tools/exp-engine.sh restart --par 6 >>"$LOG" 2>&1
  else
    say "exp-expand.go：已無待寫卷，收掉記號"; [ $DRY = 1 ] || rm -f "$H/.claude/exp-expand.go"
  fi
fi
