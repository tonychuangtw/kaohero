#!/usr/bin/env bash
export TMPDIR=/var/tmp
# exp-worker-warn-test.sh — 驗證 exp-codex.py 透出 events.jsonl 錯誤訊息，以及 exp-worker.sh 告警節流（6 條共用 1 小時限 1 則、帶真實原因）。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORKER="${EXP_WORKER_BIN:-$ROOT/tools/exp-worker.sh}"
T="$(mktemp -d -t exp-worker-warn-test-XXXXXX)"
trap 'rm -rf "$T"' EXIT
PASS=0

# 準備最小假 repo（只給 exp-next.js 與 prompt 模板用，不碰正式 repo）
R="$T/repo"
mkdir -p "$R/tools" "$R/js/data/exam"
cp "$ROOT/tools/exp-codex.py" "$ROOT/tools/exp-prompt.md" "$R/tools/"
cat > "$R/tools/exp-next.js" <<'EOF'
for (let i = 1; i <= 6; i++) {
  console.log(`fake-115-1-f00${i} 10 假科目 ${i}`);
}
EOF
cat > "$R/tools/exp-dump.js" <<'EOF'
console.log('=== 待寫題目 ===');
console.log('#1 假題目一\n  A) 甲 B) 乙 C) 丙 D) 丁\n  ANS=A');
console.log('#2 假題目二\n  A) 甲 B) 乙 C) 丙 D) 丁\n  ANS=B');
EOF
cat > "$R/tools/exp-mix.js" <<'EOF'
if (process.argv[2] === 'dump') {
  console.log('#1 假題目一\n  A) 甲 B) 乙 C) 丙 D) 丁\n  ANS=A');
}
EOF
cat > "$R/tools/law.py" <<'EOF'
import sys
EOF

# 假 codex：寫出 events.jsonl 並 exit 1
cat > "$T/fake-codex.sh" <<'EOF'
#!/usr/bin/env bash
cat >/dev/null || true
cat <<JSON
{"type":"thread.started","thread_id":"fake-1"}
{"type":"turn.failed","error":{"message":"${FAKE_CODEX_MSG}"}}
JSON
exit 1
EOF
chmod +x "$T/fake-codex.sh"

# 假 tg-send：原子寫入 sent
cat > "$T/fake-tgsend.sh" <<'EOF'
#!/usr/bin/env bash
flock -x "$FAKE_SENT.lock" bash -c 'cat >> "$1"; echo "---MSG-END---" >> "$1"' _ "$FAKE_SENT"
EOF
chmod +x "$T/fake-tgsend.sh"

# 假 codex-hold-ok（一律放行）
cat > "$T/fake-hold.sh" <<'EOF'
#!/usr/bin/env bash
exit 0
EOF
chmod +x "$T/fake-hold.sh"

ok() {
  local cond="$1" msg="$2"
  if eval "$cond"; then
    PASS=$((PASS+1))
    echo "✓ $msg"
  else
    echo "✗ $msg"
    echo "--- sent ---"; cat "$S/sent" 2>/dev/null || true
    echo "--- worker.log ---"; cat "$S/worker.log" 2>/dev/null || true
    exit 1
  fi
}

# 1. 直接測 exp-codex.py：events.jsonl 裡有 usage limit → stderr 直接印出、不印 traceback
S="$T/s1"; mkdir -p "$S"
cat > "$S/prompt.md" <<'EOF'
本卷：fake-115-1-f001
exp 格式硬規則：測試
不要用 Bash、測試
=== 待寫題目 ===
#1 假題目一
#2 假題目二
EOF
set +e
FAKE_CODEX_MSG="You've hit your usage limit. Please try again at 3:34 PM." \
  EXP_CODEX_CLI="$T/fake-codex.sh" \
  python3 "$ROOT/tools/exp-codex.py" "$S/prompt.md" "$S/out" >"$S/stdout" 2>"$S/stderr"
rc=$?
set -e
ok '[ "$rc" -ne 0 ] && grep -q "You'\''ve hit your usage limit" "$S/stderr" && ! grep -q "Traceback" "$S/stderr"' \
  "1. exp-codex.py 失敗時直接透出 events.jsonl 的 usage limit 原因且不被 traceback 截斷"

