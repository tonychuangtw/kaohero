#!/bin/bash
# 5.6 的及格線測試（2026-12-22 夜檢 E1）：第 1 次在 results-opus56/<科>-<分>.json，這支補第 2、3 次。走訂閱；已有結果的跳過
cd "$(dirname "$0")/../.." || exit 1
D=docs/essay-grade-trial; export D
one(){ case $1 in law) a="pol2-行政法 113 2";; adm) a="local1-公共管理 111 1";; eco) a="gao1-公共經濟學 113 3";; esac
  o=$D/results-opus56/$1-$2-$3.json; [ -s "$o" ] && return
  python3 tools/essay-grade.py $a $D/$1-$2.txt --json --no-save > "$o.tmp" && mv "$o.tmp" "$o" || { echo "✗ $1-$2-$3：$(tail -c 300 "$o.tmp")"; rm -f "$o.tmp"; }; }
export -f one
for i in 2 3; do for s in law adm eco; do for l in 55 65; do echo $s $l $i; done; done; done | xargs -P 4 -L 1 bash -c 'one $0 $1 $2'
grep -o '"band": *"[^"]*"' $D/results-opus56/*-[56]5*.json
