#!/usr/bin/env bash
# exp-worker.sh — 逐卷寫詳解的批次 worker：每一卷開一個全新的 claude -p session，只帶這一卷。
#
# 為什麼（2026-09-14 Tony 定案「1 改每卷新 session 先做」）：
#   之前逐卷詳解全在 kaohero 那條 Telegram 對話裡做，做到第 30 卷時每一步都把前面 29 卷的題目、
#   詳解、測試輸出一起重送 —— 本週 5,492 次呼叫、每次 context 535k，83% 是在重送舊東西，
#   一條線吃掉全部額度 84%。改成每卷新 session 後每步 context 約 40–60k。
#
# 模型只做兩件事：讀 prompt 裡的題目（必要時 Read 圖檔）、Write patch.json 與 skip.json。
# 其餘全是這支腳本做：選卷、出題、驗格式、寫入題庫、build-index、test、build-pages、commit、push、
# 進度回報、記錄跳過的題。模型不跑 Bash，也不需要知道 repo 長什麼樣。
#
# 啟動瘦身（2026-11-06 主線查帳：每卷 US$0.77–0.95，其中約 US$0.35 是每卷重新載入規則檔寫進快取）：
#   --setting-sources ""   不載 user／project 設定 → 不載 ~/.claude/CLAUDE.md（shared.md）、本 repo CLAUDE.md、MEMORY.md。
#                          系統提示 65.7k → 22.4k token（Haiku 實測）；換到空目錄跑只降到 44.5k（user 層躲不掉），所以用這個。
#                          格式規則全在 exp-prompt.md，模型用不到那兩份規則。key 走環境變數，不受影響。
#   --exclude-dynamic-system-prompt-sections   cwd／git status 移出系統提示，靜態前綴（約 17k）跨卷讀快取
#   --max-turns 1（有圖的卷 2）  寫完兩個檔就停，省掉「把剛寫的 patch 再寫進快取＋回一句話」那一輪（約 US$0.11）。
#                          會回 rc=1、subtype=error_max_turns，屬正常；檔有寫就照常處理。
#                          同一卷連續第二次（上次沒寫完的題）不加上限，免得模型分兩則寫檔時一直漏 skip.json。
#   試寫 soc-102-1-s002／s001（40 題卷）：US$0.41／0.41，同兩卷舊設定 US$0.92／0.91，格式 36/36、39/39 一次過，品質與舊卷相當。
#   剩下的錢幾乎都是輸出（約 13–15k token 含思考 2–5k ≈ US$0.3），再省就要動品質或改直接打 API。
#
# 引擎＝本線當班的引擎（2026-12-07 Tony TG 4774「哪個當班那條線就都當班的寫…要換另一個AI寫. 就直接把當班的也切過去」）：
#   每卷開始前讀 line-engine.sh kaohero --check 的「現在由：」，換了就跟著換並在頻道講一句；gemini 當班＝下面的 agy。
#   沒有獨立的引擎設定。EXP_ENGINE 只在試跑（--dry）或測試（EXP_STATE）時有效，正式跑帶了也不理。
#   claude → 本機 claude -p，只走訂閱（claude-credit.sh 帶 CLAUDE_CREDIT=off，帳本照記 route=sub）
#     2026-11-08 Tony TG 3834：「kaohero 的 worker 不是定時排程類型的，以後不用走 API 贈額」——不碰 Claude 贈額、不自動改走 OpenAI。
#     （11/08 上午試過的「Claude 贈額 → OpenAI 贈額 → 訂閱」自動三段已撤回，見 git 7398f2865。）
#     試跑：tools/exp-worker.sh --pid <卷> --redo 1,2 --dry（不寫題庫、不 commit、不通知；結果在 ~/.cache/exp-dry/）
#   agy（gemini 當班）→ ssh 到 runner 跑 agy（Antigravity CLI，Google AI Pro 訂閱，$0 API、不吃 Claude 額度）
#   deepseek（只能試跑）→ tools/exp-deepseek.js（ssh 到 runner 打 DeepSeek API，預付按量、極便宜）
#   openai（只能試跑）→ tools/exp-openai.js（經 openai-credit.py 吃 OpenAI API 贈額；EXP_OA_MODEL 預設 gpt-6-astra＋flex）
#                              贈額暫停（rc=10）就整個 worker 停下通知，不重試；要接續由人切回 claude
#     2026-09-18 Tony 定案接成第三個引擎。一卷 80 題 29 秒、費用量不出來（餘額兩位數沒動）；
#     缺點是讀不了圖 —— 有 fig 的題會被標成 DEFER-FIG 延後，最後用 claude 補：
#       node tools/exp-skip-drop.js --reason-match '^DEFER' --match '^tou-' --write
#   實測同一卷 pol-102-1-b002：flash 190s／pro 233s／agy 內的 opus-4-6 282s，三家格式都一次過、
#   跳過判斷一致；但 opus 一卷就吃掉 agy 內 Claude 週限 5%（一週只夠 20 卷），gemini 兩卷半週限沒動 → 用 gemini。
#
# 用法：tools/exp-worker.sh [--match <pid 正規式>] [--limit N] [--once]
#   預設 EXP_MATCH（環境變數）或 '^chu-10[2-5]-'；--once 只做一卷（測試用）。
# 控制：
#   touch ~/.claude/exp-worker.stop        做完手上這卷就停（unit 也可直接 systemctl --user stop）
#   ~/.claude/channels/telegram-kaohero/paused-until  session-limit 留的記號，時間未到就等
#   ~/.claude/session-limit.state          mode=pause|hit 時等 5 分鐘再看
# 多條同時寫（2026-12-03 Tony TG 1616／1618「切到 codex 開多線跑」）：
#   EXP_PAR=N（unit 的 Environment，或 tools/exp-engine.sh restart --par N）→ 這支當母程式，開 N 條子 worker（EXP_INST=1..N）。
#   每條子 worker 自己挑卷、自己叫模型；挑卷用 ~/.cache/exp-claims/<pid>/ 認領（mkdir 原子操作，認領者死了別人可接手），
#   不會兩條寫同一卷。寫入題庫之後那段（exp-skips、set-exp --write、build-index、test、build-pages、PROGRESS、commit、push、
#   排入上架）共用同一個 index，一律拿 ~/.cache/kaohero-exp-commit.lock 排隊做，不然 test 會讀到別條寫一半的檔、commit 互相收走。
#   TG 回報：子 worker 只有第 1 條每 15 分報一次總剩餘，年份段落不報（多條交錯年份會亂）；全部收工由母程式報一次總數。
#   停：touch ~/.claude/exp-worker.stop（每條做完手上那卷就停）或 systemctl --user stop exp-worker（整組一起殺）。
# 紀錄：~/.claude/exp-worker.log（每卷一行：pid、題數、跳過、tokens、費用、秒數、結果）
# 回報：每做完一個年份、或距上次回報滿 15 分鐘，用 tg-send.sh kaohero 發一則（shared.md §17 批次回報規則）
set -u
ROOT="${EXP_ROOT:-$HOME/TelegramClaude/kaoguhero}"   # EXP_ROOT／EXP_TGSEND／EXP_STATE 只給測試用（複製的 repo、不送 TG）
CLAUDE="${EXP_CLAUDE_BIN:-$HOME/TelegramClaude/claude-shared/tools/claude-credit.sh}"   # 帶 CLAUDE_CREDIT=off＝只走訂閱、帳本照記；內部仍走 ~/bin/claude shim，不搶 kaohero 線的 bot
export CLAUDE_CREDIT_TAG=kaohero-exp-worker
MODEL="${EXP_MODEL:-claude-opus-5-6}"
ENGINE=""; REMOTE=0                    # 由 pick_engine 填：claude | codex | agy（試跑另有 deepseek | openai）
LINE_ENGINE="${EXP_LINE_ENGINE:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/line-engine.sh}"
AGY_HOST="${EXP_AGY_HOST:-tonychuangtw@192.168.1.173}"
AGY_ROOT="${EXP_AGY_ROOT:-/home/tonychuangtw/TelegramClaude/kaoguhero}"
AGY_MODEL="${EXP_AGY_MODEL:-}"          # 空＝runner 上 agy 的預設模型（shared.md §13：不寫死別顆）
SSHOPT=(-o ConnectTimeout=10 -o ServerAliveInterval=60 -o BatchMode=yes)
AGY_T="/tmp/exp-agy.$$"                 # runner 上的暫存目錄（prompt 進、兩個 json 出）；帶 PID：
                                        # 前一輪被砍掉的 agy 還在跑時，兩邊共用同一個路徑會互相蓋掉 patch.json
