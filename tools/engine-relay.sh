#!/usr/bin/env bash
# engine-relay.sh — 額度用完時幫本線換下一家，批次跟著線走（Tony 2026-12-29 TG 2301；12/29 16:35 補 5 小時互換）
#   kaohero-relay.timer 每 5 分跑一次，0 token。
#   ① 週額度到 98%（規則照舊）：codex → gemini（沒額度退 claude）；gemini → claude（只為了有人回訊息）。
#   ② 5 小時額度滿（門檻共用 tools/exp_quota.py：codex 80%、gemini 95%）或線本體 quota-until 暫停中：
#      另一家兩個時間窗（週＋5 小時）都有額度就換過去接著做，兩家都滿才原地等；換過一次至少隔 1 小時才能再換。
#   複查批次收工了但還沒做完：切好後由這支再開一次（claude 當班不開：總複查吃 Claude 週額度要 Tony 另外說）。
#   ⓪ 這支自己因為額度切到 claude 的，留記號 kaohero-relay.auto-claude（記原本是哪家）；有一家兩窗都有額度就通知 Tony 一次，切不切由他 /engine（12/30 夜檢）。
#      Tony 自己 /engine claude 的沒有記號，不動。
#   停用：touch ~/.claude/kaohero-relay.off    紀錄 ~/.claude/kaohero-relay.log    試跑：--dry
#   lines/kaohero.json 的 autoClaudeOnQuota=false 跟這支是一組：不然線撞到 codex 額度會先被切回 Claude。
set -u
cd "$(dirname "$0")/.."; H=$HOME; SH=$H/TelegramClaude/claude-shared; TS=$SH/machines/claudebot500/tg-sessions
LOG=${RELAY_LOG:-$H/.claude/kaohero-relay.log}; OFF=$H/.claude/kaohero-relay.off; DRY=0; [ "${1:-}" = --dry ] && DRY=1
LE=${RELAY_ENGINE:-$TS/line-engine.sh}; QOK=${RELAY_QOK:-$SH/tools/ai-quota-ok.sh}; AGY=${RELAY_AGY:-$SH/tools/agy-usage.sh}
CODEX=${RELAY_CODEX:-$SH/tools/codex-usage.sh}; SEND=${RELAY_SEND:-$TS/tg-send.sh}
QU=${RELAY_QUOTA_UNTIL:-$H/.claude/channels/telegram-kaohero/neutral/quota-until}
LAST=${RELAY_LAST_SWITCH:-$H/.cache/kaohero-relay.last}; COOL=${RELAY_COOLDOWN:-3600}; NOW_S=${RELAY_NOW:-$(date +%s)}
AUTO=${RELAY_AUTO_CLAUDE:-$H/.cache/kaohero-relay.auto-claude}
WLOG=${RELAY_WORKER_LOG:-$H/.claude/exp-worker.log}
WBACKOFF=${RELAY_WORKER_BACKOFF:-$H/.cache/kaohero-relay-worker.backoff}
WBACKOFF_SEC=${RELAY_WORKER_BACKOFF_SEC:-1800}
EXPAND_GO=${RELAY_EXPAND_GO:-$H/.claude/exp-expand.go}
WORKER_STOP=${RELAY_WORKER_STOP:-$H/.claude/exp-worker.stop}
REVIEW_GO=${RELAY_REVIEW_GO:-$H/.claude/exp-review.go}
REVIEW_STOP=${RELAY_REVIEW_STOP:-$H/.claude/exp-review.stop}
export RELAY_QOK="$QOK" RELAY_AGY="$AGY" RELAY_CODEX="$CODEX" RELAY_QUOTA_UNTIL="$QU" RELAY_NOW="$NOW_S"
[ -n "${RELAY_CODEX:-}" ] && export CODEX_USAGE_CMD="bash $CODEX --latest"
[ -n "${RELAY_AGY:-}" ] && export AGY_USAGE_CMD="bash $AGY"
say(){ echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" | tee -a "$LOG"; }
q_check(){ python3 tools/exp_quota.py "$@"; }
unit_active(){ if [ -n "${RELAY_ACTIVE_CMD:-}" ]; then bash "$RELAY_ACTIVE_CMD" "$1"; else systemctl --user is-active -q "$1"; fi; }
next_left(){ if [ -n "${RELAY_NEXT_LEFT+x}" ]; then printf '%s' "$RELAY_NEXT_LEFT"; else node tools/exp-next.js 2>/dev/null | head -1; fi; }
start_worker(){ if [ -n "${RELAY_START_WORKER:-}" ]; then bash "$RELAY_START_WORKER"; else bash tools/exp-engine.sh restart --par 6; fi; }
[ -e "$OFF" ] && exit 0
exec 9>"${RELAY_LOCK:-$H/.cache/kaohero-relay.lock}"; flock -n 9 || exit 0
now=$(bash "$LE" kaohero --check 2>/dev/null | sed -n 's/.*現在由：*\(claude\|codex\|gemini\).*/\1/p' | head -1)
case "$now" in
  codex)  other=gemini; next=gemini ;;
  gemini) other=codex;  next=claude ;;
  claude) [ -s "$AUTO" ] || exit 0 ;;   # Tony 自己切到 claude 的：不動
  *) exit 0 ;;   # 切換中、查不到：不動
