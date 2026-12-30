#!/usr/bin/env bash
export TMPDIR=/var/tmp
# indexnow-queue.sh 的測試（迷你 repo＋假送出，不連網，1 秒）
set -u
SRC=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d) || exit 1; trap 'rm -rf "$T"' EXIT
mkdir -p "$T/repo/tools"; cd "$T/repo" || exit 1; cp "$SRC/tools/indexnow-queue.sh" tools/
echo "import fs from 'fs'; if (fs.existsSync('$T/down')) { console.log('連不上'); process.exit(1); } fs.appendFileSync('$T/ping', process.argv.slice(2).join(' ')+'\\n'); console.log('IndexNow 200')" > tools/indexnow-ping.mjs
git init -q . && git config user.name t && git config user.email t@t
git add -A && git commit -qm a; A=$(git rev-parse HEAD); git commit -qm b --allow-empty; B=$(git rev-parse HEAD)
export INDEXNOW_QUEUE="$T/q"; F=0
t() { if [ "$1" = "$2" ]; then echo "  ✓ $3"; else echo "  ✗ $3（預期「$2」，實得「$1」）"; F=1; fi; }
t "$(bash tools/indexnow-queue.sh "$A")" "" "沒東西就安靜"
printf '%s /exam/x/\n%s /exam/x/\n%s /exam/y/\n' "$A" "$A" "$B" > "$T/q"
bash tools/indexnow-queue.sh "$A" > /dev/null; t "$(cat "$T/ping")|$(cat "$T/q")" "/exam/x/|$B /exam/y/" "只送已部署的、重複的送一次，還沒部署的留著"
touch "$T/down"; bash tools/indexnow-queue.sh "$B" > /dev/null; t "$(cat "$T/q")" "$B /exam/y/" "送失敗留到下次"
rm "$T/down"; bash tools/indexnow-queue.sh "$B" > /dev/null; t "$(tail -1 "$T/ping")|$(cat "$T/q" 2>/dev/null)" "/exam/y/|" "下次補送、清空"
exit $F
