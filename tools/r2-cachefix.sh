#!/usr/bin/env bash
# r2-cachefix.sh — 替 12/15 以前上傳的題圖補 Cache-Control（2026-12-27 夜檢，0 token，可中斷、再跑會接著做）
#
# 用法：bash tools/r2-cachefix.sh scan      對每張已上傳的圖問一次標頭，沒有 max-age 的列進 todo（約 3～6 分）
#       bash tools/r2-cachefix.sh put [N]   重傳 todo 前 N 張（預設全部）；傳成功的記進 done
# 不動 kaohero-r2.list（部署用的已傳清單）、不拿部署鎖。3 條同時傳、部署中先停；1.4 萬張約 5～6 小時
set -uo pipefail
cd "$(dirname "$0")/.."
D="$HOME/.cache/kaohero/r2-cachefix"; mkdir -p "$D"; touch "$D/done"
exec 9> "$D/lock"; flock -n 9 || { echo "已經有一份在跑"; exit 1; }
case "${1:-}" in
scan)
  # 帶亂數參數避開邊緣快取的舊標頭；xargs 分批給 curl，一個連線問 100 張
  LC_ALL=C comm -12 <(ls img/q | LC_ALL=C sort) <(LC_ALL=C sort -u ~/.cache/kaohero-r2.list) > "$D/all"
  head_() { local a=(); for f in "$@"; do a+=(-o /dev/null "https://img.kaohero.com/q/$f?cf=$RANDOM$RANDOM"); done
    a=$(curl -sI -Z --parallel-max 5 -m 90 -w '%{http_code}\t%header{cache-control}\t%{url_effective}\n' "${a[@]}"); printf '%s\n' "$a"; }   # 整批一次印，免得多條的輸出交錯
  export -f head_
  xargs -d '\n' -n 100 -P 12 bash -c 'head_ "$@"' _ < "$D/all" > "$D/scan"
  # 確定有 max-age 的才算好，其餘（含沒問到的）都列進 todo，多傳一次沒有壞處
  LC_ALL=C comm -23 "$D/all" <(awk -F'\t' '$1==200 && $2 ~ /max-age=31536000/ {u=$3; sub(/.*\/q\//,"",u); sub(/\?.*/,"",u); print u}' "$D/scan" | LC_ALL=C sort -u) > "$D/todo"
  : > "$D/done"
  echo "已上傳 $(wc -l < "$D/all") 張、問到 200 的 $(grep -c '^200' "$D/scan")、沒有 max-age 的 $(wc -l < "$D/todo") 張" ;;
put)
  set -a; . "$HOME/.config/cloudflare/kaohero.env"; set +a
  put() { local c; while pgrep -f 'cf-deploy[.]sh' >/dev/null; do sleep 5; done   # 部署中就讓路
    c=$(curl -s -m 60 -o /dev/null -w '%{http_code}' -X PUT \
      -H @<(printf 'Authorization: Bearer %s' "$CF_PAGES_TOKEN") -H "Content-Type: image/webp" -H "Cache-Control: public, max-age=31536000, immutable" \
      --data-binary @"img/q/$1" "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/r2/buckets/kaohero-img/objects/q/$1")
    if [ "$c" = 200 ]; then echo "$1" >> "$D/done"; else echo "bad $c $1"; [ "$c" = 429 ] && sleep 60; fi; }
  export -f put; export D
  LC_ALL=C comm -23 "$D/todo" <(LC_ALL=C sort -u "$D/done") | head -n "${2:-999999}" | xargs -r -d '\n' -P 3 -I{} bash -c 'put "$1"' _ {} > "$D/bad"
  echo "累計補好 $(sort -u "$D/done" | wc -l)／$(wc -l < "$D/todo") 張，這次失敗 $(wc -l < "$D/bad") 張"; [ ! -s "$D/bad" ] ;;
*) sed -n 2,8p "$0"; exit 1 ;;
esac
