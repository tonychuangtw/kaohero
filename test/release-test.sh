#!/usr/bin/env bash
# release-test.sh — daily-release.sh 的失敗情境測試（約 5 分鐘；改那支腳本後跑）
# 在複製的 repo 跑，origin 是本機 bare repo，部署、送訊、喚醒、考選部查詢都是假的，不碰正式站。
set -uo pipefail
SRC=$(cd "$(dirname "$0")/.." && pwd)
W="$HOME/.cache/kaohero/work/release-test"; rm -rf "$W"; mkdir -p "$W/cache"
trap 'kill $SRV 2>/dev/null; rm -rf "$W"' EXIT
git clone -q --bare --depth 1 "file://$SRC" "$W/origin.git"
git clone -q "$W/origin.git" "$W/repo"
cd "$W/repo"; git config user.name t; git config user.email t@example.invalid
cp "$SRC"/tools/{daily-release.sh,release-next.js,moex-watch.py,moex-kw.json} tools/
cp "$SRC/test/test.js" test/
printf '#!/bin/bash\ncat >> "%s/tg.txt"\n' "$W" > "$W/tg.sh"
printf '#!/bin/bash\n' > "$W/wake.sh"
printf 'print("")\n' > tools/moex-watch.py
printf '' > tools/indexnow-ping.mjs
# 假部署：把 repo 同步到假網站；DEPLOY_FAIL 存在就失敗
printf '#!/bin/bash\n[ -f "%s/DEPLOY_FAIL" ] && exit 1\nrsync -a --delete --exclude .git --exclude img ./ "%s/site/"\n' "$W" "$W" > tools/cf-deploy.sh
mkdir "$W/site"
git add -A; git commit -q -m base; git push -q
python3 -m http.server 8793 --bind 127.0.0.1 -d "$W/site" >/dev/null 2>&1 & SRV=$!
export RELEASE_LOG="$W/log.txt" RELEASE_CACHE="$W/cache" RELEASE_SITE=http://127.0.0.1:8793 RELEASE_TG="$W/tg.sh" RELEASE_WAKE="$W/wake.sh" RELEASE_WAIT=1 RELEASE_LOCKWAIT=2
BASE=$(git rev-parse HEAD); F=0
reset() { git reset -q --hard "$BASE"; git clean -fdq; git push -qf; rm -f "$W/DEPLOY_FAIL" .git/hooks/pre-commit "$W/origin.git/hooks/pre-receive"; rm -rf "$W/site"/*; : > "$W/tg.txt"; }
check() { if eval "$2"; then echo "✓ $1"; else echo "✗ $1"; sed 's/^/    /' "$W/tg.txt"; F=1; fi; }
clean() { [ -z "$(git status --porcelain)" ]; }
said() { grep -q "$1" "$W/tg.txt"; }
run() { bash tools/daily-release.sh; }
second() { node -pe 'const q=JSON.parse(require("fs").readFileSync("tools/release-queue.json","utf8")).queue;q.sort((a,b)=>parseInt(b.name)-parseInt(a.name));q['"$1"'].pids[0]'; }
corrupt() { node -e 'const fs=require("fs"),f="js/data/exam/"+process.argv[1]+".js";fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace("✅ (","✅ ["))' "$1"; git commit -qam corrupt; git push -q; }

reset; run; check "正常：放 2 組、報 🆕、已推上去" 'said "🆕.*上架 2 組" && clean && [ "$(git rev-parse HEAD)" = "$(git -C "$W/origin.git" rev-parse HEAD)" ]'
reset; corrupt "$(second 1)"; H=$(git rev-parse HEAD); run; check "第 2 組壞：只放第 1 組並註明" 'said "🆕.*上架 1 組" && said "測試沒過，已退回" && clean && [ "$(git rev-parse HEAD)" != "$H" ]'
reset; corrupt "$(second 0)"; H=$(git rev-parse HEAD); run; check "第 1 組壞：不放、退回、報 🔴" 'said "🔴.*測試沒過" && ! said "🆕" && clean && [ "$(git rev-parse HEAD)" = "$H" ]'
reset; printf '#!/bin/bash\nexit 1\n' > .git/hooks/pre-commit; chmod +x .git/hooks/pre-commit; run; check "commit 失敗：退回、報 🔴" 'said "🔴.*commit" && ! said "🆕" && clean && [ "$(git rev-parse HEAD)" = "$BASE" ]'
reset; printf '#!/bin/bash\nexit 1\n' > "$W/origin.git/hooks/pre-receive"; chmod +x "$W/origin.git/hooks/pre-receive"; run; check "push 失敗：照上架、加註" 'said "🆕" && said "推到 GitHub 失敗"'
reset; touch "$W/DEPLOY_FAIL"; run; check "部署失敗：報 🔴、不報 🆕" 'said "🔴.*打不開" && ! said "🆕"'
reset; ( exec 7> "$W/cache/kaohero-exp-commit.lock"; flock 7; sleep 8 ) & sleep 1; run; check "鎖被佔：報 🔴、不動檔" 'said "🔴.*鎖" && clean'
wait %2 2>/dev/null
[ $F = 0 ] && echo 全部通過 || { echo 有失敗; tail -20 "$W/log.txt"; }
exit $F
