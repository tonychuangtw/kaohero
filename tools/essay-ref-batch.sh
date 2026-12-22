#!/usr/bin/env bash
# 停用中（2026-11-10 起，寫作照 Tony 12/07 暫停）。引擎已改讀本線當班（2026-12-10 夜檢；Tony TG 4774：線誰當班批次就誰寫）。
#   試跑：bash tools/essay-ref-batch.sh --dry-run   只印會用哪個引擎、寫哪些科，不寫檔
#   要重開：把下面 ESSAY_REF_ENABLE 的判斷拿掉（或帶 ESSAY_REF_ENABLE=1），等 Tony 說繼續寫再開
DRYRUN=; [ "${1:-}" = --dry-run ] && { DRYRUN=1; shift; }
LINE_ENGINE="${REF_LINE_ENGINE:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/line-engine.sh}"
duty() { case "$(timeout 90 bash "$LINE_ENGINE" kaohero --check 2>/dev/null </dev/null | grep -oP '現在由：\K[a-z]+' | head -1)" in
  claude) echo claude ;; codex) echo codex ;; gemini) echo agy ;; esac; }
ENGINE="$(duty)"
[ -n "${REF_ENGINE:-}" ] && [ -n "$DRYRUN" ] && ENGINE="$REF_ENGINE"   # REF_ENGINE 只在試跑有效，正式跑一律當班引擎
[ -z "$ENGINE" ] && { echo "查不到本線當班引擎（line-engine.sh kaohero --check），不跑" >&2; exit 3; }
# 法律科目只給 Claude 寫：當班不是 claude 就只寫 nolaw
[ "$ENGINE" != claude ] && export ESSAY_SCOPE=nolaw
if [ -n "$DRYRUN" ]; then echo "引擎 $ENGINE；範圍 ${ESSAY_SCOPE:-全部}（法律科只給 claude）；agy 模型 ${REF_AGY_MODEL:-runner 預設}"; exit 0; fi
[ "${ESSAY_REF_ENABLE:-}" = 1 ] || { echo "這支停用中（寫作暫停）：等 Tony 說繼續寫，再帶 ESSAY_REF_ENABLE=1。" >&2; exit 2; }
# essay-ref-batch.sh — 分批寫申論題「參考架構」（q.ref）。一批＝同一科最多 SIZE 題，一個全新 claude session。
#
# 用法：tools/essay-ref-batch.sh [每批題數，預設 12] [批數上限，0=全部]
# 流程：essay-ref.py targets → claude -p 寫 refs.json → essay-ref.py set --write → commit（只收申論檔）
# 紀錄：~/.claude/essay-ref.log（每批一行）　停止：touch ~/.claude/essay-ref.stop
# 鎖：寫檔包在 flock ~/.claude/essay.lock 裡；重跑 gen_essay.py 也要拿同一把鎖，
#     不然轉檔讀舊檔、這邊剛寫進去的參考架構會被洗掉。
set -u
ROOT="$HOME/TelegramClaude/kaoguhero"
CLAUDE="$HOME/TelegramClaude/claude-shared/tools/claude-credit.sh"   # 帶 CLAUDE_CREDIT=off＝只走訂閱、帳本照記；內部仍走 ~/bin/claude shim，不搶 kaohero 線的 bot
export CLAUDE_CREDIT_TAG=kaohero-essay-ref-batch
export CLAUDE_CREDIT=off   # 2026-11-08 Tony TG 3836／3837（shared.md §11）：人工啟動的大批次一律訂閱，不碰 API 贈額、不自動改走 OpenAI
MODEL="${REF_MODEL:-claude-opus-5-6}"
# 當班 gemini（agy）→ ssh 到 runner 用 Gemini flash 寫（Google AI Pro 訂閱，不吃 Claude 額度）。
# 法律科目不給 flash 寫：agy 批次請搭 ESSAY_SCOPE=nolaw，claude 批次搭 ESSAY_SCOPE=law，兩支可同時跑（科目不重疊）
# 當班 codex → ssh 到 runner 用 codex exec（ChatGPT 訂閱，模型 REF_CODEX_MODEL，預設 gpt-5.6-sol）。跟 agy 一樣不准寫條號、只寫 nolaw
CODEX_MODEL="${REF_CODEX_MODEL:-gpt-5.6-sol}"
REMOTE=; [ "$ENGINE" = agy ] || [ "$ENGINE" = codex ] && REMOTE=1
AGY_HOST="${REF_AGY_HOST:-tonychuangtw@192.168.1.173}"
AGY_MODEL="${REF_AGY_MODEL:-}"   # 空＝runner 上 agy 的預設模型（shared.md §13：不寫死別顆）
SSHOPT=(-o ConnectTimeout=10 -o ServerAliveInterval=60 -o BatchMode=yes)
[ -n "$REMOTE" ] && export ESSAY_NO_ARTICLE=1   # flash／codex 不准寫條號，essay-ref.py set 會擋
[ -z "$REMOTE" ] && export ESSAY_WARN_OK="${ESSAY_WARN_OK:-fig,math,pua}"   # 12/12 夜檢：本機 Claude 讀得到原卷頁面圖（~/.cache/essay-pages），115 年 90 題圖表題不再被跳過；runner 讀不到圖，照舊跳過
SIZE="${1:-12}"; MAXB="${2:-0}"
# 同一個 scope 要開兩支（例：nolaw 的 Claude 與 Gemini 各寫不同分片）時，用 ESSAY_TAG 分開紀錄檔與停止記號
TAG="${ESSAY_TAG:-${ESSAY_SCOPE:-}}"   # set -u 下 ESSAY_SCOPE 可能沒設（Claude 當班），12/11 夜檢
LOG="$HOME/.claude/essay-ref${TAG:+-$TAG}.log"
STOP="$HOME/.claude/essay-ref${TAG:+-$TAG}.stop"
LOCK="$HOME/.claude/essay.lock"
T="${XDG_RUNTIME_DIR:-/tmp}/essay-ref.$$"; mkdir -p "$T"
AT="/tmp/essay-ref-agy.$$"   # runner 上的暫存目錄
trap 'rm -rf "$T"; [ -n "$REMOTE" ] && ssh "${SSHOPT[@]}" "$AGY_HOST" "rm -rf $AT" >/dev/null 2>&1' EXIT
export PATH="$HOME/bin:$HOME/.npm-global/bin:/usr/local/bin:/usr/bin:/bin"
export DISABLE_AUTOUPDATER=1
unset TELEGRAM_STATE_DIR
cd "$ROOT" || exit 1
now() { TZ=Asia/Taipei date '+%m/%d %H:%M'; }
TG="$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh"
tg() { "$TG" kaohero <<<"$1" >/dev/null 2>&1 || true; }   # 背景腳本沒有 TELEGRAM_STATE_DIR，一定要帶線名
REPORT=$((2*3600))   # 每 2 小時回報一次進度（shared.md §17）
MAXFAIL=3            # 連續失敗幾批才停（單次 timeout 常是 04:00 重啟或網路抖動）
# 重產頁與 commit 也拿寫檔那把鎖（2026-12-18 夜檢）：多支同時跑時，別支剛寫一半的檔會被這支的 git add 收走
locked() { ( flock 7; "$@" ) 7>"$LOCK"; }
commit() {   # exp-worker 也在 commit，撞到 index.lock 就等一下再試
  for i in 1 2 3 4 5 6; do
    git add js/data/essay js/data/essays.js tools/essay-ref-skips.json tools/essay-ref-rejects.json >/dev/null 2>&1 &&
    { [ -d essay ] && git add essay >/dev/null 2>&1; true; } &&
    git commit -q -m "$1" >/dev/null 2>&1 && return 0
    git diff --cached --quiet 2>/dev/null && git diff --quiet -- js/data/essay js/data/essays.js 2>/dev/null && return 0
    sleep 5
  done
  return 1
}

