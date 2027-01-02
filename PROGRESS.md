STATUS: in-progress
OBJECTIVE: 站上詳解逐步查對、每天 07:00 自動上架 2 組、每日手改照常。Tony 12/31 開的那輪詳解批次（TG 2707）1/1 換週已停。題數用 node tools/exp-stats.js。
NEXT_ACTION: ① 每晚檢視 1/1：15 條做完 14 條，已回單；剩題本逐卷版本號（⑦，1/16 前）。② 【美學評分】做完：Tony 01/02 選 B（#E6C5），01/02 01:52 上線、回收單 0101-0456-zy 已回。③ 詳解批次停著（1/1 04:03 停在空白題 840／1,557 份）：Tony 01/01 回 #Q25K 選 B，這週空白題與總複查都不跑、只做每天手改，⛔ 不自己開；Tony 說額度快重置還用不完他會自己來開。核准後才檢查 tools/exp-review.py 的 CAP／FROM／RESET，再 systemd-run --user --collect --unit exp-review -p WorkingDirectory=$PWD -p MemoryMax=4G -E PATH="$PATH" -E EXP_REVIEW_PAR=6 bash tools/exp-review-all.sh <段名…>，段名只給他核准的。④ 每天手改照 node tools/exp-stats.js --plan；勘誤待看 node tools/note-targets.js --kind law --live --list；重級裡查不到出處、留後的：fir-102-1-h003#4、fir-106-1-h001#20、nur-112-2-nur2#67、nur-111-1-nur2#76、nur-103-2-nur5#33（可看 PMC8500453）、nur-102-1-nur5#71、acc-111-1-k002#18、aud-114-2-aud3#44、放射師 10 題。⑤ 保險 115、114 年整卷複查過才放（tools/release-recheck.json，約 1/9 輪到）。⑥ 選項截斷：12/30 的 276 題對完、改 21 題；01/02 全站重跑列 634 列，只挑 43 題像漏字的看，修 1 題，其餘沒逐題看（不急，新收考試時再看該卷）；往後由 test/lint.js「選項尾標點」「標點重疊」「題號抓錯」擋。舊法標籤全站約 1,028 題，抽 40 錯 4、共修 15 題，其餘有空每天看 40 題（判錯記 tools/old-law.json）。⑦ dip 766 卷、ups 241 卷在 preparing 帶 hold，題本搬 R2 後才拿掉（1/17 起先搬未上架卷；⚠ 搬之前、1/16 前要先做完逐卷雜湊版本號：js/app.js 的 VER 改成每卷自己的 ?v=，tools/cf-deploy.sh 的 R2 補傳改比內容雜湊、不只比檔名，做法在 daily-update 案子頁「下一步」）；exp-worker 用 ~/.claude/exp-worker.stop 停著。
【每天】手改存疑詳解 20 題照做，1/2 初等考改完後每天 30 題，1/16 考科約 1/10 清完；計算、劑量、正解理由錯的先改，其他考科不插隊（初等考已清完；12/31 晚到 1/1 凌晨改中醫 73、牙醫 44、醫檢 62、物理治療 110、放射 1 題，1/16 考科的重級只剩放射 1 題；接著做 soc、nur，再照 `node tools/exp-stats.js --plan` 的順序做重級）。當天做過就不再做：看 git log 有沒有當天的「手查 … 今日手改」。查不到可靠出處的句子刪掉，刪了不成五行詳解就改寫勘誤。逐題對條文或教科書後用 python3 tools/hand-fix.py 寫入（每題要帶 ev，見 CLAUDE.md；非 claude 當班帶 `HAND_COMMIT_TAG=kaohero/gemini`）。滿 40 題自動開抽驗單，簽核：python3 tools/exp-review.py check ok N 證據.json "備註"。空檔再做：cite-check.py 的 A 類、已上架沒出處的勘誤（note-src.py list）。 另外每天：照上架順序清一批勘誤待看（node tools/note-targets.js --week --list，再往後補），回報寫「待看 N 題，比昨天加減幾題」，連 3 天淨增就先停擴題。上架前抽驗每天一種考試 40 題：python3 tools/exp-review.py check pre（立刻開一張新單，不是查詢；沒抽過的考試照上架順序一次一種），簽完才開下一種，抽完的年份附日期記在這裡，錯 2 題以上該年度往後移：關務 112 年 1/2 抽完 0 錯，還有 7 種考試 69 組。1/16 考科的輕級存疑跟重級一起排，放射師 3 題 1/3、醫師 36 題 1/4、中醫師 37 題 1/5、牙醫師 51 題 1/7、醫檢師 103 題 1/10、物理治療師 142 題 1/15（考前 3 天清不完的留警語），先改正解理由與計算；警察、高普考往後排（12/31 待看 1,122，較 12/30 少 12，cus-109-1-cusa021#1 已核原卷及標答 C，依據不足不寫勘誤，已上架及未來 7 天 0）。
【例行】（週六 09:30 由 kaohero-weekly-review.timer 叫醒；只做這裡列的）① 未來 7 天要上架的卷引到的修過法條：python3 tools/law-review.py --week，逐條核。② node tools/exp-stats.js：站上「詳解待複核」「勘誤待看」不是 0 就清（python3 tools/law-review.py --live --count；node tools/note-targets.js --only-live --list）。③ python3 tools/blockers-check.py 全過。④ 關務各年度引到修過法條的題已全部核完（01/02，213 題）；修法月檢後：法規改名補 law.ALIAS、施行日 ask 的人工看；性別平等工作法、就業保險法 115/12/02 修正都自 116/1/1 施行（行政院 115/12/16 令），性平法、就保法、請假規則、留職停薪都已逐題核完（01/02，站上待複核 0），不用再做；手改引到修法的題後要用 law-review.py --ok 補記，不然施行日一到會重新標待複核。⑤ 部署檔數看 ~/.claude/cf-deploy.log，現在檔數達 17,000 或離 19,500 的餘量低於 1,500 就處理搬 R2（見 daily-update 案子頁；19,500 會停止部署）。⑥ 上架前抽驗：關務先抽，逐年各 40 題（113、112、109 年已抽滿，剩 102～108、110、111 年），錯 2 題以上該年度後移。python3 tools/cite-check.py <未來 7 天要上的卷> 先掃條號，再 python3 tools/exp-review.py check pre 抽 40 題，每題附出處與原句才能簽；錯 0～1 題改好照放，錯 2 題以上改好後用 check pre more N "pid#n pid#n" 加抽、那幾組先不上，並帶數字列待確認。⑦ 01/03 由 kaohero-medium-0103.timer 單獨執行，週六跳過：python3 tools/traffic.py 10 看 utm:medium 人數（同一天同一訪客只算一次，扣疑似爬蟲前後各列一個數），不到 20 人就不再寫 Medium，結果記 promotion.md 並回 Tony，做完刪這條。
VALIDATION: python3 test/answer-save-test.py、node test/smoke-answer.mjs、node test/test.js 全過、node test/lint.js 沒有輸出、bash test/release-test.sh 10 情境全過、python3 test/essay-grade-test.py、bash test/essay-resume-test.sh、python3 test/answer-test.py、bash test/answer-watch-test.sh、python3 test/index-watch-test.py、python3 tools/blockers-check.py、python3 test/exp-review-test.py（自己拿提交鎖，不可在持鎖中跑；跟 release-test、test.js 同時跑會被鎖擋，離開碼 75＝等一下再跑）、node test/clarity-leak.mjs（改 app.js 換頁或 clarity.js 時）、node test/clarity-mask.mjs（暱稱遮蔽；js/ 有改時 test.js 會自動跑）、node test/smoke-login.mjs（改 sync.js 或送分流程時）；每天 07:00 上架成功（~/.claude/daily-release.log）。數字一律照 node tools/exp-stats.js 的輸出，不在這裡寫死（test.js 會擋）。
BLOCKERS: 等 Tony 的一件一個代號，寫法同案子頁「待確認」（python3 tools/blockers-check.py 會比對，Tony 回了或頁上改寫就同步改這行）。這幾件不擋上面的工作。【等 Tony】無。【收錄】Tony 01/02 選 A（收錄做法）：維持只給藥師、⛔ 不再手動送審（要求建立索引），改靠答案頁和外部連結；1/13 若仍 0 頁只報數字、不再問。【其他】題圖快取：1/1 做完（規則已加、抽 20 張都 HIT）。【金流】先緩（Tony 12/23 回 B）：Google 來源電腦單看申論一頁的訪客含與不含分別算，跨門檻就記無法判定。扣掉疑似爬蟲與重開分頁後，全站 7 天平均到 50 位、藥師頁 3 位時，再問 monetization 頁「到時要問的四題」；在那之前不催。【已定、照做】12/31 Tony 核准兩項推廣設定，醫檢與物治答案頁已各要求索引一次，DMARC p=none 已驗證，不補寄。12/27、12/29 兩次「全照建議」都已上線或寄出（先存作答、醫檢物治答案頁放行、9 校藥學系的信）。寄信若有學校回信，service@kaohero.com 會轉寄到 Tony 信箱，內容要回的先擬稿給他看。推廣文已發 Medium（https://medium.com/p/f515f5cda80e；方格子擋 kaohero.com 信箱不做），1/3 看人數；衝刺卷 2027/01/22 看做完人數（tools/traffic.py），不到 20 人不擴；司法特考 17 卷照常上架，分享卡不做。日期型（不用等人）：2027-02-16 民法第 1223 條施行照同樣做法；01-14 前跑 bash test/answer-watch-test.sh，之後到藥師答案公布隔天不改答案頁版型；01-13 09:00 推廣成效判定（附藥師逐日人數與各管道人數小表）（kaohero-once-promo0113）；01-22 Anki 下載數；01-25 09:00 答案頁曝光（kaohero-once-answer0125）。
PATHS: 詳解 https://tony-plans.pages.dev/kaohero/explanations ；med5 工作目錄 ~/exam-pdfs/med5（inv-full.json 原始、inv.json 已剔除「相當高考」類科與 106111／106060；fixes.json 手修題幹；tools/figfix.py 補圖）；gen_bank.py 新 spec rad／rt／vet／mid／opt／slp／aud／dtt；消防 ~/exam-pdfs/fire；社工師 ~/exam-pdfs/sw；企劃頁 https://tony-plans.pages.dev/kaohero/daily-update 、申論 https://tony-plans.pages.dev/kaohero/essays 、題庫品質 https://tony-plans.pages.dev/kaohero/data-quality ；tools/daily-release.sh、release-queue.json、release-next.js、moex-watch.py；關務 ~/exam-pdfs/cus；站台與題庫 https://tony-plans.pages.dev/kaohero/kaohero-site 、LINE 社群 https://tony-plans.pages.dev/kaohero/line-community 、每晚檢視 https://tony-plans.pages.dev/kaohero/nightly-review ；勘誤工作目錄 ~/.cache/kaohero/work（plan65.md、note64.txt／e64.txt 範例、mk.sh.py、commit.sh） ；付費與金流 https://tony-plans.pages.dev/kaohero/monetization 、SEO 與首頁效能 https://tony-plans.pages.dev/kaohero/seo （首頁數字 tools/home-stats.js；12/13 #4SEP 歸推廣） 、推廣企劃（蜘蛛網試點）https://tony-plans.pages.dev/kaohero/promotion （12/13 Tony 選 A；第 1 輪 #FVSY 已回；拷問第 2 輪 12/16 回「好」→ H1 12/16 上線，sitemap 現為 179 筆（藥師 168 卷＋考試頁、模考頁、答案頁等）、其餘卷頁與申論 noindex；成效 kaohero-index-watch.timer 每週日 09:00，判定日 2027-01-13；程式在本 repo 與後端 claude-shared/projects/LanExamMock/backend/kaohero.js） ；修法月檢 tools/law-watch.sh；申論恢復提醒 tools/essay-ref-resume-check.sh
UPDATED: 2027-01-02 18:25（台北。#3VHK 回 A 已改好；09:30 每週例行①②③做完：修法題 0、站上待看 0、抽驗第 213 份（關務 109 年）零錯已簽，下次 01/09。07:02 上架放射師 102、105 年成功；7 天內勘誤待看 19 題清 18 題，留 fir-104-1-h001#4 缺教科書原文。1/2 每日手改做完：警察特考 33 題＋抽驗改 1 題，今天不再做；勘誤待看清 27 題，1,057→1,012，全在待上架卷；抽驗到第 213 份簽完。站上存疑 982（重 204）。手改留著的：pol-114-1-c017#9、rad-113-2-rad2#39、pol-110-1-c012#1 缺出處。修法題下次從 rai-105-1-raib003#11 開始；批次停著（#Q25K 選 B），待寫 14,278 題）

