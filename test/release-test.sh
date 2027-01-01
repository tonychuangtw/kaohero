#!/usr/bin/env bash
if [ -z "${RT_PART:-}" ]; then export TMPDIR=/var/tmp; fi
# release-test.sh — daily-release.sh 的失敗情境測試（分 4 份，預設一次一份；期間不要另外跑 test.js 或開瀏覽器；改那支腳本後跑）
# 記憶體真的夠才放寬：KH_RELEASE_JOBS=2（仍受下面算出的上限限制）。有程式被記憶體上限砍掉就算失敗，自測 bash test/release-oom-test.sh
# 只重跑某幾份：bash test/release-test.sh 4（修好一項後先跑那份；提交前四份都要過）
# 在複製的 repo 跑，origin 是本機 bare repo，部署、送訊、喚醒、考選部查詢都是假的，不碰正式站。
# ⚠ 2026-12-11 事故：兩份同時跑，第二份開頭的 rm -rf 把第一份的工作目錄刪掉，第一份的 cwd 消失後
# 竟然在「正式 repo」裡跑完 git add -A、commit -m base、push（把 4 支工具換成測試用假檔推上 GitHub）。
# 所以：工作目錄帶 PID、開頭上鎖不准兩份同時跑、每個破壞性動作前先確認 cwd 還是測試 repo。
set -uo pipefail
SRC=$(cd "$(dirname "$0")/.." && pwd)
# 母程式上鎖，再開 4 份各跑幾個情境；每份有自己的工作目錄與 HTTP 埠（RT_PART＝第幾份，只由母程式設）
if [ -z "${RT_PART:-}" ]; then
  LK="$HOME/.cache/kaohero/work/release-test.lock"
  mkdir -p "$(dirname "$LK")" || exit 1
  exec 9>> "$LK" || exit 1; flock -n 9 || { echo "🔴 $(head -1 "$LK" | grep . || echo 另一套大測試) 在跑（$LK），這次不跑：等它跑完再來"; exit 1; }
  { echo release-test; cat /proc/self/cgroup; } > "$LK"; export KH_BIGTEST=1   # exp-review-test.py 搶同一把鎖；test.js 看內容決定要不要擋
  O=$(mktemp -d /var/tmp/kaohero-release.XXXXXXXX) || exit 1; trap 'kill $(jobs -p) 2>/dev/null; wait; rm -rf "$O"' EXIT; trap 'exit 130' INT TERM
  # 一份尖峰約 1.3 GB。同時開幾份看現在可用記憶體（留 4 GB 給別條線）：2026-12-30 固定開 4 份，加上詳解 worker 把 brain 擠到剩 8%
  J=$(awk '/^MemAvailable/{j=int(($2/1048576-4)/1.3); print (j<1?1:(j>4?4:j))}' /proc/meminfo); J=${J:-1}
  # 本線自己也有 4 GB 上限（mem-guard），整台有空也不能超過：2026-12-31 開 4 份又同時跑 test.js，被砍 5 個程式；01/01 開 2 份又被砍，一份改抓 1.7 GB
  LIM=; CG=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup); while [ "$CG" != /sys/fs/cgroup ] && [ "$CG" != / ]; do
    M=$(cat "$CG/memory.max" 2>/dev/null); [[ $M =~ ^[0-9]+$ ]] && { LIM=${LIM:-$CG}; K=$(awk -v m="$M" '/^anon /{j=int(((m-$2)/1073741824-1)/1.7); print (j<1?1:j)}' "$CG/memory.stat"); (( ${K:-1} < J )) && J=${K:-1}; }
    CG=$(dirname "$CG"); done
  W=${KH_RELEASE_JOBS:-1}; [[ $W =~ ^[1-4]$ ]] || W=1; (( W < J )) && J=$W; echo "同時跑 $J 份"
  # 被砍要看得出來（2027-01-01）：那天 06:03 那輪兩支 test.js 被記憶體上限砍掉，剛好是「測試不過就不上架」的情境，照樣印 ✓、全部通過
  ooms() { [ -n "$LIM" ] && awk '/^oom_kill /{print $2}' "$LIM/memory.events" 2>/dev/null || echo 0; }
  [ -n "$LIM" ] || echo "（這裡沒有記憶體上限，只看離開碼 137）"; K0=$(ooms)
  PS=${*:-1 2 3 4}; P=(); for i in $PS; do while [ "$(jobs -rp | wc -l)" -ge "$J" ]; do sleep 2; done; TMPDIR="$O" RT_PART=$i bash "$0" > "$O/$i" 2>&1 9>&- & P[i]=$!; done
  X=0; for i in $PS; do wait "${P[i]}"; R=$?; [ $R = 0 ] || X=1; cat "$O/$i"; [ $R != 137 ] || echo "🔴 第 $i 份離開碼 137：被強制停掉，這份沒測完"; done
  K1=$(ooms); (( ${K1:-0} <= ${K0:-0} )) || { X=1; echo "🔴 有程式被記憶體上限砍掉（$((K1-K0)) 個，$LIM），這輪不算數：關掉別的程式後一次一份重跑"; }
  [ $X = 0 ] && echo 全部通過 || echo 有失敗
  exit $X
