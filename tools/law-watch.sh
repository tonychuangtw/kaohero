#!/usr/bin/env bash
# law-watch.sh — 每月修法比對（law-watch.timer，每月 3 日台北 08:30；0 token），紀錄 ~/.claude/law-watch.log
# 補勘誤的 q.ref → 重抓法規逐字比 → 更新 tools/law-impact.json 與案子頁 → 測試 → commit、push。有變或失敗才發訊息
set -uo pipefail
cd "$(dirname "$0")/.."
LOG="$HOME/.claude/law-watch.log"; TG="${LAW_TG:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh}"; PLANS="$HOME/TelegramClaude/plans"
log() { echo "$(TZ=Asia/Taipei date '+%m/%d %H:%M') $*" >> "$LOG"; }
fail() { log "🔴 $1"; "$TG" kaohero <<< "🔴 每月修法比對沒跑完：$1。紀錄在 ~/.claude/law-watch.log"; exit 1; }
CO=$'\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'
exec 9>"$HOME/.cache/kaohero-exp-commit.lock"; flock -w 3600 9 || fail "等不到題庫的鎖"
git diff --quiet -- js/data/exam || fail "題庫有沒提交的改動，先處理再重跑"
(cd "$PLANS" && git pull -q --rebase) || fail "案子頁的 repo 拉不下來"
python3 tools/law-watch.py --ref >> "$LOG" 2>&1 || { git checkout -q -- js/data/exam; fail "補勘誤依據失敗"; }
OUT=$(python3 tools/law-watch.py 2>> "$LOG") || { git checkout -q -- js/data/exam tools/law-impact.json tools/law-base.json.gz; fail "法規比對失敗"; }
log "$OUT"
node test/test.js >> "$LOG" 2>&1 || { git checkout -q -- js/data/exam tools/law-impact.json tools/law-base.json.gz; (cd "$PLANS" && git checkout -q -- kaohero/data-quality.md); fail "測試沒過，已退回"; }
git add js/data/exam tools/law-impact.json tools/law-base.json.gz
git diff --cached --quiet || { git commit -qm "[kaohero] 每月修法比對$CO" && git pull -q --rebase && git push -q || fail "提交或推送失敗"; }
(cd "$PLANS" && git add kaohero/data-quality.md && { git diff --cached --quiet || { git commit -qm "[kaohero] 修法影響清單更新$CO" && git push -q; }; }) || fail "案子頁推送失敗"
case "$OUT" in "條文有變 0 條（0 部）"*改名*) ;; "條文有變 0 條"*) exit 0 ;; esac
"$TG" kaohero <<< "📜 這個月的修法比對：$(head -1 <<< "$OUT")。
這些是可能過時，還沒逐題看。清單：https://tony-plans.pages.dev/kaohero/data-quality"
