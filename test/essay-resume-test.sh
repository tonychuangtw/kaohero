#!/usr/bin/env bash
export TMPDIR=/var/tmp
# essay-resume-test.sh — tools/essay-ref-resume-check.sh 的情境測試（0 token，約 5 秒；2026-12-13 夜檢）
#   假額度檔＋假送訊，測：額度條件、同一週期去重（reset 飄 ≤ 6 小時算同一期）、新週期再提醒
set -u
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
printf '#!/bin/sh\ncat >> %s/sent\n' "$T" > "$T/send"; chmod +x "$T/send"
export CLAUDE_WEEK_STATE="$T/st" RESUME_MARK="$T/mark" RESUME_TGSEND="$T/send" RESUME_LEFT=115:12   # 待寫數代入假的，不讀真題庫（真的寫完後這支會整個壞掉，2026-12-17 夜檢）
export RESUME_PROGRESS="$T/pg"; echo 'STATUS: in-progress' > "$T/pg"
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
st 30 $((now + 10*3600)); rm -f "$T/mark"; n0=$(sent)
RESUME_LEFT=0;   t "$(run)" 1 "待寫 0 題不提醒"
RESUME_LEFT='?'; t "$(run)" 2 "數不出來不提醒"; RESUME_LEFT=; t "$(run)" 2 "空的也不提醒"; t "$(sent)" "$n0" "三種都沒送訊"
rm -f "$T/mark"; RESUME_LEFT=116:3; t "$(run)" 0 "只有 116 年待寫也要提醒"
RESUME_LEFT=115:12,116:3; rm -f "$T/mark"; run >/dev/null; t "$(grep -c '115 年 12 題、116 年 3 題' "$T/sent")" 1 "訊息列出各年度與題數"
for s in blocked paused; do echo "STATUS: $s" > "$T/pg"; rm -f "$T/mark"; n0=$(sent); t "$(run)" 1 "STATUS $s 不提醒"; t "$(sent)" "$n0" "STATUS $s 沒送訊"; done
exit $F
