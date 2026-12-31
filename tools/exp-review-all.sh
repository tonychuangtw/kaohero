#!/usr/bin/env bash
# 詳解總複查大批（Tony TG 5602 選 B；主線派工 1222-2156-xp、1222-2157-89）：
# ⛔ 只跑 Tony 核准的段（2027-01-01 夜檢：空白題排在複查前面，一夜把額度用在暫不上架的卷）：段名要自己寫在後面，沒寫就不跑。
#   first＝tools/review-first.txt　pha＝藥師　jan＝1 月要考的（醫事各科、初等考）　law＝引條號多的　rest＝其餘已上架　held＝待上架　blank＝空白題補寫
#   不管怎麼寫都照這個順序跑，blank 永遠最後；核准的段記在 ~/.claude/exp-review.go，engine-relay 重開時照它接。
# 每段複查完，接著把那段的存疑上網查證（主線 1222-2213-ce），再進下一段；空白題那段沒有新舊兩份可比，不查。
# 開跑／續跑同一行（做過的不重花，審到一半的只補盲評）：
#   systemd-run --user --collect --unit exp-review -p WorkingDirectory=$PWD -E PATH="$PATH" bash tools/exp-review-all.sh first rest
# 用哪家 AI 跟線的當班走（claude／codex／gemini），codex 98% 換 gemini 由 tools/engine-relay.sh 做；同時最多 6 個（Tony 12/29 TG 2301）
# 停：touch ~/.claude/exp-review.stop（做完手上這個 session）。進度 python3 tools/exp-review.py stat、抽驗 … check；紀錄 ~/.claude/exp-review.log
cd "$(dirname "$0")/.." || exit 1
W="bash $HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-wake-line.sh kaohero --say"
GO=$HOME/.claude/exp-review.go   # 內容＝核准的段；有這個檔而批次沒在跑，tools/engine-relay.sh 會重開；做完或被停就拿掉
ALL="first pha jan law rest held blank"
want=" ${*:-$(tr '\n' ' ' < "$GO" 2>/dev/null)} "; run=
for s in $ALL; do case "$want" in *" $s "*) run="$run $s";; esac; done
for s in $want; do case " $ALL " in *" $s "*) ;; *) echo "沒有「$s」這一段，可用：$ALL" >&2; run=;  break;; esac; done
if [ -z "$run" ]; then
  rm -f "$GO"; echo "沒有要跑的段，沒開跑。用法：bash tools/exp-review-all.sh <段…>（$ALL），只寫 Tony 核准的" >&2
  $W "【exp-review】有人叫了批次但沒寫要跑哪幾段（或段名打錯），沒開跑。Tony 核准過哪幾段看 explanations 案子頁，照 tools/exp-review-all.sh 檔頭那行把段名寫上。"; exit 2
fi
echo "$run" > "$GO"
[ "${EXP_REVIEW_PLAN:-}" ] && { echo "$run"; exit 0; }   # 測試用：只看會跑哪幾段
# 案子頁的現況句跟著批次開始、停下換（tools/batch_now.py）；停下那次在收尾時換，unit 還沒結束，所以直接指定狀態
KH_BATCH=run timeout 300 python3 tools/plan-sync.py >> "$HOME/.claude/plan-sync.log" 2>&1 &
trap 'KH_BATCH=stop timeout 300 python3 tools/plan-sync.py >> "$HOME/.claude/plan-sync.log" 2>&1' EXIT
# first＝先做 tools/review-first.txt（一行一卷；12/30 Tony #ATZQ 選 A：14 天內要上架的卷＋保險 115、114 年）
for s in $run; do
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
  $W "【exp-review】核准的段（$run ）都跑完，已自動接續啟動 6 條 exp-worker（$now_eng 當班）寫新擴題詳解；看 python3 tools/exp-review.py stat 與 check，補案子頁、回回收單 1222-2156-xp 與 1222-2157-89。"
else
  $W "【exp-review】核准的段（$run ）都跑完：看 python3 tools/exp-review.py stat 與 check，補案子頁、回回收單 1222-2156-xp 與 1222-2157-89。"
fi