esac
[ "$now" = claude ] || [ "$DRY" = 1 ] || rm -f "$AUTO"   # 已經不是 claude 當班，舊記號作廢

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

# ⓪ 之前是這支切到 claude 的：有一家恢復額度就通知 Tony 一次，不自己切（shared.md §13：換過去後不自動換回來）
if [ "$now" = claude ]; then
  from=$(head -1 "$AUTO"); [ "$from" = codex ] && order="codex gemini" || order="gemini codex"
  for e in $order; do
    q_check both "$e" >/dev/null || continue
    say "額度恢復：$e 可用，通知 Tony（不自動切）"; [ "$DRY" = 1 ] && exit 0
    printf '%s\n' "💡 $e 的額度恢復了。現在還是 Claude 當班（之前兩家額度用完才換過來），要換回去請打 /engine $e。" | bash "$SEND" kaohero >/dev/null 2>&1 && rm -f "$AUTO"
    exit 0
  done
  exit 0
fi

# ① 週額度 98%（照舊）
if ! why=$(q_check week "$now"); then
  say "$now → $next：$why"; [ $DRY = 1 ] && exit 0
  # 要換過去的那家也沒額度：gemini 滿就退到 claude（線總要有人回話）；claude 也滿就先不動
  if [ "$next" = gemini ] && ! n=$(bash "$QOK" agy); then say "gemini 也沒額度，改切 claude：$n"; next=claude; fi
  if [ "$next" = claude ] && ! n=$(bash "$QOK" claude); then say "claude 也沒額度，先等：$n"; exit 0; fi
  [ "$next" = claude ] && m="兩家額度都用完了，先切到 Claude 回你訊息，額度恢復會通知你；詳解複查先停，等你說要不要用 Claude 接著做。" || m="照你說的切到 Gemini 接著做，約 5 分鐘。"
  printf '%s\n' "🔁 $why。$m" | bash "$SEND" kaohero >/dev/null 2>&1
  if bash "$LE" kaohero "$next" --by Tony >>"$LOG" 2>&1; then
    mkdir -p "$(dirname "$LAST")"; echo "$NOW_S" > "$LAST"
    rm -f "$WBACKOFF"
    if [ "$next" = claude ]; then echo "$now" > "$AUTO"
    else
      batch_note=$(ensure_batch "$next")
      say "週額度切換後續接批次：$batch_note"
    fi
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
    rm -f "$WBACKOFF"
    batch_note=$(ensure_batch "$other")
    printf '%s\n' "🔁 ${now} 額度已滿（${h5_why}），自動換到 ${other} 接著做；${batch_note}。" | bash "$SEND" kaohero >/dev/null 2>&1
    exit 0
  else
    say "兩家額度都滿，先原地等：${now}（${h5_why}）；${other}（${other_why}）"
    exit 0
  fi
fi

