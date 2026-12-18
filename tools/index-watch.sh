#!/usr/bin/env bash
# 每週日台北 09:00（kaohero-index-watch.timer）查固定 30 頁藥師卷頁的 Google 收錄，回報本線頻道。純腳本 0 token。
# 抽樣、分類、判定都在 tools/index-baseline.py（2027-01-13 起才判定；查詢失敗只告警、不存檔）。
# 手動只看不發訊息：python3 tools/index-baseline.py
set -u
cd "$(dirname "$0")/.." || exit 1
exec >>~/.claude/index-watch.log 2>&1
echo "=== $(TZ=Asia/Taipei date '+%m/%d %H:%M') 開跑"
OUT=$(timeout 1500 python3 tools/index-baseline.py --watch 2>&1); RC=$?
echo "$OUT"
MSG=$(echo "$OUT" | sed -n 's/^MSG://p' | tail -1)
[ -n "$MSG" ] || MSG="⚠️ 藥師頁收錄追蹤量測失敗：腳本沒跑完（離開碼 $RC）。這次不算數，本線會查原因後重跑。"
echo "$MSG" | ~/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh kaohero
# 有新資料就提交（只動這一個檔）
# 跟 worker、answer-watch 共用題庫提交鎖（2026-12-18 夜檢：考後幾週答案頁每小時提交，不拿鎖會撞 index.lock）；push 被拒先 rebase 再推一次
if [ "$RC" = 0 ] && ! git diff --quiet tools/index-baseline.json; then
  exec 8> "${INDEX_LOCK:-$HOME/.cache/kaohero-exp-commit.lock}"
  if flock -w 900 8; then
    git add tools/index-baseline.json && git commit -q -m "[kaohero] 藥師頁收錄追蹤 $(TZ=Asia/Taipei date +%m/%d)" -- tools/index-baseline.json \
      && { git push -q || { git pull -q --rebase --autostash && git push -q; } || echo "push 失敗，下次一起推"; } \
      || echo "commit 失敗"
    exec 8>&-
  else
    echo "等提交鎖 15 分鐘拿不到，這次的收錄數只存在工作目錄，下次一起提交"
  fi
fi
echo "收工（$RC）"
