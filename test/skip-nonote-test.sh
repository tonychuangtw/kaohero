#!/usr/bin/env bash
export TMPDIR=/var/tmp
# 「看過不寫勘誤」(nonote) 經過 放回佇列→再被跳過 之後還在（2026-12-21 夜檢 12/20）。用暫存目錄，不動正式檔
set -u
R="$(cd "$(dirname "$0")/.." && pwd)"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/tools" "$T/js/data/exam"
cp "$R"/tools/{exp-skip-add.js,exp-skip-drop.js,skip-log.js,skip-kind.js} "$T/tools/"
echo 'window.APP_EXAM_PAPERS=window.APP_EXAM_PAPERS||{};window.APP_EXAM_PAPERS["zz-1"]={qs:[{n:1,q:"x",o:["a","b","c","d"],a:0},{n:2,q:"y",o:["a","b","c","d"],a:1}]};' > "$T/js/data/exam/zz-1.js"
echo '{"zz-1":[{"n":1,"kind":"basis","reason":"r","at":"2026-12-01","nonote":{"at":"2026-12-02","why":"查不到"}}]}' > "$T/tools/exp-skips.json"
echo '[{"n":1,"kind":"basis","reason":"再跳"},{"n":2,"kind":"basis","reason":"新的"}]' > "$T/s.json"
cd "$T"; bad=0
node tools/exp-skip-add.js zz-1 s.json >/dev/null 2>&1      # 直接覆蓋
node -e 'const a=require("./tools/exp-skips.json")["zz-1"];process.exit(a.find(s=>s.n==1).nonote&&!a.find(s=>s.n==2).nonote?0:1)' || { echo "✗ 覆蓋同一筆時 nonote 不見了"; bad=1; }
node tools/exp-skip-drop.js --reason-match . --write >/dev/null 2>&1   # 放回
node -e 'process.exit(require("./tools/exp-skips.json")["zz-1"]?1:0)' || { echo "✗ 沒放回"; bad=1; }
node tools/exp-skip-add.js zz-1 s.json >/dev/null 2>&1      # 再被跳過
node -e 'const a=require("./tools/exp-skips.json")["zz-1"];const e=a.find(s=>s.n==1);process.exit(e.nonote&&e.nonote.why=="查不到"?0:1)' || { echo "✗ 放回又跳過後 nonote 沒接回"; bad=1; }
# 沒查證過的不能記成「看過不寫」（2027-01-01 夜檢：104 題自註沒查證，待看數卻歸零）；--unverified 仍算待看
cp "$R"/tools/{note-pass.js,note-targets.js} "$T/tools/"; for f in exp-rejudge.js release-order.js exam-dates.json; do [ -f "$R/tools/$f" ] && cp "$R/tools/$f" "$T/tools/"; done
node tools/note-pass.js --why "手邊沒有原文、沒有查證過" 'zz-1#2' >/dev/null 2>&1; rc=$?
node -e 'process.exit(require("./tools/exp-skips.json")["zz-1"].find(s=>s.n==2).nonote?1:0)' && [ $rc -ne 0 ] || { echo "✗ 沒查證過也記成看過不寫"; bad=1; }
node tools/note-pass.js --unverified --why "手邊沒有原文" 'zz-1#2' >/dev/null 2>&1
node -e 'const e=require("./tools/exp-skips.json")["zz-1"].find(s=>s.n==2);process.exit(e.unverified&&!e.nonote?0:1)' || { echo "✗ --unverified 沒記上或變成 nonote"; bad=1; }
[ $bad = 0 ] && echo "✓ nonote 保留 2 種、未查證 2 種情境通過"
exit $bad