MATCH="${EXP_MATCH:-^chu-10[2-5]-}"
LIMIT=0; ONCE=0; DRY=0; ONE_PID=""
while [ $# -gt 0 ]; do case "$1" in
  --match) MATCH="$2"; shift 2 ;; --limit) LIMIT="$2"; shift 2 ;; --once) ONCE=1; shift ;;
  --pid) ONE_PID="$2"; ONCE=1; shift 2 ;; --redo) export EXP_REDO="$2"; shift 2 ;; --dry) DRY=1; ONCE=1; shift ;;
  *) echo "用法見檔頭" >&2; exit 2 ;; esac; done
[ -n "${EXP_REDO:-}" ] && { [ "$DRY" = 1 ] && [ -n "$ONE_PID" ] || { echo "--redo 只能配 --pid 與 --dry" >&2; exit 2; }; }
PAR="${EXP_PAR:-1}"; INST="${EXP_INST:-}"; TAG="${EXP_TAG:-}"
case "$PAR" in ''|*[!0-9]*) PAR=1 ;; esac
LOG="$HOME/.claude/exp-worker${TAG:+-$TAG}.log"
FAILED="$HOME/.claude/exp-worker${TAG:+-$TAG}.failed"
DRYDIR="$HOME/.cache/exp-dry"
if [ "$DRY" = 1 ]; then mkdir -p "$DRYDIR"; rm -f "$DRYDIR"/*; LOG="$DRYDIR/worker.log"; FAILED="$DRYDIR/failed"; fi
STOP="$HOME/.claude/exp-worker${TAG:+-$TAG}.stop"
LOCK="$HOME/.claude/exp-worker${TAG:+-$TAG}${INST:+.$INST}.lock"
CLAIMS="$HOME/.cache/exp-claims"; MYCLAIMS=()
CLOCK="$HOME/.cache/kaohero-exp-commit.lock"
SUMDIR="$HOME/.cache/exp-par${TAG:+-$TAG}"
WARN_FILE="$HOME/.cache/kaohero-exp-warn.ts"
WARN_COOL="${EXP_WARN_COOL:-3600}"
if [ -n "${EXP_STATE:-}" ]; then   # 測試：狀態檔全放這個目錄，不碰正式 worker 的
  mkdir -p "$EXP_STATE"; LOG="$EXP_STATE/worker.log"; FAILED="$EXP_STATE/failed"; STOP="$EXP_STATE/stop"
  LOCK="$EXP_STATE/lock${INST:+.$INST}"; CLAIMS="$EXP_STATE/claims"; CLOCK="$EXP_STATE/commit.lock"; SUMDIR="$EXP_STATE/par"; WARN_FILE="$EXP_STATE/warn.ts"
fi
TGSEND="${EXP_TGSEND:-$HOME/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh}"
PAUSED="$HOME/.claude/channels/telegram-kaohero/paused-until"
LSTATE="$HOME/.claude/session-limit.state"
T="${XDG_RUNTIME_DIR:-/tmp}/exp-worker.$$"; mkdir -p "$T"
cleanup() { rm -rf "$T"; rm -f "$LOCK"; [ "${#MYCLAIMS[@]}" -gt 0 ] && rm -rf "${MYCLAIMS[@]}"; [ "$REMOTE" = 1 ] && ssh "${SSHOPT[@]}" "$AGY_HOST" "rm -rf $AGY_T" >/dev/null 2>&1; return 0; }
trap cleanup EXIT
export PATH="$HOME/bin:$HOME/.npm-global/bin:/usr/local/bin:/usr/bin:/bin"
export DISABLE_AUTOUPDATER=1
unset TELEGRAM_STATE_DIR

now() { TZ=Asia/Taipei date '+%m/%d %H:%M'; }
log() { printf '%s %s\n' "$(now)" "${INST:+[$INST] }$1" >> "$LOG"; }
report() { if [ "$DRY" = 1 ]; then printf '[dry 不送 TG] %s\n' "$1" >&2; else printf '%s\n' "$1" | "$TGSEND" kaohero >/dev/null 2>&1 || true; fi; }
err_reason() {   # $1=錯誤檔  $2=備用字串；抽最清楚的一行原因（單行、上限 160 字）
  python3 - "$1" "${2:-}" <<'PY' 2>/dev/null
import re, sys, os
p, fb = sys.argv[1], sys.argv[2]
lines = []
if os.path.isfile(p):
    lines = [' '.join(l.split()) for l in open(p, encoding='utf-8', errors='replace').read().splitlines() if l.strip()]
pat = re.compile(r'codex failed|usage limit|rate limit|quota|overloaded|authentication|permission denied|error|failed|exception', re.I)
chosen = next((l for l in reversed(lines) if pat.search(l)), lines[-1] if lines else fb)
print((chosen or fb)[:160])
PY
}
report_warn() {   # $1=原因鍵  $2=通知全文；6 條共用一個時間戳檔，同原因 1 小時最多 1 則
  local key="$1" msg="$2" now_s="${EXP_NOW:-$(date +%s)}" send=0
  mkdir -p "$(dirname "$WARN_FILE")"
  exec 7>"${WARN_FILE}.lock"; flock -x 7
  if python3 - "$WARN_FILE" "$key" "$now_s" "$WARN_COOL" <<'PY' 2>/dev/null
import os, sys
f, k, now_s, cool = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
d = {}
if os.path.isfile(f):
    for line in open(f, encoding='utf-8', errors='replace'):
        parts = line.rstrip('\n').split('\t', 1)
        if len(parts) == 2 and parts[1].isdigit():
            d[parts[0]] = int(parts[1])
if k in d and now_s - d[k] < cool:
    sys.exit(1)
d[k] = now_s
tmp = f + '.tmp'
with open(tmp, 'w', encoding='utf-8') as out:
    for kk, vv in sorted(d.items()):
        out.write(f'{kk}\t{vv}\n')
os.replace(tmp, f)
PY
  then send=1; fi
  flock -u 7; exec 7>&-
  if [ "$send" = 1 ]; then report "$msg"; else log "略過重複告警（1 小時內已報：$key）"; fi
}

duty_engine() {   # 印出本線當班的引擎；查不到就什麼都不印
  if [ -n "${EXP_ENGINE:-}" ] && { [ "$DRY" = 1 ] || [ -n "${EXP_STATE:-}" ]; }; then echo "$EXP_ENGINE"; return; fi
  if [ -n "${EXP_AGY_MODEL:-}" ]; then echo agy; return; fi   # 明講指定 agy 模型（如 agy-claude）的獨立批次，不隨線切換
  case "$(timeout 90 bash "$LINE_ENGINE" kaohero --check 2>/dev/null </dev/null | grep -oP '現在由：\K[a-z]+' | head -1)" in
    claude) echo claude ;; codex) echo codex ;; gemini) echo agy ;; esac
}
pick_engine() {   # 更新 ENGINE 與跟著它走的路徑；查不到就等，不猜
  local e said=0
  while e=$(duty_engine); [ -z "$e" ]; do
    [ "$said" = 0 ] && { log "查不到當班引擎（line-engine.sh --check），每分鐘重查"; said=1; }
    [ -f "$STOP" ] && return 1
    sleep 60
  done
  [ "$e" = "$ENGINE" ] && return 0
  if [ -n "$ENGINE" ]; then
    log "線的當班引擎 $ENGINE → $e，批次跟著換"
    [ "${INST:-1}" = 1 ] && report "🔧 $(now) 本線當班換成 $e，詳解批次也改由 $e 寫（原本 $ENGINE）"
  fi
  ENGINE="$e"; P_ROOT="$ROOT"; P_T="$T"
  case "$ENGINE" in   # prompt 裡的路徑要填模型看得到的那一台：claude 跑本機，codex／agy 跑 runner
    codex)
      if [ -n "${EXP_STATE:-}" ] && [ "${EXP_CODEX_LOCAL:-0}" = 1 ]; then
        P_ROOT="$ROOT"; P_T="$T"; REMOTE=0
      else
        P_ROOT="$AGY_ROOT"; P_T="$AGY_T"; REMOTE=1
      fi
      ENGINE_NAME="codex/${EXP_CODEX_MODEL:-default}（訂閱）" ;;
    agy) P_ROOT="$AGY_ROOT"; P_T="$AGY_T"; REMOTE=1; ENGINE_NAME="agy/${AGY_MODEL:-default}" ;;
    deepseek) ENGINE_NAME="deepseek/${EXP_DS_MODEL:-deepseek-flash}" ;;
    openai) ENGINE_NAME="openai/${EXP_OA_MODEL:-gpt-6-astra}" ;;
    *) ENGINE_NAME="claude/$MODEL（訂閱）" ;;
  esac
}

# 一次只准一個 worker：兩個一起跑會同時改題庫、push 互撞
if [ -f "$LOCK" ] && kill -0 "$(cat "$LOCK" 2>/dev/null)" 2>/dev/null; then echo "已有 worker 在跑（pid $(cat "$LOCK")）"; exit 1; fi
echo $$ > "$LOCK"
[ -z "$INST" ] && rm -f "$STOP"
cd "$ROOT" || exit 1

# 母程式：開 N 條子 worker、等全部收工、報一次總數（子 worker 帶 EXP_INST，不會再進這段）
if [ -z "$INST" ] && [ "$PAR" -gt 1 ] && [ -z "$ONE_PID" ] && [ "$DRY" = 0 ] && [ "$ONCE" = 0 ]; then
  mkdir -p "$SUMDIR" "$CLAIMS"; rm -f "$SUMDIR"/*.sum "$SUMDIR/nomix"
  for d in "$CLAIMS"/*/; do [ -d "$d" ] || continue; o=$(cat "$d/owner" 2>/dev/null); kill -0 "${o:-0}" 2>/dev/null || rm -rf "$d"; done
  kids=()
  for i in $(seq 1 "$PAR"); do
    EXP_INST=$i bash "$0" --match "$MATCH" ${LIMIT:+--limit "$LIMIT"} & kids+=($!)
    sleep "${EXP_STAGGER:-20}"      # 錯開啟動，免得第一輪同時 ssh、同時搶鎖
  done
  trap 'kill "${kids[@]}" 2>/dev/null; cleanup' TERM INT
  log "開 $PAR 條同時寫（引擎跟當班走，範圍 $MATCH）"
  wait
  read -r tp tq ts tf < <(cat "$SUMDIR"/*.sum 2>/dev/null | awk '{a+=$1;b+=$2;c+=$3;d+=$4}END{print a+0,b+0,c+0,d+0}')
  left=$(node tools/exp-next.js --match "$MATCH" 2>&1 >/dev/null | tail -1)
  log "全部收工（$PAR 條）：${tp} 卷、${tq} 題、跳 ${ts}、失敗 ${tf}"
  report "📝 $(now) 詳解批次收工（$PAR 條同時寫）
本輪累計：${tp} 卷、${tq} 題已寫、${ts} 題跳過、${tf} 卷失敗
${left}（範圍 ${MATCH}）"
  exit 0
fi

codex_hold() { [ "$ENGINE" = codex ] && ! "${EXP_CODEX_HOLD_OK:-$HOME/TelegramClaude/claude-shared/tools/codex-hold-ok.sh}" >/dev/null 2>&1; }   # codex 週額度 98% 存檔暫停中？
wait_quota() {   # 額度守門：codex／gemini／agy-claude 共用 tools/exp_quota.py（codex 80%、gemini/agy-claude 95%、週 98%、quota-until）
  local last_q="" q="" qeng="" duty_flag=(--duty)
  while :; do
    [ -f "$STOP" ] && return 0
    # codex 當班只留 3 條：一卷要跑 40 分，6 條一起在 79% 開卷，守門看不到還在跑的用量，12/29 就衝過 80% 到 100%
    if [ "$ENGINE" = codex ] && [ "${INST:-1}" -gt "${EXP_CODEX_PAR:-3}" ]; then
      q="codex 當班只開 ${EXP_CODEX_PAR:-3} 條，第 $INST 條待命"
      [ "$q" != "$last_q" ] && { log "wait $q"; last_q="$q"; }
      # 沒卷了、或在寫的那幾條都收工了（連敗、額度），待命的也收工，不然母程式一直等、整批不算做完
      if [ -z "$(node tools/exp-next.js --match "$MATCH" 2>/dev/null | head -1)" ] || [ "$(ls "$SUMDIR"/*.sum 2>/dev/null | wc -l)" -ge "${EXP_CODEX_PAR:-3}" ]; then
        log "待命的這條收工"; return 1; fi
      sleep "${EXP_WAIT_SEC:-120}"; pick_engine; continue
    fi
    if { [ "$ENGINE" = codex ] || [ "$ENGINE" = agy ]; } && [ -z "${EXP_STATE:-}" ]; then
      qeng="$ENGINE"; duty_flag=(--duty)
      if [ "$ENGINE" = agy ]; then
        if [[ "${AGY_MODEL:-}" == claude-* ]]; then qeng=agy-claude; duty_flag=()
        else qeng=gemini; fi
      fi
      if q=$(python3 "$ROOT/tools/exp_quota.py" both "$qeng" "${duty_flag[@]}" 2>/dev/null); then
        return 0
      fi
      if [ "${EXP_STOP_ON_QUOTA:-0}" = 1 ]; then
        log "${qeng} 額度已滿（${q:-額度滿}），收工"
        report_warn "quota-${TAG:-worker}" "⏸ $(now) 詳解批次${TAG:+（${TAG}）}額度已滿收工：${q:-額度滿}"
        return 1
      fi
      [ "$q" != "$last_q" ] && { log "wait $qeng 額度（${q:-額度滿}）"; last_q="$q"; }
    elif codex_hold; then
      q="codex 週額度暫停"
      [ "$q" != "$last_q" ] && { log "wait codex 週額度暫停（$("${EXP_CODEX_HOLD_OK:-$HOME/TelegramClaude/claude-shared/tools/codex-hold-ok.sh}" 2>/dev/null)）"; last_q="$q"; }
    elif [ "$ENGINE" = claude ]; then            # 這兩個記號是本機 Claude 訂閱的額度，別的引擎不受影響
      local until_ts; until_ts=$(cat "$PAUSED" 2>/dev/null || echo 0)
      if [ "${until_ts:-0}" -gt "$(date +%s)" ] 2>/dev/null; then
        q="paused-until $(TZ=Asia/Taipei date -d "@$until_ts" '+%H:%M')"
        [ "$q" != "$last_q" ] && { log "wait $q"; last_q="$q"; }
      elif grep -qE '^mode=(pause|hit)' "$LSTATE" 2>/dev/null; then
        q="session-limit"
        [ "$q" != "$last_q" ] && { log "wait $q"; last_q="$q"; }
      else return 0; fi
    else return 0; fi
    sleep 120; pick_engine                       # 等的時候線可能被切走，跟著換
  done
}


run_model() {   # $1=prompt 檔（本機）  $2=out.json 落點（本機）；patch/skip 一律回到 $T
  local pf="$1" of="$2" rc=0
  if [ "$ENGINE" = codex ]; then
    if [ -n "${EXP_STATE:-}" ] && [ "${EXP_CODEX_LOCAL:-0}" = 1 ]; then
      python3 "$ROOT/tools/exp-codex.py" "$pf" "$T" > "$of" 2>> "$T/err.txt"
      return $?
    fi
    ssh "${SSHOPT[@]}" "$AGY_HOST" "mkdir -p $AGY_T" || return 1
    scp -q "${SSHOPT[@]}" "$pf" "$AGY_HOST:$AGY_T/prompt.md" || return 1
    timeout 3700 ssh "${SSHOPT[@]}" "$AGY_HOST" "export PATH=\$HOME/.npm-global/bin:\$HOME/bin:\$PATH; python3 $AGY_ROOT/tools/exp-codex.py $AGY_T/prompt.md $AGY_T" > "$of" 2>> "$T/err.txt"
    rc=$?
    [ "$rc" = 0 ] || return "$rc"
    scp -q "${SSHOPT[@]}" "$AGY_HOST:$AGY_T/patch.json" "$AGY_HOST:$AGY_T/skip.json" "$T/" || return 1
    return 0
  fi
  # deepseek 沒有 agent loop，prompt 檔用不到：切段、撈 JSON、驗格式、寫 patch/skip 都在 exp-deepseek.js 裡
  if [ "$ENGINE" = deepseek ]; then
    node tools/exp-deepseek.js "$pid" "$T" > "$of" 2>> "$T/err.txt"
    return $?
  fi
  # openai 同 deepseek：全在 exp-openai.js 裡；rc=10＝贈額暫停
  if [ "$ENGINE" = openai ]; then
    node tools/exp-openai.js "$pid" "$T" > "$of" 2>> "$T/err.txt"
    return $?
  fi
  if [ "$ENGINE" = agy ]; then
    ssh "${SSHOPT[@]}" "$AGY_HOST" "mkdir -p $AGY_T && rm -f $AGY_T/patch.json $AGY_T/skip.json $AGY_T/out.json $AGY_T/err.txt" >/dev/null 2>&1
    scp -q "${SSHOPT[@]}" "$pf" "$AGY_HOST:$AGY_T/prompt.md" >/dev/null 2>&1 || { echo "scp prompt 失敗" >> "$T/err.txt"; return 1; }
    # -p 不吃 stdin，prompt 要當參數傳；--print-timeout 預設只有 5 分鐘，50 題卷不夠
    timeout 2700 ssh "${SSHOPT[@]}" "$AGY_HOST" \
      "cd $AGY_ROOT && timeout 2400 \$HOME/.local/bin/agy ${AGY_MODEL:+--model $AGY_MODEL} --dangerously-skip-permissions \
       --disable-slash-commands --print-timeout 40m --output-format json -p \"\$(cat $AGY_T/prompt.md)\" \
       > $AGY_T/out.json 2> $AGY_T/err.txt" >/dev/null 2>>"$T/err.txt"
    rc=$?
    scp -q "${SSHOPT[@]}" "$AGY_HOST:$AGY_T/out.json" "$of" >/dev/null 2>&1
    scp -q "${SSHOPT[@]}" "$AGY_HOST:$AGY_T/patch.json" "$T/patch.json" >/dev/null 2>&1
    scp -q "${SSHOPT[@]}" "$AGY_HOST:$AGY_T/skip.json" "$T/skip.json" >/dev/null 2>&1
    ssh "${SSHOPT[@]}" "$AGY_HOST" "cat $AGY_T/err.txt" >> "$T/err.txt" 2>/dev/null
    return $rc
  fi
  # claude 引擎只走訂閱（2026-11-08 Tony TG 3834）：CLAUDE_CREDIT=off 不碰 API 贈額，帳本照記 route=sub
  local mt=(); [ -n "${MAXT:-}" ] && mt=(--max-turns "$MAXT")
  CLAUDE_CREDIT=off timeout 2400 "$CLAUDE" -p --model "$MODEL" --allowedTools "Read,Write" --dangerously-skip-permissions \
    --no-session-persistence --disable-slash-commands --output-format json \
    --setting-sources "" --exclude-dynamic-system-prompt-sections "${mt[@]}" < "$pf" > "$of" 2>> "$T/err.txt"
}

done_papers=0; done_q=0; done_skip=0; fails=0; consec_fail=0; prev_pid=""
last_report=$(date +%s); last_year=""; year_papers=0; year_q=0; year_skip=0
report_progress() {   # $1 = 標題
  [ -n "$INST" ] && { [ "$INST" = 1 ] && [[ "$1" == 進度* ]] || { last_report=$(date +%s); return 0; }; }
  local left; left=$(node tools/exp-next.js --match "$MATCH" 2>&1 >/dev/null | tail -1)
  report "📝 $(now) $1（引擎：${ENGINE}、${PAR} 條同時寫）
本輪累計：${done_papers} 卷、${done_q} 題已寫、${done_skip} 題跳過、${fails} 卷失敗
${left}（範圍 ${MATCH}）"
  last_report=$(date +%s)
}

# 零星卷（待寫 < 6 題）合併：一次認領多卷、湊到約 MIX_Q 題一起寫（tools/exp-mix.js）。每次呼叫有固定成本，
# 一卷 1～2 題各叫一次很浪費（2026-12-07：608 卷只有 1,007 題）。合併時沒寫成的卷記在 $SUMDIR/nomix，之後單卷寫
MIX_Q="${EXP_MIX_Q:-35}"; NOMIX="$SUMDIR/nomix"; mkdir -p "$SUMDIR"
claim() {   # $1=pid；認領成功回 0
  local c="$CLAIMS/$1" o
  if ! mkdir "$c" 2>/dev/null; then
    o=$(cat "$c/owner" 2>/dev/null); kill -0 "${o:-0}" 2>/dev/null && return 1
    rm -rf "$c"; mkdir "$c" 2>/dev/null || return 1            # 認領者死了：接手
  fi
  echo $$ > "$c/owner"; MYCLAIMS+=("$c")
}
# 同一卷 6 小時內失敗 3 次先擱置，換別卷寫（12/29 codex 額度滿時 arc-113 一卷被連打 178 次）
note_fail() { printf '%s\n' "$1" >> "$FAILED"; echo "$(date +%s) $1" >> "$FAILED.ts"
  shelved "$1" && log "$1 6 小時內失敗 3 次，先擱置 6 小時"; return 0; }
shelved() { [ -f "$FAILED.ts" ] && awk -v t=$(( $(date +%s) - 21600 )) -v p="$1" -v m="${EXP_SHELF:-3}" '$1>t && $2==p {n++} END {exit !(n>=m)}' "$FAILED.ts"; }
can_mix() { [ "$1" -lt 6 ] && [[ "$ENGINE" = claude || "$ENGINE" = codex || "$ENGINE" = agy ]] && ! grep -qxF "$2" "$NOMIX" 2>/dev/null; }

while :; do
  [ -f "$STOP" ] && { log "stop 記號，收工"; break; }
  pick_engine && { wait_quota || break; }
  [ -f "$STOP" ] && continue
  if [ -n "$ONE_PID" ]; then
    n1=$(node tools/exp-dump.js "$ONE_PID" --list | python3 -c 'import json,sys;print(len(json.load(sys.stdin)))')
    [ "${n1:-0}" -gt 0 ] 2>/dev/null || { log "$ONE_PID 沒有待寫題"; break; }
    line="$ONE_PID $n1 $(node -e "global.window={};require('./js/data/exam/$ONE_PID.js');console.log(window.APP_EXAM_PAPERS['$ONE_PID'].title)")"
  else
    [ "${#MYCLAIMS[@]}" -gt 0 ] && rm -rf "${MYCLAIMS[@]}"; MYCLAIMS=(); line=""; PIDS=(); mixn=0; shelf=""
    mkdir -p "$CLAIMS"; node tools/exp-next.js --match "$MATCH" > "$T/next.txt" 2>/dev/null
    while read -r cp cn ct; do
      [ -n "$cp" ] || continue
      if [ -n "$line" ]; then can_mix "$cn" "$cp" && [ $((mixn+cn)) -le "$MIX_Q" ] || continue; fi
      shelved "$cp" && { shelf="$shelf $cp"; continue; }
      claim "$cp" || continue
      PIDS+=("$cp"); mixn=$((mixn+cn)); [ -n "$line" ] || line="$cp $cn $ct"
      can_mix "$cn" "$cp" && [ "$mixn" -lt "$MIX_Q" ] || break
    done < "$T/next.txt"
  fi
  [ -z "$line" ] && [ -n "$shelf" ] && { log "只剩擱置中的卷：$shelf"; report_warn "shelf" "⚠️ $(now) 詳解 worker 收工：剩下的卷 6 小時內都失敗 3 次，先擱置：$shelf"; break; }
  [ -n "$line" ] || { log "範圍 $MATCH 已無待寫卷"; report_progress "詳解批次完成（範圍 ${MATCH} 已無待寫卷）"; break; }
  pid=${line%% *}; rest=${line#* }; n_todo=${rest%% *}; title=${rest#* }
  [ -n "$ONE_PID" ] && PIDS=("$pid")
  MIX=0; first="$pid"
  [ "${#PIDS[@]}" -gt 1 ] && { MIX=1; pid=mix; n_todo=$mixn; title="${#PIDS[@]} 卷的零星題"; }
  year=$(printf '%s' "$first" | cut -d- -f2)
  # 年份換了 → 回報上一個年份（§17：每完成一個自然段落回報一次）
  if [ -n "$last_year" ] && [ "$year" != "$last_year" ]; then
    report_progress "${last_year} 年做完：${year_papers} 卷、${year_q} 題已寫、${year_skip} 題跳過；接著做 ${year} 年"
    year_papers=0; year_q=0; year_skip=0
  fi
  last_year="$year"
  rm -f "$T"/patch.json "$T"/skip.json "$T"/out.json; : > "$T/err.txt"
  # agy／codex 是在 runner 上讀題庫的圖檔，clone 要先跟上（題庫本體沒圖就不影響，純保險）
  [[ "$ENGINE" = agy || "$ENGINE" = codex ]] && [ "$REMOTE" = 1 ] && ssh "${SSHOPT[@]}" "$AGY_HOST" "git -C $AGY_ROOT pull -q --rebase" >/dev/null 2>&1
  if [ "$MIX" = 1 ]; then EXP_FIG_ROOT="$P_ROOT" node tools/exp-mix.js dump "$T/map.json" "${PIDS[@]}" > "$T/q.txt" 2>/dev/null
  else EXP_FIG_ROOT="$P_ROOT" node tools/exp-dump.js "$pid" > "$T/q.txt" 2>/dev/null; fi
  # 法條題：把題目引到的現行條文附進 prompt（2026-12-11 夜檢，E7）——模型憑記憶寫的條號常是錯的。
  # 0 token（本機 pickle），上限 24000 字免得法規題整卷灌爆 context；沒引到法條就是空的
  : > "$T/law.txt"
  # 題目多半不寫條號（保險 9,000 題只有 388 題有），改成每題另附最像的條文；固定附的法規在 law-fixed.json、
  # 一次影響很多題的修法寫在 law-notes.json（12/30 夜檢）
  law_n=$(timeout 120 python3 tools/law.py --for "${PIDS[@]:-$pid}" --max 24000 < "$T/q.txt" 2>>"$T/err.txt")
  [ "${#law_n}" -gt 40 ] && printf '=== 現行條文（全國法規資料庫原文，出處與條號照這裡寫；有些是程式依題目挑的相近條文，不相關就不要引）===\n%s\n' "$law_n" > "$T/law.txt"
  sed -e "s|__ROOT__|$P_ROOT|g" -e "s|__PID__|$pid|g" -e "s|__T__|$P_T|g" tools/exp-prompt.md | sed -e "/__LAWS__/{r $T/law.txt" -e 'd}' -e "/__QUESTIONS__/{r $T/q.txt" -e 'd}' > "$T/prompt.md"
  # 回合上限：沒圖 1（一則回覆寫兩個檔）、有圖 2（先一次 Read 全部圖）；同一卷連續第二次不設限
  MAXT=1; grep -q '圖檔：' "$T/q.txt" && MAXT=2; [ "$first" = "$prev_pid" ] && MAXT=""; prev_pid="$first"
  t0=$(date +%s)
  run_model "$T/prompt.md" "$T/out.json"
  rc=$?; secs=$(( $(date +%s) - t0 ))
  if [ "$ENGINE" = openai ] && [ "$rc" -eq 10 ]; then
    log "$pid OpenAI 贈額暫停（rc=10），worker 停下：$(tail -c 200 "$T/err.txt" | tr '\n' ' ')"
    report "⏸ $(now) 詳解 worker（openai）停下：OpenAI 贈額暫停（到上限、用完或金鑰被拒），$pid 沒寫。"
    break
  fi
  usage=$(python3 - "$T/out.json" <<'PY' 2>/dev/null
import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception: print("in=? out=? cost=?"); sys.exit()
u=d.get("usage",{}) or {}
i=(u.get("input_tokens",0)+u.get("cache_read_input_tokens",0)
   +u.get("cache_creation_input_tokens",0)+u.get("cache_read_tokens",0))
c=d.get("total_cost_usd")                      # agy（訂閱制）不回這欄
cost=f" cost=${c:.2f}" if isinstance(c,(int,float)) else ""
print(f"in={i//1000}k out={u.get('output_tokens',0)//1000}k{cost} turns={d.get('num_turns','?')}")
PY
)
  # 撞額度／登入問題：不算失敗，等 30 分再試同一卷（EXP_STOP_ON_QUOTA=1 則直接收工）
  if grep -qiE 'usage limit|rate limit|overloaded|login|credit balance|insufficient balance|HTTP 40[12]|authentication|resource_exhausted|quota|permission denied|connection (refused|closed)' "$T/err.txt" "$T/out.json" 2>/dev/null && [ ! -s "$T/patch.json" ]; then
    why=$(err_reason "$T/err.txt" "$(err_reason "$T/out.json" "額度或連線錯誤 rc=$rc")")
    if [ "${EXP_STOP_ON_QUOTA:-0}" = 1 ] && grep -qiE 'quota|usage limit|rate limit|resource_exhausted' "$T/err.txt" "$T/out.json" 2>/dev/null; then
      log "$pid 額度已滿（rc=$rc）：${why}，收工"
      report_warn "quota-${TAG:-worker}" "⏸ $(now) 詳解批次${TAG:+（${TAG}）}額度已滿收工。原因：${why}"
      break
    fi
    log "$pid 額度或連線問題（rc=$rc）：${why}，等 30 分"
    [ "$DRY" = 1 ] && break
    consec_fail=$((consec_fail+1)); [ "$consec_fail" -ge 6 ] && { report_warn "quota" "⚠️ $(now) 詳解 worker（${ENGINE}）連續 6 次撞額度／連線問題，先停。原因：${why}"; break; }
    sleep "${EXP_QUOTA_SLEEP:-1800}"; continue
  fi
  # codex 週額度暫停：跑到一半被主線停掉的那卷不算失敗，回頭等（wait_quota），解除後重寫
  if [ ! -s "$T/patch.json" ] && [ ! -s "$T/skip.json" ] && codex_hold; then
    log "$pid 被 codex 週額度暫停中斷（rc=$rc ${secs}s），不算失敗，等解除後重寫"
    [ "$DRY" = 1 ] && break
    [ "$ONCE" = 1 ] && break; continue
  fi
  # 題圖剛加、runner 還沒拿到（別人的 commit 還沒推完）：等 2 分再試，最多 5 次，不算失敗（2026-12-07 因此一條連敗 3 次收工）
  if grep -q 'image unavailable' "$T/err.txt" 2>/dev/null && [ ! -s "$T/patch.json" ] && [ "$DRY" != 1 ] && [ "${imgwait:-0}" -lt 5 ]; then
    imgwait=$((${imgwait:-0}+1)); log "$pid 題圖還沒到 runner，等 2 分再試（$imgwait/5）"; sleep 120; continue
  fi
  imgwait=0
  if [ ! -s "$T/patch.json" ] && [ ! -s "$T/skip.json" ]; then
    why=$(err_reason "$T/err.txt" "模型沒寫 patch/skip（rc=$rc）")
    log "$pid 失敗：模型沒寫 patch/skip（rc=$rc $usage ${secs}s）${why}"
    fails=$((fails+1)); consec_fail=$((consec_fail+1))
    if [ "$MIX" = 1 ]; then printf '%s\n' "${PIDS[@]}" >> "$NOMIX"; else note_fail "$pid"; fi
    [ "$consec_fail" -ge 3 ] && { report_warn "nopatch" "⚠️ $(now) 詳解 worker（${ENGINE}）連續 3 卷失敗（最後 $pid），先停。原因：${why}"; break; }
    [ "$ONCE" = 1 ] && break; continue
  fi
  [ -s "$T/patch.json" ] || echo '[]' > "$T/patch.json"
  [ -s "$T/skip.json" ] || echo '[]' > "$T/skip.json"
  if [ "$MIX" = 1 ]; then   # 換回真的 pid；格式不過或漏寫的卷之後單卷寫
    node tools/exp-mix.js back "$T/map.json" "$T" > "$T/left.txt" 2> "$T/chk.txt"
    if grep -q . "$T/left.txt"; then grep . "$T/left.txt" >> "$NOMIX"; log "mix 有 $(grep -c . "$T/left.txt") 卷沒寫成，改單卷：$(head -2 "$T/chk.txt" | tr '\n' ' ')"; fi
  fi
  # 驗格式（set-exp 逐題擋）。有錯就把錯誤送回給模型修一次；再錯就這卷記失敗
  if ! node tools/set-exp.js "$T/patch.json" > "$T/chk.txt" 2>&1; then
    log "$pid 格式退回，重試一次：$(grep -c '' "$T/chk.txt") 行"
    { cat "$T/prompt.md"; printf '\n\n=== 上一次的 patch.json 被退回，錯誤如下，請修正後重新寫 patch.json 與 skip.json ===\n'; cat "$T/chk.txt"; printf '\n=== 上一次的 patch.json ===\n'; cat "$T/patch.json"; } > "$T/prompt2.md"
    run_model "$T/prompt2.md" "$T/out2.json"
    if ! node tools/set-exp.js "$T/patch.json" > "$T/chk.txt" 2>&1; then
      why=$(head -2 "$T/chk.txt" 2>/dev/null | tr '\n' ' ' | cut -c1-160)
      log "$pid 失敗：格式兩次不過 ${why}"
      fails=$((fails+1)); consec_fail=$((consec_fail+1)); note_fail "$pid"
      [ "$consec_fail" -ge 3 ] && { report_warn "fmt" "⚠️ $(now) 詳解 worker（${ENGINE}）連續 3 卷格式驗證不過（最後 $pid），先停。原因：${why:-格式驗證失敗}"; break; }
      [ "$ONCE" = 1 ] && break; continue
    fi
  fi
  n_written=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))))" "$T/patch.json" 2>/dev/null || echo 0)
  if [ "$DRY" = 1 ]; then   # 試跑：格式驗過就停，不動題庫、exp-skips.json、PROGRESS.md、git
    cp "$T"/patch.json "$T"/skip.json "$T"/out.json "$T"/err.txt "$DRYDIR"/ 2>/dev/null
    n_skip=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))))" "$T/skip.json" 2>/dev/null || echo 0)
    log "$pid [dry] 引擎=$ENGINE_NAME 寫 $n_written 跳 $n_skip $usage ${secs}s"
    echo "dry: $pid 引擎=$ENGINE_NAME 寫 $n_written 跳 $n_skip $usage ${secs}s → $DRYDIR"
    break
  fi
  exec 9>"$CLOCK"; flock -x 9          # 以下改共用的檔與 git，多條同時寫時排隊（單條時拿鎖也無妨）
  if [ "$MIX" = 1 ]; then n_skip=$(node tools/exp-skip-bulk.js "$T/skip.json" 2>>"$T/err.txt") || { log "$pid 跳過清單寫入失敗：$(tail -c 200 "$T/err.txt")"; n_skip=0; }
  else n_skip=$(node tools/exp-skip-add.js "$pid" "$T/skip.json" 2>>"$T/err.txt") || { log "$pid 跳過清單寫入失敗：$(tail -c 200 "$T/err.txt")"; n_skip=0; }; fi
  if [ "$n_written" -gt 0 ]; then
    node tools/set-exp.js "$T/patch.json" --write > /dev/null 2>&1
    node tools/build-index.js --write > /dev/null 2>&1
    if ! node test/test.js > "$T/test.txt" 2>&1; then
      why=$(tail -2 "$T/test.txt" 2>/dev/null | tr '\n' ' ' | cut -c1-160)
      log "$pid 失敗：test.js 不過，還原 ${why}"
      for p in "${PIDS[@]}"; do git checkout -- "js/data/exam/$p.js"; done 2>/dev/null; git checkout -- js/data/exams.js js/data/noexp.js index.html llms.txt 2>/dev/null; for p in "${PIDS[@]}"; do git checkout -- "exam/$p" 2>/dev/null; done
      flock -u 9
      fails=$((fails+1)); consec_fail=$((consec_fail+1))
      if [ "$MIX" = 1 ]; then printf '%s\n' "${PIDS[@]}" >> "$NOMIX"; else note_fail "$pid"; fi
      [ "$consec_fail" -ge 3 ] && { report_warn "test" "⚠️ $(now) 詳解 worker（${ENGINE}）連續 3 卷測試不過（最後 $pid），先停。原因：${why:-test.js 失敗}"; break; }
      [ "$ONCE" = 1 ] && break; continue
    fi
    for p in "${PIDS[@]}"; do node tools/build-pages.js --only "$p" --write > /dev/null 2>&1; done
  elif [ "$n_skip" -gt 0 ]; then   # 只有跳題也要更新 noexp.js 與靜態頁的說明
    node tools/build-index.js --write > /dev/null 2>&1
    for p in "${PIDS[@]}"; do node tools/build-pages.js --only "$p" --write > /dev/null 2>&1; done
  fi
  # 進度區塊寫進 PROGRESS.md（喚醒腳本與接手的人只看這個檔；§17）
  # 同一個理由的題號併成一行（deepseek 引擎一卷可能跳 70 幾題圖片題，逐題列會把 commit 訊息洗爆）
  skipreasons=$(python3 -c "
import json,sys,collections
g=collections.OrderedDict()
for s in json.load(open(sys.argv[1])): g.setdefault(s['reason'],[]).append((s['pid']+' ' if '$MIX'=='1' else '')+str(s['n']))
print('；'.join('#'+','.join(ns[:20])+('…' if len(ns)>20 else '')+' '+r for r,ns in list(g.items())[:8]))" "$T/skip.json" 2>/dev/null)
  python3 - "$ROOT/PROGRESS.md" "$pid" "$title" "$n_written" "$n_skip" "$(now)" "$MATCH" "$ENGINE_NAME" <<'PY'
import sys,re
f,pid,title,w,s,ts,match,engine=sys.argv[1:]
txt=open(f,encoding='utf-8').read()
block=f"<!-- exp-worker:start -->\n（自動更新，勿手改）詳解批次由 tools/exp-worker.sh 逐卷開新 session 執行（範圍 {match}，引擎 {engine}）。最後一卷：{pid} {title}，寫 {w} 題、跳過 {s} 題，{ts} 台北。跳過的題記在 tools/exp-skips.json；失敗的卷在 ~/.claude/exp-worker.failed；每卷紀錄 ~/.claude/exp-worker.log。\n<!-- exp-worker:end -->"
if '<!-- exp-worker:start -->' in txt:
    txt=re.sub(r'<!-- exp-worker:start -->.*?<!-- exp-worker:end -->',lambda m:block,txt,flags=re.S)
else:
    txt=txt.replace('\n## ',f"\n{block}\n\n## ",1)
open(f,'w',encoding='utf-8').write(txt)
PY
  # 只 add 存在的路徑：待上架區的卷沒有 exam/<pid> 靜態頁，路徑不存在 git add 會整個失敗、什麼都沒暫存，
  # commit 就靜默失敗（2026-11-05 不動產經紀人／記帳士 97 卷全部沒 commit，靠 04:00 存檔才收進 git）
  addp=(); for x in "${PIDS[@]/%/.js}" ; do addp+=("js/data/exam/$x"); done
  for x in js/data/exams.js js/data/noexp.js index.html llms.txt "${PIDS[@]/#/exam/}" sitemap.xml tools/exp-skips.json tools/exp-skip-log.json PROGRESS.md; do [ -e "$x" ] && addp+=("$x"); done
  # git 失敗不再吞掉（2026-12-10 夜檢）：add／commit／push 失敗就記 log、TG 告警、停掉這一條，詳解留在工作目錄等人補 commit
  gitfail() { log "🔴 $pid git $1 失敗：$(tail -c 300 "$T/git.err" 2>/dev/null | tr '\n' ' ')"; report "🔴 $(now) 詳解批次第 ${INST:-1} 條停下：$pid 的 git $1 失敗（紀錄 ~/.claude/exp-worker.log）。詳解在工作目錄，補 commit 後再開"; exit 1; }
  git add "${addp[@]}" 2> "$T/git.err" || gitfail add
  git diff --cached --quiet || git commit -q -m "[kaohero/${ENGINE}] 詳解：${title} ${n_written} 題$( [ "$n_skip" -gt 0 ] && printf '（跳過 %s 題：%s）' "$n_skip" "$skipreasons")

worker: $usage ${secs}s engine=$ENGINE_NAME" 2> "$T/git.err" || gitfail commit
  pushed=0; for i in 1 2 3; do git push -q 2> "$T/git.err" && { pushed=1; break; }; git pull --rebase --autostash -q 2>> "$T/git.err"; sleep 5; done
  [ "$pushed" = 1 ] || gitfail push
  # Promote complete years only. Serialize queue changes with the daily release.
  if ! (
    flock -x 8 || exit 1
    names=$(node tools/release-next.js --promote-ready) || exit 1
    if [ -n "$names" ]; then
      git commit -q --only -m "[kaohero/${ENGINE}] 詳解完成，排入 $names" -- tools/release-queue.json && git push -q || exit 1
      report "已寫完並排入每日上架：$names"
    fi
  ) 8>"$HOME/.cache/kaohero-release.lock"; then
    report "詳解已存檔，年度入列失敗，請核對 release-queue.json"
    exit 1
  fi
  flock -u 9
  log "$pid 寫 $n_written／待 $n_todo 跳 $n_skip $usage ${secs}s"
  done_papers=$((done_papers+1)); done_q=$((done_q+n_written)); done_skip=$((done_skip+n_skip)); consec_fail=0
  year_papers=$((year_papers+1)); year_q=$((year_q+n_written)); year_skip=$((year_skip+n_skip))
  [ $(( $(date +%s) - last_report )) -ge 900 ] && report_progress "進度（${year} 年進行中，剛做完 ${pid}）"
  [ "$ONCE" = 1 ] && break
  [ "$LIMIT" -gt 0 ] && [ "$done_papers" -ge "$LIMIT" ] && break
done
log "收工：${done_papers} 卷、${done_q} 題、跳 ${done_skip}、失敗 ${fails}"
if [ -n "$INST" ]; then mkdir -p "$SUMDIR"; echo "$done_papers $done_q $done_skip $fails" > "$SUMDIR/$INST.sum"; fi
exit 0   # 單條模式 INST 空，舊寫法最後一行 [ -n ] && … 回 1，正常收工也被 systemd 記成失敗（12/10 unit-fail-watch）
