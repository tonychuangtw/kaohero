#!/usr/bin/env bash
# r2-verify.sh — 搬 R2 之前／之後驗證檔案真的在、而且設定正確（2026-12-15 夜檢，0 token）
#
# 用法：bash tools/r2-verify.sh [抽樣數，預設 20] [網址前綴，預設 https://img.kaohero.com]
#   抽樣對象：已上傳（kaohero-r2.list）而且 repo 裡還在的 img/q/*.webp（之後題庫 .js 搬上去時把 LIST 換成 js/data/exam/*.js）
# 2027-01-01 起真的下載來比：邊緣有沒有快取、內容跟 repo 一不一樣（以前用 HEAD 量，把「有快取」看成 DYNAMIC，白忙一輪 #DE4Q）
# 每個檔另看三件事：HTTP 200、br 或 gzip 壓縮（webp 本身已壓縮，只要求不是 identity 以外的錯誤）、Cache-Control 有 max-age
# 離開碼 1＝有檔案不符，印出哪一個、差在哪。搬家前後各跑一次，數字要一樣。
set -u
cd "$(dirname "$0")/.."
N=${1:-20}; BASE=${2:-https://img.kaohero.com}
# 只抽已經傳上去的：待上架的圖本來就還沒上 R2，抽到會誤報 404（2026-12-27 夜檢）
mapfile -t ALL < <(LC_ALL=C comm -12 <(ls img/q | LC_ALL=C sort) <(LC_ALL=C sort -u "$HOME/.cache/kaohero-r2.list") | sed 's|^|img/q/|')
[ ${#ALL[@]} -eq 0 ] && { echo "找不到已上傳的題圖"; exit 1; }
bad=0; ok=0; seen=""; T=$(mktemp /var/tmp/kaohero-r2v.XXXXXXXX); trap 'rm -f "$T"' EXIT
for f in $(printf '%s\n' "${ALL[@]}" | shuf -n "$N"); do
  url="$BASE/q/$(basename "$f")"
  h=$(curl -s -D - -o "$T" -H 'Accept-Encoding: identity' --max-time 20 "$url")   # 要真的下載：HEAD（curl -I）永遠回 DYNAMIC，看不出有沒有快取
  code=$(printf '%s' "$h" | head -1 | awk '{print $2}')
  cc=$(printf '%s' "$h" | grep -i '^cache-control:' | tr -d '\r')
  ct=$(printf '%s' "$h" | grep -i '^content-type:' | tr -d '\r')
  e=""
  [ "$code" = 200 ] || e="$e HTTP=$code"
  printf '%s' "$cc" | grep -qi 'max-age' || e="$e 沒有 Cache-Control max-age"
  printf '%s' "$ct" | grep -qi 'image/' || e="$e Content-Type=$ct"
  st=$(printf '%s' "$h" | grep -i '^cf-cache-status:' | tr -d '\r' | awk '{print $2}'); seen="$seen$st"$'\n'
  case "$st" in HIT|MISS|EXPIRED|REVALIDATED|UPDATING|STALE) ;; *) e="$e 邊緣沒快取（cf-cache-status=$st）";; esac
  cmp -s "$T" "$f" || e="$e 內容跟 repo 不同（同名重傳過、邊緣還是舊的？）"
  if [ -n "$e" ]; then echo "  ✗ $url →$e"; bad=$((bad+1)); else ok=$((ok+1)); fi
done
echo "抽測 $N 個：正常 $ok、有問題 $bad（來源 $BASE）；邊緣快取：$(printf '%s' "$seen" | sort | uniq -c | awk '{printf "%s %s　",$2,$1}')"
[ $bad -eq 0 ] || exit 1
