#!/usr/bin/env bash
# answer-watch.sh — 考後答案頁自動上架（推廣企劃 H4；kaohero-answer-watch.timer 每小時叫，純腳本 0 token）
#   tools/answers/watch.json 的 from～to 之外直接結束。考選部有新答案或更正 → 重產靜態頁 → 測試 → commit、push → 部署 → IndexNow → 頻道回報。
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
[ -n "$ACTIVE" ] || exit 0

exec 8> "$CACHE/kaohero-exp-commit.lock"
flock -w 900 8 || { sayonce lock "🔴 考後答案頁：等題庫的鎖 15 分鐘拿不到，下一小時再試。"; exit 1; }
P=(tools/answers answer exam/pharm sitemap.xml)
DIRTY=$(git status --porcelain -- js/data exam mock answer tools/answers sitemap.xml index.html llms.txt | head -3)
[ -z "$DIRTY" ] || { sayonce dirty "🔴 考後答案頁：有沒提交的檔，這次沒查。先提交或退回：
$DIRTY"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
NEWS=$(timeout 600 python3 tools/answer-fetch.py 2> "$T/err"); RC=$?
[ $RC = 0 ] || sayonce fetch "🔴 考後答案頁：查考選部答案有問題，下一小時會再試。$(tail -3 "$T/err")"
back() { git reset -q -- "${P[@]}"; git checkout -q -- "${P[@]}"; git clean -fdq -- tools/answers answer; }
[ -n "$NEWS" ] || { back; log "沒有新答案"; exit $RC; }
if ! node tools/build-pages.js --write > "$T/out" 2>&1 || ! node test/test.js > "$T/out" 2>&1; then
  back; sayonce test "🔴 考後答案頁：考選部有新答案，但產頁或測試沒過，已退回，要人看。$(tail -3 "$T/out")"; exit 1
fi
if ! { git add "${P[@]}" && git commit -q -m "考後答案頁：$(sed 's/\t/ /' <<< "$NEWS" | paste -sd' ')"; } > "$T/out" 2>&1; then
  back; sayonce commit "🔴 考後答案頁：存檔失敗，已退回，下一小時再試。$(tail -2 "$T/out")"; exit 1
fi
git push -q >> "$LOG" 2>&1 || { git pull -q --rebase --autostash && git push -q; } >> "$LOG" 2>&1 || log "push 失敗，下次一起推"
exec 8>&-
CF_WAIT=1 bash tools/cf-deploy.sh >> "$LOG" 2>&1 || log "部署失敗，每 10 分鐘會自動重試"
URLS=$(cut -f1 <<< "$NEWS" | sort -u | sed 's#.*#/answer/&/#'); BAD=""
for u in $URLS; do [ "$(curl -s -m 20 -o /dev/null -w '%{http_code}' "$SITE$u?r=$$")" = 200 ] || BAD="$BAD $u"; done
node tools/indexnow-ping.mjs $URLS /exam/pharm/ >> "$LOG" 2>&1 || log "IndexNow 失敗"
say "📝 考後答案頁已更新：
$(sed 's/\t/：/' <<< "$NEWS")
$(sed "s#^#$SITE#" <<< "$URLS")${BAD:+
⚠️ 網頁還打不開：$BAD，部署每 10 分鐘會自動重試}"
exit $RC
