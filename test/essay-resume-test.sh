#!/usr/bin/env bash
# essay-resume-test.sh — tools/essay-ref-resume-check.sh 的情境測試（0 token，約 5 秒；2026-12-13 夜檢）
#   假額度檔＋假送訊，測：額度條件、同一週期去重（reset 飄 ≤ 6 小時算同一期）、新週期再提醒
set -u
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
printf '#!/bin/sh\ncat >> %s/sent\n' "$T" > "$T/send"; chmod +x "$T/send"
export CLAUDE_WEEK_STATE="$T/st" RESUME_MARK="$T/mark" RESUME_TGSEND="$T/send"
F=0; t() { if [ "$1" = "$2" ]; then echo "  ✓ $3"; else echo "  ✗ $3（預期 $2，實得 $1）"; F=1; fi; }
now=$(date +%s); st() { printf 'pct=%s\nreset=%s\n' "$1" "$2" > "$T/st"; }
run() { bash tools/essay-ref-resume-check.sh >/dev/null 2>&1; echo $?; }
sent() { grep -c '申論參考架構可以恢復' "$T/sent" 2>/dev/null || echo 0; }
st 30 $((now + 100*3600)); t "$(run)" 1 "離重置太遠不提醒"
st 80 $((now + 10*3600));  t "$(run)" 1 "已用太多不提醒"
rm -f "$T/st"; t "$(run)" 2 "讀不到額度檔"
R=$((now + 10*3600)); st 30 $R; t "$(run)" 0 "條件成立會提醒"; t "$(sent)" 1 "送出一則"
st 30 $((R + 2*3600)); run >/dev/null; t "$(sent)" 1 "reset 飄 2 小時算同一期，不重送"
st 30 $((now + 20*3600)); echo $((R - 7*24*3600)) > "$T/mark"; run >/dev/null; t "$(sent)" 2 "上一期記錄、新週期再提醒"
exit $F
