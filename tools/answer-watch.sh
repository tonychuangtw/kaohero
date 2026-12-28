#!/usr/bin/env bash
# answer-watch.sh — 考後答案頁自動上架（推廣企劃 H4；kaohero-answer-watch.timer 每小時叫，純腳本 0 token）
#   tools/answers/watch.json 的 from～to 之外直接結束。考選部有新答案或更正 → 重產靜態頁 → 測試 → commit、push → 部署 → 核對線上答案 → IndexNow → 頻道回報。
#   失敗不留半套：測試或存檔沒過就退回，下一小時重來；同一種錯誤一天只報一次。紀錄 ~/.claude/answer-watch.log
#   用法：tools/answer-watch.sh [--dry]   --dry 只印今天會查哪幾次考試
set -u
export PATH="$HOME/.npm-global/bin:$HOME/bin:$HOME/.local/bin:$PATH"
cd "$(dirname "$0")/.." || exit 1
[ -f tools/answer-fetch.py ] && [ -d .git ] || { echo "不在 kaohero repo"; exit 1; }
LOG="${ANSWER_LOG:-$HOME/.claude/answer-watch.log}"; CACHE="${ANSWER_CACHE:-$HOME/.cache}"
TG="${ANSWER_TGSEND:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh}"
SITE=https://kaohero.com; DAY=$(TZ=Asia/Taipei date +%F)
log() { echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" >> "$LOG"; }
say() { log "$*"; printf '%s\n' "$*" | bash "$TG" kaohero >> "$LOG" 2>&1 || log "送訊失敗"; }
sayonce() { local m="$CACHE/kaohero-answer-$DAY-$1"; shift; [ -f "$m" ] && { log "（今天報過）$*"; return; }; touch "$m"; say "$@"; }

ACTIVE=$(node -e "const w=require('./tools/answers/watch.json');console.log(Object.keys(w).filter(k=>k[0]!=='_'&&w[k].from&&w[k].from<='$DAY'&&'$DAY'<=w[k].to).join(' '))")
[ "${1:-}" = --dry ] && { echo "今天（$DAY）會查：${ACTIVE:-沒有}"; exit 0; }
# 上架後要核對線上真的是新答案：部署失敗時舊頁一樣回 200，只看狀態碼會誤報「已更新」（2026-12-17 夜檢）
# 待核對清單 PEND 一行一筆「<id><TAB>說明」；對上才送 IndexNow、通知並劃掉，沒對上就留著，下一小時先重驗
PEND="$CACHE/kaohero-answer-pending"
grid() { grep -o '<ol class="ag".*</ol>' | md5sum; }
live() { local want got; want=$(grid < "answer/$1/index.html")
  got=$(curl -s -f -m 20 "$SITE/answer/$1/?r=$(date +%s)") || return 1; [ "$(grid <<< "$got")" = "$want" ]; }
verify() {   # $1＝最多試幾次，每次隔 ANSWER_WAIT 秒
  [ -s "$PEND" ] || return 0
  local ok="" wait="" id k u ex
  for id in $(cut -f1 "$PEND" | sort -u); do
    for ((k = 1; k <= $1; k++)); do live "$id" && break; [ "$k" -lt "$1" ] && sleep "${ANSWER_WAIT:-20}"; done
    if [ "$k" -le "$1" ]; then ok="$ok $id"; else wait="$wait $id"; fi
  done
  for id in $ok; do
    u="/answer/$id/"
    # 考試頁照 watch.json 的 exam 帶，不寫死藥師（2026-12-28 夜檢 seo 3）
    ex=$(node -p 'require("./tools/answers/watch.json")[process.argv[1]].exam||""' "$id" 2>/dev/null)
    node tools/indexnow-ping.mjs "$u" ${ex:+/exam/$ex/} >> "$LOG" 2>&1 || log "IndexNow 失敗"
    say "📝 考後答案頁已更新：
$(awk -F'\t' -v i="$id" '$1==i{print $1"："$2}' "$PEND")
$SITE$u"
    awk -F'\t' -v i="$id" '$1!=i' "$PEND" > "$PEND.tmp"; mv "$PEND.tmp" "$PEND"
  done
  [ -z "$wait" ] || { sayonce live "🔴 考後答案頁：新答案已存檔，但線上還是舊的（$wait）。部署每 10 分鐘會自動重試，下一小時再核對，對上了會通知。"; return 1; }
}
[ -n "$ACTIVE" ] || [ -s "$PEND" ] || exit 0

verify 1
[ -n "$ACTIVE" ] || exit 0
exec 8> "$CACHE/kaohero-exp-commit.lock"
flock -w 900 8 || { sayonce lock "🔴 考後答案頁：等題庫的鎖 15 分鐘拿不到，下一小時再試。"; exit 1; }
# 產頁是全量重產，別的頁也可能跟著變：提交、退回都要涵蓋它會寫的全部路徑，漏掉就留下髒檔、下一小時停查（2026-12-26 夜檢）
P=(tools/answers answer exam mock sitemap.xml index.html llms.txt)
DIRTY=$(git status --porcelain -- js/data "${P[@]}" | head -3)
[ -z "$DIRTY" ] || { sayonce dirty "🔴 考後答案頁：有沒提交的檔，這次沒查。先提交或退回：
$DIRTY"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
NEWS=$(timeout 600 python3 tools/answer-fetch.py 2> "$T/err"); RC=$?
[ $RC = 0 ] || sayonce fetch "🔴 考後答案頁：查考選部答案有問題，下一小時會再試。$(tail -3 "$T/err")"
back() { git reset -q -- "${P[@]}"; git checkout -q -- "${P[@]}"; git clean -fdq -- tools/answers answer exam mock; }
[ -n "$NEWS" ] || { back; log "沒有新答案"; exit $RC; }
if ! node tools/build-pages.js --write > "$T/out" 2>&1 || ! node test/test.js > "$T/out" 2>&1; then
  back; sayonce test "🔴 考後答案頁：考選部有新答案，但產頁或測試沒過，已退回，要人看。$(tail -3 "$T/out")"; exit 1
fi
if ! { bash tools/gadd.sh "${P[@]}" && git commit -q -m "考後答案頁：$(sed 's/\t/ /' <<< "$NEWS" | paste -sd' ')"; } > "$T/out" 2>&1; then
  back; sayonce commit "🔴 考後答案頁：存檔失敗，已退回，下一小時再試。$(tail -2 "$T/out")"; exit 1
fi
git push -q >> "$LOG" 2>&1 || { git pull -q --rebase --autostash && git push -q; } >> "$LOG" 2>&1 || log "push 失敗，下次一起推"
printf '%s\n' "$NEWS" >> "$PEND"
exec 8>&-
CF_WAIT=1 bash tools/cf-deploy.sh >> "$LOG" 2>&1 || log "部署失敗，每 10 分鐘會自動重試"
verify 4 || RC=1
exit $RC
