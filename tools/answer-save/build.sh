#!/bin/bash
# 產「先存作答」預覽：公布前、公布後兩頁與 .ics。用法：bash tools/answer-save/build.sh [plans 的 kaohero 目錄]
# 不動正式檔；輸出在 ~/.cache/kaohero/work/answer-save/out（OUT 可改）
set -e
cd "$(dirname "$0")/../.."
export OUT=${OUT:-$HOME/.cache/kaohero/work/answer-save/out}; mkdir -p "$OUT"
python3 tools/answer-save/make.py "$OUT/answer-pages.js"
node -r ./tools/answer-save/hook.js tools/build-pages.js & A=$!
AFTER=1 node -r ./tools/answer-save/hook.js tools/build-pages.js; wait $A
[ -z "$1" ] || python3 tools/answer-save/pub.py "$OUT" "$1"
