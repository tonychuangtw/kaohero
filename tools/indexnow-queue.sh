#!/usr/bin/env bash
# indexnow-queue.sh <這次部署的 commit> — 手改的頁部署上線後才通知搜尋引擎（2026-12-28 夜檢 seo 3）
#   hand-fix.py 每改一頁往佇列寫一行「commit 路徑」；cf-deploy.sh 部署成功後叫這支。
#   只送這次部署已包含的 commit；還沒部署到的、送失敗的留著，下次部署再送。沒東西就安靜。測試：bash test/indexnow-queue-test.sh
set -u
cd "$(dirname "$0")/.." || exit 1
Q="${INDEXNOW_QUEUE:-$HOME/.cache/kaohero/indexnow-queue}"
[ -s "$Q" ] || exit 0
mv "$Q" "$Q.now" || exit 1
go=""
while read -r c p; do
  [ -n "$p" ] || continue
  if git merge-base --is-ancestor "$c" "$1" 2>/dev/null; then go="$go $p"; else echo "$c $p" >> "$Q"; fi
done < "$Q.now"
if [ -n "$go" ]; then
  go=$(printf '%s\n' $go | sort -u)
  if r=$(timeout 60 node tools/indexnow-ping.mjs $go 2>&1); then echo "手改頁 $r"
  else echo "⚠ 手改頁 IndexNow 沒送成，下次部署再送：$(tail -1 <<< "$r")"; for p in $go; do echo "$1 $p" >> "$Q"; done; fi
fi
rm -f "$Q.now"
