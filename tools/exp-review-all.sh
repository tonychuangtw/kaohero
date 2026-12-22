#!/usr/bin/env bash
# 詳解總複查大批（Tony TG 5602 選 B，派工 1222-2156-xp）：藥師 168 卷 → 待上架空白題 → 叫醒本線決定下一段。
# 開跑／續跑同一行（做過的不重花）：
#   systemd-run --user --collect --unit exp-review -p WorkingDirectory=$PWD -E PATH="$PATH" bash tools/exp-review-all.sh
# 停：touch ~/.claude/exp-review.stop。進度：python3 tools/exp-review.py stat；紀錄 ~/.claude/exp-review.log
cd "$(dirname "$0")/.." || exit 1
python3 tools/exp-review.py review --match '^pha-' --par 6 --max 10 --push 10 --apply || exit
python3 tools/exp-review.py blank --match . --par 6 --max 10 --push 10 --apply || exit
bash ~/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-wake-line.sh kaohero