12/31 上架測試在 brain 以 KH_RELEASE_JOBS=2 跑完 38 項全過。runner 的兩次測試中斷，/var/tmp/kaohero-release.4udJab7k 和 /var/tmp/kaohero-release.ijGLyYHL 約 22 GB，清除遭自動核准拒絕，已告知 Tony，未刪。

【美學評分】主線派工 0101-0456-zy（Tony TG 6041）：首頁＋作答頁＋詳解頁一次一起拍、一起改。準備好了（brief、檢查腳本在 ~/.cache/kaohero/work/aes/，原版檢查全過、試拍沒有個資）。 ⚠ 方案是拿改「依舊法出題」標籤之前的 app.js／v2.css 做的：套用前先把標籤（app.js 的 oldTag、css 的 .kold）合併進去，不然會被蓋掉。1/1 檢查腳本的基準已改成開跑時的原版（原本拿正式 repo 比，中途改站就誤判，A 版因此被記成沒過；A、B 兩版補測都過；B 被記「少字」是檢查誤判，已改成每句至少還在就算過）。
- 已開跑（01/01 08:20，15:00 依主線派工換成會拍 iPhone Duo 四種姿勢的新版重跑，排第一個）。指令 `bash ~/.cache/kaohero/work/aes/run.sh > ~/.cache/kaohero/work/aes/run.log 2>&1`，斷了跑同一行會接著做。
- 出圖後：自己先點過每版 → 附圖傳本線頻道（07:10 以後）→ 案子頁 kaohero-site 登記待確認 → `~/TelegramClaude/claude-shared/tools/dispatch/receipt 0101-0456-zy 進度 --eta MM/DD "…"`。
- ⛔ Tony 選了才 `iterate.py pick --line kaohero --name site <代號> --note "…" --apply`；套用後 `node tools/asset-hash.js --write`、改色要同步 css/paper.css 與 tools/static-shell.js、跑 test.js／smoke／smoke-paper／smoke-login／clarity-mask／clarity-leak，再上線、補維護記錄、receipt 回覆。

