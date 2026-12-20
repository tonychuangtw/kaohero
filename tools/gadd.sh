#!/usr/bin/env bash
# git add 只加存在的路徑（2026-12-21 夜檢 12/20）：git add 清單裡有一個不存在的路徑，整個指令失敗、什麼都沒暫存，
# 接著的 commit 會漏檔（12/20 Clarity 那次 js/clarity.js 沒進去、11/05 待上架卷沒有 exam/<pid>）。
# 已追蹤但被刪掉的路徑照樣加（讓刪除進 commit）；完全不存在的印一行提示後跳過。
# 用法：bash tools/gadd.sh <路徑…>   （在 repo 根目錄跑；全部都不存在時離開碼 1）
keep=()
for p in "$@"; do
  if [ -e "$p" ] || [ -n "$(git ls-files -- "$p" 2>/dev/null | head -1)" ]; then keep+=("$p")
  else echo "gadd: 跳過不存在的 $p" >&2; fi
done
[ ${#keep[@]} -gt 0 ] || { echo "gadd: 沒有可加的路徑" >&2; exit 1; }
git add -- "${keep[@]}"
