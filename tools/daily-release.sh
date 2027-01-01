#!/usr/bin/env bash
# daily-release.sh — 每日小更新（2026-11-05 Tony：「想一個可以每天更新一點的…每天更新一點點這樣保持網站有更新」）
#
# 每天台北 07:00 由 daily-release.timer 跑，純腳本、不花 AI 額度：
#   1) 待上架區 tools/release-queue.json 接下來的組詳解寫完了 → 放出來：build-index、test、build-pages（全量，日期沒變的頁不重寫）、
#      commit、push、部署、確認新卷網址打得開、IndexNow 送新網址，在本線頻道回報
#      還沒寫完 → 今天不放，回報差幾題；queue 空了 → 回報一次「待上架區空了，該備下一種考試」
#   2) moex-watch.py：考選部出了本站已收考試的新考期 → 詢問 Tony，明確同意後才轉檔上架
#   3) corr-watch.py：剛收的考試（tools/corr-watch.json）每天補抓更正答案，抓到就跟題庫核對、叫本線查證
#   4) note-ref.py：勘誤提醒 q.ref 的條號逐條對全國法規資料庫，對不上就通知（條號掰錯等於教錯）
# 一天放 PER_DAY 組（2026-12-07 Tony #FTVG「每天2組」），順序照 release-order.js，一次部署。
# 被擋的組（沒寫完、修法未核、抽驗沒簽）跳過、放後面能放的，通知裡講並叫線（2026-12-28 夜檢）；讀不到抽驗紀錄才全停
#
# 失敗一定要報（2026-12-08）：以前 commit、push、部署失敗都只寫 log，照樣回報「上架」。現在：
#   測試沒過 → 退回，只放第一組再試一次；還是沒過就今天不放
#   commit 失敗 → 退回、🔴；push 重試 3 次，還失敗就在通知加註
#   新卷網址沒有全部回 200 → 🔴，不報「🆕」、不送 IndexNow
#   第 1 段不管成不成，第 2 段都會跑
# ⚠ 鎖的順序跟 exp-worker.sh 一樣：先 kaohero-exp-commit.lock 再 kaohero-release.lock，反過來會互等
# 用法：bash tools/daily-release.sh [--dry]      紀錄 ~/.claude/daily-release.log
# 測試：bash test/release-test.sh（在複製的 repo 裡用假的部署、假的送訊跑失敗情境）
set -uo pipefail
# 先複製一份再跑（2026-12-27）：bash 邊跑邊讀檔，等部署鎖的那幾十分鐘裡有人改了這支，後半段會讀到錯位的內容
if [ -z "${DR_ROOT:-}" ]; then
  DR_SELF=$(mktemp) && cp "$0" "$DR_SELF" || exit 1
  DR_ROOT="$(cd "$(dirname "$0")/.." && pwd)" DR_SELF="$DR_SELF" exec bash "$DR_SELF" "$@"