【共用網域保護】2026-12-30 Tony #2DF4 A：K12、英檢、劍橋課堂版、數學複習平常走 Tailscale，斷線時自動切到 api.kaohero.com。不得在 Cloudflare 限制路徑、加登入檢查或封鎖其他網站來源，也不得停用或改名。任何變更前先聯絡主線。詳見 claude-shared/tools/two-roads/README.md。


【Medium 發文】帳號 @kaohero，資料檔 ~/.config/line-secrets/kaohero/medium.env，登入狀態在 scout profile kaohero-pub（埠 9567）。登入用信裡的確認連結，不要填驗證碼（逐格輸入會漏字）。貼文：在 about:blank 放 HTML → Ctrl+A、Ctrl+C → new-story 點 Title → Ctrl+V（用 JS 送 paste 事件它不收）；els 的第 5 項是編輯區。AI 協助要寫在前兩段。原稿 ~/.cache/kaohero/work/posts/medium-pharm.html。

## 【額度接力】（Tony 12/29 TG 2301）

- 12/30 誤切：ai-quota-ok.sh codex 現在也看 5 小時窗，`week_why` 沒分開就當成週額度滿 → 切去 claude。以後「週」只認週額度的訊息，5 小時窗一律走 ②。同一次切換還把 ins-103-1-ins004 剛寫好的內容還原掉（commit 450243ef2f 只有 PROGRESS），05:05 worker 已重寫補齊（1b289592de）。

