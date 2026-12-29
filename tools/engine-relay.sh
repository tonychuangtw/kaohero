#!/usr/bin/env bash
# engine-relay.sh — 額度用完時幫本線換下一家，批次跟著線走（Tony 2026-12-29 TG 2301；12/29 16:35 補 5 小時互換）
#   kaohero-relay.timer 每 5 分跑一次，0 token。
#   ① 週額度到 98%（規則照舊）：codex → gemini（沒額度退 claude）；gemini → claude（只為了有人回訊息）。
#   ② 5 小時額度滿（門檻共用 tools/exp_quota.py：codex 80%、gemini 95%）或線本體 quota-until 暫停中：
#      另一家兩個時間窗（週＋5 小時）都有額度就換過去接著做，兩家都滿才原地等；換過一次至少隔 1 小時才能再換。
#   複查批次收工了但還沒做完：切好後由這支再開一次（claude 當班不開：總複查吃 Claude 週額度要 Tony 另外說）。
#   停用：touch ~/.claude/kaohero-relay.off    紀錄 ~/.claude/kaohero-relay.log    試跑：--dry
#   lines/kaohero.json 的 autoClaudeOnQuota=false 跟這支是一組：不然線撞到 codex 額度會先被切回 Claude。
set -u
cd "$(dirname "$0")/.."; H=$HOME; SH=$H/TelegramClaude/claude-shared; TS=$SH/machines/claudebot500/tg-sessions
LOG=${RELAY_LOG:-$H/.claude/kaohero-relay.log}; OFF=$H/.claude/kaohero-relay.off; DRY=0; [ "${1:-}" = --dry ] && DRY=1
LE=${RELAY_ENGINE:-$TS/line-engine.sh}; QOK=${RELAY_QOK:-$SH/tools/ai-quota-ok.sh}; AGY=${RELAY_AGY:-$SH/tools/agy-usage.sh}
CODEX=${RELAY_CODEX:-$SH/tools/codex-usage.sh}; SEND=${RELAY_SEND:-$TS/tg-send.sh}
QU=${RELAY_QUOTA_UNTIL:-$H/.claude/channels/telegram-kaohero/neutral/quota-until}
LAST=${RELAY_LAST_SWITCH:-$H/.cache/kaohero-relay.last}; COOL=${RELAY_COOLDOWN:-3600}; NOW_S=${RELAY_NOW:-$(date +%s)}
export RELAY_QOK="$QOK" RELAY_AGY="$AGY" RELAY_CODEX="$CODEX" RELAY_QUOTA_UNTIL="$QU" RELAY_NOW="$NOW_S"
[ -n "${RELAY_CODEX:-}" ] && export CODEX_USAGE_CMD="bash $CODEX --latest"
[ -n "${RELAY_AGY:-}" ] && export AGY_USAGE_CMD="bash $AGY"
say(){ echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" | tee -a "$LOG"; }
q_check(){ python3 tools/exp_quota.py "$@"; }
[ -e "$OFF" ] && exit 0
exec 9>"${RELAY_LOCK:-$H/.cache/kaohero-relay.lock}"; flock -n 9 || exit 0
now=$(bash "$LE" kaohero --check 2>/dev/null | sed -n 's/.*現在由：*\(claude\|codex\|gemini\).*/\1/p' | head -1)
case "$now" in
  codex)  other=gemini; next=gemini ;;
  gemini) other=codex;  next=claude ;;
  *) exit 0 ;;   # claude 當班、切換中、查不到：不動
esac

ensure_batch(){
  local eng="$1"
  if [ -n "${RELAY_BATCH_STATE:-}" ]; then printf '%s' "$RELAY_BATCH_STATE"; return 0; fi
  if systemctl --user is-active -q exp-worker; then
    printf '%s' "新擴題詳解 6 條執行中，下一卷自動改由 ${eng} 接手"
  elif [ -e "$H/.claude/exp-expand.go" ] && [ ! -e "$H/.claude/exp-worker.stop" ] && [ -n "$(node tools/exp-next.js 2>/dev/null | head -1)" ] && ! systemctl --user is-active -q exp-review; then
    if bash tools/exp-engine.sh restart --par 6 >>"$LOG" 2>&1; then
      printf '%s' "新擴題詳解 6 條已接上（${eng}）"
    else
      printf '%s' "新擴題詳解啟動失敗，請查 ~/.claude/kaohero-relay.log"
    fi
  elif systemctl --user is-active -q exp-review; then
    printf '%s' "詳解複查 6 條執行中，下一卷自動改由 ${eng} 接手"
  elif [ -e "$H/.claude/exp-review.go" ] && [ ! -e "$H/.claude/exp-review.stop" ]; then
    systemctl --user reset-failed exp-review 2>/dev/null
    if systemd-run --user --collect --unit exp-review -p WorkingDirectory="$PWD" -E PATH="$PATH" bash tools/exp-review-all.sh >>"$LOG" 2>&1; then
      printf '%s' "詳解複查 6 條已重開接上（${eng}）"
    else
      printf '%s' "詳解複查重開失敗，請查 ~/.claude/kaohero-relay.log"
    fi
  else
    printf '%s' "目前無執行中批次"
  fi
}