fi
cd "$DR_ROOT" || exit 1
LOG="${RELEASE_LOG:-$HOME/.claude/daily-release.log}"
CACHE="${RELEASE_CACHE:-$HOME/.cache}"
SITE="${RELEASE_SITE:-https://kaohero.com}"
TGS="$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions"
TG="${RELEASE_TG:-$TGS/tg-send.sh}"
WAKE="${RELEASE_WAKE:-$TGS/tg-wake-line.sh}"
WAIT="${RELEASE_WAIT:-20}"
export PER_DAY=${PER_DAY:-2}
DRY=0; [ "${1:-}" = "--dry" ] && DRY=1
log() { echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" >> "$LOG"; }
say() { log "通知：$*"; [ $DRY = 1 ] && { echo "$*"; return; }; bash "$TG" kaohero <<< "$*" >/dev/null 2>&1 || log "tg-send 失敗"; }
js() { node -pe "const x=JSON.parse(process.argv[1]);$1" "$2"; }

TMP=$(mktemp -d) || exit 1
trap 'rm -rf "$TMP" "$DR_SELF"' EXIT
export -n DR_ROOT DR_SELF      # 不傳給子程序（測試裡會再叫一次這支）

# 把這次的改動全部退回（佇列檔用開工前的備份，其餘是產生的檔）
undo() {
  git reset -q -- "${PATHS_GIT[@]}" 2>/dev/null
  git checkout -q -- exam mock answer sitemap.xml 2>/dev/null
  git clean -fdq exam mock answer        # 新卷頁與新考試的目錄頁，都是產生的
  cp "$TMP/queue.json" tools/release-queue.json
  node tools/build-index.js --write >> "$LOG" 2>&1
  git checkout -q -- index.html llms.txt 2>/dev/null   # build-index 會順手重算首頁數字，退回時一起還原
}

WHY='g=>"「"+g.name+"」有 "+(g.left?g.left+" 題詳解沒寫完":g.nocheck?"讀不到抽驗紀錄 check.json":g.law?g.law+" 題引的法條修過、還沒核對":g.unsigned?g.unsigned+" 卷的詳解抽驗還沒簽核":g.damaged?g.damaged+" 題轉檔毀損還沒修":g.recheck?"抽驗錯太多、還有 "+g.recheck+" 卷沒整卷複查":"是新考試、詳解還差 "+g.sample+" 題抽驗")'
# 同一組被擋第幾天（記在 kaohero-release-lawhold：組名、天數、日期），印天數。$1 一律是不帶「」的組名，
# 「全擋」與「跳過、放後面的」兩條路共用，天數才接得上（2026-12-28 夜檢）
holdday() {
  local f="$CACHE/kaohero-release-lawhold" today="${RELEASE_TODAY:-$(TZ=Asia/Taipei date +%F)}" n=1 a b c
  [ -f "$f" ] && IFS=$'\t' read -r a b c < "$f"
  if [ "${a:-}" = "$1" ]; then n=${b:-1}; [ "${c:-}" != "$today" ] && n=$((n + 1)); fi
  [ $DRY = 1 ] || printf '%s\t%s\t%s\n' "$1" "$n" "$today" > "$f"
  echo "$n"
}
# 拿出最多 $1 組、重建索引、跑測試。設定 PIDS、NAME、K、HELD
prepare() {
  PIDS=""; NAME=""; K=0; HELD=""; HELDN=""; HELDP=""
  local out
  while [ $K -lt "$1" ]; do
    out=$(node tools/release-next.js --pop)
    if [ "$(js '!!x.popped' "$out")" != true ]; then
      if [ $K -gt 0 ]; then   # 後面沒有能放的了
        HELD=$(js '!x.name?"":[x].map('"$WHY"').join("；")' "$out"); HELDN=$(js 'x.name||""' "$out"); HELDP=$(js '(x.pids||[]).join(" ")' "$out")
      fi
      break
    fi
    HELDN=$(js '(x.skipped[0]||{}).name||""' "$out"); HELDP=$(js 'x.skipped.flatMap(g=>g.pids||[]).join(" ")' "$out")
    HELD=$(js 'x.skipped.map('"$WHY"').join("；")' "$out")   # 被跳過的組與原因：上架通知要講、也要叫線
    PIDS="$PIDS $(js 'x.pids.join(" ")' "$out")"
    NAME="${NAME:+$NAME＋}$(js 'x.name' "$out")"
    K=$((K + 1))
  done
  [ $K -gt 0 ] || { echo "佇列拿不出東西" > "$TMP/test.txt"; return 1; }
  # 新卷先產靜態頁再測：build-index 會把新卷的「詳解待複核」寫進 noexp.js，test.js 逐卷比對靜態頁，沒頁就擋下（2026-12-13 夜檢）
  node tools/build-index.js --write >> "$LOG" 2>&1 \
    && node tools/build-pages.js --write --only "$(echo $PIDS | tr ' ' ',')" >> "$LOG" 2>&1 \
    && node test/test.js > "$TMP/test.txt" 2>&1
}

release() {
  local st queued name left note="" err ok i p bad n nq blank law rem paths up nt
  PATHS_GIT=(tools/release-queue.json js/data/exams.js js/data/noexp.js exam mock answer sitemap.xml index.html llms.txt)
  # 準備區裡詳解已經寫完、沒有 hold 的組先移進佇列（2027-01-01 夜檢：以前只有 worker 會叫，手補完的組一直留在準備區）
  if [ $DRY = 0 ] && paths=$(node tools/release-next.js --promote-ready 2>> "$LOG") && [ -n "$paths" ] && ! git diff --quiet -- tools/release-queue.json; then
    log "詳解寫完、移進佇列：$paths"
    # 沒提交成功就還原，不留未提交的佇列檔；提交了就馬上推，當天沒放任何一組也不會只留在本機（2027-01-02 夜檢）
    if git add tools/release-queue.json && git commit -q -m "待上架：$paths 詳解寫完，移進佇列" -- tools/release-queue.json >> "$LOG" 2>&1; then
      git push -q >> "$LOG" 2>&1 || { git pull -q --rebase --autostash >> "$LOG" 2>&1 || git rebase --abort 2>/dev/null; git push -q >> "$LOG" 2>&1; } \
        || say "🔴 每日小更新：$paths 已移進佇列，但推不上 GitHub，先留在本機；本線會查。"
    else
      git reset -q -- tools/release-queue.json; git checkout -q -- tools/release-queue.json
      say "🔴 每日小更新：$paths 詳解寫完要移進佇列，提交失敗，已還原；本線會查。"
    fi
  fi
  st=$(node tools/release-next.js) || { say "🔴 每日小更新：讀不到待上架佇列，今天沒放。"; return 1; }
  queued=$(js 'x.queued' "$st")
  if [ "$queued" = 0 ]; then
    if [ ! -f "$CACHE/kaohero-release-empty" ]; then
      say "📦 每日小更新：待上架區空了，今天沒有新卷可放。之後考選部出新考期會另外通知；要再收新的考試，跟我說考哪一種。"
      [ $DRY = 1 ] || touch "$CACHE/kaohero-release-empty"
    fi
    log "queue 空"; return 0
  fi
  rm -f "$CACHE/kaohero-release-empty"
  name=$(js 'x.name' "$st")
  if [ "$(js 'x.ready' "$st")" != true ]; then
    left=$(js 'x.left' "$st")
    if [ "$left" = 0 ] && [ "$(js '!!x.nocheck' "$st")" = true ]; then   # 抽驗紀錄讀不到就停放（2026-12-24 夜檢）
      say "🔴 每日小更新：今天沒放。讀不到詳解抽驗紀錄（check.json），不知道「$name」抽驗過沒有，先停放；已叫本線處理，修好隔天早上 7 點自動上架。"
      [ $DRY = 1 ] || bash "$WAKE" kaohero --say "系統派工（daily-release）：讀不到 ~/.cache/kaohero/review/check.json（不見或壞掉），待上架下一組「$name」先停放。查檔案為什麼不見、把抽驗紀錄補回來（簽核結果在 PROGRESS.md 與 git log 的「抽驗第 N 份」），node tools/release-next.js 印 ready:true 就好；不要為了放行寫一份空的。" >/dev/null 2>&1 || log "叫線失敗"
      return 0
    fi
    if [ "$left" = 0 ] && [ "$(js '(x.law||0)+(x.unsigned||0)' "$st")" = 0 ]; then   # 壞題沒修、新考試沒抽驗、抽驗不過沒複查（2026-12-29 夜檢）
      local why; why=$(js "($WHY)(x)" "$st")
      say "⏸ 每日小更新：今天沒放。下一組$why，已叫本線處理，處理完隔天早上 7 點自動上架。"
      [ $DRY = 1 ] || bash "$WAKE" kaohero --say "系統派工（daily-release）：待上架下一組$why，今天沒上架。壞題：exp-skips.json 裡 kind=damaged 的題對原卷 PDF 修好、放回寫詳解；新考試抽驗：python3 tools/exp-review.py check pre 題號.json 開單、逐題對出處後簽；沒整卷複查：python3 tools/exp-review.py review --pids 那幾卷 --apply。node tools/release-next.js 印 ready:true 就好，本線頻道回報。" >/dev/null 2>&1 || log "叫線失敗"
      return 0
    fi
    if [ "$left" = 0 ] && [ "$(js 'x.law||0' "$st")" = 0 ]; then   # 空白題補寫的抽驗還沒簽（2026-12-23 夜檢）
      say "⏸ 每日小更新：今天沒放。下一組「$name」有 $(js 'x.unsigned' "$st") 卷的補寫詳解還沒抽驗簽核，已叫本線處理，簽完隔天早上 7 點自動上架。"
      [ $DRY = 1 ] || bash "$WAKE" kaohero --say "系統派工（daily-release）：待上架下一組「$name」有補寫的空白題還沒抽驗，今天沒上架。跑 python3 tools/exp-review.py check 看沒簽的單，逐題對原文後簽核；還沒湊滿開單的跑 python3 tools/exp-review.py check open 先開單。" >/dev/null 2>&1 || log "叫線失敗"
      return 0
    fi
    if [ "$left" = 0 ]; then   # 詳解寫完但有修法命中題沒核（release-next 的 law，2026-12-19 夜檢）
      # 線改成 blocked 時不會自己醒來核，所以順延就叫線；同一組連 2 天順延改報 🔴（2026-12-21 夜檢 12/20）
      local hn; hn=$(holdday "$name")
      local lawn=$(js 'x.law' "$st") lst="node tools/release-next.js --law --json $(js 'x.pids.join(" ")' "$st")" icon="⏸"
      [ "$hn" -ge 2 ] && icon="🔴"
      say "$icon 每日小更新：今天沒放$([ "$hn" -ge 2 ] && echo "（同一組已連 $hn 天）")。下一組「$name」有 $lawn 題引的法條修過、內文提到改動處，還沒核對；已叫本線核，核完（law-review.py --ok）隔天早上 7 點自動上架。名單：$lst"
      [ $DRY = 1 ] || { bash "$WAKE" kaohero --say "系統派工（daily-release）：待上架下一組「$name」有 $lawn 題引的法條修過還沒核，今天沒上架$([ "$hn" -ge 2 ] && echo "（已連 $hn 天）")。請用 $lst 看名單，python3 tools/law-review.py <pid> 逐題核，改完或確認沒問題就 law-review.py --ok，build-index、test、commit，本線頻道回報。" >/dev/null 2>&1 || log "叫線失敗"; }
      return 0
    fi
    say "⏸ 每日小更新：今天沒放。下一組「$name」還有 $left 題詳解沒寫完，寫完的隔天早上 7 點自動上架。"
    return 0
  fi
  [ $DRY = 1 ] || [ "$(js 'x.skipped.length' "$st")" != 0 ] || rm -f "$CACHE/kaohero-release-lawhold"
  [ $DRY = 1 ] && { echo "（--dry）會放：$(node tools/release-next.js --peek "$PER_DAY")"; return 0; }

  cp tools/release-queue.json "$TMP/queue.json"
  if ! prepare "$PER_DAY"; then
    err=$(grep -m3 -E '✗|[A-Za-z]*Error:' "$TMP/test.txt" | cut -c1-200); [ -n "$err" ] || err=$(tail -3 "$TMP/test.txt")   # 程式當掉時最後 3 行只有呼叫堆疊
    log "「$NAME」測試失敗：$err"
    local first="$NAME" k1=$K
    undo
    if [ "$k1" -le 1 ] || ! prepare 1; then
      [ "$k1" -le 1 ] || undo
      say "🔴 每日小更新：「$first」上架前測試沒過，已退回待上架區，今天不放。錯誤：$err"
      return 1
    fi
    note="
⚠️ 原本要一起放的「${first#"$NAME"＋}」測試沒過，已退回待上架區。錯誤：$err"
  fi
  if ! node tools/build-pages.js --write >> "$LOG" 2>&1; then
    undo; say "🔴 每日小更新：「$NAME」的網頁產生失敗，已退回待上架區，今天不放。"; return 1
  fi
  n=$(echo $PIDS | wc -w)
  nq=$(node -e "let n=0;global.window={};for(const p of process.argv.slice(1)){require('./js/data/exam/'+p+'.js');n+=window.APP_EXAM_PAPERS[p].qs.length}console.log(n)" $PIDS)
  blank=$(node tools/release-next.js --blank $PIDS)
  law=$(node tools/release-next.js --law $PIDS)

  ok=0
  for i in 1 2 3; do
    bash tools/gadd.sh "${PATHS_GIT[@]}" 2>> "$TMP/git.txt" \
      && git commit -q -m "每日小更新：上架 $NAME（$n 卷、$nq 題）" >> "$TMP/git.txt" 2>&1 && { ok=1; break; }
    sleep "$WAIT"
  done
  if [ $ok = 0 ]; then
    undo; say "🔴 每日小更新：「$NAME」存檔（git commit）失敗，已退回待上架區，今天不放。錯誤：$(tail -2 "$TMP/git.txt")"; return 1
  fi
  ok=0
  for i in 1 2 3; do
    git push -q >> "$LOG" 2>&1 && { ok=1; break; }
    sleep "$WAIT"
    git pull -q --rebase --autostash >> "$LOG" 2>&1 || git rebase --abort 2>/dev/null
  done
  [ $ok = 1 ] || note="$note
⚠️ 推到 GitHub 失敗 3 次，網站照常部署，程式碼還沒備份上去。"
  exec 8>&-      # git 的部分做完，後面的部署不用擋 worker

  CF_WAIT=1 bash tools/cf-deploy.sh >> "$LOG" 2>&1 || log "部署失敗，見 ~/.claude/cf-deploy.log"
  for i in 1 2 3 4 5; do
    bad=""
    for p in $PIDS; do
      [ "$(curl -s -m 20 -o /dev/null -w '%{http_code}' "$SITE/exam/$p/?r=$i$$")" = 200 ] \
        && [ "$(curl -s -m 20 -o /dev/null -w '%{http_code}' "$SITE/js/data/exam/$p.js?r=$i$$")" = 200 ] || bad="$bad $p"
    done
    [ -z "$bad" ] && break
    sleep "$WAIT"
  done
  rem=$(node -pe "JSON.parse(require('fs').readFileSync('tools/release-queue.json','utf8')).queue.length")
  if [ -n "$bad" ]; then
    say "🔴 每日小更新：「$NAME」已存檔，但網站上有 $(echo $bad | wc -w)／$n 卷打不開：$(echo $bad | cut -c1-200)。部署每 10 分鐘會自動重試，紀錄在 ~/.claude/cf-deploy.log。$note"
  else
    # 新卷全送，連同所屬考試頁（2026-12-27 夜檢 12/26）：noindex 只對 googlebot，Bing 與走 Bing 索引的 AI 搜尋照收，不能照 index-keep 過濾
    paths=$(node -e "global.window={};require('./js/data/exams.js');const E=new Map(window.APP_EXAMS.map(e=>[e.id,e.exam])),P=process.argv.slice(1);
      console.log([...new Set(P.map(p=>E.get(p)).filter(Boolean))].map(x=>'/exam/'+x+'/').concat(P.map(p=>'/exam/'+p+'/')).join(' '))" $PIDS)
    node tools/indexnow-ping.mjs / /exam/ /mock/ $paths >> "$LOG" 2>&1 || log "IndexNow 失敗"
    # 上架前預警（--upcoming-notes）：有內容才放進日報，出錯寫進 $LOG，不再 2>/dev/null 吞掉（12/12 夜檢）
    up=$(node tools/release-next.js --upcoming-notes 2>> "$LOG") || { log "release-next --upcoming-notes 失敗（rc=$?），日報少了上架前預警那行"; up=""; }
    # 勘誤待看：剛上架的與未來 7 天要上的卷裡，跳過沒寫詳解、還沒看要不要寫勘誤的題（2026-12-28 夜檢；只提醒、不擋上架）
    nt=$(node tools/note-targets.js --count --week 2>> "$LOG" | grep -oE '待看 [0-9]+' | grep -oE '[0-9]+') || nt=""
    if [ "${nt:-0}" -gt 0 ]; then
      note="$note
📝 站上和未來 7 天要上的卷有 $nt 題還沒看要不要寫勘誤，已叫本線補。"
      bash "$WAKE" kaohero --say "系統派工（daily-release）：站上與未來 7 天要上架的卷有 $nt 題勘誤待看。node tools/note-targets.js --week 看題目，查證後寫勘誤（set-note.js）、補詳解，或記判定不寫（note-pass.js）。線本體做、不開批次；不擋上架，做完本線頻道回報。" >/dev/null 2>&1 || log "叫線失敗"
    fi
    if [ -n "$HELD" ]; then
      local hd icon="⏸"; hd=$(holdday "$HELDN"); [ "$hd" -ge 2 ] && icon="🔴"
      note="$note
$icon 這幾組先跳過$([ "$hd" -ge 2 ] && echo "（第 $hd 天）")：$HELD。今天放了 $K 組，已叫本線處理，處理完隔天早上 7 點自動上架。"
      bash "$WAKE" kaohero --say "系統派工（daily-release）：待上架$HELD，今天跳過、放了其他 $K 組。修法題：node tools/release-next.js --law --json $HELDP 看名單、python3 tools/law-review.py <pid> 逐題核、--ok；抽驗：python3 tools/exp-review.py check；壞題：exp-skips.json 裡 kind=damaged 的對原卷修好；新考試沒抽驗：check pre 題號.json 開單。明早 7 點前處理完，本線頻道回報。" >/dev/null 2>&1 || log "叫線失敗"
    fi
    # 案子頁的組數、題數、放完日自動更新（2026-12-27 夜檢：頁上停在 12/20）；失敗要進今天的通知（2026-12-28 夜檢，以前只記 log）
    timeout 300 ${RELEASE_PLANSYNC:-python3 tools/plan-sync.py} "上架 $NAME（$n 卷 $nq 題），待上架剩 $rem 組" >> "$LOG" 2>&1 \
      || { log "案子頁更新失敗"; note="$note
⚠️ 案子頁的數字沒更新成功，本線會補。"; }
    say "🆕 每日小更新：上架 $K 組「$NAME」，共 $n 卷、$nq 題$([ "$blank" -gt 0 ] && echo "，其中 $blank 題沒有詳解")$([ "${law:-0}" -gt 0 ] && echo "，$law 題引的法條修過、還沒查")。新卷網址都打得開。待上架區還有 $rem 組。${up:+$up。}https://kaohero.com/exam/$note"
  fi
  # 剩 7 組只提醒（收新的考試種類等 Tony 說，不自動派工）
  if [ "$rem" -le 7 ] && [ $((rem + K)) -gt 7 ]; then
    log "待上架剩 $rem 組"
    say "📦 每日小更新：待上架區剩 $rem 組，約 $(( (rem + 1) / 2 )) 天放完。準備區的組詳解寫完會自動補進來；要再收新的考試，跟我說考哪一種。"
  fi
  [ -z "$bad" ]
}

# ---- 1) 放接下來的組 ----
# 07:00 常跟線本體（夜檢收尾）的提交撞在一起：工作目錄有未提交的檔就直接失敗太兇，
# 先在拿鎖之前等最多 20 分鐘（不能拿著 exp-commit 鎖等，線要用那把鎖才提交得了）。2026-12-20 夜檢
DIRTY_PATHS="js/data exam mock answer tools/answers essay css js/*.js index.html llms.txt sitemap.xml tools/release-queue.json"
for _w in 1 2 3 4; do
  [ -n "$(git status --porcelain -- $DIRTY_PATHS 2>/dev/null | head -1)" ] || break
  log "工作目錄有未提交的檔，等 5 分鐘再看（第 $_w 次）"
  [ $DRY = 1 ] && break
  sleep 300
done

RC=0
exec 8> "$CACHE/kaohero-exp-commit.lock"
if ! flock -w "${RELEASE_LOCKWAIT:-900}" 8; then
  say "🔴 每日小更新：等題庫的鎖 15 分鐘還拿不到，今天沒放。"; RC=1
else
  exec 9> "$CACHE/kaohero-release.lock"
  flock -n 9 || { log "上一輪還在跑，略過"; exit 0; }
  # 拿到鎖後先看題庫與靜態頁有沒有沒提交的改動：有就停下報警，不把別人做到一半的東西一起上架（2026-12-10 夜檢）
  DIRTY=$(git status --porcelain -- $DIRTY_PATHS 2>/dev/null | head -5)
  if [ -n "$DIRTY" ]; then
    say "🔴 每日小更新：題庫或網頁有沒提交的檔，今天沒放。先提交或退回再手動跑 tools/daily-release.sh：
$DIRTY"; RC=1
  else
    release || RC=1
  fi
fi
exec 8>&-

# 週一附存量摘要
if [ "$(TZ=Asia/Taipei date +%u)" = 1 ] || [ $DRY = 1 ]; then
  SUM=$(node tools/release-next.js --summary) && say "$SUM" || say "🔴 待上架存量摘要產生失敗。"
fi

# ---- 2) 新考期 ----
NEWS=$(timeout 300 python3 tools/moex-watch.py $([ $DRY = 1 ] && echo --all) 2>> "$LOG") || say "🔴 查考選部新考期失敗，明天再查。"
if [ -n "$NEWS" ]; then
  log "考選部新考期：$(echo "$NEWS" | cut -f1 | tr '\n' ' ')"
  say "📥 考選部有新考期本站還沒收，試題和答案都已公布：
$(echo "$NEWS" | sed 's/\t/ /')
要將上述考期轉檔、檢查並上架嗎？請回覆「做＋考期代碼」或「先不要」。收到明確同意前不開始轉檔，也不加入自動上架佇列。"
fi

# ---- 3) 剛收的考試有沒有出更正答案 ----
CORR=$(timeout 600 python3 tools/corr-watch.py $([ $DRY = 1 ] && echo --dry) 2>> "$LOG") || say "🔴 查考選部更正答案失敗，明天再查。"
if [ -n "$CORR" ]; then
  say "$CORR"
  if [ $DRY = 0 ] && grep -q '^📝' <<< "$CORR"; then
    bash "$WAKE" kaohero --say "系統派工（daily-release）：$CORR
請對原始更正答案檔逐題查證，改題庫的答案與詳解，測過提交，再在頻道回報。" >> "$LOG" 2>&1 || log "喚醒失敗"
  fi
fi
# ---- 4) 勘誤提醒的依據條號對不對（0 token，約 6 秒；2026-12-11 夜檢）----
REF=$(timeout 300 python3 -I tools/note-ref.py 2>> "$LOG") || say "🔴 勘誤依據條號有對不上的，請查：
$(sed -n '2,8p' <<< "$REF")
全部清單：cd ~/TelegramClaude/kaoguhero && python3 -I tools/note-ref.py"
log "勘誤依據：$(head -1 <<< "$REF")"
# ---- 5) 申論參考架構該不該恢復寫（0 token；2026-12-11 Tony 暫停，週額度快重置又剩很多才提醒一次）----
[ $DRY = 0 ] && [ -f tools/essay-ref-resume-check.sh ] && log "申論復工：$(RESUME_TGSEND="$TG" RESUME_MARK="${RESUME_MARK:-$HOME/.cache/kaohero/essay-ref-resume.notified}" bash tools/essay-ref-resume-check.sh 2>&1 | tail -1)"

exit $RC
