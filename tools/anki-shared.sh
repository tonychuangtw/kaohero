#!/usr/bin/env bash
# 產公開分享用的 Anki 牌組（AnkiWeb，推廣企劃 X5）：整科、已上架的卷、有詳解的題，圖包進檔案。
# 用法：bash tools/anki-shared.sh ph1 "考英雄｜藥師國考 藥學（一）歷屆試題＋詳解" 輸出.apkg
set -euo pipefail
cd "$(dirname "$0")/.."
SUBJ=$1; DECK=$2; OUT=$3; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
PY=$(bash tools/ankienv.sh | tail -1)
node -e '
global.window={};require("./js/data/exams.js");const items=[];
for(const e of window.APP_EXAMS.filter(e=>e.subj===process.argv[1])){require("./js/data/exam/"+e.id+".js");
  for(const q of window.APP_EXAM_PAPERS[e.id].qs) if(q.exp) items.push({pid:e.id,n:q.n})}
if(!items.length){console.error("沒有這一科："+process.argv[1]);process.exit(1)}
require("fs").writeFileSync(process.argv[2],JSON.stringify({items}))' "$SUBJ" "$T/pick.json"
node tools/pick-json.js "$T/pick.json" "$T/papers.json"
# 頁尾連到該考試頁（藥師 ph* → /exam/pharm/），2026-12-18 夜檢：連首頁考生還得自己找
case "$SUBJ" in ph[0-9]*) HOME_URL='https://kaohero.com/exam/pharm/#anki' ;; *) HOME_URL=https://kaohero.com/ ;; esac
"$PY" tools/build-anki.py "$T/papers.json" "$OUT" --deck "$DECK" --public --home "$HOME_URL"
ls -lh "$OUT" | awk '{print $5, $9}'