- `tools/engine-relay.sh`（brain `kaohero-relay.timer` 每 5 分，0 token，紀錄 brain ~/.claude/kaohero-relay.log）：① 週額度 98%（照舊）codex → gemini、gemini → claude（只為了有人回訊息，複查批次停住）。② 5 小時額度滿（門檻共用 `tools/exp_quota.py`：codex 80%、gemini 95%，與 `exp-review.py` 同判法）或線本體 `neutral/quota-until` 暫停中 → 另一家兩窗都有額度就互換接著做，兩家都滿才原地等，換過至少隔 1 小時才能再換（測試 `bash test/engine-relay-test.sh`）。
- brain 有 ~/.claude/exp-review.go、沒有 exp-review.stop、批次沒在跑，而且不是 claude 當班 → 自動重開批次。停批次：touch ~/.claude/exp-review.stop；停接力：touch ~/.claude/kaohero-relay.off。
- claude 當班要接著複查得 Tony 另外說（會吃 Claude 週額度）。
- 額度滿才切到 claude 的會留記號，額度恢復時在頻道通知一次「要換回打 /engine X」，不自動切（shared.md §13）。codex 當班時 worker 只開 3 條（EXP_CODEX_PAR），因為 80% 守門只擋開新卷，6 條會一路吃到 100%。同一卷 6 小時內失敗 3 次先擱置。
- 本線 lines/kaohero.json 設了 autoClaudeOnQuota: false，撞額度不會先被切回 claude。

