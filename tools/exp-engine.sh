#!/usr/bin/env bash
# exp-engine.sh — 看詳解 worker 狀態、改條數、重啟。引擎不在這裡設。
#
#   tools/exp-engine.sh status             → 本線當班引擎、條數、worker 在不在跑
#   tools/exp-engine.sh restart [--par N]  → 寫完手上的卷後重啟；不帶 --par 沿用目前條數
#
# 2026-12-07 Tony TG 4774：線誰當班，批次就誰寫；要換 AI 寫＝Tony 在本線 /engine 切整條線。
# exp-worker.sh 每卷開始前自己讀當班引擎，線切了它就跟著換，不用重啟。
set -u
UNIT="$HOME/.config/systemd/user/exp-worker.service"
SRC="$HOME/TelegramClaude/kaoguhero/tools/exp-worker.service"
TGDIR="$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions"
duty() { timeout 90 bash "$TGDIR/line-engine.sh" kaohero --check 2>/dev/null </dev/null | grep -oP '現在由：\K[a-z]+' | head -1; }
par=$(grep -oP '(?<=^Environment=EXP_PAR=).*' "$UNIT" 2>/dev/null | tail -1); par=${par:-1}
eng=$(duty); eng=${eng:-查不到}

case "${1:-status}" in
  status) echo "引擎：$eng（跟本線當班走），$par 條同時寫；worker $(systemctl --user is-active exp-worker)"; exit 0 ;;
  restart) shift ;;
  claude|codex|gemini|agy|deepseek|openai) echo "批次沒有自己的引擎設定，跟本線當班走（現在 $eng）。要換 AI 寫：Tony 在本線打 /engine claude|codex|gemini" >&2; exit 2 ;;
  *) echo "用法：exp-engine.sh status | restart [--par N]" >&2; exit 2 ;;
esac
while [ $# -gt 0 ]; do case "$1" in --par) par="${2:-}"; shift; shift ;; *) echo "用法：exp-engine.sh restart [--par N]" >&2; exit 2 ;; esac; done
case "$par" in ''|*[!0-9]*|0) echo "--par 要正整數" >&2; exit 2 ;; esac
[ "$par" -le 8 ] || { echo "--par 最多 8" >&2; exit 2; }
cp "$SRC" "$UNIT"
echo "Environment=EXP_PAR=$par" >> "$UNIT"
systemctl --user daemon-reload

# 乾淨換手：讓它做完手上這卷再停，避免半卷被截斷（最多等 45 分）
if systemctl --user is-active --quiet exp-worker; then
  touch "$HOME/.claude/exp-worker.stop"
  for _ in $(seq 1 90); do systemctl --user is-active --quiet exp-worker || break; sleep 30; done
  systemctl --user stop exp-worker 2>/dev/null
fi
rm -f "$HOME/.claude/exp-worker.stop"
systemctl --user start exp-worker
msg="🔧 $(TZ=Asia/Taipei date '+%m/%d %H:%M') 詳解 worker 已重啟：${par} 條同時寫，由本線當班的 $eng 寫"
echo "$msg"
printf '%s\n' "$msg" | "$TGDIR/tg-send.sh" kaohero >/dev/null 2>&1 || true
