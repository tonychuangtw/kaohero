#!/usr/bin/env bash
# release-oom-test.sh — release-test.sh 遇到「被砍」會不會回失敗（約 5 秒；改 release-test.sh 的母程式後跑）
# 用 systemd-run 開一個 300 MB 上限的小格子，裡面真的吃 600 MB 讓系統砍，不碰本線的 4 GB
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
F=0; ok() { if [ "$1" = "$2" ] && grep -q "$3" <<<"$OUT"; then echo "✓ $4"; else echo "✗ $4（離開碼 $1，應為 $2）"; sed 's/^/    /' <<<"$OUT"; F=1; fi; }
box() { systemd-run --user --scope --quiet -p MemoryMax=300M -p MemorySwapMax=0 -p OOMPolicy=continue "$@" 2>&1; }
OUT=$(RT_FAKE=ok bash test/release-test.sh 2 3 2>&1); ok $? 0 全部通過 "沒人被砍：通過"
OUT=$(RT_FAKE=137 bash test/release-test.sh 2 2>&1); ok $? 1 "第 2 份離開碼 137" "第 2 份離開碼 137：失敗並寫明哪一份"
OUT=$(RT_FAKE=eat box bash test/release-test.sh 3); ok $? 1 "有程式被記憶體上限砍掉" "裡面的程式被砍、那份自己回 0：這輪不算數"
OUT=$(RT_FAKE=ok box bash test/release-test.sh 3); ok $? 0 全部通過 "同樣的小格子、沒人被砍：通過"
exit $F
