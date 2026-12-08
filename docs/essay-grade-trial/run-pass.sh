#!/bin/bash
# 及格線測試（2026-12-09）：同一份答案各批 3 次，看級距會不會跳。走訂閱。已有結果的跳過
cd "$(dirname "$0")/../.." || exit 1
D=docs/essay-grade-trial; mkdir -p $D/results-pass
for i in 1 2 3; do for s in law adm eco; do for l in 55 65; do
  case $s in law) a="pol2-行政法 113 2";; adm) a="local1-公共管理 111 1";; eco) a="gao1-公共經濟學 113 3";; esac
  o=$D/results-pass/$s-$l-$i.json; [ -s "$o" ] && continue
  python3 tools/essay-grade.py $a $D/$s-$l.txt --json > "$o.tmp" && mv "$o.tmp" "$o" || { echo "✗ $s-$l-$i：$(cat "$o.tmp")"; rm -f "$o.tmp"; }
done; done; done; echo done
