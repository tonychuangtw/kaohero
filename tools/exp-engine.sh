#!/usr/bin/env bash
# exp-engine.sh — 切換詳解 worker 的引擎並重啟。
#
#   tools/exp-engine.sh agy [模型]   → 改走 runner 的 agy（Google AI Pro 訂閱，不吃 Claude 額度）
#   tools/exp-engine.sh claude       → 改回本機 claude -p，只走訂閱（2026-11-08 Tony TG 3834：worker 不走 API 贈額）
#   tools/exp-engine.sh deepseek     → 改走 DeepSeek API（預付按量，2026-09-18 起；讀不了圖，圖片題會延後）
#   tools/exp-engine.sh openai       → 改走 OpenAI API 贈額（tools/exp-openai.js，gpt-6-astra flex；2026-11-06 試寫 3 卷，大批次要 Tony 經主線點頭）
#   tools/exp-engine.sh status       → 只看現在是哪一個
#   tools/exp-engine.sh codex --par 5 → 同時開 5 條寫（2026-12-03 Tony TG 1618）；不帶 --par 沿用目前條數，--par 1＝一條
#
# 2026-09-16 Tony 定案：Claude 週限撞 83% → 先切 agy／gemini-3.8-flash-high；
# 台北週五 04:00 週限重置後改回 claude（tools/exp-engine-restore.timer 會自動做並通知）。
set -u
UNIT="$HOME/.config/systemd/user/exp-worker.service"
SRC="$HOME/TelegramClaude/kaoguhero/tools/exp-worker.service"
TGSEND="$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh"
cmd="${1:-status}"

cur() { grep -oP '(?<=^Environment=EXP_ENGINE=).*' "$UNIT" 2>/dev/null || echo claude; }
curpar() { grep -oP '(?<=^Environment=EXP_PAR=).*' "$UNIT" 2>/dev/null || echo 1; }
curmodel() { grep -oP '(?<=^Environment=EXP_AGY_MODEL=).*' "$UNIT" 2>/dev/null || echo gemini-3.8-flash-high; }

case "$cmd" in
  status) echo "引擎：$(cur)（agy 模型 $(curmodel)），$(curpar) 條同時寫；worker $(systemctl --user is-active exp-worker)"; exit 0 ;;
  codex|claude) ;;   # claude：2026-12-02 TG 1545 Tony「讓claude寫」，只走訂閱
  agy|deepseek|openai) echo "Tony 11/10 指定本線用 Codex（12/02 起也可 claude）；未另獲授權不可切到 $cmd" >&2; exit 2 ;;
  *) echo "用法：exp-engine.sh agy|claude|deepseek|openai|status [模型]" >&2; exit 2 ;;
esac

# 切到 agy 沒指定模型時一律回到 gemini-3.8-flash-high，不繼承上一次的設定：
# 09/17 為了實驗把 EXP_AGY_MODEL 留成 claude-sonnet-4-6，若就這樣切回 agy，批次會去燒
# agy 裡的 Claude 桶（按請求計量，一卷吃 17～18% 週限、只夠 5～6 卷），跟 CLAUDE.md 定的
# 「批次主力永遠是 flash」相反（2026-09-18 發現）。要用 Claude 模型得在命令列明講。
shift; par=$(curpar); model=gemini-3.8-flash-high
while [ $# -gt 0 ]; do case "$1" in --par) par="$2"; shift 2 ;; *) model="$1"; shift ;; esac; done
case "$par" in ''|*[!0-9]*|0) echo "--par 要正整數" >&2; exit 2 ;; esac
[ "$par" -le 8 ] || { echo "--par 最多 8" >&2; exit 2; }
cp "$SRC" "$UNIT"
{ echo "Environment=EXP_ENGINE=$cmd"; echo "Environment=EXP_AGY_MODEL=$model"; echo "Environment=EXP_PAR=$par"; } >> "$UNIT"
systemctl --user daemon-reload

# 乾淨換手：讓它做完手上這卷再停，避免半卷被截斷（最多等 45 分）
if systemctl --user is-active --quiet exp-worker; then
  touch "$HOME/.claude/exp-worker.stop"
  for _ in $(seq 1 90); do systemctl --user is-active --quiet exp-worker || break; sleep 30; done
  systemctl --user stop exp-worker 2>/dev/null
fi
rm -f "$HOME/.claude/exp-worker.stop"
systemctl --user start exp-worker
msg="🔧 $(TZ=Asia/Taipei date '+%m/%d %H:%M') 詳解 worker 引擎切為 $cmd$( [ "$cmd" = agy ] && printf '（%s）' "$model" )，${par} 條同時寫，已重啟"
echo "$msg"
printf '%s\n' "$msg" | "$TGSEND" kaohero >/dev/null 2>&1 || true
