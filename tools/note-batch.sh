#!/usr/bin/env bash
# 停用中（2026-11-10 起）。要重開先改成讀當班引擎（2026-12-07 Tony TG 4774：線誰當班批次就誰寫）。
echo "這支停用中：選擇題用 exp-worker，其他由線本體寫。" >&2
exit 2
# note-batch.sh — 分批寫「勘誤提醒」（q.note）：官方答案與現行法衝突、或修法後答案不唯一的題。
#
# 用法：tools/note-batch.sh [每批題數，預設 25] [批數上限，0=全部]
# 流程：note-targets.js 倒題目 → claude -p 寫 notes.json → set-note.js 驗格式並寫進題庫
#       → build-index.js → test.js → commit。每批一個全新 session（同 exp-worker 的理由：不重送前面幾批）。
# 紀錄：~/.claude/note-batch.log（每批一行）
# 停止：touch ~/.claude/note-batch.stop
set -u
ROOT="$HOME/TelegramClaude/kaoguhero"
CLAUDE="$HOME/TelegramClaude/claude-shared/tools/claude-credit.sh"   # 帶 CLAUDE_CREDIT=off＝只走訂閱、帳本照記；內部仍走 ~/bin/claude shim，不搶 kaohero 線的 bot
export CLAUDE_CREDIT_TAG=kaohero-note-batch
export CLAUDE_CREDIT=off   # 2026-11-08 Tony TG 3836／3837（shared.md §11）：人工啟動的大批次一律訂閱，不碰 API 贈額、不自動改走 OpenAI
MODEL="${NOTE_MODEL:-claude-opus-5-6}"
SIZE="${1:-25}"; MAXB="${2:-0}"
LOG="$HOME/.claude/note-batch.log"
STOP="$HOME/.claude/note-batch.stop"
T="${XDG_RUNTIME_DIR:-/tmp}/note-batch.$$"; mkdir -p "$T"
trap 'rm -rf "$T"' EXIT
export PATH="$HOME/bin:$HOME/.npm-global/bin:/usr/local/bin:/usr/bin:/bin"
export DISABLE_AUTOUPDATER=1
unset TELEGRAM_STATE_DIR
# 2026-12-09 停用：set-note.js 要求每題附 ref 與查證日 checked，這支叫的模型不能查條文，填不出真的查證日。勘誤由線本體逐題查了再寫
echo 'note-batch 停用中：勘誤要逐題查過條文再寫，見 tools/set-note.js' >&2; exit 1
cd "$ROOT" || exit 1
now() { TZ=Asia/Taipei date '+%m/%d %H:%M'; }

b=0
while :; do
  [ -e "$STOP" ] && { echo "$(now) 收到停止記號" | tee -a "$LOG"; rm -f "$STOP"; break; }
  # 每一輪都重新挑（寫進去的題會自動從候選消失，所以固定取最前面 SIZE 題）
  node tools/note-targets.js --limit "$SIZE" --out "$T/q.txt" > "$T/cnt.txt" 2>&1 || break
  # note-targets.js 印的是「N 題（全部 M）→ 檔案」，括號是全形，別用半形 ) 去抓（會抓不到）
  left=$(sed -n 's/.*全部 \([0-9]*\)[）)].*/\1/p' "$T/cnt.txt")
  grep -q '^0 題' "$T/cnt.txt" && { echo "$(now) 已無待寫的勘誤題" | tee -a "$LOG"; break; }
  b=$((b+1)); t0=$(date +%s)
  rm -f "$T/notes.json"
  sed -e "s|__OUT__|$T/notes.json|g" tools/note-prompt.md \
    | sed -e "/__QUESTIONS__/{r $T/q.txt" -e 'd}' > "$T/prompt.md"
  timeout 2400 "$CLAUDE" -p --model "$MODEL" --allowedTools "Read,Write" --dangerously-skip-permissions \
    --no-session-persistence --disable-slash-commands --output-format json \
    < "$T/prompt.md" > "$T/out.json" 2>> "$T/err.txt"
  rc=$?
  if [ $rc -ne 0 ] || [ ! -s "$T/notes.json" ]; then
    echo "$(now) 第 $b 批失敗（rc=$rc）$(tail -c 200 "$T/err.txt" 2>/dev/null)" | tee -a "$LOG"; break
  fi
  if ! node tools/set-note.js "$T/notes.json" --write >> "$T/set.txt" 2>&1; then
    echo "$(now) 第 $b 批格式退回：$(tail -3 "$T/set.txt")" | tee -a "$LOG"; break
  fi
  got=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$T/notes.json','utf8')).length)")
  node tools/build-index.js --write > /dev/null && node test/test.js > "$T/test.txt" 2>&1 || {
    echo "$(now) 第 $b 批 test 沒過，停手：$(tail -3 "$T/test.txt")" | tee -a "$LOG"; break; }
  git add js/data/exam js/data/exams.js js/data/noexp.js index.html llms.txt tools/exp-skips.json >/dev/null 2>&1
  git commit -q -m "勘誤提醒 +${got} 題（官方答案與現行法規衝突的題）" >/dev/null 2>&1
  echo "$(now) 第 $b 批：寫 $got 題，剩 ${left:-?} 題候選，$(( $(date +%s) - t0 ))s" | tee -a "$LOG"
  # 剩下的候選模型判斷不該寫（多半是轉檔毀損、不是法規衝突）→ 同一批會一直被挑到、一直寫 0。
  # 2026-09-24 就這樣空轉 180 批（約 9 小時 Claude 額度）才被發現，所以寫 0 就收工。
  [ "$got" -eq 0 ] && { echo "$(now) 本批寫 0 題：剩下 ${left:-?} 題模型都判定不寫，收工" | tee -a "$LOG"; break; }
  [ "$MAXB" -gt 0 ] && [ "$b" -ge "$MAXB" ] && break
done
git push -q 2>/dev/null || true
