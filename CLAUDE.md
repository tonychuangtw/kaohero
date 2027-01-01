# kaohero — 考英雄（國家考試考古題站）

這是 `claude-telegram@kaohero` 線的 workdir（bot 由 Tony 於 2026-09-09 開設）。
2026-09-09 從 chinese 線分出：chinese 專心 K12Review／LanExamMock／補習複習，本線專責考英雄。

## 撰寫引擎：線誰當班就誰寫（2026-12-07 Tony TG 4774，shared.md §13）

Tony：「之後哪個當班那條線就都當班的寫…要換另一個AI寫. 就直接把當班的也切過去」。詳解、申論參考、勘誤都一樣，批次沒有自己的引擎設定。

- exp-worker 每卷開始前讀 `line-engine.sh kaohero --check` 的「現在由：」，線切了就跟著換並在頻道講一句，不用重啟；查不到就等，不猜
- 要換 AI 寫：Tony 在本線 `/engine claude|codex|gemini`。⛔ 不替批次另外指定引擎；`EXP_ENGINE` 只在 `--dry` 試跑或測試（`EXP_STATE`）有效
- 一律用訂閱，不用 API 贈額（claude 帶 `CLAUDE_CREDIT=off`）
- `tools/exp-engine.sh` 只剩 `status` 與 `restart [--par N]`（條數）
- codex 當班時 runner 的 `tools/exp-codex.py` 逐卷呼叫，回傳 JSON 驗過題號再寫入；gemini 當班＝runner 的 agy 預設模型
- exp-batch／note-batch／essay-ref-batch 三支停用中，這些由線本體寫；要重開先改成讀當班引擎（下方申論段的 `REF_ENGINE` 分工是 2026-10 的舊做法）

## 站台