# 2. 6 條並發 + usage limit 假 events.jsonl → 認出「額度或連線問題」、⚠️ 只出 1 則、帶原因、不寫「查 exp-worker.log」
S="$T/s2"; mkdir -p "$S"; touch "$S/sent"
NOW0=1800000000
FAKE_CODEX_MSG="You've hit your usage limit. Please try again at 3:34 PM." \
  FAKE_SENT="$S/sent" \
  EXP_CODEX_CLI="$T/fake-codex.sh" \
  EXP_ROOT="$R" EXP_STATE="$S" EXP_TGSEND="$T/fake-tgsend.sh" \
  EXP_ENGINE=codex EXP_CODEX_LOCAL=1 EXP_PAR=6 EXP_CODEX_PAR=6 \
  EXP_CODEX_HOLD_OK="$T/fake-hold.sh" \
  EXP_STAGGER=0 EXP_QUOTA_SLEEP=0 EXP_NOW="$NOW0" \
  bash "$WORKER" --match .
cnt=$(grep -c '^⚠️' "$S/sent" || true)
skip_cnt=$(grep -c '略過重複告警（1 小時內已報：quota）' "$S/worker.log" || true)
ok '[ "$cnt" -eq 1 ] && [ "$skip_cnt" -eq 5 ] && grep -q "額度或連線問題" "$S/worker.log" && grep -q "You'\''ve hit your usage limit" "$S/sent" && ! grep -q "查 ~/.claude/exp-worker.log" "$S/sent"' \
  "2. 6 條並發撞 usage limit：認出額度問題、⚠️ 只出 1 則（其餘 5 條略過）、直接寫原因"

# 3. 同一小時內重開 6 條 → 不重複發通知（仍 1 則）
FAKE_CODEX_MSG="You've hit your usage limit. Please try again at 3:34 PM." \
  FAKE_SENT="$S/sent" \
  EXP_CODEX_CLI="$T/fake-codex.sh" \
  EXP_ROOT="$R" EXP_STATE="$S" EXP_TGSEND="$T/fake-tgsend.sh" \
  EXP_ENGINE=codex EXP_CODEX_LOCAL=1 EXP_PAR=6 EXP_CODEX_PAR=6 \
  EXP_CODEX_HOLD_OK="$T/fake-hold.sh" \
  EXP_STAGGER=0 EXP_QUOTA_SLEEP=0 EXP_NOW=$(( NOW0 + 1800 )) \
  bash "$WORKER" --match .
cnt=$(grep -c '^⚠️' "$S/sent" || true)
ok '[ "$cnt" -eq 1 ] && grep -q "略過重複告警（1 小時內已報：quota）" "$S/worker.log"' \
  "3. 同原因 1 小時內重開 6 條：⚠️ 維持 1 則不洗版"

# 4. 超過 1 小時後再撞同一原因 → 允許發第 2 則
FAKE_CODEX_MSG="You've hit your usage limit. Please try again at 3:34 PM." \
  FAKE_SENT="$S/sent" \
  EXP_CODEX_CLI="$T/fake-codex.sh" \
  EXP_ROOT="$R" EXP_STATE="$S" EXP_TGSEND="$T/fake-tgsend.sh" \
  EXP_ENGINE=codex EXP_CODEX_LOCAL=1 EXP_PAR=6 EXP_CODEX_PAR=6 \
  EXP_CODEX_HOLD_OK="$T/fake-hold.sh" \
  EXP_STAGGER=0 EXP_QUOTA_SLEEP=0 EXP_NOW=$(( NOW0 + 3601 )) \
  bash "$WORKER" --match .
cnt=$(grep -c '^⚠️' "$S/sent" || true)
ok '[ "$cnt" -eq 2 ]' \
  "4. 超過 1 小時後同原因：允許發出第 2 則"

