#!/usr/bin/env bash
# cf-deploy.sh — 把網站部署到 Cloudflare Pages（專案 kaohero），題目圖片同步到 R2（2026-10-04 從 GitHub Pages 搬過來）
#
# 為什麼搬：GitHub Pages 整站上限 1GB，10/04 已用 733MB。Cloudflare Pages 沒有總量上限，但一次部署最多 2 萬個檔，
# 所以 img/q/ 的 5 千多張題圖放 R2（bucket kaohero-img，網址 https://img.kaohero.com/q/…），前端由 js/config.js 的 IMG_BASE 換址。
#
# 用法：bash tools/cf-deploy.sh [--force]     （cf-deploy.timer 每 10 分跑一次；HEAD 沒變就什麼都不做）
# 憑證：~/.config/cloudflare/kaohero.env 的 CF_PAGES_TOKEN、CF_ACCOUNT_ID（不進 git）
set -uo pipefail
cd "$(dirname "$0")/.."
set -a; . "$HOME/.config/cloudflare/kaohero.env"; set +a
export CLOUDFLARE_API_TOKEN="$CF_PAGES_TOKEN" CLOUDFLARE_ACCOUNT_ID="$CF_ACCOUNT_ID"
PROJECT=kaohero
BUCKET=kaohero-img
STAGE="$HOME/.cache/kaohero-deploy"
STATE="$HOME/.cache/kaohero-deploy.head"
R2DONE="$HOME/.cache/kaohero-r2.list"      # 已上傳到 R2 的檔名清單
LOG="$HOME/.claude/cf-deploy.log"
log() { echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" >> "$LOG"; }

exec 9> "$HOME/.cache/kaohero-deploy.lock"
# CF_WAIT=1：別人正在部署就等它做完（最多 20 分）再部署，不要直接跳過（daily-release 用；
# 2026-11-06 07:00 timer 的部署佔著鎖，daily-release 那次直接退出，新卷晚 10 分上線、IndexNow 先送了 404 的網址）
if [ -n "${CF_WAIT:-}" ]; then flock -w 1200 9 || { log "🔴 等部署鎖 20 分還拿不到"; exit 1; }
else flock -n 9 || exit 0; fi

HEAD=$(git rev-parse HEAD)
[ "${1:-}" != "--force" ] && [ -f "$STATE" ] && [ "$(cat "$STATE")" = "$HEAD" ] && exit 0

# 1) 新的題圖先上 R2（前端指過去之前圖要先在）
filters=$(mktemp -d) || exit 1
trap 'rm -rf "$filters"' EXIT
node tools/release-hidden-assets.js "$filters/pages" "$filters/images" || exit 1
touch "$R2DONE"
NEW=$(LC_ALL=C comm -23 <(ls img/q | LC_ALL=C sort) <(LC_ALL=C sort -u "$R2DONE" "$filters/images"))
if [ -n "$NEW" ]; then
  # 金鑰經檔案描述子給 curl，不放命令列參數（ps、systemctl status 會整串印出來）
  # 3 張同時傳：一張約 0.8 秒，再多會撞 Cloudflare API 每 5 分 1,200 次的上限（整批 429）
  put() {
    local code
    code=$(curl -s -m 60 -o /dev/null -w '%{http_code}' -X PUT \
      -H @<(printf 'Authorization: Bearer %s' "$CF_PAGES_TOKEN") -H "Content-Type: image/webp" -H "Cache-Control: public, max-age=31536000, immutable" \
      --data-binary @"img/q/$1" \
      "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/r2/buckets/$BUCKET/objects/q/$1")
    if [ "$code" = 200 ]; then echo "$1" >> "$R2DONE"; echo ok; else echo "bad $code"; fi
  }
  export -f put; export BUCKET R2DONE
  res=$(printf '%s\n' "$NEW" | xargs -d '\n' -P 3 -I{} bash -c 'put "$1"' _ {})
  n=$(grep -c '^ok' <<< "$res"); fail=$(grep -c '^bad' <<< "$res")
  log "R2 上傳 $n 張、失敗 $fail 張"
  [ $fail -gt 0 ] && exit 1
fi

# 2) 只放網站要用的檔（工具、文件、測試、題圖都不上 Pages）
mkdir -p "$STAGE"
# --delete-excluded：暫存區曾留下 1,654 份待上架題本，線上抓得到、檔數也算重（2026-12-19 夜檢）
rsync -a --delete --delete-excluded --exclude-from="$filters/pages" \
  --exclude .git --exclude tools --exclude docs --exclude test --exclude 'img/q' \
  --exclude '*.md' --exclude CNAME --exclude node_modules --exclude .wrangler --exclude .gitignore \
  ./ "$STAGE/"
files=$(find "$STAGE" -type f | wc -l)
if [ "$files" -ge 19500 ]; then log "🔴 檔案數 $files 逼近 Pages 2 萬上限，停止部署"; exit 1; fi
# 17,000 檔就先通知（2026-12-11 夜檢 K5 定 18,000；12-19 夜檢降到 17,000，留時間搬題庫 .js 去 R2）
if [ "$files" -ge 17000 ] && [ ! -f "$HOME/.cache/kaohero-files-warned" ]; then
  log "⚠ 檔案數 $files，離 Pages 2 萬上限不遠，該把題庫 .js 之類的搬去 R2"
  touch "$HOME/.cache/kaohero-files-warned"
  "$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh" kaohero <<< "⚠ 部署檔數 $files（上限 2 萬，19,500 就停止部署）。該把題庫 .js 搬到 R2 了。" >/dev/null 2>&1
fi

# 3) 部署（wrangler 只上傳內容有變的檔）
# Cloudflare 收件常回 502／520／524（2026-12-27 一早 4 次，補跑就過）：同一次最多試 3 回，傳過的檔不會重傳
for try in 1 2 3; do
  out=$(npx --yes wrangler@4 pages deploy "$STAGE" --project-name "$PROJECT" --branch main \
    --commit-hash "$HEAD" --commit-message "$(git log -1 --format=%s | head -c 200)" --commit-dirty=true 2>&1)
  rc=$?
  [ $rc -eq 0 ] && break
  [ $try -lt 3 ] && { log "⚠ 第 $try 次部署失敗，${CF_RETRY_SLEEP:-45} 秒後重試"; sleep "${CF_RETRY_SLEEP:-45}"; }
done
if [ $rc -eq 0 ]; then
  echo "$HEAD" > "$STATE"
  log "部署 ${HEAD:0:9}（$files 檔）"
  r=$(bash tools/indexnow-queue.sh "$HEAD" 2>&1); [ -z "$r" ] || log "$r"   # 手改的頁上線後才送 IndexNow
else
  log "🔴 部署失敗 rc=$rc：$(echo "$out" | tail -3 | tr '\n' ' ')"
  exit 1
fi