## 【擴題】（Tony 12/29 TG 2301；作廢 12/08「不擴新的考試類別」）

盤點結果（各場考試、類科、有沒有答案檔）在 brain ~/.cache/kaohero/work/expand/inv.json，不用重掃。
做法照 CLAUDE.md「備一種新考試」：codes.json → inv-full.py → moex-sweep.py → gen_civil spec → 裁圖、補圖 → test/lint.js 沒輸出 → 抄進站 → moex-kw.json、corr-watch.json → preparing → exp-reuse.js → exp-worker。原始檔與工具在 brain（~/exam-pdfs、~/.venvs/pdf），一種考試一個工作目錄。做完一種勾一種、回報一則。
部署檔數停止線 19,500，12/30 全部放完估約 18,680 檔（餘量約 820，img/q 另傳 R2）。題本 .js 搬 R2：1/17 先搬未上架卷，已上架不動、1/31 前搬完新上架卷，不用等快取規則（那只是加速）。搬完前估計會超過 19,000 檔的新考試不排進 queue；dip 766 卷會多約 1,500 檔，就屬於這種。

- [x] 建築師（12/29 收卷完成，brain ~/exam-pdfs/arc，102～115 年 14 組、56 卷、443 張圖，103 年 0103 第 50 題用選項分題；營建法規與實務、建築結構、建築環境控制、建築構造與施工；115180 場）
- [x] 專責報關人員（12/29 收卷完成，brain ~/exam-pdfs/cbr，102～115 年 14 組、56 卷、2,240 題、23 張圖，110 年 cbr002 第 36 題還原純文字；關務英文、關務法規概要、通關實務概要、稅則概要；115050 場）
- [x] 保險代理人、經紀人、公證人（12/29 收卷完成，brain ~/exam-pdfs/ins，102～115 年 14 組、6 類科、18 科、225 卷、9,000 題、25 張圖、跳過 0，102～104 年各 9 卷、105～115 年各 18 卷；補裁 ins-108-1-ins010 #12 表格圖、整修 ins-113-1-ins010 #17～20、ins-114-1-ins001/005 #17 確認原卷 A/C 相同列 OK_SAME；重用詳解 0 題；115050 場）
- [x] 會計師（12/29 收卷，brain ~/exam-pdfs/cpa，102～115 年 14 組、73 卷、1,820 題、76 圖、重用 1 題。含 102 年國文及六門專業科目；12 卷含複選題、103～107 年國文 5 卷題號辨識不完整且補裁失敗，未收。115130 場）
- [x] 大地工程技師第一階段 4 科（12/30 收卷完成，brain ~/exam-pdfs/geo，105～115 年 11 組、44 卷、1,760 題、464 張圖（初裁 100＋補裁 339＋公式與選項補裁 25）、跳過 0、重用 0 題；4 科統一為材料力學、工程材料與土壤力學、鋼筋混凝土、平面測量與營建管理；115050 場）
- [x] 專利師（12/30 brain ~/exam-pdfs/pat，102～115 年 14 組 84 卷 2,240 題，34 份更正 58 題，664 圖、跳過 0、重用 0；專利行政與救濟法規、審查基準與實務、專利法規、普通物理與普通化學、專業英文、專業日文；115130 場）
- [x] 植物診療師（12/30 收卷完成，brain ~/exam-pdfs/plt，114、115 年 2 組、6 科、12 卷、960 題、5 張圖、更正 13 題、跳過 0、重用 0；115 年第 1 科題號是小圖，先用 tools/numimg.py 補字；115130 場）
- [x] 原住民族、外交、國際經濟商務、民航特考（12/30 進站；115140 場，193 科有答案）
- [x] 升官等與升資（12/31 進站，brain ~/exam-pdfs/ups，102～115 年 14 組、241 卷、8,285 題、4 張圖、重用詳解 8 題；公務、關務、警察升官等，鐵路、公路、港務、郵政升資；103160 國文含複選題不收，國軍上校轉任全申論不收；次回 2027-11-06，代碼 116160）
- 不收：國防法務官（只有 1 科有答案）、高考一二級（0 科）。115100 的法醫師 01/01 查過：6 科有 5 科是選擇題、有答案（每科 100 題，法醫法規那科沒有），一年只考一次、報考人數很少，先不收；要收再從 ~/exam-pdfs 同一套流程做。

