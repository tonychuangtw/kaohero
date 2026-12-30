#!/usr/bin/env bash
export TMPDIR=/var/tmp
# engine-relay-test.sh — 假額度數字驗證 tools/engine-relay.sh 的 5 小時互換、冷卻、quota-until 與週額度規則（0 token，不碰正式單位／不發真 TG）。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
T="$(mktemp -d -t engine-relay-test-XXXXXX)"
trap 'rm -rf "$T"' EXIT
NOW=1800000000
FUTURE=$(( NOW + 7200 ))
PASS=0
SW0=$(ls "$HOME"/.claude/exp-{expand,review}.go 2>/dev/null || true)

cat > "$T/le.sh" <<'EOF'
#!/usr/bin/env bash
if [ "${2:-}" = "--check" ]; then
  echo "   · 現在由：${FAKE_DUTY}-neutral；test"
else
  echo "SWITCH:$2" >> "$FAKE_DIR/switches"
fi
EOF

cat > "$T/qok.sh" <<'EOF'
#!/usr/bin/env bash
case "${1:-}" in
  codex)
    if [ "${FAKE_CODEX_WEEK:-0}" -ge 98 ]; then echo "codex 沒額度：週額度已用 ${FAKE_CODEX_WEEK}%"; exit 1; fi
    if [ "${FAKE_CODEX_H5:-0}" -ge 98 ]; then echo "codex 沒額度：5 小時額度已用 ${FAKE_CODEX_H5}%（01/01 19:00 重置）"; exit 1; fi
    exit 0 ;;
  agy)
    if [ "${FAKE_GEM_WEEK:-0}" -ge 98 ] || [ "${FAKE_GEM_H5:-0}" -ge 98 ]; then echo "agy 沒額度：Gemini 已用滿"; exit 1; fi
    exit 0 ;;
  claude)
    if [ "${FAKE_CLAUDE_WEEK:-0}" -ge 98 ]; then echo "claude 沒額度：週額度已用 ${FAKE_CLAUDE_WEEK}%"; exit 1; fi
    exit 0 ;;
esac
EOF

cat > "$T/codex.sh" <<'EOF'
#!/usr/bin/env bash
echo "${FAKE_NOW} ${FAKE_CODEX_WEEK:-0}.0 ${FAKE_CODEX_H5:-0}.0 01/05 08:30 ${FAKE_FUTURE} $((FAKE_FUTURE+86400))"
EOF

cat > "$T/agy.sh" <<'EOF'
#!/usr/bin/env bash
echo "Gemini 週限：已用 ${FAKE_GEM_WEEK:-0}%（台北 01/05 08:30 重置）"
echo "Gemini 5小時：已用 ${FAKE_GEM_H5:-0}%（台北 01/01 19:00 重置）"
EOF

