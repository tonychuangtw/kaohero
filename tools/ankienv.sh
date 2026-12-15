#!/usr/bin/env bash
# ankienv.sh — 確保 Anki 匯出用的 python 環境在，印出它的路徑（2026-12-15 夜檢）
#
# 用法：PY=$(bash tools/ankienv.sh) && "$PY" tools/build-anki.py in.json out.apkg
# 正本是 ~/.venvs/anki（後端 kaohero.js 的預設，可用 KAOHERO_ANKI_PYTHON 覆蓋）；
# 不在或缺 genanki 就自己建起來（重灌、換機後第一次跑會花約 20 秒）。
# ⛔ 不要再用 /tmp/ankienv：brain 的 /tmp 在記憶體裡，重開機就沒了，2026-12-15 發現文件還寫著它。
set -eu
V="${KAOHERO_ANKI_VENV:-$HOME/.venvs/anki}"
PY="$V/bin/python"
if [ ! -x "$PY" ]; then echo "建立 $V …" >&2; python3 -m venv "$V" >&2; fi
if ! "$PY" -c 'import genanki' 2>/dev/null; then echo "安裝 genanki …" >&2; "$V/bin/pip" -q install genanki >&2; fi
echo "$PY"