fi
# 自測用（release-oom-test.sh）：不跑情境，只造出「這一份被砍」「裡面的程式被砍、自己照樣回 0」
case ${RT_FAKE:-} in 137) kill -9 $$ ;; eat) python3 -c 'b=bytearray(600<<20); b[::4096]=b"x"*len(b[::4096])'; echo "✓ 假情境（裡面的程式離開碼 $?）"; exit 0 ;; ok) echo "✓ 假情境"; exit 0 ;; esac
part() { [ "$RT_PART" = "$1" ]; }
[[ ${TMPDIR:-} == /var/tmp/kaohero-release.* ]] || exit 1
W=$(mktemp -d "$TMPDIR/part.XXXXXXXX") || exit 1
export TMPDIR="$W"
PORT=$((8793 + RT_PART * 100 + ($$ % 100)))
trap '[ -z "${SRV:-}" ] || kill "$SRV" 2>/dev/null; rm -rf "$W"' EXIT; trap 'exit 130' INT TERM
mkdir "$W/cache" || exit 1
git clone -q --bare --depth 1 "file://$SRC" "$W/origin.git" || exit 1
git clone -q "$W/origin.git" "$W/repo" || exit 1
cd "$W/repo" || exit 1
[ "$(git rev-parse --show-toplevel)" != "$SRC" ] || { echo "🔴 竟然在正式 repo 裡，停下"; exit 1; }
git config user.name t; git config user.email t@example.invalid   # 只准用在這個測試 repo；正式 repo 出現這個值 test.js 會擋（2026-12-22）
cp "$SRC"/tools/{release-gate.json,daily-release.sh,essay-ref-resume-check.sh,release-next.js,release-order.js,exam-dates.json,build-index.js,build-pages.js,how-page.js,disputed-page.js,static-shell.js,asset-hash.js,home-stats.js,index-keep.js,answer-pages.js,build-essay-pages.js,moex-watch.py,moex-kw.json,corr-watch.py,corr-watch.json,gadd.sh,exp-skip-add.js,exp-skip-drop.js,skip-log.js} tools/
# 其他改了還沒提交的工具也要帶，清單漏一支就整批誤報（2026-12-28 漏 exp-doubt-live.js）；下面會換成假檔的照樣被蓋掉
git -C "$SRC" diff --name-only --diff-filter=AM HEAD -- tools | while IFS= read -r f; do cp "$SRC/$f" "$f"; done
cp "$SRC"/test/{test.js,index-check.js,*.sh,*.py} test/; cp "$SRC"/{index.html,llms.txt} .; cp "$SRC"/js/*.js js/; cp "$SRC"/css/*.css css/
printf '#!/bin/bash\ncat >> "%s/tg.txt"\n' "$W" > "$W/tg.sh"
printf '#!/bin/bash\necho "$*" >> "%s/wake.txt"\n' "$W" > "$W/wake.sh"
printf 'print("")\n' > tools/moex-watch.py
printf 'import os\nprint(os.environ.get("FAKE_CORR", ""))\n' > tools/corr-watch.py
printf 'import fs from "fs";fs.appendFileSync(process.env.PING_LOG, process.argv.slice(2).join(" ")+"\\n")\n' > tools/indexnow-ping.mjs
export PING_LOG="$W/ping.txt" RELEASE_PLANSYNC="echo PLANSYNC"      # 案子頁更新也是假的，只看有沒有叫
# 假部署：把 repo 同步到假網站；DEPLOY_FAIL 存在就失敗
printf '#!/bin/bash\n[ -f "%s/DEPLOY_FAIL" ] && exit 1\nrsync -a --delete --exclude .git --exclude img ./ "%s/site/"\n' "$W" "$W" > tools/cf-deploy.sh
mkdir "$W/site"
# 壞題與新考試抽驗兩個關卡先歸零，只在第 4 份自己造（正式佇列前面剛好有壞題時，其他情境會跟著變）
node -e 'const fs=require("fs"),f="tools/exp-skips.json",S=JSON.parse(fs.readFileSync(f));for(const k in S)S[k].forEach(s=>{if(s.kind==="damaged")s.kind="defer"});fs.writeFileSync(f,JSON.stringify(S,null,1)+"\n")'; node -e 'const fs=require("fs"),f="tools/release-gate.json",G=JSON.parse(fs.readFileSync(f));for(const k in G)G[k]=0;fs.writeFileSync(f,JSON.stringify(G)+"\n")'   # 歸零不刪：刪掉 test.js 會說沒設
# 準備區剛好有寫完的組時，每日上架一開始會先移進佇列並提交，「有沒有動到 HEAD」那些情境就全部誤報（2027-01-01 補完大地工程 11 組，18 項 ✗）：先移好再當基準
node tools/release-next.js --promote-ready > /dev/null
# 版型、樣式改了還沒提交時，副本裡的舊靜態頁要先全量重產，否則 test.js 每種情境都擋（2026-12-27）
node tools/build-index.js --write >/dev/null; node tools/build-pages.js --write >/dev/null; node tools/build-essay-pages.js --write >/dev/null
git add -A; git commit -q -m base; git push -q
python3 -m http.server $PORT --bind 127.0.0.1 -d "$W/site" >/dev/null 2>&1 & SRV=$!
export REVIEW_STATE="$W/review"   # 不讀正式的抽驗紀錄；缺檔會停放，所以給一份空的
mkdir -p "$REVIEW_STATE"; printf '{"list":[],"pool":[]}' > "$REVIEW_STATE/check.json"
export RELEASE_LOG="$W/log.txt" RELEASE_CACHE="$W/cache" RELEASE_SITE=http://127.0.0.1:$PORT RELEASE_TG="$W/tg.sh" RELEASE_WAKE="$W/wake.sh" RELEASE_WAIT=1 RELEASE_LOCKWAIT=2 RESUME_MARK="$W/cache/resume.mark"
BASE=$(git rev-parse HEAD); F=0
inrepo() { [ "$(pwd -P)" = "$(cd "$W/repo" 2>/dev/null && pwd -P)" ] || { echo "🔴 測試目錄不見了（別的 release-test 刪掉？），停下，不在正式 repo 做任何事"; exit 1; }; }
reset() { inrepo; git reset -q --hard "$BASE"; git clean -fdq; git push -qf; rm -f "$W/DEPLOY_FAIL" .git/hooks/pre-commit "$W/origin.git/hooks/pre-receive"; rm -rf "$W/site"/*; : > "$W/tg.txt"; : > "$W/ping.txt"; }
check() { if eval "$2"; then echo "✓ $1"; else echo "✗ $1"; sed 's/^/    /' "$W/tg.txt"; F=1; fi; }
clean() { [ -z "$(git status --porcelain)" ]; }
said() { grep -q "$1" "$W/tg.txt"; }
run() { inrepo; bash tools/daily-release.sh; }
second() { node -pe 'const q=JSON.parse(require("fs").readFileSync("tools/release-queue.json","utf8")).queue;require("./tools/release-order.js").sort(q);q['"$1"'].pids[0]'; }
only() { node -e 'const fs=require("fs"),f="tools/release-queue.json",Q=JSON.parse(fs.readFileSync(f));require("./tools/release-order.js").sort(Q.queue);Q.queue=[Q.queue[0]];fs.writeFileSync(f,JSON.stringify(Q,null,1)+"\n")'; git commit -qam only; git push -q; }
corrupt() { node -e 'const fs=require("fs"),f="js/data/exam/"+process.argv[1]+".js";fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace("✅ (","✅ ["))' "$1"; git commit -qam corrupt; git push -q; }

if part 1; then
reset; run; check "正常：放 2 組、報 🆕、已推上去" 'said "🆕.*上架 2 組" && clean && [ "$(git rev-parse HEAD)" = "$(git -C "$W/origin.git" rev-parse HEAD)" ]'
reset; corrupt "$(second 1)"; H=$(git rev-parse HEAD); run; check "第 2 組壞：只放第 1 組並註明" 'said "🆕.*上架 1 組" && said "測試沒過，已退回" && clean && [ "$(git rev-parse HEAD)" != "$H" ]'
reset; corrupt "$(second 0)"; H=$(git rev-parse HEAD); run; check "第 1 組壞：不放、退回、報 🔴" 'said "🔴.*測試沒過" && ! said "🆕" && clean && [ "$(git rev-parse HEAD)" = "$H" ]'
# 第 2 組被擋（補寫的還沒抽驗）：放第 1 組、通知講原因、叫本線；IndexNow 送新卷與所屬考試頁；案子頁有更新（2026-12-27 夜檢）
reset; P0=$(second 0); P1=$(second 1); mkdir -p "$REVIEW_STATE/blank"; : > "$W/wake.txt"
printf '{"rows":[{"take":true,"p":{"pid":"%s","n":1}}]}' "$P1" > "$REVIEW_STATE/blank/k2.json"
printf '{"list":[],"pool":[["blank","k2"]]}' > "$REVIEW_STATE/check.json"
P2=$(second 2); run; check "第 2 組被擋：放第 1、3 組、講原因、叫本線" 'said "🆕.*上架 2 組" && said "⏸ 這幾組先跳過.*抽驗還沒簽核" && grep -q "今天跳過、放了其他 2 組" "$W/wake.txt" && [ -d "exam/$P2" ] && [ ! -d "exam/$P1" ]'
EX=$(node -p 'global.window={};require("./js/data/exams.js");window.APP_EXAMS.find(e=>e.id===process.argv[1]).exam' "$P0")
check "IndexNow 送新卷與考試頁、案子頁有更新" 'grep -q "/exam/$EX/ " "$W/ping.txt" && grep -q "/exam/$P0/" "$W/ping.txt" && grep -q "PLANSYNC 上架" "$W/log.txt"'
# 案子頁更新失敗要進通知（2026-12-28 夜檢）；第 1 組被擋：放後面的、不全站停更，連 2 天改 🔴
reset; P0=$(second 0); : > "$W/wake.txt"; rm -f "$W/cache/kaohero-release-lawhold"
printf '{"rows":[{"take":true,"p":{"pid":"%s","n":1}}]}' "$P0" > "$REVIEW_STATE/blank/k2.json"
RELEASE_PLANSYNC=false RELEASE_TODAY=2026-01-01 run; check "第 1 組被擋：放後面 2 組；案子頁沒更新成功要講" 'said "🆕.*上架 2 組" && said "⏸ 這幾組先跳過" && said "案子頁的數字沒更新成功" && [ ! -d "exam/$P0" ] && grep -q "今天跳過" "$W/wake.txt"'
: > "$W/tg.txt"; check "被擋的組留在佇列" 'grep -q "\"$P0\"" <(node -p "JSON.stringify(JSON.parse(require(\"fs\").readFileSync(\"tools/release-queue.json\")).queue)")'
RELEASE_TODAY=2026-01-02 run; check "同一組第 2 天還被擋：🔴，其他照放" 'said "🆕.*上架 2 組" && said "🔴 這幾組先跳過（第 2 天）"'
check "派工帶被擋組的卷號、天數記檔的組名不帶「」" 'grep -q -- "--law --json .*$P0" "$W/wake.txt" && ! grep -q "「" "$W/cache/kaohero-release-lawhold"'
check "勘誤待看：通知講題數、叫本線" 'said "📝 .*還沒看要不要寫勘誤" && grep -q "note-targets.js --week" "$W/wake.txt"'
# 前兩天是「跳過、放後面的」，第 3 天變成全部被擋：天數要接得上（2026-12-28 夜檢：兩條路記的組名不一樣，每次都從第 1 天算）
GN=$(cut -f1 "$W/cache/kaohero-release-lawhold") node -e 'const g=process.env.GN;require("fs").writeFileSync("tools/release-next.js","if(process.argv.length>2){console.log(\"0\");process.exit(0)}console.log("+JSON.stringify(JSON.stringify({name:g,pids:["x-1"],ready:false,left:0,law:3,queued:1,skipped:[]}))+")")'
: > "$W/tg.txt"; RELEASE_TODAY=2026-01-03 run; check "先跳過 2 天、第 3 天全擋：接著算第 3 天" 'said "🔴.*已連 3 天"'
fi; if part 2; then
reset; printf '#!/bin/bash\nexit 1\n' > .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit; run; check "commit 失敗：退回、報 🔴" 'said "🔴.*commit" && ! said "🆕" && clean && [ "$(git rev-parse HEAD)" = "$BASE" ]'
reset; printf '#!/bin/bash\nexit 1\n' > "$W/origin.git/hooks/pre-receive"; chmod +x "$W/origin.git/hooks/pre-receive"; run; check "push 失敗：照上架、加註" 'said "🆕" && said "推到 GitHub 失敗"'
reset; touch "$W/DEPLOY_FAIL"; run; check "部署失敗：報 🔴、不報 🆕" 'said "🔴.*打不開" && ! said "🆕"'
fi; if part 3; then
reset; ( exec 7> "$W/cache/kaohero-exp-commit.lock"; flock 7; sleep 8 ) & sleep 1; run; check "鎖被佔：報 🔴、不動檔" 'said "🔴.*鎖" && clean'
wait %2 2>/dev/null
# 新卷帶「詳解待複核」：build-index 寫進 noexp.js，靜態頁要先產再測，否則 test.js 對帳擋下（2026-12-13 夜檢）
reset; node -e '
const fs=require("fs"),Q=JSON.parse(fs.readFileSync("tools/release-queue.json"));require("./tools/release-order.js").sort(Q.queue);
const pid=Q.queue[0].pids[0];global.window={};require(process.cwd()+"/js/data/exam/"+pid+".js");const q=window.APP_EXAM_PAPERS[pid].qs.find(q=>q.exp);
const f="tools/law-impact.json",I=JSON.parse(fs.readFileSync(f));I.push({law:"測試法",art:"1",what:"mod",date:20260101,found:"2026-01-01",state:"on",hit:[pid+"#"+q.n],qs:[]});
fs.writeFileSync(f,JSON.stringify(I))'; git commit -qam lawrev; git push -q; H=$(git rev-parse HEAD)
run; check "新卷帶待複核標示：照常上架 2 組" 'said "🆕.*上架 2 組" && clean && [ "$(git rev-parse HEAD)" != "$H" ]'
fi; if part 4; then
reset; : > "$W/wake.txt"; ( export FAKE_CORR='📝 測試考試出了更正答案'; run ); check "有更正答案：通知並叫本線" 'said "📝 測試考試" && grep -q "更正答案" "$W/wake.txt"'
reset; node -e '
const fs=require("fs"),f="tools/release-queue.json",Q=JSON.parse(fs.readFileSync(f)),g=Q.queue.splice(0,2);
const p="js/data/exam/"+g[0].pids[0]+".js";global.window={};require(process.cwd()+"/"+p);const P=window.APP_EXAM_PAPERS[g[0].pids[0]],q=P.qs.find(q=>q.exp);delete q.exp;
fs.writeFileSync(p,"window.APP_EXAM_PAPERS=window.APP_EXAM_PAPERS||{};window.APP_EXAM_PAPERS["+JSON.stringify(g[0].pids[0])+"]="+JSON.stringify(P)+";\n");
Q.preparing=g;fs.writeFileSync(f,JSON.stringify(Q,null,1));fs.writeFileSync(process.argv[1],g.map(x=>x.name).join("|"))' "$W/pr.txt"
node tools/release-next.js --promote-ready > /dev/null
check "後面的組先寫完：只移那一組" 'node -e "const Q=JSON.parse(require(\"fs\").readFileSync(\"tools/release-queue.json\")),[a,b]=require(\"fs\").readFileSync(\"$W/pr.txt\",\"utf8\").split(\"|\");process.exit(Q.preparing.length==1&&Q.preparing[0].name==a&&Q.queue.some(g=>g.name==b)?0:1)"'
reset; node -e 'const fs=require("fs"),f="tools/release-queue.json",Q=JSON.parse(fs.readFileSync(f));const t=[Q.queue.pop(),{...Q.queue.pop(),hold:"測試"}];Q.preparing=[...t,...(Q.preparing||[])];fs.writeFileSync(f,JSON.stringify(Q,null,1)+"\n");fs.writeFileSync(process.argv[1],t.map(x=>x.name).join("|"))' "$W/pr2.txt"; git commit -qam prep; git push -q
run; check "每日上架先把寫完的準備組移進佇列、帶 hold 的不動" 'clean && node -e "const Q=JSON.parse(require(\"fs\").readFileSync(\"tools/release-queue.json\")),[a,b]=require(\"fs\").readFileSync(\"$W/pr2.txt\",\"utf8\").split(\"|\");process.exit(Q.preparing.some(g=>g.name==b)&&Q.queue.some(g=>g.name==a)&&!Q.preparing.some(g=>g.name==a)?0:1)"'
# 移佇列那筆：當天沒放任何一組也要推上去；提交失敗要還原並通知（2027-01-02 夜檢）
chk() { printf '{"list":[%s],"pool":[]}' "$1" > "$REVIEW_STATE/check.json"; }
prep() { reset; node -e 'const fs=require("fs"),f="tools/release-queue.json",Q=JSON.parse(fs.readFileSync(f));Q.preparing=[Q.queue.pop(),...(Q.preparing||[])];Q.queue=[];fs.writeFileSync(f,JSON.stringify(Q,null,1)+"\n")'; git commit -qam prep; git push -q; : > "$W/tg.txt"; H=$(git rev-parse HEAD); }
prep; printf '#!/bin/bash\nexit 1\n' > .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit; run; rm -f .git/hooks/pre-commit
check "移佇列提交失敗：還原、通知 🔴" 'said "🔴.*移進佇列，提交失敗" && clean && [ "$(git rev-parse HEAD)" = "$H" ]'
prep; chk '{"id":1,"status":"open","papers":["pre"],"items":[],"hold":["x"]}'; rm "$REVIEW_STATE/check.json"; run
check "移佇列後當天沒放：那筆已推上去" 'clean && [ "$(git rev-parse HEAD)" != "$H" ] && [ "$(git rev-parse HEAD)" = "$(git -C "$W/origin.git" rev-parse HEAD)" ] && git log -1 --format=%s | grep -q 移進佇列'
chk ''
# 修法未核順延：叫本線、同一組連 2 天改 🔴、放行後清記號（2026-12-21 夜檢 12/20）。release-next 換成假的回「修法未核」
reset; cp tools/release-next.js "$W/rn.js"; printf '%s\n' 'if(process.argv.length>2){console.log("0");process.exit(0)}console.log(JSON.stringify({name:"假組",pids:["x-1"],ready:false,left:0,law:3,queued:1,skipped:[]}))' > tools/release-next.js
: > "$W/wake.txt"; RELEASE_TODAY=2026-01-01 run; check "修法未核第 1 天：⏸ 並叫本線" 'said "⏸.*3 題引的法條" && ! said "🔴" && grep -q "法條修過還沒核" "$W/wake.txt"'
: > "$W/tg.txt"; RELEASE_TODAY=2026-01-01 run; check "同一天再跑：還是第 1 天" 'said "⏸" && ! said "🔴"'
: > "$W/tg.txt"; RELEASE_TODAY=2026-01-02 run; check "修法未核第 2 天：改報 🔴" 'said "🔴.*已連 2 天"'
# 補寫的空白題沒抽驗就不放、叫本線；簽完就放得出來（2026-12-23 夜檢）
cp "$W/rn.js" tools/release-next.js; P0=$(second 0); mkdir -p "$REVIEW_STATE/blank"
printf '{"rows":[{"take":true,"p":{"pid":"%s","n":1}}]}' "$P0" > "$REVIEW_STATE/blank/k1.json"
ready() { node -pe 'const x=JSON.parse(process.argv[1]);(x.skipped[0]?"false/"+x.skipped[0].unsigned:x.ready+"/"+x.unsigned)' "$(node tools/release-next.js)"; }
printf '{"list":[],"pool":[["blank","k1"]]}' > "$REVIEW_STATE/check.json"; check "還沒開單：不能放" '[ "$(ready)" = false/1 ]'
printf '{"list":[{"id":1,"status":"open","papers":["blank/k1"]}]}' > "$REVIEW_STATE/check.json"; : > "$W/tg.txt"; : > "$W/wake.txt"; H=$(git rev-parse HEAD)
only; H=$(git rev-parse HEAD); run; check "只剩這組、單子沒簽：⏸ 不放、叫本線" 'said "⏸.*還沒抽驗簽核" && grep -q "還沒抽驗" "$W/wake.txt" && [ "$(git rev-parse HEAD)" = "$H" ]'
printf '{"list":[{"id":1,"status":"ok","papers":["blank/k1"]}],"pool":[]}' > "$REVIEW_STATE/check.json"; check "簽了：可以放" '[ "$(ready)" = true/0 ]'
rm "$REVIEW_STATE/check.json"; : > "$W/tg.txt"; : > "$W/wake.txt"; H=$(git rev-parse HEAD)
run; check "抽驗紀錄不見：🔴 停放、叫本線" 'said "🔴.*讀不到詳解抽驗紀錄" && grep -q "check.json" "$W/wake.txt" && [ "$(git rev-parse HEAD)" = "$H" ]'
# 壞題沒修、新考試沒抽驗也不放（2026-12-29 夜檢）
why() { node -pe 'const x=JSON.parse(process.argv[1]);[x.ready,x.damaged,x.sample].join("/")' "$(node tools/release-next.js)"; }
chk ''; EX=${P0%%-*}; node -e 'const fs=require("fs"),f="tools/release-gate.json",G=JSON.parse(fs.readFileSync(f));G[process.argv[1]]=2;fs.writeFileSync(f,JSON.stringify(G)+"\n")' "$EX"
check "新考試沒抽驗：差 2 題不能放" '[ "$(why)" = false/0/2 ]'
chk "{\"id\":1,\"status\":\"ok\",\"papers\":[\"hand\"],\"items\":[\"$P0#1\",\"$P0#2\"]},{\"id\":2,\"status\":\"open\",\"papers\":[\"pre\"],\"items\":[\"$P0#3\"]},{\"id\":3,\"status\":\"ok\",\"papers\":[\"pre\"],\"items\":[\"$P0#4\",\"$P0#4\"]}"
check "手改單、沒簽的單不算，同題只算一次" '[ "$(why)" = false/0/1 ]'
git commit -qam gate; git push -q; : > "$W/tg.txt"; : > "$W/wake.txt"; H=$(git rev-parse HEAD); run
check "只剩這組、沒抽驗夠：⏸ 不放、叫本線" 'said "⏸.*是新考試、詳解還差 1 題抽驗" && grep -q "check pre" "$W/wake.txt" && [ "$(git rev-parse HEAD)" = "$H" ]'
chk "{\"id\":3,\"status\":\"ok\",\"papers\":[\"pre\"],\"items\":[\"$P0#4\",\"$P0#5\"]}"; check "抽驗夠了：可以放" '[ "$(why)" = true/0/0 ]'
# 鍵寫「考試-年度」：只管那一年、別年抽的題不算（2026-12-31 夜檢）
gate() { node -e 'const fs=require("fs"),f="tools/release-gate.json",G=JSON.parse(fs.readFileSync(f)),[e,k,n]=process.argv.slice(1);for(const x of Object.keys(G))if(x.split("-")[0]===e)delete G[x];if(k)G[k]=+n;fs.writeFileSync(f,JSON.stringify(G)+"\n")' "$EX" "$@"; }
YR=$(cut -d- -f2 <<<"$P0"); gate "$EX-$YR" 3; check "年度關卡：這一年只抽過 2 題，差 1 題" '[ "$(why)" = false/0/1 ]'
gate "$EX-1" 3; check "年度關卡：設的是別年，這組不擋" '[ "$(why)" = true/0/0 ]'
gate "$EX-$YR" 1; chk "{\"id\":3,\"status\":\"ok\",\"papers\":[\"pre\"],\"items\":[\"$EX-1-x#1\"]}"; check "年度關卡：別年抽的題不算" '[ "$(why)" = false/0/1 ]'
gate; chk ''
node -e 'const fs=require("fs"),f="tools/exp-skips.json",S=JSON.parse(fs.readFileSync(f));(S[process.argv[1]]=S[process.argv[1]]||[]).push({n:1,kind:"damaged",reason:"測試"});fs.writeFileSync(f,JSON.stringify(S,null,1)+"\n")' "$P0"
summary_ready() { node -pe 'JSON.parse(process.argv[1]).ready' "$(node tools/release-next.js --summary --json)"; }
fixture() {
  node -e 'const fs=require("fs"),f="js/data/exam/"+process.argv[1]+".js";global.window={};require("./"+f);const q=window.APP_EXAM_PAPERS[process.argv[1]].qs.find(q=>q.n===1);delete q.exp;delete q.note;if(process.argv[2])q[process.argv[2]]="測試";fs.writeFileSync(f,"window.APP_EXAM_PAPERS=window.APP_EXAM_PAPERS||{};window.APP_EXAM_PAPERS["+JSON.stringify(process.argv[1])+"]="+JSON.stringify(window.APP_EXAM_PAPERS[process.argv[1]])+";\n")' "$P0" "$1"
}
fixture note; check "原卷誤植已有勘誤可放" '[ "$(why)" = true/0/0 ] && [ "$(summary_ready)" = 1 ]'
fixture exp; check "已有詳解可放" '[ "$(why)" = true/0/0 ]'
fixture ""; check "壞題不算進摘要與週檢" '[ "$(summary_ready)" = 0 ] && [ "$(node tools/release-next.js --week-pids)" = "[]" ]'
check "有壞題：不能放" '[ "$(why)" = false/1/0 ]'
git commit -qam dam; git push -q; : > "$W/tg.txt"; : > "$W/wake.txt"; H=$(git rev-parse HEAD); run
check "只剩這組、有壞題：⏸ 不放、叫本線" 'said "⏸.*1 題轉檔毀損還沒修" && grep -q "kind=damaged" "$W/wake.txt" && [ "$(git rev-parse HEAD)" = "$H" ]'
git checkout -q HEAD~1 -- tools/exp-skips.json "js/data/exam/$P0.js"; printf '{"%s":"測試"}' "$EX" > tools/release-recheck.json
# 第一組可能整組複查過（2027-01-01 起 21 天內要考的排最前），先拿掉一卷的複查紀錄才測得到
grep -v "\"$P0\"" tools/exp-review-log.jsonl > "$W/log.x"; cp "$W/log.x" tools/exp-review-log.jsonl
rck() { node -pe 'const x=JSON.parse(process.argv[1]);[x.ready,x.recheck>0].join("/")' "$(node tools/release-next.js)"; }
check "抽驗不過、整卷沒複查：不能放" '[ "$(rck)" = false/true ]'
git add tools/release-recheck.json; git commit -qam recheck; git push -q; : > "$W/tg.txt"; : > "$W/wake.txt"; H=$(git rev-parse HEAD); run
check "只剩這組、沒複查：⏸ 不放、叫本線" 'said "⏸.*卷沒整卷複查" && grep -q "exp-review.py review" "$W/wake.txt" && [ "$(git rev-parse HEAD)" = "$H" ]'
node -e 'const x=JSON.parse(require("child_process").execSync("node tools/release-next.js"));require("fs").appendFileSync("tools/exp-review-log.jsonl",x.pids.map(p=>JSON.stringify({mode:"review",pid:p})+"\n").join(""))'
check "整卷複查過：可以放" '[ "$(rck)" = true/false ]'
printf '{"li' > "$REVIEW_STATE/check.json"; check "抽驗紀錄壞掉：不能放" '[[ "$(ready)" = false/* ]]'
fi
git checkout -q -- tools/release-next.js 2>/dev/null
[ $F = 0 ] || { echo "第 $RT_PART 份有失敗"; tail -40 "$W/log.txt"; }
exit $F
