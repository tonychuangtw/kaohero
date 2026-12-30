#!/usr/bin/env bash
export TMPDIR=/var/tmp
# answer-watch-test.sh — tools/answer-watch.sh 的上架流程測試（0 token、不連網，約 5 秒；2026-12-17 夜檢）
#   迷你 repo＋假部署、假網站：部署成功才通知、部署失敗不誤報、下一小時重驗成功才補通知
set -u
SRC=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d) || exit 1; trap 'rm -rf "$T"' EXIT
R="$T/repo"; mkdir -p "$R"/{tools/answers,answer/p1,exam/pharm,exam/other,test,js/data,mock} "$T"/{bin,live,cache,home}; cd "$R" || exit 1
git init -q . && git config user.name t && git config user.email t@t
cp "$SRC"/tools/{answer-watch.sh,gadd.sh} tools/
echo '{"p1":{"exam":"mlt","from":"2000-01-01","to":"2999-01-01"}}' > tools/answers/watch.json
page() { printf '<h1>x</h1>\n<ol class="ag" id="g">%s</ol>\n' "$1"; }
page 舊 > answer/p1/index.html; cp answer/p1/index.html "$T/live/"; touch sitemap.xml index.html llms.txt exam/pharm/index.html exam/other/index.html mock/index.html
echo "import os;p='$T/news';print(open(p).read(),end='') if os.path.exists(p) else None" > tools/answer-fetch.py   # 有 news 檔＝有新答案
echo "const fs=require('fs');if(fs.existsSync('$T/news')){fs.copyFileSync('$T/new.html','answer/p1/index.html');fs.unlinkSync('$T/news');for(const f of ['exam/other/index.html','mock/index.html','index.html','llms.txt','exam/new-'+Date.now()+'.html'])fs.appendFileSync(f,'改\\n')}" > tools/build-pages.js
echo "process.exit(require('fs').existsSync('$T/bad')?1:0)" > test/test.js; echo "require('fs').appendFileSync('$T/ping',process.argv.slice(2).join(' ')+'\n')" > tools/indexnow-ping.mjs; sed -i 's/require(.fs.)/(await import("fs"))/' tools/indexnow-ping.mjs
echo "[ -e '$T/down' ] && exit 1; cp answer/p1/index.html '$T/live/'" > tools/cf-deploy.sh
printf '#!/bin/sh\n[ -e "%s/off" ] && exit 22\ncat "%s/live/index.html"\n' "$T" "$T" > "$T/bin/curl"; chmod +x "$T/bin/curl"
echo "cat >> '$T/sent'" > "$T/tg.sh"
git add -A && git commit -qm base
case "$PWD" in "$T"/*) ;; *) echo "cwd 不在測試目錄，停"; exit 1 ;; esac
export HOME="$T/home" PATH="$T/bin:$PATH" ANSWER_LOG="$T/log" ANSWER_CACHE="$T/cache" ANSWER_TGSEND="$T/tg.sh" ANSWER_WAIT=0
F=0; n() { [ -f "$T/$1" ] && grep -c "${2:-.}" "$T/$1" || echo 0; }
t() { if [ "$1" = "$2" ]; then echo "  ✓ $3"; else echo "  ✗ $3（預期 $2，實得 $1）"; F=1; fi; }
news() { page "$1" > "$T/new.html"; printf 'p1\t%s\n' "$2" > "$T/news"; }
run() { bash tools/answer-watch.sh > /dev/null 2>&1; echo $?; }
t "$(run)" 0 "沒有新答案：安靜"; t "$(n sent)" 0 "沒有新答案：不送訊"
news 新一 "甲科公布"; t "$(run)" 0 "部署成功"; t "$(n sent 已更新) $(n ping)" "1 1" "部署成功才通知、送 IndexNow"
t "$(head -1 "$T/ping")" "/answer/p1/ /exam/mlt/" "IndexNow 帶該考試的頁，不寫死藥師"
touch "$T/down"; news 新二 "乙科公布"; t "$(run)" 1 "部署失敗離開碼 1"
t "$(n sent 已更新) $(n ping) $(n sent 線上還是舊的)" "1 1 1" "部署失敗：舊頁回 200 也不報已更新、不送 IndexNow"
run > /dev/null; t "$(n sent 已更新) $(n sent 線上還是舊的)" "1 1" "下一小時還沒好：留著，今天不重報"
touch "$T/off"; rm "$T/down"; bash tools/cf-deploy.sh; run > /dev/null; t "$(n sent 已更新)" 1 "網站連不上不算數"
rm "$T/off"; t "$(run)" 0 "對上後離開碼 0"; t "$(n sent 已更新) $(n ping) $(n sent 乙科公布)" "2 2 1" "線上變新後補通知"
run > /dev/null; t "$(n sent 已更新)" 2 "通知過就劃掉"
clean() { git status --porcelain | wc -l; }
t "$(clean)" 0 "全量重產動到的其他頁都有提交，沒留髒檔"
touch "$T/bad"; news 新三 "丙科公布"; t "$(run) $(clean)" "1 0" "測試沒過：其他頁一起退回，不擋下一小時"
rm "$T/bad"; news 新三 "丙科公布"; t "$(run) $(n sent 丙科公布) $(clean)" "0 1 0" "下一小時照常上架"
exit $F