## 【dip 接續】

- 12/30 進站完成。來源與修題工具留在 ~/exam-pdfs/dip/（stage/ 是修題用的副本，正式題庫以 repo 的 js/data/exam/dip-*.js 為準，⛔ 不要再從 stage 抄回來蓋）。修題經過與原卷本來就缺的題：~/.cache/kaohero/work/dip-todo.md。
- 葡萄牙文卷單字題的題幹原卷只印一個中文詞，已補成「「X」的葡萄牙文是下列何者？」。104-1-dipa034 第 16～20 題原卷就沒印文章；106-1-dipa001 不收（與 dipa015 相同）。
- 第一組上架前要抽 40 題（release-gate.json 已加）；115 年更正答案補抓到 2027-02-13（corr-watch.json）。

## 【復工待辦】（總複查各段跑完後做；12/24 整理表頭時誤刪，12/25 補回）

- 【第一步】12/29 已改成上面的【額度接力】，不用停止計時器。
- 【待補】更正後兩個答案都給分的題約 409 題，詳解沒說另一個答案為什麼也對（站上已有「也給分」註記，不算誤導；gao-107-1-p002#2 是把它誤寫成「正確」），複查程式也沒把 alt 給模型：各段跑完後 exp-review.py 的 qtext 補這項、挑題重寫。
- 【待補查】第 98 份以前複查過、引到查無又少見的規定名稱的卷（清單 ~/.cache/kaohero/work/rare-done.json，395 卷 668 題），各段跑完後挑題補查。
- 【待補】已上架勘誤有一批（12/28 為 467 則）沒寫依據也沒寫出處（q.ref、q.src 都空；待上架另有 369 則，沒補就不顯示）：python3 tools/note-src.py list 列出，補不到就撤回或改寫詳解。
- 【先查】兩次盲評都判錯、原句還在站上的題：重級先、輕級後（清單 tools/exp-review-doubts.json，判法 tools/exp-doubt-live.js）。12/25 抽 40 題手查 40 題都真的有錯。

<!-- exp-worker:start -->
（自動更新，勿手改）詳解批次由 tools/exp-worker.sh 逐卷開新 session 執行（範圍 .，引擎 claude/claude-opus-5-6（訂閱））。最後一卷：dip-115-1-dipa025 115 年　三等　外國文（俄文），寫 20 題、跳過 0 題，12/30 09:52 台北。跳過的題記在 tools/exp-skips.json；失敗的卷在 ~/.claude/exp-worker.failed；每卷紀錄 ~/.claude/exp-worker.log。
<!-- exp-worker:end -->

## 等 Tony 的三件事（變現，2026-09-21 起）

　1. **綠界正式金鑰** → 後端 `.env` 的 `ECPAY_MERCHANT_ID`／`ECPAY_HASH_KEY`／`ECPAY_HASH_IV`（三個都設齊才切正式）
　2. **後端搬家**：建議東京小 VPS（約 US$5～6／月）。⚠️ 綠界回呼是伺服器直接打我們的網址，開賣前要搬離家裡那台
　3. **價格拍板**：目前單科 180 天 990、全站 180 天 1980（走環境變數，改價不改程式）
　拿到金鑰後順序：填 .env → 測試卡跑一次真實付款 → 確認回呼開通 → 才 `KAOHERO_PAYWALL=on`。
　⛔ Tony 沒說開賣之前不要打開付費牆。⛔ 除非他當次指定，不用 DeepSeek。


更早的紀錄（2026-09～12）在 docs/progress-archive.md。
