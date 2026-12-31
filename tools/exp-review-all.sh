#!/usr/bin/env bash
# 詳解總複查大批（Tony TG 5602 選 B；主線派工 1222-2156-xp、1222-2157-89）：
# 藥師 → 待上架空白題 → 1 月要考的（醫事各科、初等考）→ 引條號多的科目 → 其餘 → 待上架的卷。
# 每段複查完，接著把那段的存疑上網查證（主線 1222-2213-ce），再進下一段；空白題那段沒有新舊兩份可比，不查。
# 開跑／續跑同一行（做過的不重花，審到一半的只補盲評）：
#   systemd-run --user --collect --unit exp-review -p WorkingDirectory=$PWD -E PATH="$PATH" bash tools/exp-review-all.sh
# 用哪家 AI 跟線的當班走（claude／codex／gemini），codex 98% 換 gemini 由 tools/engine-relay.sh 做；同時最多 6 個（Tony 12/29 TG 2301）
# 停：touch ~/.claude/exp-review.stop（做完手上這個 session）。進度 python3 tools/exp-review.py stat、抽驗 … check；紀錄 ~/.claude/exp-review.log
cd "$(dirname "$0")/.." || exit 1
W="bash $HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-wake-line.sh kaohero --say"
GO=$HOME/.claude/exp-review.go; touch "$GO"   # 有這個檔而批次沒在跑，tools/engine-relay.sh 會重開；做完或被停就拿掉
# first＝先做 tools/review-first.txt（一行一卷；12/30 Tony #ATZQ 選 A：14 天內要上架的卷＋保險 115、114 年）
for s in first pha blank jan law rest held; do
  if [ $s = first ]; then p=$(paste -sd, tools/review-first.txt 2>/dev/null); [ -n "$p" ] || continue; set -- "review --pids $p" "verify --pids $p"
  elif [ $s = blank ]; then set -- "blank --match ."; else set -- "review --stage $s" "verify --stage $s"; fi
  n=6; [ $s = first ] && n=${EXP_REVIEW_PAR:-6}     # 6 條（Tony 12/31 TG 2707；codex 當班要 10 條就帶 EXP_REVIEW_PAR=10）
  for a in "$@"; do python3 tools/exp-review.py $a --par $n --max $n --push 30 --apply; rc=$?; [ $rc = 0 ] || break; done
  [ $rc = 3 ] && { rm -f "$GO"; $W "【exp-review】批次在「$s」這段停下（被叫停、換引擎、連續失敗或週額度到上限），看 ~/.claude/exp-review.log 最後幾行。紀錄寫「收工：週額度…」的 ⛔ 不要續跑，照 PROGRESS 回報 Tony、等他說新的上限；其他原因處理完才照 tools/exp-review-all.sh 檔頭那行續跑。"; exit 0; }
  [ $rc != 0 ] && exit $rc
done
rm -f "$GO"
SH="$HOME/TelegramClaude/claude-shared"
now_eng=$(timeout 90 bash "$SH/machines/claudebot500/tg-sessions/line-engine.sh" kaohero --check 2>/dev/null | sed -n 's/.*現在由：*\(claude\|codex\|gemini\).*/\1/p' | head -1)
left_exp=$(node tools/exp-next.js 2>/dev/null | head -1)
if [ -n "$left_exp" ] && [ ! -e "$HOME/.claude/exp-worker.stop" ] && { [ "$now_eng" = codex ] || [ "$now_eng" = gemini ]; }; then
  bash tools/exp-engine.sh restart --par 6
  $W "【exp-review】六段全部跑完，已自動接續啟動 6 條 exp-worker（$now_eng 當班）寫新擴題詳解；看 python3 tools/exp-review.py stat 與 check，補案子頁、回回收單 1222-2156-xp 與 1222-2157-89。"
else
  $W "【exp-review】六段全部跑完：看 python3 tools/exp-review.py stat 與 check，補案子頁、回回收單 1222-2156-xp 與 1222-2157-89。"
fi
