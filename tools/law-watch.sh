#!/usr/bin/env bash
# law-watch.sh — 每月修法比對（law-watch.timer，每月 3 日台北 08:30；0 token），紀錄 ~/.claude/law-watch.log
# 先跑 test/law-test.py（判斷規則的測試）→ 補勘誤的 q.ref → 重抓法規逐字比 → 更新 tools/law-impact.json 與案子頁 → 掃申論參考架構的條號 → 測試 → commit、push。有變或失敗才發訊息
set -uo pipefail
cd "$(dirname "$0")/.."
LOG="$HOME/.claude/law-watch.log"; TG="${LAW_TG:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh}"; PLANS="$HOME/TelegramClaude/plans"
log() { echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" >> "$LOG"; }
fail() { log "🔴 $1"; "$TG" kaohero <<< "🔴 每月修法比對沒跑完：$1。紀錄在 ~/.claude/law-watch.log"; exit 1; }
CO=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>'
python3 test/law-test.py >> "$LOG" 2>&1 && node test/law-test.js >> "$LOG" 2>&1 || fail "判斷規則的測試沒過（test/law-test.py、law-test.js）"
exec 9>"$HOME/.cache/kaohero-exp-commit.lock"; flock -w 3600 9 || fail "等不到題庫的鎖"
git diff --quiet -- js/data/exam || fail "題庫有沒提交的改動，先處理再重跑"
(cd "$PLANS" && git pull -q --rebase --autostash) || fail "案子頁的 repo 拉不下來"
python3 tools/law-watch.py --ref >> "$LOG" 2>&1 || { git checkout -q -- js/data/exam; fail "補勘誤依據失敗"; }
OUT=$(python3 tools/law-watch.py 2>> "$LOG") || { git checkout -q -- tools/law-pcode.json js/data/exam tools/law-impact.json tools/law-base.json.gz tools/note-dates.json; fail "法規比對失敗"; }
log "$OUT"
log "$(timeout 1200 python3 tools/law.py --warm 2>&1 | tail -1)"
ES=$(python3 tools/law-watch.py --essay 2>> "$LOG") || ES="申論參考架構的條號沒掃成，看紀錄"
log "$ES"
# 12/12 夜檢：law-impact 一變，noexp.js 的 lawrev（作答頁「詳解待複核」）與靜態頁要跟著重產，不然下一次 daily-release 退回時會留下改過的 noexp.js
python3 tools/law-pcode.py >> "$LOG" 2>&1 || log "law-pcode 失敗，條文直連沿用舊表"
node tools/build-index.js --write >> "$LOG" 2>&1 && node tools/build-pages.js --write >> "$LOG" 2>&1 || { git checkout -q -- tools/law-pcode.json js/data/exam tools/law-impact.json tools/law-base.json.gz tools/note-dates.json js/data/exams.js js/data/noexp.js exam mock answer sitemap.xml index.html llms.txt; fail "重產索引或靜態頁失敗"; }
RE=$(python3 tools/essay-grade.py --ref-errors 2>/dev/null | tail -1)
node test/test.js >> "$LOG" 2>&1 || { git checkout -q -- tools/law-pcode.json js/data/exam tools/law-impact.json tools/law-base.json.gz tools/note-dates.json js/data/exams.js js/data/noexp.js exam mock answer sitemap.xml index.html llms.txt; (cd "$PLANS" && git checkout -q -- kaohero/data-quality.md); fail "測試沒過，已退回"; }
bash tools/gadd.sh tools/law-pcode.json js/data/exam tools/law-impact.json tools/law-base.json.gz tools/note-dates.json js/data/exams.js js/data/noexp.js exam mock answer sitemap.xml index.html llms.txt
git diff --cached --quiet || { git commit -qm "[kaohero] 每月修法比對$CO" && git pull -q --rebase && git push -q || fail "提交或推送失敗"; }
(cd "$PLANS" && git add kaohero/data-quality.md && { git diff --cached --quiet || { git commit -qm "[kaohero] 修法影響清單更新$CO" && git push -q; }; }) || fail "案子頁推送失敗"
MSG=""
[[ "$OUT" == "條文有變 0 條（0 部）"* && "$OUT" != *改名* ]] || MSG="$(head -1 <<< "$OUT")。"
DUE=$(grep '^這次起施行' <<< "$OUT"); [ -n "$DUE" ] && MSG="$MSG"$'\n'"$DUE"
[[ "$ES" == *" 0 題" ]] || MSG="$MSG"$'\n'"$(head -6 <<< "$ES")"
[[ "$RE" == 待查* ]] && MSG="$MSG"$'\n'"申論批改指出的參考架構錯誤：$RE（python3 tools/essay-grade.py --ref-errors）"
[ -n "$MSG" ] || exit 0
"$TG" kaohero <<< "📜 這個月的修法比對：$MSG
這些是可能過時，還沒逐題看。清單：https://tony-plans.pages.dev/kaohero/data-quality"