# 5. 非額度錯誤（nopatch 路徑）6 條並發 → ⚠️ 只出 1 則且帶出真實原因
S="$T/s5"; mkdir -p "$S"; touch "$S/sent"
FAKE_CODEX_MSG="synthetic backend boom: network reset by peer" \
  FAKE_SENT="$S/sent" \
  EXP_CODEX_CLI="$T/fake-codex.sh" \
  EXP_ROOT="$R" EXP_STATE="$S" EXP_TGSEND="$T/fake-tgsend.sh" \
  EXP_ENGINE=codex EXP_CODEX_LOCAL=1 EXP_PAR=6 EXP_CODEX_PAR=6 \
  EXP_CODEX_HOLD_OK="$T/fake-hold.sh" \
  EXP_STAGGER=0 EXP_QUOTA_SLEEP=0 EXP_SHELF=99 EXP_NOW="$NOW0" \
  bash "$WORKER" --match .
cnt=$(grep -c '^⚠️' "$S/sent" || true)
skip_cnt=$(grep -c '略過重複告警（1 小時內已報：nopatch）' "$S/worker.log" || true)
ok '[ "$cnt" -eq 1 ] && [ "$skip_cnt" -eq 5 ] && grep -q "synthetic backend boom: network reset by peer" "$S/sent" && ! grep -q "查 ~/.claude/exp-worker.log" "$S/sent"' \
  "5. 6 條並發非額度錯誤（nopatch）：⚠️ 只出 1 則（其餘 5 條略過）且帶出真實原因"

# 6. 同一卷 6 小時內失敗 3 次 → 擱置：不再叫模型、不寫「已無待寫卷」；過了 6 小時恢復
S="$T/s6"; mkdir -p "$S"; touch "$S/sent"
for i in 1 2 3 4 5 6; do for k in 1 2 3; do echo "$(date +%s) fake-115-1-f00$i"; done; done > "$S/failed.ts"
one() { FAKE_CODEX_MSG="boom" FAKE_SENT="$S/sent" EXP_CODEX_CLI="$T/fake-codex.sh" \
  EXP_ROOT="$R" EXP_STATE="$S" EXP_TGSEND="$T/fake-tgsend.sh" EXP_ENGINE=codex EXP_CODEX_LOCAL=1 EXP_PAR=1 \
  EXP_CODEX_HOLD_OK="$T/fake-hold.sh" EXP_STAGGER=0 EXP_QUOTA_SLEEP=0 EXP_NOW="$NOW0" bash "$WORKER" --match .; }
one
ok '! grep -q "模型沒寫" "$S/worker.log" && grep -q "只剩擱置中的卷" "$S/worker.log" && ! grep -q "已無待寫卷" "$S/worker.log" "$S/sent"' \
  "6. 6 小時內失敗 3 次的卷先擱置，不再叫模型"
sed -i "s/^[0-9]*/$(( $(date +%s) - 21700 ))/" "$S/failed.ts"; one
ok 'grep -q "模型沒寫" "$S/worker.log"' "7. 擱置滿 6 小時恢復"

# 8. codex 當班預設只有 3 條在寫，其餘待命；寫的都收工後待命的也要收工（12/30：待命的不收工，整批永遠不算做完）
S="$T/s8"; mkdir -p "$S"; touch "$S/sent"
FAKE_CODEX_MSG="boom" FAKE_SENT="$S/sent" EXP_CODEX_CLI="$T/fake-codex.sh" \
  EXP_ROOT="$R" EXP_STATE="$S" EXP_TGSEND="$T/fake-tgsend.sh" EXP_ENGINE=codex EXP_CODEX_LOCAL=1 EXP_PAR=5 \
  EXP_CODEX_HOLD_OK="$T/fake-hold.sh" EXP_STAGGER=0 EXP_QUOTA_SLEEP=0 EXP_WAIT_SEC=1 EXP_NOW="$NOW0" \
  timeout 60 bash "$WORKER" --match . || true
ok '[ "$(grep -c "待命$" "$S/worker.log")" -eq 2 ] && [ "$(grep -c "待命的這條收工" "$S/worker.log")" -eq 2 ] && grep -q "全部收工（5 條）" "$S/worker.log"' \
  "8. codex 當班只開 3 條，其餘待命；寫的收工後待命的跟著收工"

echo "exp-worker-warn 測試全過（${PASS} 項）"