- 站名：**考英雄**（2026-09-09 由「考古英雄」更名，取「靠英雄」諧音並與網址 kaohero 一致）。網頁 title 仍保留「國家考試考古題」關鍵字，說明頁有一行舊名對照
- repo：github.com/tonychuangtw/kaohero（2026-09-09 已從 kaoguhero 改名）
- **正式網址：https://kaohero.com** （2026-09-09 上線；**2026-10-04 起由 Cloudflare Pages 供應**，專案 `kaohero`，測試網址 kaohero.pages.dev）
  - 搬家原因：GitHub Pages 整站上限 1GB，10/04 已用 733MB。Pages 沒有總量上限，但**一次部署最多 2 萬個檔**（10/04 約 1.19 萬）
  - **題目圖片 `img/q/` 不上 Pages，放 R2**（bucket `kaohero-img`，網址 https://img.kaohero.com/q/…）。前端由 `js/config.js` 的 `IMG_BASE`＋`window.khImg()` 換址，
    `build-pages.js`、`build-anki.py` 也照這個規則；repo 裡仍留原檔（新圖照舊放 img/q/，部署時自動補傳 R2）。`_redirects` 把舊路徑 /img/q/* 轉到 R2
  - **部署：push 不會馬上上線**。`cf-deploy.timer` 每 10 分跑 `tools/cf-deploy.sh`（HEAD 有變才做）：補傳新題圖到 R2 → rsync 網站檔到 ~/.cache/kaohero-deploy
    （排除 tools／docs／test／img/q／*.md）→ `wrangler pages deploy`。急的話手動 `bash tools/cf-deploy.sh --force`；紀錄 ~/.claude/cf-deploy.log
  - 憑證 `~/.config/cloudflare/kaohero.env`：`CF_PAGES_TOKEN`（Pages／R2／DNS 編輯）、`CF_ACCOUNT_ID`；`CF_API_TOKEN` 是舊的只管 DNS。都不進 git
  - DNS：apex 與 www 都是 CNAME → kaohero.pages.dev（橘雲）；img → R2；api → Cloudflare Tunnel。切換前的記錄備份在 ~/.cache/kaohero-dns-backup-20261004.json（回滾用）
  - 舊的 GitHub Pages 沒關，當備援與 tonychuangtw.github.io/kaohero 的轉址；repo 根目錄 `CNAME` 檔留著給它用。它的 1GB 上限不再影響正式站。備援站不再隨 push 更新，要更新時手動執行 `gh workflow run pages.yml`。
  - 檔案數快到 2 萬時 cf-deploy 會停下不部署（log 有 🔴）：先想辦法把東西搬 R2，不要硬塞
  - 後端已在 `.env` 加 `EXTRA_ORIGINS=https://kaohero.com,https://www.kaohero.com`（server.js 既有機制，不必改程式）
  - Google OAuth 的 authorized JavaScript origins 已加入兩個新網域
  - 舊網址 https://tonychuangtw.github.io/kaohero/ 仍可用；更舊的 /kaoguhero/ 由 rootsite 404 MAP 轉址救援
- 內部識別碼 2026-09-09 一併改為 kaohero（Tony：「現在還沒有使用者，直接改以免以後麻煩」）：`js/config.js` 的 `APP: 'kaohero'`、localStorage 的 `kaohero.v1` / `kaohero.prefs`、後端 `claude-shared/projects/LanExamMock/backend/kaohero.js` 與 `server.js` 的 `APPS.kaohero`、DB `progress.app` 值
- 本機 clone：`~/TelegramClaude/kaoguhero`（目錄名維持舊名，避免動到 tg session／unit 設定）
- 純靜態站，vanilla JS、無 build；push 到 main 後 10 分鐘內由 cf-deploy 部署到 Cloudflare Pages
- 規模：2,377 卷 / 109,281 題，四大類（醫事、高普考、地方特考、專技）

## 逐題詳解（目前主線工作）

**上架即接續詳解（2026-11-10 Tony 定案）**：新題庫一旦獲准上架，就直接啟動既有 exp-worker 補寫詳解、驗證並更新站台，不必再問是否要寫。新考期是否收錄仍先詢問；同意收錄即包含後續詳解。由本線當班的引擎寫，用訂閱、不走 API 贈額；無法可靠解答的題照原規則記錄跳過。

Tony 2026-09-06 15:40「依序開始全部寫解析」、「除非有什麼解決不了一定要問的問題，不然都做到完為止」。

**格式硬規則**（`tools/set-exp.js` 會擋）：
- 第一行 `✅ (正解字母) …`，字母必須等於該題 `a` 索引
- 中間**剛好三行** `❌ (X) …`
- 最後一行 `📚 出處：…`

**每卷做法**：
1. 讀題：
   ```
   cd ~/TelegramClaude/kaoguhero && node -e "global.window={};require('./js/data/exam/<pid>.js');const p=window.APP_EXAM_PAPERS['<pid>'];const L=['A','B','C','D'];p.qs.filter(q=>q.n<=40).forEach(q=>{console.log('#'+q.n+' '+q.q);q.o.forEach((o,i)=>console.log('  '+L[i]+') '+o));console.log('  ANS='+L[q.a])})"
   ```
   （後半改 `q.n>40`；一次讀 40 題，避免單次輸出過長）

   **閱讀測驗類（教師檢定 `tea-*` 的國語文、高普考國文等）題目掛在 `q.psg` 的文章上，上面那行指令看不到文章，一定要改用這行**：
   ```
   cd ~/TelegramClaude/kaoguhero && node -e "global.window={};require('./js/data/exam/<pid>.js');const p=window.APP_EXAM_PAPERS['<pid>'];const L=['A','B','C','D'];let last=null;p.qs.filter(q=>q.n<=15).forEach(q=>{if(q.psg&&q.psg!==last){console.log('【文章】'+q.psg);last=q.psg;}console.log('#'+q.n+' '+q.q);q.o.forEach((o,i)=>console.log('  '+L[i]+') '+o));console.log('  ANS='+L[q.a])})"
   ```
   （教檢每卷只有 25～40 題，分兩批讀即可；轉檔時下一段的引文常被黏在上一題最後一個選項的尾巴，屬已知瑕疵，不影響作答）
2. 用 **Write 工具**寫 patch JSON（`[{pid,n,exp}]`）到 scratchpad，heredoc 容易被跳脫字元咬掉
3. `node tools/set-exp.js <patch> --write && node tools/build-index.js --write && node test/test.js`
4. commit + push

⚠️ **每寫完一卷一定要跑 `node tools/build-index.js --write`**，否則首頁與各卷卡片上的「自撰詳解」數字不會更新（2026-09-08 Tony 回報「數字怎麼都沒增加」）。

**⚠️ 圖片題其實有圖，不要當成不能作答**（2026-09-11 查證）：選項是空字串的題，題目物件裡有 `needfig:true` 與 `fig:"img/q/xxx.webp"`，圖檔就在 repo 裡、網頁上也顯示得出來，考生看得到圖。用終端機讀題只會看到空字串，**要用 Read 工具打開那個 webp 檔**（Read 讀得了 webp）判讀後再寫解析。全站 1,603 題有圖，藥師 199 題、高普考 574、地方特考 658。

**該跳過不要硬寫的題**：
- 題幹寫「下圖／下表」但物件裡沒有 `fig` 欄位（真的沒圖）
- 題幹或選項在轉檔時毀損、缺公式的題
- 官方答案與教科書明顯衝突的題（寧可不寫，不要寫出誤導內容）

## exp-worker 多條同時寫（2026-12-03 Tony TG 1618）

- `bash tools/exp-engine.sh restart --par 5`：unit 帶 `EXP_PAR=5`，exp-worker.sh 當母程式開 5 條子 worker，不帶 `--par` 沿用目前條數，`--par 1` 回一條
- 不會兩條寫同一卷：子 worker 用 `~/.cache/exp-claims/<pid>/` 認領（mkdir 原子；認領者死了可接手）。寫入題庫之後的整段（exp-skips、set-exp、build-index、test、build-pages、PROGRESS、commit、push、排入上架）拿 `~/.cache/kaohero-exp-commit.lock` 排隊
- log 每行前面 `[N]` 是第幾條；TG 只有第 1 條每 15 分報總剩餘，全部收工由母程式報一次總數
- **零星題合併寫（2026-12-07）**：只剩 5 題以下的卷，一次認領多卷湊約 35 題（`EXP_MIX_Q`）叫一次模型，log 顯示 `mix`。`tools/exp-mix.js dump` 合成假卷、`back` 換回真的卷號題號；
  沒寫成的卷記進 `nomix`，同一次執行改回單卷寫。排序在 `tools/exp-next.js`：七天內上架 → 零星卷 → 大卷。exp-next 每卷都重讀，改排序要跟 worker 一起換上
- 新收考試抄進站後先跑 `node tools/exp-reuse.js --out p.json && node tools/set-exp.js p.json --write`：別卷已有同題（題幹、選項、正解、文章全同）的詳解直接套用
- 測試副本的 origin 要改成本機 bare repo，否則 worker 會 pull 到正式 repo 的新 commit 而衝突（症狀：第二輪就「已無待寫卷」）
- 測試不要動正式 repo：`EXP_ROOT=<複製的 repo> EXP_STATE=<狀態目錄> EXP_TGSEND=<假送訊> EXP_ENGINE=claude EXP_CLAUDE_BIN=<假模型>`。複製的 repo 要自己設 `git config user.name/email`（brain 沒有全域 git 身分，否則 commit 靜默失敗、檔案停在已暫存）

## exp-worker 停下來時怎麼判（踩過的坑，2026-09-17）

worker 從不「掛掉」，`systemctl --user is-active exp-worker` 永遠是 active —— 它撞到錯就睡 30 分再重試，
所以**光看 active 看不出它其實在空轉**。判斷一律看 `tail ~/.claude/exp-worker.log` 的最後幾行有沒有在寫卷。

**症狀 A：`額度或連線問題（rc=1）：error: Individual quota reached ... Resets in NNNh`**
- 認法：`Resets in` 後面是**幾十～一百多小時**（不是 1h 內）＝ agy 的 **Gemini 週限**被用光，不是暫時塞車。
  同一行如果是 `Resets in 1h24m` 那種，就真的只是小時級限流，等它自己過。
- 查證：`bash ~/TelegramClaude/claude-shared/tools/agy-usage.sh`（會直接印「Gemini 週限：已用 100%（台北 MM/DD HH:MM 重置）」）。
- 處理：只有 gemini 當班才會遇到。不要自己替批次換引擎；在頻道告訴 Tony 額度何時重置，由 Tony 決定要不要 `/engine` 切線。
- 實例：2026-09-17 20:38 最後一卷 tou-110-1-d006，之後每 30 分重試一次同樣的錯，Gemini 週限 09/23 10:26 才重置。

**症狀 B：`~/.claude/exp-worker.failed` 裡有卷** → 那是真的失敗（工具或題庫問題），要查原因、修完再 `systemctl --user start exp-worker`。

**症狀 C：worker 收工了，`git status` 還有某卷的 `js/data/exam/<pid>.js`／`exam/<pid>/` 沒 commit**（2026-10-04 loc-106-1-b002）：
log 有「寫 14／待 14」，但那次 commit 撞到申論批次的 index.lock 沒成功，詳解只留在工作目錄（站上 cf-deploy 是從工作目錄部署的，
所以線上看得到、git 裡沒有）。處理：`node tools/build-index.js --write && node test/test.js` 後把那卷的兩個路徑加 `js/data/exams.js` 補 commit。

**症狀 D：log 每卷都「寫 N／待 N」，但 `git log` 沒有「詳解：…」commit，`journalctl --user -u exp-worker` 每卷一段 `no changes added to commit`**（2026-11-05 不動產經紀人／記帳士 97 卷）：
待上架區的卷沒有 `exam/<pid>/` 靜態頁，舊版 `git add` 帶了不存在的路徑就整個失敗、什麼都沒暫存。11/06 已改成只 add 存在的路徑；
再看到這個症狀先 `git status` 把那些卷補 commit（當時是 brain 04:00 存檔順手收走的）。

**症狀 E：log「失敗：模型沒寫 patch/skip … ValueError: image unavailable: /home/tonychuangtw/…/img/q/xxx.webp」**（2026-12-03 新收醫事放射師）：
codex／agy 在 runner 讀圖，新卷的圖剛 push、runner 的 clone 還沒 pull。exp-worker.sh 每卷前已改成 codex 也先 pull；再看到就 `ssh tonychuangtw@192.168.1.173 'cd ~/TelegramClaude/kaoguhero && git pull'`，把 `~/.claude/exp-worker.failed` 裡那卷刪掉再啟動。
新收考試要**先補圖再開 worker**：gen_bank 只裁「選項空白」的題，題幹寫「下圖」的題不會裁（醫事類一種考試常有上百題），不補圖 codex 會整批跳過。做法見 `~/exam-pdfs/med5/tools/figfix.py`。

**症狀 F：多條模式其中一條提早「收工：… 失敗 3」，log 是同一卷連 3 次「timed out after 2400 seconds」**（2026-12-03 第 1 條卡 vet-114-2-vet5 兩小時後收工，Tony 以為停了）：
codex 讀圖的 80 題卷要 37～40 分，舊逾時 2400 秒太緊；`tools/exp-codex.py` 已改 3600。同卷後來被別條寫完就不用補。
**codex 週限**：log 一整排「codex failed rc=1」、每次只花 4～5 秒＝額度用完，runner 上 `codex exec "reply ok" </dev/null` 會印 `try again at <UTC 時間>`；線被切回 Claude 時 worker 會跟著換，沒切就等重置。
- 12/29 補三道防線：`tools/exp-codex.py` 失敗時從 `events.jsonl` 帶出最後錯誤訊息到 stderr（不印 traceback，讓 worker 認得出 `usage limit`）；`tools/exp-worker.sh` 同原因告警 6 條共用 `~/.cache/kaohero-exp-warn.ts` 一小時最多一則並直接寫原因；`tools/engine-relay.sh` 發現連續 2 輪都是 0 卷就先停 30 分（`~/.cache/kaohero-relay-worker.backoff`）再試並報一則原因（測試：`bash test/exp-worker-warn-test.sh`、`bash test/engine-relay-test.sh`）。

**每卷啟動瘦身（2026-11-06 主線查帳）**：claude 引擎帶 `--setting-sources "" --exclude-dynamic-system-prompt-sections --max-turns 1`（有圖 2），
不載 shared.md／本檔／MEMORY.md（每卷省約 43k token 快取寫入），寫完兩個檔就停。40 題卷 US$0.77–0.95 → US$0.41，格式與品質不變；細節與實測在 `tools/exp-worker.sh` 檔頭。
⚠ 所以**寫詳解要守的規則一律寫進 `tools/exp-prompt.md`**，寫在這份 CLAUDE.md 模型看不到。rc=1／`error_max_turns` 是正常的，看 patch.json 有沒有寫。
⚠ 排批次估費用用 `claude-credit.sh --spent`（主線改成含帳本外用量）的數字，別用 PROGRESS 舊估計（11/06 以為剩 US$112，實際約 US$74）。

worker 會用的引擎是 claude／codex／agy（gemini 當班），跟本線當班走；deepseek／openai 的程式還在，只能 `--dry` 試跑。

**claude 引擎只走訂閱、不走 API 贈額（2026-11-08 Tony TG 3834：「kaohero 的 worker 不是定時排程類型的，以後不用走 API 贈額」）**：
`exp-worker.sh` 呼叫 claude-credit.sh 時帶 `CLAUDE_CREDIT=off`（只走訂閱，帳本照記 route=sub），不碰 Claude 贈額、也不自動改走 OpenAI；
wait_quota 守門照舊。同日上午做過的「Claude 贈額 → OpenAI 贈額 → 訂閱」自動三段已撤回（git 7398f2865 可查）。
**人工開跑的三支批次也一樣**（11/08 Tony TG 3836／3837，shared.md §11「人工啟動的大批次一律訂閱」）：`note-batch.sh`、`exp-batch.sh`、`essay-ref-batch.sh` 檔頭 `export CLAUDE_CREDIT=off`。
單卷試跑：`tools/exp-worker.sh --pid <卷> --redo 1 --dry`（不寫題庫、不 commit、不送 TG，結果在 `~/.cache/exp-dry/`）。

**openai 引擎（`tools/exp-openai.js`，2026-11-06 主線派工試寫）**：只經 `claude-shared/tools/openai-credit.py` 打（金鑰在 runner，⛔ 不自己拿金鑰），prompt 是 `tools/exp-prompt-oa.md`（不是 exp-prompt.md，改規則兩份都要改）。預設 gpt-6-astra＋`--flex`＋`--effort medium`，20 題一段 3 段並行；圖用 `--image` 附上（題目裡改寫成「附圖 k」）。離開碼 10＝贈額暫停 → worker 直接停下通知，不重試、不留半卷。單卷試跑：`EXP_OA_STATS=/tmp/s.json node tools/exp-openai.js <pid> <outdir>`（`EXP_OA_MODEL` 換模型）。實測消防 3 卷每卷 US$0.20～0.32、1～1.5 分，跳題比 claude 多（不確定的數值會 skip）。gpt-5.4-mini 便宜三倍但錯誤選項常只寫「不符」，不要用。共用上限 31 天 US$100（全線共用），查 `openai-credit.py --spent`；大批次要 Tony 經主線點頭。

**⛔ 除非 Tony 當次指定，不然不要用 DeepSeek（2026-09-19 11:40 Tony 定案：「除非我有指定，不然不要再用 DeepSeek」）**
起因：09/18 抽查發現它引的法條條號常常是掰的（詳見下段），09/19 又發現該修的 558 題一直沒修。
已經由 DeepSeek 寫好的詳解暫時保留（內容抽查品質良好，問題只在條號），引條號的已全部清掉重寫。

**⛔ 法規題不要用 DeepSeek（2026-09-18 Tony 抽查後定案：「deepseek 不懂台灣法條，以後不適合做這塊」）**
內容判斷與外語、史地、常識題都好（103 卷 7,428 題／59 分鐘／US$0.86，格式零退件），
但**引用的法條條號常常是掰的，同一個考點在不同卷給不同條號**：旅行業責任保險「證件遺失 2,000 元」
被寫成第 24／12／5 條（實際第 66 條、舊編 53）、緊急事故 24 小時報備寫第 54 條（實際 52／舊編 39）。
→ 導遊實務（二）`d002`／`d017`、領隊實務（二）`l002`／`l009` 這類會引條號的科目一律用 claude。
清掉已寫錯的：`node tools/exp-clear.js --grep '第\s*\d+\s*條' --pids <卷清單> --write`（原文會備份）。

**⚠ DeepSeek 一定要帶 `--no-think`**：`deepseek-flash` 預設先思考，思考字數也算 `max_tokens`，
一次寫 15 題時 8192 全被吃光 —— API 回 200、usage 顯示 out=8192，但 content 是空字串、不報錯
（症狀：撈不到任何 JSON、每段都「少了 N 題」）。`tools/exp-deepseek.js` 已內建。

**⛔ Gemini 桶用完時不要改用 agy 裡的 Claude 模型頂替（2026-09-17 實測，Tony 問過一次）**
agy 的配額分兩桶：`Gemini Models` 與 `Claude and GPT models`（`agy models` 可用的有 claude-opus-4-6-thinking、
claude-sonnet-4-6、gpt-oss-120b-medium）。Gemini 桶爆掉時 Claude 桶通常還很滿，看起來可以頂替 —— **但不行**：
- **Claude/GPT 桶是按「請求／session」計量，不是按 token**。實測一卷 80 題：
  opus-4-6-thinking 週限 95%→78%（‑17%）、耗時 1006s；sonnet-4-6 週限 78%→60%（‑18%）、耗時 396s。
  **換便宜模型完全不省**，兩者每卷都吃掉約 17～18% 週限 → 整個桶只夠 **5～6 卷**，5 小時桶只夠 **2 卷**。
- 品質兩者都好（80/80 全寫、格式合規、錯誤選項有實質理由），所以判斷依據是配額不是品質。
- 對照：gemini-3.8-flash-high 每卷約 3.5 分、一個 Gemini 週期可跑 200 卷以上 —— **批次的主力永遠是 flash**。
- 結論：Gemini 桶爆了就等它重置（週限，要等好幾天），中間用本機 claude 撐；agy 的 Claude 桶留給 ask-codex 的第二意見。
查配額：`ssh tonychuangtw@192.168.1.173 'agy -p "/usage"'`（四行：兩個家族 × 週限／5 小時，欄位是**剩餘** %）。

## 改前端時會踩到的三個坑（2026-09-21 做錯題匯出時踩過）

1. **改完 `localStorage` 一定要整頁重載，換 hash 沒用**。`js/app.js` 的 `state` 是開頁時
   `load()` 讀一次就留在記憶體，換 hash 只跑同頁路由。smoke test 裡直接寫 `kaohero.v1`
   再 `location.hash='#/xxx'`，畫面看到的還是舊資料（症狀：明明塞了錯題，匯出頁卻說「錯題本是空的」）。
   → `test/smoke.mjs` 已有 `reload()` helper，改完 storage 呼叫它。
2. **`js/i18n.js` 的 EN 字典有重複 key 會靜默覆蓋**（同一個物件字面值，後面那筆贏）。
   新增翻譯前先掃一次：
   `node -e "const s=require('fs').readFileSync('js/i18n.js','utf8');const k={},d=[];const re=/^\s*'((?:[^'\\]|\\.)*)':/gm;let m;while((m=re.exec(s))){if(k[m[1]])d.push(m[1]);k[m[1]]=1}console.log(d)"`
   撞到就把新字串改成獨一無二的說法（例：`選擇範圍` → `選擇要匯出的範圍`），不要硬蓋掉舊的。
   現存 4 組重複是舊有的，其中只有 `科目`（Subjects／Subject）兩邊值不同。
3. **列印樣式要用 `!important` 壓 body 底色**。`css/v2.css` 有一條
   `:root:not([data-theme="light"]):not(...):not(...) body{background:...}`，權重 (0,4,2) 比
   `body.kh-printing` (0,1,1) 高；不加 `!important`，使用者在列印選項勾了「背景圖形」就會印出整頁深色底。

4. **動效（`js/motion.js`／`css/motion.css`，2026-09-22）**：首屏 `.m-in` 序列、區塊 `.m-reveal` 捲動揭示，
   `render()` 結尾會 `Motion.scan(main)`。載入時已在視窗內的 reveal 一定要直接顯示（`m-now`，不跑淡入），
   否則 Lighthouse 會把它選成 LCP、多 1.7 s。量效能別用本機 python http.server（沒 gzip、分數失真），
   要比新舊就兩個版本同條件跑 `lighthouse --throttling-method=devtools`。
   另：`pkill -f "<字串>"`／`pgrep -f "<字串>"` 會比對到正在跑這行的 shell 自己（exit 144），
   字串裡放一個方括號就不會自己比到自己：`pgrep -f "lh/[g]z.js"`。
5. **首頁效能的四個機關（2026-09-22 Tony「做穩定」，線上 Lighthouse 手機 10 次 97～100，改之前是 73～99 亂跳）**，動任何一個都要重量：
   - **hero 寫死在 `index.html` 的 `#herowrap`（main 外面）**，不等 JS 就畫得出來。`viewHome` 同語言時只換數字與副標、
     **不重建節點**（重建＝新的 LCP 候選，會被算到 JS 跑完之後）；hero 標題是 `p.hero-t[role=heading]`，
     靜態 HTML 的唯一 `<h1>` 留給 SSR 那段（seoaeo h1-single／h1-kw）。資料變多時 hero 裡寫死的數字不必手改，開頁會被即時值蓋掉
   - **body 開頭 inline script** 先設 `data-page`、`m-js` 與顯示偏好（字級／主題／語言），第一格就是對的配色
   - **腳本不用 `<script src>`**，由 body 尾端的 loader 在收到 `first-contentful-paint` 後依序插入（`async=false`）。
     `defer` 或單層 rAF 都會偶發搶在首次繪製前發出請求，Lighthouse 就把 LCP 算成依賴 app.js（4 s）。
     **新增 js 檔要加進那個 loader 的清單**，版本號也在那裡改
   - **hero 標題與副標只滑不淡**（`kh-slide`）：LCP 元素從 opacity 0（連 .01 也一樣）淡入，Chrome 不算第一格繪製

6. **「承上題」要附前面的題目（`js/prev.js`，2026-12-07）**：題目單獨出現的地方（錯題、刷題、模考、匯出、Anki、寫詳解的 exp-dump／exp-mix）
   都呼叫 `KHPrev(整卷題目, 這題)`，執行時推算、不存進題庫。新增會單獨顯示題目的畫面也要接；改規則先加 `test/test.js` 的「前題判斷」案例。
7. **頁首導覽只在寬 1080 以上、中文、一般字級才攤開**，其餘收進 ☰；`test/smoke.mjs` 會量折行與溢出。smoke 印「跳過」就是沒測到，先看找不找得到 Chromium。

## 補圖：題目要看圖但題庫裡沒圖（2026-09-23 做過一輪）

有一批題題幹寫著「下圖／下表」，但圖在轉檔時沒被保留，站上等於答不了，當初都記進 `exp-skips.json` 跳過。
原始 PDF 裡圖還在，可以整題裁回來。2026-09-23 補了 1,686 題（chu 334、den 424、loc 241、pt 135、pha 122、
mlt 115、tcm 110、pol 66、tou 39、ot 37、gao 31、tea 23、nur 6、nut 3），只有 1 題沒補到。

```bash
python3 tools/figmap.py --check                      # 建 pid → 原始 PDF 對照表並驗證
node tools/fig-targets.js --out /tmp/fig.json        # 挑出要補圖的題
python3 tools/figfill.py /tmp/fig.json               # 批次裁圖到 img/q/
node tools/set-fig.js /tmp/fig-done.json --write     # 掛回題庫（只加 q.fig，不動題幹選項）
node tools/exp-skip-drop.js --has-fig --only /tmp/fig-done.json --write   # 放回詳解佇列
node tools/build-index.js --write && node test/test.js
```

**踩到的坑：**
- **題庫的 js 只留 `code`（例 112020），沒留類科代碼 c 與科目代碼 s**，但圖檔名與 PDF 檔名要三段都有。
  `figmap.py` 是直接 import `gen_civil`／`gen_bank` 的 SPECS 與 key 函式重跑一次，不另抄一份邏輯；
  **一定要跑 `--check`**（拿已經有圖的 1,026 卷驗證檔名前綴），不一致就是對照錯了。
- **同一科可能掛在兩個類科代碼底下**（藥師 305／307），硬挑會對到另一份卷。`pick()` 的順序是
  ① 跟既有圖檔對得上 ② 答案張數＝本卷題數 ③ 第一個。不加這段當時有 13 卷對錯。
- **牙醫／中醫／藥師的原始 PDF 不在 `~/exam-pdfs`**（當初收完就刪了），要先重抓：
  `python3 tools/moex-fetch.py 牙醫師 ~/exam-pdfs/den 102 115`（中醫師／藥師同理，各約 10 分鐘）。
- **教檢（tea-*）的 pid 推不回檔名**（科目名稱正規化在 gen_tqa 裡），用 `tools/figmap-tqa.py`
  以「答案張數＋第 1 題題幹」比對，206 卷對得上（民國 96、97 年那幾卷比不到，還有 1 題沒補）。
- **教檢的圖檔名有 `tea_` 前綴，PDF 檔名沒有**（`tea_103_30_5_18.webp` ↔ `103_30_5_q.pdf`）。
  拿圖檔名當 PDF 路徑會讀到空檔，`cropfig` 回的錯是 **「找不到第 N 題」**，看起來像題號認不出來，
  其實是檔案根本不存在——遇到這個錯先確認 PDF 路徑存不存在。`pid-pdf.json` 因此改成三段
  `[目錄, PDF 前綴, 圖檔前綴]`，第三段省略時跟 PDF 前綴一樣。
- **`cropfig.crop()` 每次都會把整份 PDF 重跑一次 `pdftotext -bbox-layout`**，一卷裁 10 題就是 10 倍時間。
  已加 `pages=` 參數讓呼叫端快取（`figfill.py` 就是這樣用的）。
- **補圖的題保留題目文字、只多一張圖**（不設 `needfig`、不清空選項）。因此 `test/test.js` 的
  「needfig 數＝有圖數」已改成「needfig 的題一定有圖」，不要改回去。
- 補完要 `exp-skip-drop --has-fig` **加 `--only`**：不加 `--only` 會把「本來就有圖、但圖看不清楚而跳過」
  的題也放回去，worker 只會再跳過一次、白跑一輪。

## 救回閱讀測驗／克漏字文章（2026-10-04）

exp-skips.json 裡約 1,650 題的跳過理由是「閱讀測驗題組本文未提供」——文章其實在 PDF 裡，轉檔時被當成上一題最後一個選項的續行
（症狀：某題選項 D 尾巴黏著一大段英文或「請依下文回答第 N 題至第 M 題」）。

```bash
node tools/psg-recover-dump.js /tmp/d.json && python3 tools/psg-recover.py /tmp/d.json /tmp/psg.json --show
node tools/set-psg.js /tmp/psg.json --show            # 試跑，看切掉的選項尾巴對不對
node tools/set-psg.js /tmp/psg.json --write && node tools/exp-skip-drop.js --reason-match '閱讀測驗|克漏字|本文|文章|題組' --only <{pid:[題號]}> --write
```
- 要用 `pdftotext -layout`：不帶 -layout 的原始順序在導遊領隊外語卷沒有題號、選項亂序；layout 下題號在行首、選項縮排、文章靠左
- 只做語言類 chu／gao／loc／pol／tou；醫事類的同類跳過理由是「承上題」，切到的會是上一題選項（有 A.… B.… C.… 就丟）
- 克漏字題原本是 `needfig` 空白題（圖只裁到選項列），set-psg 從 layout 那行切出選項文字、拿掉 needfig／fig
- 2026-10-04 救回 1,622 題（245 卷）、克漏字補選項 496 題、切掉黏住的選項尾巴 297 處

## 轉檔毛病：先跑檢查，再對原卷修（2026-12-07）

`node test/lint.js [--all]` 列出全站（含待上架）的轉檔毛病，訊息寫怎麼修；`test/test.js` 會擋已上架卷。新收考試抄進站後先跑到沒輸出再開 worker。
相容區漢字由 `tools/clean_compat.py` 處理，四支 gen 與 set-exp 寫檔時已自動轉。

**字形還原**：文字層的圈號全變成同一個字、或韓文變亂字時，字形編號還在。用 pymupdf `page.get_texttrace()`，每個字元的 `c[1]` 是字形編號：
MingLiU 圈號 33627＝①…33636＝⑩；韓文 Batang 的字碼＝字形編號＋36266。換別的字型要先拿看得懂的字對一次。

Gulim 字型缺的 76 個常用字（列、不、率、量、度…）字形編號對照在 `tools/gulim-gid.json`；認法是「下 何者」這種中間少一字。

**整站比對原卷的工具**（新收考試 gen 之後依序跑，都用 `~/.venvs/pdf/bin/python`）：
- `python3 tools/corr-check.py [pid…]`：更正答案檔對題庫，列出漏標送分（void）或多答案（alt）的題；12/07 抓到 36 題，備註寫「除未作答者不給分外，其餘均給分」也是送分
- `tools/supmiss.py out.json`：列出原卷有上標、題庫沒有的題（Qᴰ、血型 Jkᵃ、e^(−t) 這類 supfix 放不回去的），逐題對原卷用 set-img2t 改
- `tools/joinfix.py out.json [pid…]` → `node tools/set-join.js out.json --write`：外文換行少空格（「inventionwas」），**收外文卷 gen 完必跑**；全站跑用 `KH_PART=0/6`～`5/6` 分六份。公式、造字旁的空格會誤補，套用前看一下非外文卷的清單（12/30 補 3,840 處）
- `tools/supfix.py`：上下標還原（m2 → m²）。`tools/psg-miss.py out.json [pid…]`：題組缺文章
- `tools/fig2text.py out.json [pid…]` → `node tools/set-fig2text.js out.json --write`：整題是圖、其實是純文字的題還原成文字
- `tools/tabfix.py out.json [pid…]` → `node tools/set-tab.js out.json [--figs <目錄>] --write`：題幹裡被壓成一行的表格照原卷分列
- `tools/pdfdiff.py out.json [pid…]`：題庫與原卷逐題比字，`bank` 是題庫多出、`pdf` 是原卷多出（全站約 1 分鐘；教檢大段差異多是非選題）

- `tools/textfix.js --write <pid>`、`breakfix.py`、`ghostfix.py`、`wrapfix.py`、`blankfix.py`、`underfix.py`、`circfix.py`：排版、換行、多出的填空線、折行、漏掉的填空、底線、圈號。用法在各檔檔頭
- `tools/set-img2t.js 清單 [--write]`：照圖手抄選項／題幹的寫入工具，圖片題改回文字都用它
- `tools/inline-img.py out.json [pid…]`：找夾在文字行裡的小圖（罕用字、PO₂、√2 常做成圖，轉檔後變空格或「（）」）；看過的圖記在 `inline-img-map.json`
- `tools/rootmiss.py out.txt`（約 1 分）：根號是線條畫的、文字層沒有 √，題庫變成「15 3 牛頓」「U = I」；列出 √ 比原卷少的題，裁原卷對過再改（化學結構與電路圖會誤列）
- `tools/chemfix.js [pid…] [--write]`：化學式與離子補上下標（PaCO2 → PaCO₂）
- `tools/opt-trunc.js`（選項續行被丟）、`img2t-check.js`（手抄清單順序有沒有寫反）、`exam-sheet.py`（整卷拼成一張圖）：用法在檔頭
- `tools/optcut.py out.json [pid…]` → `node tools/set-optcut.js out.json --write`：(A)～(D) 是小圖的卷，長選項被切成兩半、短的黏在一起，照小圖位置重切（新收考試開 worker 前跑）
- `tools/thai-extract.py`＋`thai-fix.js`：泰文卷補聲調、去多餘空格（檔頭有說明）

檢查抓不到、要知道的：
- **補回掉的字或圖後要看舊詳解**：當初沒看到那個字寫的詳解可能整段錯，錯就刪 `q.exp` 重寫
- **放回詳解佇列前先看跳過理由**：只放因缺圖、毀損跳過的，官方答案有爭議的不放
- **待上架卷的圖線上 404 是正常的**，上架時才傳 R2
- **圖右邊被切掉**：原卷的圖本身超出紙張，要用 pymupdf `extract_image` 直接抽圖
- **題組缺文章但 psg-miss 沒報**：102 年國文卷的題號（含「第X題至第Y題」）是造字 U+E0C6～E0CF，工具認不出來，要看原卷
- **從 PDF 補文章後先跑 `python3 tools/clean_compat.py --write`**，不然測試會擋相容區漢字
- **沒過測試的題庫改動不要留在工作區**：worker 每卷都跑全站測試，別卷壞掉會讓它連敗 3 次收工（12/07）。改完測過立刻提交，新圖跟著一起推
- **大的中間檔放 `~/.cache/kaohero/work/`，不放 scratchpad**：brain 的 /tmp 在記憶體裡，12/07 本線塞了 2.3GB，18:56 記憶體爆掉。題庫備份、整批裁圖用完就刪；勘誤用的腳本與法規全文也在這裡
- **改 `exp-worker.sh` 後要重啟**（`tools/exp-engine.sh restart`）：bash 邊跑邊讀檔，直接改執行中的檔會出怪事，先寫成新檔再 `mv` 蓋過去
- **教檢冒號後的引文**會黏到前一題 D 選項尾巴；選項尾多出「2 1」「3 4」是下一行分數的分子分母
- **四個選項共同的開頭掉了**：選項只剩「$0 及負債$0」，題目問的卻是資產與負債；原卷每個選項前還有「應認列資產」（12/07 鐵路 112 年中會）
- **裁圖裡沒有圖**：圖被推到下一頁頂端，或「承上題」的圖在前一題。改裁下一頁，或掛前一題的圖
- **改了題目要看舊詳解**：選項原本少了根號、反相線，詳解會照錯的選項寫；錯就刪 `q.exp` 讓 worker 重寫
- **選項第一個字不見**：103～107 年部分卷的 (A)～(D) 是小圖，蓋住第一個字，要看原卷補
- **pymupdf、Pillow 在 `~/.venvs/pdf`**，系統 python 沒有。重建：`python3 -m venv ~/.venvs/pdf && ~/.venvs/pdf/bin/pip install pymupdf pillow numpy`
- **`pdftotext` 卡住不動**：腳本讀到不存在的檔會等 stdin，呼叫時加 `timeout` 與 `</dev/null`
- **圖掛成別卷的**：`tools/pid-pdf.json` 指到補辦場的 PDF（中醫 106 年第二次）。裁完要抽看題幹是否一致
- **裁出來的圖帶到下一題**：題組共用圖會被裁進上一題，要切掉並掛到後面幾題
- **畫底線、公式、結構式**在文字層看不到：整題裁圖掛 `q.fig`，文字保留；選項本身是圖才用 `needfig`
- **重裁同名圖，線上還是舊圖**：R2 補傳只比檔名。先拿 `~/.cache/kaohero-deploy.lock`，從 `~/.cache/kaohero-r2.list` 刪掉那幾個檔名，再 `CF_WAIT=1 bash tools/cf-deploy.sh --force`
  - ⚠ 邊緣與瀏覽器都快取一年、本線沒有清快取的權限：已上線的圖重裁後**改用新檔名**（同時改 `q.fig`），同名重傳只適合還沒人看過的圖。量快取要真的下載（`curl -s -o /dev/null -D -`），`curl -I` 永遠回 DYNAMIC、不準（2027-01-01）
- **一次加幾千張圖，部署會晚很久**：圖一張一張傳，全部傳完才部署網頁（`cf-deploy.log` 久沒新行，先看 `wc -l ~/.cache/kaohero-r2.list` 有沒有在增加）
- **改題庫要拿 `~/.cache/kaohero-exp-commit.lock`**，測過就提交。放著不提交，worker 測試失敗時會 `git checkout` 把那卷退回舊版（12/07 放射線器材學 112 年第二次）
- 醫師 PDF 在 `~/exam-pdfs/doc`，考選部的類科名帶「高考_」前綴

## 申論題庫（2026-09-24，Tony「付費用戶申論題可批改」的第一段）

申論卷沒有標準答案，選擇題那套收不進來；改成另一個題庫：`#/essays`（科目列表）、`#/essay/<key>`（歷年題目＋原卷 PDF 連結＋參考架構）。
類科頁（`viewTrack`）最下面「申論與其他科目」會把申論科目連過來；有選擇題但沒收的（初等／五等國文含複選題）另標。

```bash
python3 tools/moex-sweep.py ~/exam-pdfs/gao Q --essay     # 下載申論卷題目（local／pol 同理，每秒約 1 份）
bash tools/essay-refresh.sh                                 # 轉檔 gen_essay.py → essay-map.py → test → commit（拿鎖）
bash tools/essay-ref-batch.sh 12 0                          # 寫參考架構（claude -p，紀錄 ~/.claude/essay-ref.log）
```

- 資料：`js/data/essays.js`（科目索引）、`js/data/essay/<sha1 前 10 碼>.js`（每科一檔）、`js/data/essay.js`（類科→申論科目）。都是進頁才懶載，版本號在 `js/app.js` 的 `ESSAY_V`
- 科目 key＝`<exam><等別>-<正規化科目名>`（`gao1-社會學`），同年同名兩份卷才加「（主類科組）」
- **小題編號是 EUDC 造字**：`\ue129` 起是（一）（二）（三）…（選擇題卷 parse.py 把同一段對成 ①②③，那是選擇題卷的用法）
- **題目裡引用的法條條列也長「一、二、」**，切題只認比上一題大的號碼、且縮排 ≤1；跳號整卷擋下（約 1.5% 切題失敗）
- 有圖表／公式的題標 `warn`，頁面提示對照原卷；**參考架構不寫 warn 的題**（看不到圖寫不可靠）
  → 2026-10-04 改：`ESSAY_WARN_OK=fig,math,pua` 讓這些題也寫。fig／math 題 `essay-ref.py targets` 會把原卷那頁轉 PNG
  （`~/.cache/essay-pages/`，PDF 在 ~/exam-pdfs/{gao,local,pol}/pdf/），prompt 叫模型先 Read 圖；只能用本機 Claude 引擎（runner 讀不到圖）
- **對原卷手修過的題幹在 `tools/essay-fix.json`**（鍵 `考試代碼_類科_科目|題號`，值是整題題幹；2026-12-18 收 80 題）：`gen_essay.py` 重新轉檔時自動套回，題幹沒私用字了就拿掉 `pua` 警示。以後對原卷改申論題幹也加在這裡，不然重新轉檔會被洗回去
- ⚠ **重新轉檔會重寫每科的檔**：`gen_essay.py` 會先讀舊檔把 `q.ref` 依（年度, 題號）接回去；而且一定要拿 `~/.claude/essay.lock`
  （`essay-refresh.sh` 已包好），不然批次剛寫進去的參考架構會被轉檔洗掉
- 參考架構格式由 `tools/essay-ref.py set` 檢查：150～1500 字、要有【答題架構】、不准 ✅❌📚；模型判 skip 的題記在 `tools/essay-ref-skips.json` 不再挑
- ⚠ **批次停在「格式退回」**（症狀：`essay-ref.log` 最後一行「第 N 批格式退回：…長度 1567 不在 150～1500」、之後沒有新行）：
  舊版一題超長就整批退回、批次 break；一科只剩那一題時每批都挑到它。現在壞的題不寫、記在 `tools/essay-ref-rejects.json`，
  同題第二次退回就進 skip；prompt 目標字數改 600～1200（2026-09-25）
- ⚠ **批次停在「第 N 批失敗（rc=124）」、之後沒新行**（2026-09-27 04:31 停了 6 小時沒人知道）：一批 claude -p 超過 40 分被 timeout 殺掉，
  舊版遇任何失敗就 break 且不通知。現在單次失敗等 3 分重試、連續 3 次才停，停下／寫完／每 2 小時都會 `tg-send.sh kaohero` 回報。
  **喚醒檢查不能只看 process 在不在**，要看 log 最後一行時間有沒有在 40 分鐘內更新
- **引擎分兩支（2026-09-27 Tony「好」）**：法律科目（名稱含 法／登記／考銓／稅，排除 方法、研究法、漁法、平差法、法文）只給 Claude：
  `ESSAY_SCOPE=law bash tools/essay-ref-batch.sh 12 0`；其他科走 runner 的 Gemini flash：
  `REF_ENGINE=agy ESSAY_SCOPE=nolaw bash tools/essay-ref-batch.sh 20 0`。兩支科目不重疊可同時跑，紀錄分別是
  `~/.claude/essay-ref-law.log`／`essay-ref-nolaw.log`、停止記號同名 `.stop`。flash 批次設 `ESSAY_NO_ARTICLE=1`，寫到「第 N 條」整題退回
  （試跑時 flash 在土地登記科引了一堆條號，所以這類科改歸 Claude）。速度：flash 約 12 秒／題、Claude 約 60 秒／題
- **第三種引擎 codex（2026-10-01）**：`REF_ENGINE=codex`（runner 的 `codex exec -m gpt-5.6-sol`，模型可用 `REF_CODEX_MODEL` 換），
  **不要用 6.1-sol**（2026-10-01 實測：一批 12 題讀 25～140 萬 token、週限 0.65%／批、35～40 秒／題；5.6-sol 約 10 萬 token、0.3%／批、20 秒／題，品質差不多）。查用量：runner `~/.codex/sessions/` 的 jsonl 裡 token_count／rate_limits；
  跟 agy 一樣只寫 nolaw、強制 `ESSAY_NO_ARTICLE=1`；約 20 秒／題。同 scope 多支同時跑一律用 `ESSAY_SHARD` 分片＋`ESSAY_TAG` 分紀錄檔
- ⚠ **codex 撞 5 小時限流**（症狀：log「第 N 批失敗（rc=1）… You’ve hit your usage limit … try again at 6:02 AM.」連 3 次後停；2026-10-01 11:01 兩支一起停）：
  那個時間是 runner 的 **UTC**（6:02 AM＝台北 14:02）。腳本現在會解析它、睡到重置後 +2 分再接續（跟 agy 的 Resets in 同一套）。要排定時間重開：
  `systemd-run --user --unit essay-ref-nolaw-codex --on-calendar "YYYY-MM-DD HH:MM:00 UTC" … bash tools/essay-ref-batch.sh 12 0`
- ⚠ **「格式退回：…JSONDecodeError: Invalid control character」**（09/27 16:44 flash 停 8 小時）：flash 在 JSON 字串裡放原生換行。
  `essay-ref.py set` 已改 `json.load(strict=False)`；格式退回也改成連續 3 次才停
- ⚠ **「API Error: 400 Output blocked by content filtering policy」**（09/28 01:00 Claude 寫營建法規概要連擋 3 次停住）：同一批重試永遠擋。
  現在偵測到就把這批拆成一題一題寫，單題還擋就 `essay-ref.py skip` 記進 skips；log 會出現「改成一題一題寫」
- ⚠ **「批次停了：第 N 批失敗（rc=3，連續 3 次）… Individual quota reached … Resets in 7m23s」**（09/28 04:45 flash 停 6 小時）：
  這是 agy 的 **5 小時限流**，不是週限；舊版每次只等 3 分、連錯 3 次就停。現在會解析 `Resets in` 的時間，6 小時內會重置的就睡到重置後
  +2 分再接續，而且不算失敗（等超過 30 分會發 ⏳ 通知）；超過 6 小時的（週限）才照舊累計停下。查配額：`bash ~/TelegramClaude/claude-shared/tools/agy-usage.sh`
- ⚠ **同一科同一年有兩份卷**（外國文（新聞組）的英文／日文卷、產品設計實務各組；全站 3 科），（年度, 題號）不唯一。
  舊版 `essay-ref.py set` 用 dict 對題，後一份蓋前一份：參考架構寫到另一份卷的題上、前一份永遠沒寫，
  **症狀：log 同一科每批「寫 10 題」但「剩 N 題」一直不變**（2026-10-02 c3 空轉 91 批）。現在 set 依卷序找第一題還沒寫的、
  `gen_essay.py` 改依（原卷網址, 題號）接回 ref；批次連續 5 批寫了題但剩餘數不變會自己停下通知
- 挑題順序：先寫全部科目 110 年起的題（`ESSAY_RECENT`），寫完才回頭寫舊年度；同一輪內依 `essay-ref.py` 的 `PRIORITY` 類科（社會行政、一般行政…）→ 掛越多類科越前面 → 新年度先寫
- **限時作答**（2026-12-08，`js/essay-write.js`，`#/write/<key>/<卷>/<題號，0＝整份>`）：開放的科目在 app.js 的 `ESSAY_WRITE`；草稿只在瀏覽器 `kaohero.essay`，不同步；改這支要換 app.js 裡 loadJs 的版本號
- **自用試批**（2026-12-08，只給 Tony）：Tony 在本線貼「【申論作答】…」（作答頁「複製作答」的內容，長的會被 Telegram 拆成幾則，先接起來）＝請你批改：
  原文存 `~/.cache/kaohero/work/essay-mine/`（不進 git），跑 `python3 tools/essay-grade.py --paste <檔…>`（可給多則訊息的檔，照順序接起來），結果回本線頻道；沒有那行、只說科目年度題號的，照檔頭第一種用法。用 Opus、走訂閱；它指出「參考架構可能有錯」的要查證，真的錯就改題庫。每題批完存 `essay-mine/graded/`（不進 git），累計每滿 5 題自動多印「常漏的地方」（`--summary` 隨時整理；12/09 #4A）。限時作答再開其他科目，等 Tony 用社會學寫過一次再說（#5A）
- `tools/law.py`：全國法規整包，查條文原文 0 token（`python3 tools/law.py 行政訴訟法 8 196`），寫勘誤、詳解前查條文用這支。條文標題下有「⚠ …還沒施行」時，現行規定是【現行有效】那一段（12/23 抽驗抓到把未施行的陪產假 14 日當現行）；抓不到舊條文就不要拿來判對錯
- 對外的付費批改還沒做：要付費金鑰與付費牆

## 跳過的題與品質數字（2026-12-08）

- `exp-skips.json` 每筆有 `kind`，分類在 `tools/skip-kind.js`；build-index 依它產 `js/data/noexp.js`，前端據此顯示沒有詳解的原因。修好題目但還不能寫詳解時，kind 改 `defer`
- `node tools/quality-stat.js [--papers] [--page]`：空白題數、各考試跳過率、跳過超過 15% 的卷；`--page` 更新案子頁 data-quality 的表
- **科目 key 全站共用**：新考試的科目代號不能跟別的考試撞，否則科目名被蓋掉、刷題混題。警察特考用 gen_civil 的 `subjpre` 加 `pol` 前綴，撞名 test.js 會擋
- 續頁頁首的類科代號（33160－33360）黏在選項尾：`node tools/pagecode.js --write <pid>`，lint 會抓

## 勘誤提醒 q.note（2026-09-23）

官方公布答案與現行法規／教科書衝突、或修法後兩個選項都對的題，不能照 ✅／❌ 三行硬寫詳解（會寫出誤導內容），
但也不該在站上留一片空白。改寫一段 `q.note`：講清楚官方答案是什麼、哪一年改了什麼、考生該怎麼辦。

```bash
node tools/note-targets.js --live --list     # 看候選，已上架的排前面（從 exp-skips.json 挑，排除圖表毀損那種）
node tools/set-note.js patch.json --write    # 線本體寫好後寫入；note-batch.sh 停用中
```

- 格式檢查在 `tools/set-note.js`：開頭 ⚠、要明講官方答案、40～400 字、最多 4 行、不准用 ✅❌📚；`ref`（依據法條，與法規無關填 `[]`）與 `checked`（查證日）必填。
- **`ref` 空的一定要填 `src`**（書名章節、網址或算式，2026-12-23 起沒有就存不進去），`basis` 也要跟著選；有 `q.exp` 的題要先刪 exp。替舊勘誤補出處：`python3 tools/note-src.py list|run|apply --write`（apply 自己拿提交鎖）；查不到出處就撤回，官方答案其實成立就改寫詳解
- 前端畫在 `js/app.js` 的「尚未撰寫詳解」那一支，樣式 `.fb-note`（虛線框，刻意跟詳解長得不一樣）。
- **`note` 不算「自撰詳解」**，首頁與卷卡片的數字只數 `q.exp`。
- ⚠ **勘誤候選清不到 0 是正常的**：剩下的題模型判定不該寫（多半是轉檔毀損），它們永遠留在候選裡。
  舊版 note-batch 只在「候選 0 題」才停，2026-09-24 因此每批挑同一批、寫 0 題，空轉 180 批（約 7.5 小時 Claude 額度）。
  現在一批寫 0 題就收工；log 出現連續「寫 0 題」就是這個症狀。
- ⚠ **跳過理由本身可能是錯的**（12/07 第 48 批 57 題有 14 題官方答案其實成立）：寫勘誤前先查現行條文、答案檔 `_a.pdf` 與更正檔 `_m.pdf`。
  條文：`curl -s "https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=<代碼>&flno=<條>"`。官方答案成立就用 `tools/exp-skip-drop.js` 放回寫詳解；修題或更正答案後也要查一次，`tools/exp-skip-stale.js` 可列出理由已不成立的
- **`q.ref`＝依據的法條**（例 `["民法 1223"]`，只有法規名＝整部）：寫到條號，只寫法規名會讓整部法任何一條修正都把這題列進清單
- **修法影響清單**（2026-12-08）：`law-watch.timer` 每月 3 日台北 08:30 跑 `tools/law-watch.sh`（0 token，紀錄 `~/.claude/law-watch.log`），逐條比全國法規，有變才報。
  清單 `tools/law-impact.json`，表在案子頁 data-quality。處理：`python3 tools/law-watch.py --show 民法 1223` 看條文與題 → 逐題改 → `--done 民法 1223 結果`。列出來只代表可能過時；改 law.py 或 law-watch.py 後跑 `python3 test/law-test.py`
  - 每筆 `state`：on 已施行、off 還沒施行（到期自動移進待看，**先別照改**，例：民法 1223 要 2027/02 才施行）、ask 施行日要人工看、low 勘誤是施行後才寫的；`hit`＝內文真的提到改動處的題，先看這些
  - 一條分段施行的會標出哪幾項還沒施行（`later`）；12/23 以前只取最晚一天，整條被當成沒施行、54 題漏核。看到 off 先查沿革是不是只有幾項未施行
  - 法規改名會留在清單，到 `law.ALIAS` 補新名為止。`--essay` 掃申論參考架構的條號，看過不用改的記 `tools/law-essay-ok.json`
  - 全國法規資料庫查得到的條文不一定有效：憲法訴訟法 30 的 2025/01 修正已被 114 年憲判字第 1 號宣告失效，網站仍顯示
- **待上架卷沒有出處的勘誤先不顯示**（`tools/note-hide.js`，12/24）；補了 `ref` 或 `src` 就會顯示。憲法法庭宣告失效的條文列在 `tools/law-void.json`，引到會自動提醒，新判決要手動加一筆
- **正解存疑**（官方答案可能站不住）的題：`python3 tools/answer-doubt.py --write` 產 `docs/answer-doubt.md`，是模型判的疑點，查證過才能改
- 跳過後題目又改過、值得重看的清單在 `docs/skip-recheck.md`（345 題，先看前 65 題）
- ⚠ prompt 特別要求「條號沒把握就不要寫」：當初記的跳過理由是別的模型寫的，已知會掰條號。

## 本週排名賽（2026-09-23）

一般模擬考隨機抽題，每個人的卷不一樣，分數不能互比（舊的英雄榜只是排好玩的）。排名賽改成固定題組：
`js/rank.js` 用（科目, 規格, 週次）當種子抽題，同一週同一科所有人拿到同一份卷，才給得出百分位與分數分布。

- **模考英雄榜的程式產生名單要留著**（2026-12-26 Tony TG 2255「不要拿掉假名單. 復原」；12/25 的 #PUAG A 作廢）：⛔ 沒有 Tony 明講不要拿掉，榜下也不加說明（12/26 #BSJK 選 B，不再問）。只用在模考英雄榜（`js/app.js` 的 `BOARD_SEED`），排名賽與好友榜只放真人；要拿排名收費之前先問 Tony（docs/monetization-plan.md）

- 週次 `setId()` 用**台北時間**算 ISO 週（`2026W39`）；種子 FNV-1a ＋ mulberry32，
  `Math.random` 不能用（每個人都不一樣）。抽卷、建題庫、排序每一步都要固定順序，
  不然同一週不同人的第幾題會對不上。驗證：`node test/rank-test.js`
- 後端 `/api/kgh/rank`（`claude-shared/.../kaohero.js` 的 `kgh_ranked` 表），setid 只當分組鍵，
  後端不自己推算時間。百分位＝贏過多少人（同分各算一半），只有自己一個人時給 50 不給 100。
  驗證：`node test/kgh-rank-test.js`（後端目錄）
- ⚠ 題組是前端算的，**題庫更新會讓當週題組變動一次**（例：補圖讓某題從不能考變成能考）。
  這是刻意取捨：不為排名賽在後端存題號快照。

## 主題歸類（弱點診斷）怎麼運作，改之前先看這段

`js/diagnose.js` 的 `topicOf()` 是從詳解的「📚 出處：」那一行**猜**主題的，沒有人工標的大綱。
各科出處寫法差很多，規則是一條一條踩出來的（2026-09-21），動它之前先跑抽樣：

```bash
node -e "const fs=require('fs');const w={};new Function('window',fs.readFileSync('js/diagnose.js','utf8'))(w);
global.window={};require('./js/data/exams.js');
const E=global.window.APP_EXAMS.filter(e=>e.subj==='med1').slice(0,4);
E.forEach(e=>{require('./js/data/exam/'+e.id+'.js');const p=global.window.APP_EXAM_PAPERS[e.id];
console.log(e.id, p.qs.map(w.KHDiag.topicOf).filter(Boolean).slice(0,5).join(' | '))})"
```

現有規則與各自的來由：
- **括號內容先拿掉**：「成語辨正（嘆為觀止、斷章取義）」裡的「斷章」會被誤判成章節標記
- **「章」兩邊都要看**：`第 11 章 Cranial Nerve Nuclei`（章在名字前）與 `腦神經核章`（章在名字後）都有，
  只認一種的話實測 6 卷裡有 5 卷整份歸不出主題
- **英文 `Ch.8 Head`**：牙醫科的出處是全英文書目，靠這個才抓得到章名
- **章節標記後面直接接括號時，括號裡就是章名**（2026-09-23 加，要在剝括號之前先攔）：
  `Ch.64（Swallowing）`、`第 11 章（腦神經核）`。不先攔的話章名會連括號一起被丟掉，
  整句只剩書名版次 → 被當成「只有書名」而歸不出主題
- **只有書名就回 null → 改成先試 `bookTail()`**（2026-09-23）：醫科詳解其實把考點寫在書名**後面**或括號裡，
  `Moore《Clinically Oriented Anatomy》腰神經叢` 取 `》` 後面那段、
  `Wheeler's …, 11th ed.（The primary dentition）` 取句尾括號那段；只看第一個分號前那一段
  （後面的是補充書目，不是這題的考點）。剝完還是書名版次才回 null
- **法規題聚合到法規名稱**：`行政訴訟法第 6 條、第 2 條` → `行政訴訟法`。一條一個主題等於沒有主題，
  同一個考點在不同年份會引不同條號
- **外語科「大類：細目」「大類／細目」要切大類**：`餐旅英語會話：餐廳點餐` → `餐旅英語會話`；
  不切的話外語科每題自成一個主題
- **法規名稱的懶惰量詞下限是 1 不是 2**：`{2,14}` 會讓「民法第 27 條」整個比不到
  （「民法」把結尾的「法」吃掉後前綴只剩 1 個字）
- **`topicsFor()` 會依卷況自動選粗細**：聚合後不到 3 個主題就退回條號
  （民法概要 → `民法第 95 條`；綜合法學 → `行政訴訟法`）
- 補弱題單的比對是**寬鬆包含**（主題字串出現在該題出處行裡就算），不是字串相等——
  嚴格比對在醫科幾乎抽不到題
- **補弱題單有兩段退路**（2026-09-23 加）：主題變細之後整串比對抽不到題（牙醫六 155→10），
  所以某個弱主題湊不到 `MIN_PER_TOPIC`（4）題時，改用 `topicKeys()`（英文 4 字母以上的單字、
  中文剝掉「章節／分類／概論」等尾巴再加一個 3 字前綴）與該主題第一題的 `chapterKey()`（章那一層）
  再找一輪。`topic-audit.js` 用同一套規則，兩邊要一起改

品質抽查：`node tools/topic-audit.js --papers 6 --csv out.csv`（299 科約 10 分鐘）。
2026-09-23 結果：**135 科好、164 普通、0 差**（2026-09-21 是 135／156／8）。
那 8 個「差」的科目（牙醫一～六、解剖學與生理學、生理學與生物化學）歸類率 6～34% → 81～99%，
**不是靠重寫詳解，是靠上面那兩條解析規則**——詳解本來就有寫考點，只是被解析器丟掉了。
教訓：判定「內容品質差」之前先確認不是自己的解析器吃掉的（當時估要重寫 16,077 題，實際一題都不用重寫）。

## 付費／金流（2026-09-21 起）

- 前端：`js/pay.js` ＋ `#/plans`、`#/account`；付費牆用 `KHPay.can(科目)` 與 `KHPay.canAny()`，
  擋在三個入口：`js/export.js` 的 `render()`、`js/app.js` 的 `viewWrong()`（今日複習那張卡）、
  `js/diagnose.js` 的補弱題單。**牆關著或還沒問到後端時一律放行**（寧可少收錢也不要擋到現有使用者）
- 後端：`claude-shared/projects/LanExamMock/backend/ecpay.js` ＋ `kaohero.js` 的 `/api/kgh/pay/*`
- 環境變數（後端 `.env`）：
  `ECPAY_MERCHANT_ID`／`ECPAY_HASH_KEY`／`ECPAY_HASH_IV`（**三個都設齊才切到正式環境**，少一個就整組
  退回綠界測試帳號）、`KAOHERO_PAYWALL=on`（預設關）、`KAOHERO_SITE`、`KAOHERO_API`、
  `KAOHERO_PRICE_SUBJ180`／`KAOHERO_PRICE_ALL180`
- ⚠️ **只有 `/pay/notify`（綠界 server-to-server）能開通權益**；`/pay/result` 是使用者的瀏覽器被導回來的，
  可以偽造，只拿來換頁
- ⚠️ 金額一律以後端方案表為準，不接受前端傳的金額；回呼會比對 `TradeAmt` 與訂單金額
- ⚠️ CheckMacValue 錯的話綠界只回「CheckMacValue Error」，不會說錯在哪。算法已用官方文件的範例值
  釘在 `test/kgh-pay-test.js`，改動那段之後一定要跑：`node test/kgh-pay-test.js`
- 驗整條流程：`node test/kgh-pay-test.js`；要真的打綠界測試環境就把 `buildCheckout` 產的
  表單 POST 到 `https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5`，回「選擇支付方式」頁就是對的

## 申論靜態頁（2026-10-04）

- `tools/build-essay-pages.js` 產 `essay/<f>/index.html`（每科一頁：歷年題目全文＋每題參考架構只放【破題】）、`essay/index.html`、`sitemap-essay.xml`（robots.txt 有列、已交 GSC）
- 不放完整架構是刻意的：容量（全文約 +150MB）＋以後付費可把完整版留在站內
- `essay-ref-batch.sh` 每批寫完會 `--only <key>` 重產該科並 `git add essay`；改了頁面版型就全量重跑一次 `node tools/build-essay-pages.js --write`
- 選擇題考卷靜態頁是 `tools/build-pages.js`（exam/<pid>/），worker 寫完詳解自動重產
- 2026-10-10 加各考試頁 `exam/<考試>/`（gao、doctor、lawyer…16 頁，依年度列卷，h2 `高普考考古題 115 年`），卷頁麵包屑改指向它與 `/exam/`（原本指 hash 路由，Google 當成首頁）。
  考試頁與 `/exam/`、sitemap.xml 只在**全量** `node tools/build-pages.js --write` 時重產（worker 的 `--only` 不會動）；新增考試或年度後要全量跑一次
- **靜態頁的頁首與樣式共用**（2026-11-05 Tony「這UI為什麼沒和全站一致」）：三種靜態頁的頁首都由 `tools/static-shell.js` 產，樣式 `css/paper.css` 照 v2.css 抄色票（預設金榜深色＋站內選的主題／字級）。v2.css 改色或主站導覽改了要跟著改；改 CSS 後在 static-shell.js 換版本號，再全量重跑 build-pages 與 build-essay-pages
- **H1 收錄瘦身（2026-12-16 Tony 回「好」）**：Google 幾乎沒收這個站（12/16 抽 51 頁只有首頁），所以只留首頁、`/exam/`、`/mock/` 與**藥師**那一支（考試頁、模考頁、168 卷卷頁）＋答案頁共 175 筆在 sitemap，
  其餘卷頁、考試頁與 1,507 頁申論放 **googlebot 專用** noindex（12/17 起；⛔ 不要用 `name="robots"`，會連 Bing 與 AI 搜尋一起擋）；站內照常看得到、照常能作答。
  設定正本 `tools/index-keep.js`（申論放回去時 robots.txt 要補回 `Sitemap: …/sitemap-essay.xml`）；改完要**全量**重產兩種頁，並用 `node tools/indexnow-ping.mjs --rest` 送只擋 Google 的頁。`test/index-check.js` 會擋範圍錯誤。
  成效追蹤：`kaohero-index-watch.timer` 每週日台北 09:00 跑 `tools/index-watch.sh`（0 token，固定 30 頁藥師卷頁 `tools/index-sample.json`，紀錄 `~/.claude/index-watch.log`）。
  查詢失敗只告警、不存檔；2027-01-13 起收錄 ≥ 10 頁算有效，0 頁停下回報、不擴大
- **考後答案頁 `answer/<id>/`（2026-12-18，推廣 H4）**：設定 `tools/answers/watch.json`（新增一次考試＝加一筆）、抓答案 `tools/answer-fetch.py`、版型 `tools/answer-pages.js`（build-pages 全量時一起產）。
  `kaohero-answer-watch.timer` 每小時跑 `tools/answer-watch.sh`，監看期內考選部一公布就自動上架並通知（0 token，紀錄 `~/.claude/answer-watch.log`，`--dry` 看今天查不查）。只上答案，題本轉檔照舊先問 Tony。改完跑 `python3 test/answer-test.py`
- **公開 Anki 牌組**：`bash tools/anki-shared.sh ph1 "<牌組名>" <輸出.apkg>`（整科、圖包進檔案、可分享頁尾）；成品與用真 Anki 匯入的驗證腳本在 `~/.cache/kaohero/work/anki/`（`venv/bin/python verify.py`）。更新已公開的牌組：`pub/update.py`（會刪掉新版拿掉的卡）→ `pub/sync.py` → `pub/share.py 一 --go`、`二 --go`，看公開頁張數對了才算；⚠ 更新後 AnkiWeb 會下架 24 小時重審，考前一週不要更新；⛔ 不跑 `pub/build.py`
- IndexNow：金鑰檔是根目錄的 32 位十六進位 `.txt`（公開的，不是秘密），部署後跑 `node tools/indexnow-ping.mjs`（sitemap.xml 全送；sitemap-essay.xml 12/16 起不產，抓到 404 自動跳過）或帶路徑只送幾頁
- ⚠ Search Console 查成效別只看 `gsc.py query`（依關鍵字分組）：匿名查詢會整批被丟掉，10/09 因此把 1,227 次曝光講成 16 次。全站數字用不分組總計；單一關鍵字的「排名」要附曝光數，個位數就是樣本太少

## 自己 commit 時 add 跟 commit 要連著下（2026-10-04 踩到）

- **症狀**：自己 `git add` 完還沒 commit，檔案就被背景批次的 commit 收走，出現在「申論參考架構 +12 題」「詳解：…」這種 commit 裡（`git commit` 時顯示 nothing to commit）
- **原因**：exp-worker／essay-ref-batch 的 commit 只 `git add` 自己的路徑，但 `git commit` 會把 index 裡已暫存的東西全部帶走
- **以後**：`git add <檔> && git commit -m …` 同一行連著下，撞到 index.lock 就整行重試

## release-test.sh 不准兩份同時跑（2026-12-11 事故）

- 整站複本與測試暫存一律用 /var/tmp（硬碟），手動試轉也用 mktemp -d /var/tmp/kaohero.XXXXXXXX，結束清掉本次建立的目錄。runner 的 /tmp 會占用記憶體。
- **症狀**：正式 repo `~/TelegramClaude/kaoguhero` 突然多一個 commit「base」、`tools/cf-deploy.sh` 變成 3 行的假部署腳本（`rsync … release-test/site/`）、`moex-watch.py`／`corr-watch.py`／`indexnow-ping.mjs` 也變成假檔，而且被 push 到 GitHub；工作目錄本來沒 commit 的改動全部消失（`git reset --hard` 的效果），`git status` 卻出現剛上架的卷。
- **原因**：兩份 `test/release-test.sh` 同時跑，兩份都用 `$HOME/.cache/kaohero/work/release-test`。第二份開頭的 `rm -rf "$W"` 把第一份的工作目錄刪掉；第一份的 cwd 消失後，`tools/daily-release.sh` 的 `cd "$(dirname "$0")/.."` 與測試的 `reset()`（`git reset --hard`、`git clean -fdq`、`git push -qf`）就落到正式 repo 上，把測試用的假檔連同「base」commit 推上去。
- **以後**：① 這支測試一次只能跑一份（12/11 起開頭 `flock` 擋，第二份直接退出），工作目錄帶 PID、HTTP 埠也跟著 PID 錯開；② 每個破壞性動作前先 `inrepo` 確認 cwd 還是測試 repo，不是就停；③ 任何測試前先確認沒有同一支還在背景跑。
- **善後**：`git checkout <好的 commit> -- <被換掉的檔>` 補一個修復 commit（不改已 push 的歷史），工作目錄被 `reset --hard` 掉的改動要重做——所以改檔過程中要常 commit。

## 跑完測試一定要關瀏覽器（2026-10-01 Tony 要求補）

- **症狀**：brain 上 `pgrep -af "[c]hrome-headless-shell" | grep -v -- --type=` 一大串，parent 是 `systemd --user`、已經跑好幾天。
  2026-10-01 主線清掉 18 個（132 個程序、約 2GB 記憶體），全是本線 9/20、9/22 跑測試留下的
  （cwd 是 `kaoguhero` 或本線 scratchpad），掛了 10 天沒人發現，brain 可用記憶體一度只剩 4.7GB。
- **原因**：`test/smoke.mjs` 自己 spawn `chrome-headless-shell`，只在最後 `chrome.kill()`。中途丟例外、
  被 Bash 工具逾時砍掉或 Ctrl-C，node 結束了但 Chrome 子程序不會跟著死，變成孤兒。
  scratchpad 臨時腳本用 Playwright `chromium.launch()` 沒包 `try/finally` 也一樣。
- **以後**：
  1. 自己寫的腳本：`launch` 之後整段包 `try { … } finally { await browser.close() }`；自己 spawn 的 Chrome 加
     `process.on('exit', () => chrome.kill())`，`SIGINT`／`SIGTERM`／`uncaughtException` 也先 `chrome.kill()` 再 `process.exit`。
  2. `test/smoke.mjs` 已照第 1 點加好 exit hook，別拿掉。
  3. 每次跑完測試順手查一次上面那行 `pgrep`。有本線留下的（`readlink /proc/<pid>/cwd` 在 kaoguhero 或本線 scratchpad）
     就 `kill <pid>`，子程序會跟著結束。

## 每日小更新（2026-11-05 Tony「每天更新一點點這樣保持網站有更新」）

- `daily-release.timer` 每天台北 07:00 跑 `tools/daily-release.sh`（純腳本 0 token，紀錄 `~/.claude/daily-release.log`，`--dry` 試跑）：
  ① 待上架區 `tools/release-queue.json` 接下來 2 組（`PER_DAY`，12/07 Tony 定）詳解寫完 → 放出來（build-index、test、全量 build-pages、commit、push、cf-deploy、IndexNow），本線頻道回報；沒寫完就不放、報差幾題；queue 空了報一次
  ② `tools/moex-watch.py`：考選部出了本站已收考試的新考期（看各卷題本的 `code`）→ 詢問 Tony 是否轉檔、檢查並上架；收到明確同意前不轉檔、不加入自動上架佇列（2026-11-10 Tony 定案）。同一考期只通知一次；考選部連不上或清單空白會報 🔴
  ③ `tools/corr-watch.py`：剛收的考試每天補抓更正答案，抓到就通知並叫本線核對。**收新考期時在 `tools/corr-watch.json` 加一行**（考試代碼：收卷日＋45 天）
- **寫詳解順序**（`exp-next.js`，12/09 #2A）：已上架卷的空白題最先 → 七天內上架 → 零星卷 → 其餘（心理師在 preparing 最前）
- **每週例行**：`kaohero-weekly-review.timer` 每週六台北 09:30 叫醒本線，照 PROGRESS.md 的【例行】做；平常 STATUS 可以是 blocked，派工照樣叫得醒。空白題複查（#YKUA）12/22 起併進下面的詳解總複查，不再每週補
- **詳解複查／空白題補寫 `tools/exp-review.py`**（2026-12-22 Tony 選 B）：先盲解再對現有詳解 → 換位置盲評兩次 → 兩次都說舊的錯、新的對，而且錯處有條文原文、題目可算或各科一致的基本事實撐著才改；要翻書或指引才能確定的先進 `tools/exp-review-doubts.json`，那一段跑完由 `verify` 上網查：仿單、主管機關、指引、教科書或 PubMed 有一句直接寫到、而且程式在那頁真的找得到那句，才改（網址與原句留在 `tools/exp-review-log.jsonl`）；來源支持舊的就移出，查不到才留。12/22 試 30 題：改 25、改錯 0、每題約 US$0.21。
  **用哪家 AI 跟線的當班走**（12/29）：codex、gemini 經 ssh 到 runner 跑（`tools/exp-ask-remote.py`），批次本身在 brain；codex 週額度 98% 換 gemini、批次停了重開都由 `tools/engine-relay.sh` 做（`kaohero-relay.timer` 每 5 分）。
  用法、停法、抽驗都在檔頭與 `exp-review-all.sh`；改完跑 `python3 test/exp-review-test.py`（它自己拿提交鎖，持鎖中跑會互等卡死）
  - 改了一題卻留下同題別行的舊錯（12/23 第 85 份 2 題：✅ 行刪了「急迫」、❌ 行還寫「須有急迫危害」；條號改了、「停業」沒拿掉）：原因是提示詞寫「只改錯的那幾句」，模型不回頭看其他行。兩份提示詞已要求整段重讀、盲評連相同的句子也要判；抽驗遇到這種照樣算錯
  - 定義漏一種主體（12/23 第 90 份：校園性騷擾漏「或學生」）：舊詳解引錯條號，附給模型的條文裡就沒有真正的定義條，盲評看不出來。`laws()` 已改成講到「所稱／定義／是指」就自動附該法的定義條；條文沒有的延伸（「…亦同」、函釋）提示詞要求刪掉
  - 警察偵查犯罪手冊的點號幾乎全錯（12/23 第 92 份：移送寫第 84 點，那點其實是案情研判）：手冊是行政規則，全國法規整包沒有，模型沒原文可對。
    `tools/handbook.json` 存 108 年版與 115 年修正的現行版，`hbook()` 會自動附給引到手冊的題；兩版點號不同，要寫明哪一版。其他要點、手冊沒有原文的，只留名稱、不寫點號
  - 正解照命題當時的規定沒問題，但錯選項把已改掉的制度寫成現在式（同一份：直轄市議會「得逕向司法院聲請解釋」）也算錯，要寫「命題當時…現行…」
  - 查不到的規定名稱被十幾題互抄，次數一多就騙過 `rare()`（12/24 第 107 份「刑案現場勘察與採證作業程序」14 題）：確認查無就加進 `NOTREAL`
  - 編出來的行政規則名稱、講錯大法官解釋（12/23 第 98 份：「失蹤人口查訪搜尋處理作業規定」查無，真名是失蹤人口查尋作業要點；釋字 613 是「停止職務」，詳解寫「免職」）：
    查名稱的程式原本只看出處行、只認條例辦法等字尾，模型也沒有解釋原文。現在 `rare()` 會列出查無又少見的要點／規定／作業程序名稱，`juds()` 附解釋原文；查一號解釋用 `python3 tools/jud.py 613`（813 號抓不到）
  - 說法跟規定原文相反、出處指錯部（12/23 第 104 份：報案三聯單寫「不得開立」，原文是「得以書函核實答覆」；兵役證明寫「依命題當時施行細則」，其實在核發辦法第 8 條）：
    模型沒有那部規定的原文。`tools/police-rules.json` 存受理報案、單一窗口、警勤區規定，`prules()` 自動附；已廢止的法規由 `laws()` 在標題標「⚠ 已於…廢止」。行政規則原文多半在 6laws.net/6law/law3/<名稱>.htm
  - 抽驗單要用 `check ok|bad N` 簽（手改單要附證據：`check ok N 證據.json "備註"`，每題一筆 q／src／quote），沒簽的卷 `release-next.js` 不讓上架；`check open`、`check pre` 都是立刻開一張新單，不是查詢，看清單讀 `~/.cache/kaohero/review/check.json`
  - 訊息有「safeguards flagged」：換 Opus 5.5 試一次，再擋就進 `blocked.json`、不重送、問 Tony。⛔ 不改寫題目或提示詞去閃
  - 改 index.html、app.js 這些站台檔也要先拿 `~/.cache/kaohero-exp-commit.lock`：12/23 沒拿，批次看到沒提交的檔，約 60 份當輪沒套用
  - 讀題的 node 被停掉（記憶體上限）時，舊寫法把輸出當空清單繼續做、不報錯；12/31 起離開碼不是 0 就停。改這支後測試同時最多開 2 種，6 種一起會超過本線 4G
  - log「沒寫齊：success… safeguards flagged this message」（獸醫病原、毒物類的卷會遇到）＝模型安全過濾誤擋；處理照上一條
  週額度分段只擋「開新的一卷」，規則在 `cap()`；log「不開新卷：週額度 N%，上限 M%」是在等，不是當掉
  - ⚠ 停檔、額度、逾時讓盲評沒做完的卷只留 `<卷>.part`，下次補盲評。12/22 第一版直接存成做完，20 題沒人評過就進了存疑清單（症狀：log「報 5 取 0」整排、盲評全是 none）
- **依舊法出題標籤**（2027-01-01 #B57H）：`tools/old-law.js` 看詳解 ✅ 行或勘誤自動判斷（考後修過法、照現行規定答案會不同），build-index 寫進 `noexp.js` 的 `oldlaw`，作答頁與靜態頁題幹上方顯示。判錯的題加進 `tools/old-law.json` 的 yes／no，再跑 build-index（會自動重產那幾卷），不要改詳解去湊
- **詳解待複核標示**（12/09 #3A）：build-index 把「法條修正已施行（state on）、詳解內文提到改動處（hit）、已上架、不在 `tools/law-checked.json`」的題寫進 `noexp.js` 的 `lawrev`，作答頁與靜態頁顯示「⚠ 這題引用的法條已修正…詳解待複核」；憲法訴訟法 30 排除。改寫或核對後 `python3 tools/law-review.py --ok 'pid#n' … [--fixed]` 再跑 build-index 就消失。逐批核對：`python3 tools/law-review.py --year 113`（或 `--week`、pid）讀題與新舊條文
- 上架順序在 `tools/release-order.js`：整組複查過的 → 下次考期近的（`tools/exam-dates.json`，考選部公布新計畫表就補）→ 年度新的（12/27 Tony #TDF4）。別支腳本要用順序就叫它，不自己排。**詳解沒寫完的組放 `preparing`，不放 `queue`**，否則會擋住每天上架
- 改 `daily-release.sh` 後跑 `bash test/release-test.sh`（複製的 repo、假部署，測 9 種成功／失敗情境），改 moex-watch／corr-watch 後跑 `python3 test/moex-test.py`。收新的考試種類要在 `tools/moex-kw.json` 加關鍵字，漏了 test.js 會擋
- **待上架區**：題本檔先放進 `js/data/exam/`，pid 列進 `release-queue.json` 的 `queue`（一組＝一種考試的一個年度），`build-index` 就不列它們
  （exp-next／worker 照樣會寫詳解，`build-pages --only` 也不會產頁）。一卷都還沒上架的考試，`build-index` 會把它從 APP_CATS 拿掉。
  上架前要整組一起測：`KH_NOHOLD=1 node tools/build-index.js --write && node test/test.js`，測完記得不帶 KH_NOHOLD 再寫一次
- ⚠ 07:00 跟 cf-deploy.timer 同一刻：timer 的部署佔著鎖時，舊版 daily-release 叫的 cf-deploy（`flock -n`）直接退出，新卷晚一輪才上線、IndexNow 先送了 404 網址（11/06 症狀：daily-release.log 說上架了，cf-deploy.log 07:00 部署的卻是前一個 commit）。現在 daily-release 帶 `CF_WAIT=1` 等鎖
- 待上架的卷有幾題引的法條修過：`node tools/release-next.js --law [pid…]`（週一摘要也會列，只提示不擋上架）
- **被擋的組會跳過、放後面的**（12/28；法條未核、抽驗沒過都算），照舊通知；`check.json` 讀不到仍全部停
- **存疑題查不到出處的結案方式**（12/29）：刪掉查不到出處的那句，留站得住的理由；刪了不成五行詳解就撤下 `q.exp` 改寫勘誤（`note`）。不留「別重查」的存疑題在站上掛警語
- **勘誤待看**：上架後與未來 7 天要上的卷，`node tools/note-targets.js --week --list` 列出，能寫的用 hand-fix，查證過、確定不能寫的 `node tools/note-pass.js --why`；缺原文沒查證的加 `--unverified`（仍算待看，下次還會列出來）；daily-release 通知有待看題數就當天清
- **`hand-fix.py` 每題要帶 `ev`（src、quote）**：寫入前會重抓網址比原句，對不上就不寫；每筆 `ev` 再標 `level`：直接／算式／間接，只有間接支持的要在題目那層加 `doubt`（現文照抄 12 字以上，站上掛輕級警語）；`open` 只能用在已在存疑清單的題（`--dry` 查不出來，正式寫入才整批還原）。母法修了，施行細則與相關辦法的沿革也要查。PDF 兩欄排版的原句用「…」分段。PubMed 網頁 curl 只回 cookie 提示，要用 eutils efetch；goldbook.iupac.org 抓不到，用 web.archive.org 版
- **衝刺卷**改了跑 `node test/smoke-sprint.mjs`（作答、重整接續、結算、分享，三種 Duo 尺寸截圖）
- 看下一組：`node tools/release-next.js`；手動放：`node tools/release-next.js --pop [--force]` 後照 daily-release.sh 的步驟
- **`build-pages` 的日期**（同日改）：內容（日期以外）沒變的頁不重寫、沿用舊「最後更新」，sitemap lastmod 跟著頁走。以前每次全量重產四千多頁都蓋成今天，Google 會認定 lastmod 不可信。`build-essay-pages.js` 12/08 起同樣做法。**12/15 起只比正文、標題與描述**：以前比整份 HTML，改個腳本版本號就把數千頁 lastmod 刷成當天（Google 會認定 lastmod 不可信）；現在版型或腳本改了照樣重寫檔，但「最後更新」與 sitemap lastmod 沿用舊日期
- 補收順序與企劃：https://tony-plans.pages.dev/kaohero/daily-update
- **備一種新考試**（範例：不動產經紀人 `rea`／記帳士 `acc`，工作目錄 `~/exam-pdfs/rea`）：`moexlib.year_codes` 找考試代碼寫 codes.json
  （考選部清單的長標題會被截斷，關鍵字比不到的年份要手補，例 110180）→ `inv-full.py` → **rows 只留要收的類科**（同場有幾百個技師科目）
  → `moex-sweep.py <W> S`、`Q`、`M --has-answer` → gen_civil 加 spec（`trackreq` 只收指定類科）→ 裁圖 → 在 `index-spec.json` 加分類、
  `civil-index-merge.py` → 卷與圖抄進站（不覆蓋既有檔）→ release-queue 每年一組 → `KH_NOHOLD=1` 測一次再回到一般 build-index。
  exp-next 會照上架順序先寫這些卷
  - ⚠ gen_civil 每跑一個 spec 就**覆蓋 figs.json**：同一個工作目錄跑兩個 spec 時，各自存一份再合併後才裁圖
  - 兩種考試共用同一份卷（記帳士與不動產經紀人的國文）只收一次，不要兩邊都上（重複內容）
  - **一年兩次的考試**（社會工作師 `sw`，2026-11-06）：rows 檔一個考試代碼一個 `rows-<roc>-<code>.json`，裡面帶 `"nth"`；spec 設 `multi: True`，
    pid 第三段＝次別、標題「114 年第二次　科目」。考試代碼用 `moexlib.year_codes` 找，標題關鍵字要兩種寫法都試（105 年寫「社工師」）。
    同場的花東補辦（106111）不收。工作目錄 `~/exam-pdfs/sw`
  - ⛔ 抓考選部全機最多 2 條、同一條連線重複用（`moexlib` 已內建）：開 6～8 條會占滿對外連線，全線查不到網址、連不出去；要快就放 runner 跑
  - gen_civil 切出 0 題或少一截、PDF 明明有字＝題號是小圖，或題號單獨一行被當頁碼丟掉：`~/.venvs/pdf/bin/python tools/numimg.py <題本.pdf> <題數> --write` 補上題號再重轉（原檔留 `.orig.pdf`）
  - 題本放進 `js/data/exam/` 到測試通過、提交為止，整段要握住 `~/.cache/kaohero-exp-commit.lock`：12/30 中途放掉，6 條 worker 有 5 卷因全站測試不過被退回重寫
  - `KH_NOHOLD=1` 測試只剩「詳解待複核標示跟靜態頁對不上 112 卷（cus-…）」是正常的：待上架卷還沒有靜態頁，每日上架會先產（12/31 拿沒加新卷的版本比過，一樣 112）
  - 考期表 `wwwc.moex.gov.tw/main/exam/wFrmExamInformation.aspx?y=2027&menu_id=145` 用 curl／python 回「unable to get local issuer certificate」：那台少送中繼憑證。照伺服器憑證的 CA Issuers 網址抓中繼憑證，接在系統 ca-certificates.crt 後面給 `--cacert`，⛔ 不關憑證檢查
  - 裁圖 `cropfig` 回「找不到第 N 題」而 PDF 確實存在＝那卷題號是圖片（102 年第一次國文），整卷不收

## 其他

- **上架前抽驗**：先 `python3 tools/cite-check.py <卷…>`（0 token，列條號不存在、條文對不上的題），再 `exp-review.py check pre`；12/27 第 125 份 40 題錯 4 題，都是條號或期間寫錯
- **改 sync.js 或送分流程**後跑 `node test/smoke-login.mjs`；考試頁的考期、科目、及格率在 `tools/exam-facts.json`；`test/release-test.sh` 預設一次一份、四份約 15 分鐘，放背景跑，期間不跑 test.js、不開瀏覽器；印「有程式被記憶體上限砍掉」＝那輪不算數要重跑（1/1 被砍的那輪照樣印「全部通過」；自測 `bash test/release-oom-test.sh`）
- **寫案子頁的數字先對 log 或題庫**：12/27 憑印象寫了「沒有漏放」「勘誤都在待上架卷」，兩句都不對。待確認條目的前 60 字一改，`#代號` 就會變

- **整卷作答／付費方案頁**：改 `viewPaper`、`render()`、`pay.js` 後跑 `node test/smoke-paper.mjs`（約 10 秒，可跟 smoke.mjs 同時跑）。裝置牆的目錄要寫絕對路徑，寫「.」會整面白、卻顯示 0 項溢出
- **客服信箱**：service@kaohero.com，設在 `js/config.js` 的 `APP_SUPPORT`，收信轉寄由 seoaeo 線管；用它寄信走 Mailjet 免費方案，範例 `~/.cache/kaohero/work/school-mail/send.py`（憑證由腳本自己讀），對外寄信先給 Tony 看稿
- **改 `answer-pages.js`** 後跑 `python3 test/answer-save-test.py`、`node test/smoke-answer.mjs`；放行收錄的答案頁列在 `tools/index-keep.js`
- **Clarity**：自家測試帶 `?nohit`，計數和 Clarity 都不記（同分頁換頁也有效）；不能帶的（`hit-selftest.sh`）要擋掉 clarity.ms。站內換頁不重新載入，停錄與遮蔽要在換頁當下做；改 `js/clarity.js` 或 `render()` 、或新增會畫出暱稱／信箱／好友碼的元件後跑 `node test/clarity-leak.mjs`（約 30 秒，離開碼 1＝有漏）。遮蔽屬性要在插進畫面前加，提示框 toast 不寫個資（共用節點遮不了）。哪個元素漏遮由 `test/clarity-mask.mjs` 查（約 10 秒、不連外），`js/` 有改時 `test/test.js` 自動跑；新的畫面會顯示暱稱就加進它的 `SPOTS` 與路線
- `exp-skip-drop.js` 會一起改 `tools/exp-skip-log.json`，提交時兩個檔都要 add
- **改 js／css 要換版本號**：`node tools/asset-hash.js --write` 依內容雜湊改掉 index.html loader 與靜態頁外殼的 `?v=`（`--check` 只檢查，已接進 `test/test.js`）。別手改版本號
- **提交腳本的 git add 一律用 `bash tools/gadd.sh <路徑…>`**：不存在的路徑跳過（直接 `git add` 帶到一個不存在的檔就整批失敗，10/04、12/15、12/20 clarity.js 三次）；`test/test.js` 也會擋「頁面引用了 js／css 但沒 git add」
- **流量量法自測**：`bash tools/hit-selftest.sh`（約 1.5 分，無頭瀏覽器從站外走藥師五頁，查 kgh_hits 有沒有記到；測試訪客 referrer 是 127.0.0.1，traffic.py 自動排除）
- **有勘誤的題要放回重判**：exp-next／exp-dump／exp-mix 預設跳過有 `q.note` 的題，光 exp-skip-drop 放回沒用，要把題號加進 `tools/exp-rejudge.json`（12/20 #5WBU 因此 504 題沒被重判）
- **首頁與 llms.txt 的數字、meta**：`tools/home-stats.js` 產生（含 description／og／twitter 三處），test.js 過期就擋
- **流量統計**：`js/hit.js` → 後端 `/api/kgh/hit`，存在後端 SQLite `progress.db` 的 `kgh_hits` 表（不是 Cloudflare D1；不放 cookie、訪客代號每天換鹽）。報表 `python3 tools/traffic.py`（排除來源 127.0.0.1／localhost 的本機測試）、`tools/traffic-watch.py` 每天台北 08:10 顧有沒有中斷、`tools/index-baseline.py` 查 Google 收錄數存基準（`tools/index-baseline.json`）、`tools/r2-verify.sh` 抽測 R2 檔案的狀態碼／壓縮／Cache-Control
- **Anki 匯出的 Python 環境**：`bash tools/ankienv.sh` 會把 `~/.venvs/anki` 建好並補 genanki，印出該用的 python。⛔ 不要改回 `/tmp` 底下的 venv（重開機就沒了，test.js 會擋）

- 間隔重複排程：`js/app.js` 的 `bumpWrongSchedule`／`dueList`（錯題帶 `box` 1~3 與 `due`）；
  舊資料只有 `s`，開頁時換算並寫回
- 模考弱點診斷與補弱題單：`js/diagnose.js`，掛在模考結算頁（`viewMockResult` → `diagApi()`）
- 錯題匯出（PDF／Anki）：`js/export.js` ＋ `#/export`。PDF 與純文字匯入檔是純前端；
  **`.apkg` 走後端** `POST /api/kgh/export/anki`（`claude-shared/projects/LanExamMock/backend/kaohero.js`），
  由 `tools/pick-json.js` 挑題 → `tools/build-anki.py`（genanki，venv 在 brain 的 `~/.venvs/anki`）產檔。
  ⚠️ 那個 venv 不在 repo 裡，重灌或換機要重建：`python3 -m venv ~/.venvs/anki && ~/.venvs/anki/bin/pip install genanki`；
  沒有它後端回 503、前端自動退回純文字匯入檔（不會壞掉，只是手機版 Anki 用不了）。
  細節與「要收費時改哪裡」見 `docs/monetization-plan.md` 四之二節
- 登入同步／後台已完成並上線，見 `docs/monetization-plan.md` 一之二節
- 變現計畫：`docs/monetization-plan.md`（2026-09-12 Tony 定案「題目與詳解永久免費」，所以沒有題解分離這件事；要收費的是匯出、批改這類加值功能）
- 決策與實驗紀錄：`docs/plan-log.md`
- **企劃和維護記錄網頁**（shared.md §25，2026-10-19 起）：本線 8 案各一頁 `~/TelegramClaude/plans/kaohero/<slug>.md`（kaohero-site、explanations、essays、monetization、line-community、learning-tools、data-quality、seo），網址 `https://tony-plans.pages.dev/kaohero/<slug>`。案子有改動同一輪在該頁「維護記錄」頂端補一行並改 status／updated；新案開案當天開頁
- **App 內建瀏覽器登入（shared.md §26）**：`js/inapp-escape.js` 是共用正本的副本，一字不改，正本更新就重抄並換 index.html 的 `?v=`；
  sync.js 只讀 `InAppEscape.inApp`（不准自己寫 UA 判斷或 LINE 導向），內建瀏覽器走 `renderInApp()`。頁首很擠：820～1200px 多一行字就把導覽擠成直排，
  改頁首要用寬 820／1200 的截圖確認。驗收 `node ~/TelegramClaude/claude-shared/tools/inapp-escape/test.js --live https://kaohero.com/`
- 回報用 `~/TelegramClaude/claude-shared/machines/claudebot500/tg-sessions/tg-send.sh kaohero`