# ① 週額度 98%（照舊）
if ! why=$(q_check week "$now"); then
  say "$now → $next：$why"; [ $DRY = 1 ] && exit 0
  # 要換過去的那家也沒額度：gemini 滿就退到 claude（線總要有人回話）；claude 也滿就先不動
  if [ "$next" = gemini ] && ! n=$(bash "$QOK" agy); then say "gemini 也沒額度，改切 claude：$n"; next=claude; fi
  if [ "$next" = claude ] && ! n=$(bash "$QOK" claude); then say "claude 也沒額度，先等：$n"; exit 0; fi
  [ "$next" = claude ] && m="兩家額度都用完了，切回 Claude 回你訊息；詳解複查先停，等你說要不要用 Claude 接著做。" || m="照你說的切到 Gemini 接著做，約 5 分鐘。"
  printf '%s\n' "🔁 $why。$m" | bash "$SEND" kaohero >/dev/null 2>&1
  if bash "$LE" kaohero "$next" --by Tony >>"$LOG" 2>&1; then
    mkdir -p "$(dirname "$LAST")"; echo "$NOW_S" > "$LAST"
  else
    say "🔴 切換指令失敗"
  fi
  exit 0
fi

# ② 5 小時額度滿（或線本體 quota-until 暫停中）：另一家兩窗都有額度就換過去，兩家都滿才等；至少隔 1 小時才能再換
if ! h5_why=$(q_check h5 "$now" --duty); then
  last_s=0; [ -f "$LAST" ] && last_s=$(cat "$LAST" 2>/dev/null || echo 0)
  case "$last_s" in ''|*[!0-9]*) last_s=0 ;; esac
  if [ "$last_s" -gt 0 ] && [ $(( NOW_S - last_s )) -lt "$COOL" ]; then
    left_m=$(( (COOL - (NOW_S - last_s) + 59) / 60 ))
    say "5 小時額度滿（$h5_why），距上次切換不到 1 小時（剩 ${left_m} 分），先等"
    exit 0
  fi
  if other_why=$(q_check both "$other"); then
    say "5 小時切換：$now → $other（$h5_why）"; [ $DRY = 1 ] && exit 0
    if ! bash "$LE" kaohero "$other" --by Tony >>"$LOG" 2>&1; then
      say "🔴 切換指令失敗"
      printf '%s\n' "🔴 ${now} 額度已滿（${h5_why}），嘗試換到 ${other} 失敗，請查 ~/.claude/kaohero-relay.log。" | bash "$SEND" kaohero >/dev/null 2>&1
      exit 1
    fi
    mkdir -p "$(dirname "$LAST")"; echo "$NOW_S" > "$LAST"
    batch_note=$(ensure_batch "$other")
    printf '%s\n' "🔁 ${now} 額度已滿（${h5_why}），自動換到 ${other} 接著做；${batch_note}。" | bash "$SEND" kaohero >/dev/null 2>&1
    exit 0
  else
    say "兩家額度都滿，先原地等：${now}（${h5_why}）；${other}（${other_why}）"
    exit 0
  fi
fi

# ③ 批次順序（#ABKM A：新擴題優先，寫完自動接回詳解複查）
if [ -e "$H/.claude/exp-expand.go" ] && [ ! -e "$H/.claude/exp-worker.stop" ]; then
  left=$(node tools/exp-next.js 2>/dev/null | head -1)
  if [ -n "$left" ]; then
    if ! systemctl --user is-active -q exp-worker && ! systemctl --user is-active -q exp-review; then
      say "新擴題優先，啟動 6 條 exp-worker（$now 當班）"; [ $DRY = 1 ] && exit 0
      bash tools/exp-engine.sh restart --par 6 >>"$LOG" 2>&1
    fi
    exit 0
  else
    say "新擴題待寫已清零，收掉 exp-expand.go 接回詳解複查"; [ $DRY = 1 ] || rm -f "$H/.claude/exp-expand.go"
  fi
fi
if [ -e "$H/.claude/exp-review.go" ] && [ ! -e "$H/.claude/exp-review.stop" ] && ! systemctl --user is-active -q exp-review && ! systemctl --user is-active -q exp-worker; then
  say "複查批次沒在跑，重開（$now 當班）"; [ $DRY = 1 ] && exit 0
  systemctl --user reset-failed exp-review 2>/dev/null
  systemd-run --user --collect --unit exp-review -p WorkingDirectory="$PWD" -E PATH="$PATH" bash tools/exp-review-all.sh >>"$LOG" 2>&1
fi