b=0; fail=0; solo=0; done_n=0; last_rep=$(date +%s)
while :; do
  [ -e "$STOP" ] && { echo "$(now) 收到停止記號" | tee -a "$LOG"; rm -f "$STOP"; break; }
  # 額度守門（2026-12-17 Tony TG 2083「做到 claude 用量到 98% 為止」）：週額度到 98% 或到 ESSAY_UNTIL（epoch，通常是週重置時刻）就收工；5 小時窗暫停中則等
  if [ "$ENGINE" = claude ]; then
    why=
    [ -n "${ESSAY_UNTIL:-}" ] && [ "$(date +%s)" -ge "$ESSAY_UNTIL" ] && why="到了設定的停止時刻（週額度重置）"
    [ -z "$why" ] && { q=$("$HOME/TelegramClaude/claude-shared/tools/ai-quota-ok.sh" claude 2>/dev/null) || why="$q"; }
    if [ -n "$why" ]; then
      echo "$(now) 收工：$why，本次 $done_n 題" | tee -a "$LOG"
      tg "⏹ 申論參考架構${ESSAY_SHARD:+第 $ESSAY_SHARD 片}收工：$why。本次寫 $done_n 題"; break
    fi
    pu=$(cat "$HOME/.claude/channels/telegram-kaohero/paused-until" 2>/dev/null || echo 0)
    if [ "${pu:-0}" -gt "$(date +%s)" ] 2>/dev/null || grep -qE '^mode=(pause|hit)' "$HOME/.claude/session-limit.state" 2>/dev/null; then
      echo "$(now) 額度暫停中，等 5 分" >> "$LOG"; sleep 300; continue
    fi
  fi
  python3 tools/essay-ref.py targets --limit "$( [ $solo -gt 0 ] && echo 1 || echo "$SIZE")" --out "$T/q.txt" > "$T/cnt.txt" 2>&1 || { cat "$T/cnt.txt" >> "$LOG"; break; }
  left=$(sed -n 's/.*全部 \([0-9]*\).*/\1/p' "$T/cnt.txt")
  rec=$(sed -n 's/.*年起 \([0-9]*\).*/\1/p' "$T/cnt.txt")
  grep -q '^0 題' "$T/cnt.txt" && { echo "$(now) 已無待寫的題" | tee -a "$LOG"; tg "✅ 申論參考架構［${ENGINE}${ESSAY_SCOPE:+ $ESSAY_SCOPE}${ESSAY_SHARD:+ 第 $ESSAY_SHARD 片}${ESSAY_RECENT_ONLY:+ 110 年起}］這支負責的寫完了（本次 $done_n 題）"; break; }
  subj=$(sed -n '1s/^科目：//p' "$T/q.txt")
  b=$((b+1)); t0=$(date +%s)
  rm -f "$T/refs.json"
  OUTP="$T/refs.json"; [ -n "$REMOTE" ] && OUTP="$AT/refs.json"
  sed -e "s|__OUT__|$OUTP|g" tools/essay-ref-prompt.md \
    | sed -e "/__QUESTIONS__/{r $T/q.txt" -e 'd}' > "$T/prompt.md"
  [ -n "$REMOTE" ] && sed -i 's|^- \*\*條號一定要有把握才寫\*\*.*|- **這一批完全不准寫條號**（「第幾條」一律不要出現，寫了整題會被退回）：只寫法規名稱與制度內容，例：「依土地登記規則」。|' "$T/prompt.md"
  if [ -n "$REMOTE" ]; then
    ssh "${SSHOPT[@]}" "$AGY_HOST" "rm -rf $AT; mkdir -p $AT" >/dev/null 2>&1
    scp -q "${SSHOPT[@]}" "$T/prompt.md" "$AGY_HOST:$AT/prompt.md" 2>> "$T/err.txt"
    if [ "$ENGINE" = codex ]; then
      # codex exec 從 stdin 讀 prompt（-），workspace-write 只准寫 $AT；非互動 ssh 沒有 ~/.npm-global/bin，PATH 自己帶
      timeout 2700 ssh "${SSHOPT[@]}" "$AGY_HOST" \
        "cd $AT && PATH=\$HOME/.npm-global/bin:\$PATH timeout 2400 codex exec --skip-git-repo-check -m $CODEX_MODEL \
         --sandbox workspace-write -C $AT --output-last-message $AT/last.txt - < $AT/prompt.md \
         > $AT/out.json 2> $AT/err.txt" >/dev/null 2>> "$T/err.txt"
    else
      # agy 的 -p 不吃 stdin，prompt 當參數傳；--print-timeout 預設 5 分鐘不夠
      timeout 2700 ssh "${SSHOPT[@]}" "$AGY_HOST" \
        "cd $AT && timeout 2400 \$HOME/.local/bin/agy ${AGY_MODEL:+--model $AGY_MODEL} --dangerously-skip-permissions \
         --disable-slash-commands --print-timeout 40m --output-format json -p \"\$(cat $AT/prompt.md)\" \
         > $AT/out.json 2> $AT/err.txt" >/dev/null 2>> "$T/err.txt"
    fi
    rc=$?
    scp -q "${SSHOPT[@]}" "$AGY_HOST:$AT/out.json" "$T/out.json" 2>/dev/null
    scp -q "${SSHOPT[@]}" "$AGY_HOST:$AT/refs.json" "$T/refs.json" 2>/dev/null
    ssh "${SSHOPT[@]}" "$AGY_HOST" "cat $AT/err.txt" >> "$T/err.txt" 2>/dev/null
  else
    timeout 2400 "$CLAUDE" -p --model "$MODEL" --allowedTools "Read,Write" --dangerously-skip-permissions \
      --no-session-persistence --disable-slash-commands --output-format json \
      --setting-sources "" --exclude-dynamic-system-prompt-sections \
      < "$T/prompt.md" > "$T/out.json" 2>> "$T/err.txt"
    rc=$?
  fi
  # 內容過濾（Claude 回 400 Output blocked by content filtering policy）：同一批重試會一直擋。
  # 改成一題一題寫，單題還被擋就記 skip，其他題照寫（2026-09-28 01:00 營建法規概要連擋 3 次、批次停住）
  if grep -q 'content filtering' "$T/out.json" 2>/dev/null; then
    b=$((b-1))
    if [ $solo -gt 0 ]; then
      flock "$LOCK" python3 tools/essay-ref.py skip "$T/q.txt" >> "$LOG" 2>&1
      locked commit "申論參考架構：內容過濾擋掉的題記 skip" >/dev/null
      echo "$(now) 內容過濾擋掉，單題記 skip：$(grep -m1 '^### ' "$T/q.txt")" | tee -a "$LOG"
      solo=$((solo-1))
    else
      solo=$(grep -c '^### ' "$T/q.txt"); echo "$(now) 內容過濾擋掉「${subj}」這批，改成一題一題寫（$solo 題）" | tee -a "$LOG"
    fi
    rm -f "$T/err.txt"; continue
  fi
  if [ $rc -ne 0 ] || [ ! -s "$T/refs.json" ]; then
    # agy 限流（Individual quota reached … Resets in 1h2m3s）：6 小時內會重置的就等到重置，不算失敗；週限才照常累計停下
    rs=$(cat "$T/out.json" "$T/err.txt" 2>/dev/null | grep -o 'quota reached[^"]*Resets in [0-9hms.]*' | head -1 | sed 's/.*Resets in //')
    wait_s=
    if [ -n "$rs" ]; then
      h=$(echo "$rs" | grep -o '[0-9]*h' | tr -d h); m=$(echo "$rs" | grep -o '[0-9]*m' | tr -d m); s=$(echo "$rs" | grep -o '[0-9]*s' | tr -d s)
      wait_s=$(( ${h:-0}*3600 + ${m:-0}*60 + ${s:-0} + 120 ))
    fi
    # codex 限流：「You’ve hit your usage limit … try again at 6:02 AM.」時間是 runner 的 UTC（2026-10-01 11:01 台北兩支一起停）
    ct=$(cat "$T/err.txt" 2>/dev/null | grep -o 'usage limit.*try again at [0-9]*:[0-9]* [AP]M' | head -1 | sed 's/.*try again at //')
    if [ -z "$rs" ] && [ -n "$ct" ]; then
      at=$(date -u -d "$ct" +%s 2>/dev/null)
      if [ -n "$at" ]; then [ "$at" -le "$(date +%s)" ] && at=$((at+86400)); rs="$ct UTC"; wait_s=$(( at - $(date +%s) + 120 )); fi
    fi
    if [ -n "$wait_s" ]; then
      if [ $wait_s -le 21600 ]; then
        b=$((b-1))
        echo "$(now) 第 $((b+1)) 批撞限流（Resets in $rs），等 $((wait_s/60)) 分後接續" | tee -a "$LOG"
        [ $wait_s -ge 1800 ] && tg "⏳ 申論參考架構［${ENGINE}］撞短期限流，等 $((wait_s/60)) 分（台北 $(TZ=Asia/Taipei date -d "+${wait_s} sec" '+%H:%M')）後自動接續"
        rm -f "$T/err.txt" "$T/out.json"; sleep $wait_s; continue
      fi
    fi
    fail=$((fail+1)); b=$((b-1))
    msg="第 $((b+1)) 批失敗（rc=$rc，連續 $fail 次）$(tail -c 300 "$T/out.json" "$T/err.txt" 2>/dev/null | tr '\n' ' ')"
    echo "$(now) $msg" | tee -a "$LOG"
    if [ $fail -ge $MAXFAIL ]; then
      tg "🔴 申論參考架構［${ENGINE}］批次停了：$msg。本次共寫 $done_n 題，剩 ${left:-?} 題（近年 ${rec:-?}）。可能是額度用完，重跑方式見 PROGRESS.md"
      break
    fi
    rm -f "$T/err.txt"; sleep 180; continue
  fi
  fail=0; [ $solo -gt 0 ] && solo=$((solo-1))
  if ! flock "$LOCK" python3 tools/essay-ref.py set "$T/refs.json" --write > "$T/set.txt" 2>&1; then
    fail=$((fail+1)); b=$((b-1))
    echo "$(now) 第 $((b+1)) 批格式退回（連續 $fail 次）：$(tail -4 "$T/set.txt" | tr '\n' ' ')" | tee -a "$LOG"
    if [ $fail -ge $MAXFAIL ]; then
      tg "🔴 申論參考架構［${ENGINE}］批次停了：連續 $fail 批格式退回（見 $LOG）。本次共寫 $done_n 題"; break
    fi
    continue
  fi
  grep -q '^退回' "$T/set.txt" && echo "$(now) 第 $b 批部分退回：$(grep '^  ' "$T/set.txt" | tr '\n' ' ')" >> "$LOG"
  got=$(sed -n 's/^寫入 \([0-9]*\) 題.*/\1/p' "$T/set.txt")
  # 申論靜態頁（essay/<f>/，2026-10-04）：重產這一科
  key=$(grep -m1 -oP '(?<=### key=)\S+' "$T/q.txt" 2>/dev/null)
  [ -n "$key" ] && [ -d essay ] && flock "$LOCK" node tools/build-essay-pages.js --only "$key" --write >/dev/null 2>&1
  locked commit "申論參考架構 +${got} 題（${subj}）${ENGINE/claude/}" || echo "$(now) commit 失敗，檔案已寫入" >> "$LOG"
  echo "$(now) 第 $b 批：${subj} 寫 $got 題，剩 ${left:-?} 題（近年 ${rec:-?}），$(( $(date +%s) - t0 ))s" | tee -a "$LOG"
  done_n=$((done_n+${got:-0}))
  # 空轉偵測（2026-10-02 c3 在外國文（新聞組）寫了 91 批、剩餘數一直不動，燒掉約 6 小時額度）：
  # 有寫進題、但「剩」跟上一批一樣，連續 5 次就停下通知，多半是 essay-ref.py 對題對錯
  if [ "${got:-0}" -gt 0 ] && [ "$left" = "${prev_left:-}" ]; then same=$((${same:-0}+1)); else same=0; fi
  prev_left=$left
  if [ "$same" -ge 5 ]; then
    echo "$(now) 空轉：連續 5 批寫了題但剩餘數不變（${subj}），停下" | tee -a "$LOG"
    tg "🔴 申論參考架構［${ENGINE}${ESSAY_SHARD:+ 第 $ESSAY_SHARD 片}］空轉停下：「${subj}」連續 5 批寫了題但剩餘數不變，要查對題邏輯（$LOG）"; break
  fi
  if [ $(( $(date +%s) - last_rep )) -ge $REPORT ]; then
    tg "📝 申論參考架構［${ENGINE}］進度 $(now)：本次已寫 $done_n 題（$b 批），剛完成「${subj}」；剩 ${left:-?} 題，其中 110 年起 ${rec:-?} 題"
    last_rep=$(date +%s)
  fi
  # 一批寫 0 題＝這批模型全判 skip，已記進 essay-ref-skips.json，下一批會挑別的，不會空轉
  [ "$MAXB" -gt 0 ] && [ "$b" -ge "$MAXB" ] && break
done
git pull -q --rebase 2>/dev/null; git push -q 2>/dev/null || true
