#!/usr/bin/env bash
export TMPDIR=/var/tmp
# tools/gadd.sh 的情境測試：清單裡有不存在的路徑時其他檔照樣暫存、刪除的檔也進得去
set -u
G="$(cd "$(dirname "$0")/.." && pwd)/tools/gadd.sh"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; cd "$T"
git init -q . && git config user.email t@t && git config user.name t
echo a > a && echo b > b && git add a b && git commit -qm base
echo a2 > a && rm b && echo c > c
bad=0
bash "$G" a b c nope.txt 2>/dev/null || { echo "✗ 有不存在的路徑時整個失敗"; bad=1; }
st=$(git diff --cached --name-status | tr '\n\t' ' :')
for want in "M:a" "D:b" "A:c"; do [[ " $st" == *" $want "* ]] || { echo "✗ 沒暫存到 $want（實際：$st）"; bad=1; }; done
bash "$G" nope1 nope2 2>/dev/null && { echo "✗ 全部不存在時應該回非 0"; bad=1; }
[ $bad = 0 ] && echo "✓ gadd 3 種情境通過"
exit $bad