cat > "$T/send.sh" <<'EOF'
#!/usr/bin/env bash
cat >> "$FAKE_DIR/sent"
echo "" >> "$FAKE_DIR/sent"
EOF
chmod +x "$T"/*.sh

# 開關檔、單位查詢、啟動指令一定要全部換成假的：12/30 run_case 漏了，走到批次順序那段就刪掉正式的 exp-expand.go、啟動了 exp-review
cat > "$T/inactive.sh" <<'EOF'
#!/usr/bin/env bash
exit 1
EOF
cat > "$T/start-worker.sh" <<'EOF'
#!/usr/bin/env bash
echo "STARTED" >> "$FAKE_DIR/started"
EOF
chmod +x "$T/inactive.sh" "$T/start-worker.sh"

run_case() {
  local name="$1" duty="$2" cw="$3" ch="$4" gw="$5" gh="$6" last="$7" qu="$8"
  local D="$T/c-$PASS"
  mkdir -p "$D"
  [ -n "$last" ] && echo "$last" > "$D/last"
  [ -n "$qu" ] && echo "$qu" > "$D/quota-until"
  [ -n "${9:-}" ] && echo "$9" > "$D/auto"
  touch "$D/switches" "$D/sent" "$D/relay.log"
  FAKE_DIR="$D" FAKE_DUTY="$duty" FAKE_CODEX_WEEK="$cw" FAKE_CODEX_H5="$ch" \
  FAKE_GEM_WEEK="$gw" FAKE_GEM_H5="$gh" FAKE_NOW="$NOW" FAKE_FUTURE="$FUTURE" \
  RELAY_LOG="$D/relay.log" RELAY_LOCK="$D/relay.lock" RELAY_OFF="$D/relay.off" \
  RELAY_ENGINE="$T/le.sh" RELAY_QOK="$T/qok.sh" RELAY_CODEX="$T/codex.sh" RELAY_AGY="$T/agy.sh" \
  RELAY_SEND="$T/send.sh" RELAY_QUOTA_UNTIL="$D/quota-until" RELAY_LAST_SWITCH="$D/last" RELAY_AUTO_CLAUDE="$D/auto" \
  RELAY_WORKER_LOG="$D/worker.log" RELAY_WORKER_BACKOFF="$D/backoff" \
  RELAY_EXPAND_GO="$D/expand.go" RELAY_WORKER_STOP="$D/worker.stop" \
  RELAY_REVIEW_GO="$D/review.go" RELAY_REVIEW_STOP="$D/review.stop" \
  RELAY_ACTIVE_CMD="$T/inactive.sh" RELAY_NEXT_LEFT="" RELAY_START_WORKER="$T/start-worker.sh" \
  RELAY_COOLDOWN=3600 RELAY_NOW="$NOW" RELAY_BATCH_STATE="詳解複查 6 條執行中（測試）" \
  bash "$ROOT/tools/engine-relay.sh"
  LAST_D="$D"
}

ok() { local cond="$1" msg="$2"; if eval "$cond"; then PASS=$((PASS+1)); echo "✓ $msg"; else echo "✗ $msg"; cat "$LAST_D/relay.log" "$LAST_D/switches" "$LAST_D/sent"; exit 1; fi; }

# 1. codex 5h 滿（82%）+ gemini 兩窗都有額度 → 切 gemini
run_case 1 codex 30 82 20 30 "" ""
ok 'grep -qx "SWITCH:gemini" "$LAST_D/switches" && grep -q "codex 額度已滿" "$LAST_D/sent" && grep -q "gemini" "$LAST_D/sent" && grep -q "詳解複查 6 條執行中" "$LAST_D/sent" && [ "$(cat "$LAST_D/last")" = "$NOW" ]' "1. codex 5h 滿 → 切 gemini 並通知批次狀態"

# 2. gemini 5h 滿（96%）+ codex 兩窗都有額度 → 切 codex
run_case 2 gemini 30 40 20 96 "" ""
ok 'grep -qx "SWITCH:codex" "$LAST_D/switches" && grep -q "gemini 額度已滿" "$LAST_D/sent" && grep -q "codex" "$LAST_D/sent" && [ "$(cat "$LAST_D/last")" = "$NOW" ]' "2. gemini 5h 滿 → 切 codex 並通知批次狀態"

# 3. 兩家 5h 都滿 → 不切換、log 記兩家都滿原地等
run_case 3 codex 30 85 20 96 "" ""
ok '[ ! -s "$LAST_D/switches" ] && [ ! -s "$LAST_D/sent" ] && grep -q "兩家額度都滿" "$LAST_D/relay.log"' "3. 兩家 5h 都滿 → 不切換、原地等"

# 3b. codex 5h 100%（ai-quota-ok 也會回沒額度）+ gemini 5h 99% → 是 5 小時窗不是週額度，原地等、不切 claude（12/30 04:58 誤切）
run_case 3b codex 55 100 40 99 "" ""
ok '[ ! -s "$LAST_D/switches" ] && [ ! -s "$LAST_D/sent" ] && grep -q "兩家額度都滿" "$LAST_D/relay.log"' "3b. codex 5h 100%、gemini 5h 99% → 原地等，不誤切 claude"

# 3c. codex 5h 100% + gemini 有額度 → 走 5 小時互換切 gemini
run_case 3c codex 55 100 40 30 "" ""
ok 'grep -qx "SWITCH:gemini" "$LAST_D/switches"' "3c. codex 5h 100%、gemini 有額度 → 切 gemini"

# 4. codex 5h 滿 + gemini 週限滿 → 不切換、原地等
run_case 4 codex 30 85 98 10 "" ""
ok '[ ! -s "$LAST_D/switches" ] && [ ! -s "$LAST_D/sent" ] && grep -q "兩家額度都滿" "$LAST_D/relay.log"' "4. codex 5h 滿 + gemini 週限滿 → 不切換、原地等"

# 5. 冷卻 1 小時內（距上次切換 20 分鐘）→ 不來回跳
run_case 5 gemini 30 20 20 96 $(( NOW - 1200 )) ""
ok '[ ! -s "$LAST_D/switches" ] && [ ! -s "$LAST_D/sent" ] && grep -q "不到 1 小時" "$LAST_D/relay.log"' "5. 冷卻 1 小時內（20 分）→ 不切換"

# 6. 超過 1 小時（65 分鐘）→ 允許切換
run_case 6 gemini 30 20 20 96 $(( NOW - 3900 )) ""
ok 'grep -qx "SWITCH:codex" "$LAST_D/switches" && [ "$(cat "$LAST_D/last")" = "$NOW" ]' "6. 超過冷卻 1 小時（65 分）→ 允許切換"

# 7. quota-until 暫停中（數值未滿、毫秒 > now）+ 另一家有額度 → 切換
run_case 7 codex 10 10 10 10 "" $(( (NOW + 600) * 1000 ))
ok 'grep -qx "SWITCH:gemini" "$LAST_D/switches" && grep -q "quota-until\|暫停中" "$LAST_D/sent"' "7. quota-until 暫停中 → 切換到 gemini"

# 8. 週額度 98% 規則照舊：codex 週 98% 且 gemini 週 98% → 切 claude
run_case 8 codex 98 10 98 10 "" ""
ok 'grep -qx "SWITCH:claude" "$LAST_D/switches" && grep -q "兩家額度都用完了" "$LAST_D/sent"' "8a. codex+gemini 週 98% → 切 claude"

run_case 8b gemini 10 10 98 10 "" ""
ok 'grep -qx "SWITCH:claude" "$LAST_D/switches" && grep -q "兩家額度都用完了" "$LAST_D/sent"' "8b. gemini 週 98% → 切 claude"
ok '[ "$(cat "$LAST_D/auto")" = gemini ]' "8c. 自己切到 claude 的留下記號（原本是 gemini）"

# 8d–8h. claude 當班
run_case 8d claude 10 10 10 10 "" ""
ok '[ ! -s "$LAST_D/switches" ]' "8d. Tony 自己切到 claude（沒記號）→ 不動"
run_case 8e claude 10 10 98 10 "" "" gemini
ok '[ ! -s "$LAST_D/switches" ] && [ ! -e "$LAST_D/auto" ] && grep -q "/engine codex" "$LAST_D/sent"' "8e. 有記號、gemini 還滿、codex 有額度 → 通知打 /engine codex、不自己切、只通知一次"
run_case 8f claude 10 10 10 10 "" "" gemini
ok '[ ! -s "$LAST_D/switches" ] && grep -q "/engine gemini" "$LAST_D/sent"' "8f. 兩家都恢復 → 先提原本那家"
run_case 8g claude 98 10 98 10 "" "" gemini
ok '[ ! -s "$LAST_D/switches" ] && [ -s "$LAST_D/auto" ]' "8g. 兩家都還滿 → 留在 claude、記號留著"
run_case 8h codex 10 10 10 10 "" "" gemini
ok '[ ! -s "$LAST_D/switches" ] && [ ! -e "$LAST_D/auto" ]' "8h. 已不是 claude 當班 → 舊記號作廢"

# 9. quota.py CLI 與門檻確認（gemini 94% 可用、95% 滿；codex 79% 可用、80% 滿）
run_case 9 gemini 30 79 20 94 "" ""
ok '[ ! -s "$LAST_D/switches" ]' "9. gemini 94% 未滿、codex 79% 未滿 → 不切換"

# 10. 批次順序：連續 2 輪 0 卷 → 乾跑會停下且不重開、不寫檔、不送 TG
run_relay_batch() {
  local D="$1" dry="${2:-0}" now_t="${3:-$NOW}"
  mkdir -p "$D"
  touch "$D/switches" "$D/sent" "$D/relay.log" "$D/started" "$D/expand.go"
  local args=()
  [ "$dry" = 1 ] && args=(--dry)
  FAKE_DIR="$D" FAKE_DUTY="codex" FAKE_CODEX_WEEK=20 FAKE_CODEX_H5=20 \
  FAKE_GEM_WEEK=20 FAKE_GEM_H5=20 FAKE_NOW="$now_t" FAKE_FUTURE="$FUTURE" \
  RELAY_LOG="$D/relay.log" RELAY_LOCK="$D/relay.lock" RELAY_OFF="$D/relay.off" \
  RELAY_ENGINE="$T/le.sh" RELAY_QOK="$T/qok.sh" RELAY_CODEX="$T/codex.sh" RELAY_AGY="$T/agy.sh" \
  RELAY_SEND="$T/send.sh" RELAY_QUOTA_UNTIL="$D/quota-until" RELAY_LAST_SWITCH="$D/last" RELAY_AUTO_CLAUDE="$D/auto" \
  RELAY_COOLDOWN=3600 RELAY_NOW="$now_t" \
  RELAY_WORKER_LOG="$D/worker.log" RELAY_WORKER_BACKOFF="$D/backoff" RELAY_WORKER_BACKOFF_SEC=1800 \
  RELAY_EXPAND_GO="$D/expand.go" RELAY_WORKER_STOP="$D/worker.stop" \
  RELAY_REVIEW_GO="$D/review.go" RELAY_REVIEW_STOP="$D/review.stop" \
  RELAY_ACTIVE_CMD="$T/inactive.sh" RELAY_NEXT_LEFT="arc-113-1-arc001 79 測試" \
  RELAY_START_WORKER="$T/start-worker.sh" \
  bash "$ROOT/tools/engine-relay.sh" "${args[@]}"
  LAST_D="$D"
}

D10="$T/b-10"; mkdir -p "$D10"
cat > "$D10/worker.log" <<'EOF'
12/29 20:03 [1] arc-113-1-arc003 失敗：模型沒寫 patch/skip（rc=1）codex failed rc=1: You've hit your usage limit
12/29 20:05 全部收工（6 條）：0 卷、0 題、跳 0、失敗 18
12/29 20:08 [1] arc-113-1-arc003 失敗：模型沒寫 patch/skip（rc=1）codex failed rc=1: You've hit your usage limit
12/29 20:10 全部收工（6 條）：0 卷、0 題、跳 0、失敗 18
EOF
run_relay_batch "$D10" 1 "$NOW"
ok '[ ! -s "$LAST_D/started" ] && [ ! -s "$LAST_D/sent" ] && [ ! -f "$LAST_D/backoff" ] && grep -q "連續 2 輪都是 0 卷，先停 30 分" "$LAST_D/relay.log" && grep -q "usage limit" "$LAST_D/relay.log"' "10a. 連續 2 輪 0 卷（--dry）→ 停下不重開、不寫檔、不送 TG，log 含原因"

run_relay_batch "$D10" 0 "$NOW"
ok '[ ! -s "$LAST_D/started" ] && [ -f "$LAST_D/backoff" ] && [ "$(grep -c "^⏸" "$LAST_D/sent")" -eq 1 ] && grep -q "usage limit" "$LAST_D/sent"' "10b. 連續 2 輪 0 卷（實跑）→ 停 30 分並報 1 則原因"

run_relay_batch "$D10" 0 $(( NOW + 600 ))
ok '[ ! -s "$LAST_D/started" ] && [ "$(grep -c "^⏸" "$LAST_D/sent")" -eq 1 ] && grep -q "暫停中（剩 20 分再試）" "$LAST_D/relay.log"' "10c. 暫停 30 分內 → 不重開、不重複通知"

run_relay_batch "$D10" 0 $(( NOW + 1800 ))
ok 'grep -qx "STARTED" "$LAST_D/started" && grep -q "暫停 30 分已滿，重試啟動" "$LAST_D/relay.log"' "10d. 暫停滿 30 分 → 放行重試啟動"

# 11. 上一輪有寫出卷（非連續 2 輪 0 卷）→ 正常重開
D11="$T/b-11"; mkdir -p "$D11"
cat > "$D11/worker.log" <<'EOF'
12/29 20:05 全部收工（6 條）：0 卷、0 題、跳 0、失敗 18
12/29 20:10 全部收工（6 條）：3 卷、120 題、跳 1、失敗 0
EOF
run_relay_batch "$D11" 0 "$NOW"
ok 'grep -qx "STARTED" "$LAST_D/started" && [ ! -s "$LAST_D/sent" ]' "11. 上一輪有寫出卷 → 正常重開不退避"

D12="$T/b-12"; mkdir -p "$D12"; touch "$D12/review.go"
run_relay_batch "$D12" 1 "$NOW"
ok 'grep -q "複查批次沒在跑" "$LAST_D/relay.log" && ! grep -q exp-worker "$LAST_D/relay.log"' "12. 同時有兩個 go，先複查"
touch "$D12/review.stop" "$D12/worker.stop"
: > "$D12/relay.log"
run_relay_batch "$D12" 1 "$NOW"
ok '[ ! -s "$LAST_D/relay.log" ]' "13. 兩個 stop 都在，兩批都不開"

[ "$SW0" = "$(ls "$HOME"/.claude/exp-{expand,review}.go 2>/dev/null || true)" ] || { echo "✗ 測試動到正式開關檔 ~/.claude/exp-*.go"; exit 1; }
echo "engine-relay 測試全過（${PASS} 項）"