# ③ 批次順序（#ABKM A：新擴題優先，寫完自動接回詳解複查；連續 2 輪 0 卷先停 30 分）
worker_zero2_info(){   # 若最近 2 輪都是 0 卷，印出 sig<TAB>reason
  python3 - "$WLOG" <<'PY' 2>/dev/null
import os, re, sys
p = sys.argv[1]
if not os.path.isfile(p): sys.exit(1)
sum_re = re.compile(r'^\d+/\d+ \d+:\d+ (?:全部收工（\d+ 條）：|收工：)')
err_re = re.compile(r'失敗：|額度或連線問題|🔴|wait ')
sums = []
last_err = ''
for idx, line in enumerate(open(p, encoding='utf-8', errors='replace'), 1):
    s = line.rstrip('\n')
    if sum_re.search(s):
        sums.append((idx, s))
    elif err_re.search(s):
        last_err = ' '.join(s.split())
if len(sums) >= 2 and '：0 卷、' in sums[-1][1] and '：0 卷、' in sums[-2][1]:
    sig = f'{sums[-1][0]}:{sums[-1][1]}'
    reason = last_err[:180] if last_err else sums[-1][1][:180]
    print(f'{sig}\t{reason}')
    sys.exit(0)
sys.exit(1)
PY
}
if [ -e "$EXPAND_GO" ] && [ ! -e "$WORKER_STOP" ]; then
  left=$(next_left)
  if [ -n "$left" ]; then
    if ! unit_active exp-worker && ! unit_active exp-review; then
      if zinfo=$(worker_zero2_info); then
        zsig=${zinfo%%$'\t'*}; zreason=${zinfo#*$'\t'}
        saved_until=0; saved_sig=""
        if [ -f "$WBACKOFF" ]; then
          IFS=$'\t' read -r saved_until saved_sig < "$WBACKOFF" || true
          case "$saved_until" in ''|*[!0-9]*) saved_until=0 ;; esac
        fi
        if [ "$saved_sig" = "$zsig" ] && [ "$NOW_S" -lt "$saved_until" ]; then
          left_m=$(( (saved_until - NOW_S + 59) / 60 ))
          say "詳解 worker 連續 2 輪都是 0 卷，暫停中（剩 ${left_m} 分再試）；原因：${zreason}"
          exit 0
        elif [ "$saved_sig" = "$zsig" ]; then
          say "詳解 worker 暫停 $(( WBACKOFF_SEC / 60 )) 分已滿，重試啟動 6 條（$now 當班）"
        else
          until_s=$(( NOW_S + WBACKOFF_SEC ))
          until_t=$(TZ=Asia/Taipei date -d "@$until_s" '+%H:%M')
          say "詳解 worker 連續 2 輪都是 0 卷，先停 $(( WBACKOFF_SEC / 60 )) 分（至台北 ${until_t} 再試）；原因：${zreason}"
          if [ "$DRY" = 0 ]; then
            mkdir -p "$(dirname "$WBACKOFF")"
            printf '%s\t%s\n' "$until_s" "$zsig" > "$WBACKOFF"
            printf '%s\n' "⏸ 詳解 worker 連續 2 輪都是 0 卷，先停 $(( WBACKOFF_SEC / 60 )) 分（台北 ${until_t} 再試）。原因：${zreason}" | bash "$SEND" kaohero >/dev/null 2>&1
          fi
          exit 0
        fi
      else
        [ "$DRY" = 0 ] && rm -f "$WBACKOFF"
        say "新擴題優先，啟動 6 條 exp-worker（$now 當班）"
      fi
      [ "$DRY" = 1 ] && exit 0
      start_worker >>"$LOG" 2>&1
    fi
    exit 0
  else
    say "新擴題待寫已清零，收掉 exp-expand.go 接回詳解複查"; [ "$DRY" = 1 ] || rm -f "$EXPAND_GO"
  fi
fi
if [ -e "$REVIEW_GO" ] && [ ! -e "$REVIEW_STOP" ] && ! unit_active exp-review && ! unit_active exp-worker; then
  say "複查批次沒在跑，重開（$now 當班）"; [ "$DRY" = 1 ] && exit 0
  systemctl --user reset-failed exp-review 2>/dev/null
  systemd-run --user --collect --unit exp-review -p WorkingDirectory="$PWD" -E PATH="$PATH" bash tools/exp-review-all.sh >>"$LOG" 2>&1
fi
