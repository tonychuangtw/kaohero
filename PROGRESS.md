STATUS: in-progress
OBJECTIVE: Tony 12/31 21:44（TG 2707）解除暫停：「開始開6線開發…把用量拿來快開發」。詳解複查用 Claude 訂閱開 6 條，到週額度 95% 或 01/01 04:00 換週就停。每日手改、擴題轉檔、上架前查核及每天 07:00 自動上架 2 組照常。題數用 node tools/exp-stats.js。
NEXT_ACTION: 【重啟後先做，01/01 04:40 寫】① Tony 若已回 A／B（TG 2723 問的：空白題剩 717 份要不要接著跑）就照做，沒回就等，⛔ 不自己開批次。② 01/01 的手改已做滿（營養、消防、關務、司法、律師），抽驗第 203 份已簽；今天的勘誤待看也清了 21 題（原住民法規，官方答案都成立，寫成詳解）。③ 明天接著：勘誤待看的法規題（node tools/note-targets.js --kind law --live --list，剩 dip、vet、pat、cpa、ins 的零星題），手改照 node tools/exp-stats.js --plan；重級裡查不到出處、留後的有 fir-102-1-h003#4、fir-106-1-h001#20、nur-112-2-nur2#67、nur-111-1-nur2#76、nur-103-2-nur5#33（可看 PMC8500453）、nur-102-1-nur5#71、acc-111-1-k002#18、aud-114-2-aud3#44 與放射師 10 題。④ 07:00 看每日上架結果。【詳解複查】12/31 21:48 開的那輪 01/01 04:03 因換週停下，⛔ 等 Tony 回 A／B 才能再開（已在頻道問：A 接著把空白題剩下的 717 份、約 14,300 題寫完，上限設 30%；B 先不跑）。做到哪：first 306 份、verify 做完，blank 840／1557 份，後面還有 jan、law、rest、held 四段沒做。這兩段的抽驗到第 202 份全部簽完。exp-review.py 的 blank 會自己跳過寫好的，照同一行再開就會接續。Tony 回 A：先改 tools/exp-review.py 的 CAP／FROM／RESET，再用 systemd-run --user --collect --unit exp-review -p WorkingDirectory=$PWD -p MemoryMax=4G -E PATH="$PATH" -E EXP_REVIEW_PAR=6 bash tools/exp-review-all.sh。Tony 只講了這一輪換週前的額度，下一週要不要照開先問他。【恢復後的順序，12/30 09:47 Tony #ATZQ 選 A＋TG 2669「繼續用 codex 寫、開多線燒快一點」】詳解複查先做，新收考試的詳解晚點再寫：tools/exp-review-all.sh 第一段 first 做 tools/review-first.txt 的 308 卷（14 天內要上架的 28 組＋保險 115、114 年），codex 開 10 條，做完接原本六段。exp-worker 用 ~/.claude/exp-worker.stop 停著（這個檔在，接力程式才不會先開新題），複查全部做完要寫 dip 剩的約 730 卷時：bash tools/exp-engine.sh restart --par 6（會自己拿掉 stop）。擴題的轉檔照做、放 preparing。 ① 【擴題】外交、國際經濟商務、民航、原住民族特考（`dip`，766 卷 23,950 題）12/30 已進站，放 preparing，每組有 `hold`（詳解寫完也不自動排進 queue；題本搬 R2 做完後刪掉 hold，再跑 `node tools/release-next.js --promote-ready`）。詳解先停（見最前面）。升官等與升資 `ups` 241 卷 8,285 題 12/31 22:11 已進站，放 preparing、每年一組共 14 組、同樣帶 `hold`；原卷與修題紀錄在 ~/exam-pdfs/ups/NOTES.md，題庫正本已是本 repo，不再改工作副本。擴題清單只剩法醫師（115100）還沒查。② 前七種新考試詳解已寫完（待寫 0），都在 queue。各考試第一組上架前要過「抽 40 題」關卡（tools/release-gate.json，沒抽就不放）：大地、報關約 1/22 前，會計師、專利師、植物診療師約 4 月上架，建築師、鐵路更後，照上架順序提前兩週抽。③ 保險抽驗第 135 份 40 題錯 2 題，14 個年度都要整卷複查過才放（tools/release-recheck.json，沒複查完會跳過放後面的）；先做 115、114 年（第 48 組起，約 1/23）：python3 tools/exp-review.py review --pids <卷> --apply；法規題照條文、條款題（住宅火災、示範條款）對保單條款 PDF。④ 引擎以 `line-engine.sh kaohero --check` 為準，不在這裡寫死；claude 當班時複查批次不會自動重開，因額度切到 claude 的，額度恢復會通知一次，由 Tony 打 /engine 換回。⑤ 看到「抽驗單」逐題查證後簽；大地 36 題、建築師 1 題已對卷補圖，11 組回 preparing 待寫；選項被截斷的清單（~/.cache/kaohero/work/opt-trunc-1230.txt）在 1/15 前對原卷補完。【上次基準】12/24 收工時合計做完 3,279 份 181,824 題、改 16,426 題；pha、jan、blank、law 做完，rest 剩 1,757 份、held 剩 2,180 份；rest 段存疑 19 題沒上網查（verify 會自動挑）。抽驗第 1～132 份都簽過。12/31 08:30 手改待抽驗累計 2／40。
【每天】手改存疑詳解 20 題照做，1/2 初等考改完後每天 30 題，1/16 考科約 1/10 清完；計算、劑量、正解理由錯的先改，其他考科不插隊（初等考已清完；12/31 晚到 1/1 凌晨改中醫 73、牙醫 44、醫檢 62、物理治療 110、放射 1 題，1/16 考科的重級只剩放射 1 題；接著做 soc、nur，再照 `node tools/exp-stats.js --plan` 的順序做重級）。當天做過就不再做：看 git log 有沒有當天的「手查 … 今日手改」。查不到可靠出處的句子刪掉，刪了不成五行詳解就改寫勘誤。逐題對條文或教科書後用 python3 tools/hand-fix.py 寫入（每題要帶 ev，見 CLAUDE.md；非 claude 當班帶 `HAND_COMMIT_TAG=kaohero/gemini`）。滿 40 題自動開抽驗單，簽核：python3 tools/exp-review.py check ok N 證據.json "備註"。空檔再做：cite-check.py 的 A 類、已上架沒出處的勘誤（note-src.py list）。 另外每天：照上架順序清一批勘誤待看（node tools/note-targets.js --week --list，再往後補），回報寫「待看 N 題，比昨天加減幾題」，連 3 天淨增就先停擴題（12/31 待看 1,122，較 12/30 少 12，cus-109-1-cusa021#1 已核原卷及標答 C，依據不足不寫勘誤，已上架及未來 7 天 0）。
【例行】（週六 09:30 由 kaohero-weekly-review.timer 叫醒；只做這裡列的）① 未來 7 天要上架的卷引到的修過法條：python3 tools/law-review.py --week，逐條核。② node tools/exp-stats.js：站上「詳解待複核」「勘誤待看」不是 0 就清（python3 tools/law-review.py --live --count；node tools/note-targets.js --only-live --list）。③ python3 tools/blockers-check.py 全過。④ 01/02 一次：關務 110 年及其餘引到修過法條的題核完（112 年已核完、111 年命中修法 5 題已核）；修法月檢後：法規改名補 law.ALIAS、施行日 ask 的人工看；就業保險法、性別平等工作法 12/02 的修正施行日還沒定，定了才改詳解；請假規則、留職停薪 7 題 1/1 施行後補一句新制。⑤ 部署檔數看 ~/.claude/cf-deploy.log，現在檔數達 17,000 或離 19,500 的餘量低於 1,500 就處理搬 R2（#DE4Q，見 daily-update 案子頁；19,500 會停止部署）。⑥ 上架前抽驗：關務先抽，逐年各 40 題，錯 2 題以上該年度後移。python3 tools/cite-check.py <未來 7 天要上的卷> 先掃條號，再 python3 tools/exp-review.py check pre 抽 40 題，每題附出處與原句才能簽；錯 0～1 題改好照放，錯 2 題以上改好後用 check pre more N "pid#n pid#n" 加抽、那幾組先不上，並帶數字列待確認。⑦ 01/03 由 kaohero-medium-0103.timer 單獨執行，週六跳過：python3 tools/traffic.py 10 看 utm:medium 人數（同一天同一訪客只算一次，扣疑似爬蟲前後各列一個數），不到 20 人就不再寫 Medium，結果記 promotion.md 並回 Tony，做完刪這條。
VALIDATION: python3 test/answer-save-test.py、node test/smoke-answer.mjs、node test/test.js 全過、node test/lint.js 沒有輸出、bash test/release-test.sh 10 情境全過、python3 test/essay-grade-test.py、bash test/essay-resume-test.sh、python3 test/answer-test.py、bash test/answer-watch-test.sh、python3 test/index-watch-test.py、python3 tools/blockers-check.py、python3 test/exp-review-test.py（自己拿提交鎖，不可在持鎖中跑）、node test/clarity-leak.mjs（改 app.js 換頁或 clarity.js 時）、node test/clarity-mask.mjs（暱稱遮蔽；js/ 有改時 test.js 會自動跑）、node test/smoke-login.mjs（改 sync.js 或送分流程時）；每天 07:00 上架成功（~/.claude/daily-release.log）。數字一律照 node tools/exp-stats.js 的輸出，不在這裡寫死（test.js 會擋）。
BLOCKERS: 等 Tony 的一件一個代號，寫法同案子頁「待確認」（python3 tools/blockers-check.py 會比對，Tony 回了或頁上改寫就同步改這行）。這幾件不擋上面的工作。【其他】#DE4Q 邊緣快取的 Cache Rule：A 交一把有 Zone Rulesets 權限的 token／B 你自己到後台加，等 Tony 自 12/19；#B57H 題目頁「依舊法出題」標示（建議 A），等 Tony 自 12/15。【金流】先緩（Tony 12/23 回 B）：Google 來源電腦單看申論一頁的訪客含與不含分別算，跨門檻就記無法判定。扣掉疑似爬蟲與重開分頁後，全站 7 天平均到 50 位、藥師頁 3 位時，再問 monetization 頁「到時要問的四題」；在那之前不催。【已定、照做】12/31 Tony 核准兩項推廣設定，醫檢與物治答案頁已各要求索引一次，DMARC p=none 已驗證，不補寄。12/27、12/29 兩次「全照建議」都已上線或寄出（先存作答、醫檢物治答案頁放行、9 校藥學系的信）。寄信若有學校回信，service@kaohero.com 會轉寄到 Tony 信箱，內容要回的先擬稿給他看。推廣文已發 Medium（https://medium.com/p/f515f5cda80e；方格子擋 kaohero.com 信箱不做），1/3 看人數；衝刺卷 2027/01/22 看做完人數（tools/traffic.py），不到 20 人不擴；司法特考 17 卷照常上架，分享卡不做。日期型（不用等人）：2027-02-16 民法第 1223 條施行照同樣做法；2027-01-01 請假規則、留職停薪辦法新制施行（1/3 月檢一起看）；01-13 09:00 推廣成效判定（kaohero-once-promo0113）；01-22 Anki 下載數；01-25 09:00 答案頁曝光（kaohero-once-answer0125）。
PATHS: 詳解 https://tony-plans.pages.dev/kaohero/explanations ；med5 工作目錄 ~/exam-pdfs/med5（inv-full.json 原始、inv.json 已剔除「相當高考」類科與 106111／106060；fixes.json 手修題幹；tools/figfix.py 補圖）；gen_bank.py 新 spec rad／rt／vet／mid／opt／slp／aud／dtt；消防 ~/exam-pdfs/fire；社工師 ~/exam-pdfs/sw；企劃頁 https://tony-plans.pages.dev/kaohero/daily-update 、申論 https://tony-plans.pages.dev/kaohero/essays 、題庫品質 https://tony-plans.pages.dev/kaohero/data-quality ；tools/daily-release.sh、release-queue.json、release-next.js、moex-watch.py；關務 ~/exam-pdfs/cus；站台與題庫 https://tony-plans.pages.dev/kaohero/kaohero-site 、LINE 社群 https://tony-plans.pages.dev/kaohero/line-community 、每晚檢視 https://tony-plans.pages.dev/kaohero/nightly-review ；勘誤工作目錄 ~/.cache/kaohero/work（plan65.md、note64.txt／e64.txt 範例、mk.sh.py、commit.sh） ；付費與金流 https://tony-plans.pages.dev/kaohero/monetization 、SEO 與首頁效能 https://tony-plans.pages.dev/kaohero/seo （首頁數字 tools/home-stats.js；12/13 #4SEP 歸推廣） 、推廣企劃（蜘蛛網試點）https://tony-plans.pages.dev/kaohero/promotion （12/13 Tony 選 A；第 1 輪 #FVSY 已回；拷問第 2 輪 12/16 回「好」→ H1 12/16 上線，sitemap 現為 177 筆（藥師 168 卷＋考試頁、模考頁、答案頁等）、其餘卷頁與申論 noindex；成效 kaohero-index-watch.timer 每週日 09:00，判定日 2027-01-13；程式在本 repo 與後端 claude-shared/projects/LanExamMock/backend/kaohero.js） ；修法月檢 tools/law-watch.sh；申論恢復提醒 tools/essay-ref-resume-check.sh
UPDATED: 2027-01-01 04:40（台北，04:03 換週停下：第一段 306 份、13,071 題改 241 題，再查證後改 13、存疑剩 19；空白題補寫 840 份 16,800 題（詳解 16,262、勘誤 194、跳過 344），全部提交；待寫剩 14,315 題。抽驗到第 202 份全部簽完。手改：1/16 考科重級清完，社工、護理剩查不到出處的幾題，營養還有約 8 題重級）

12/31 上架測試在 brain 以 KH_RELEASE_JOBS=2 跑完 38 項全過。runner 的兩次測試中斷，/var/tmp/kaohero-release.4udJab7k 和 /var/tmp/kaohero-release.ijGLyYHL 約 22 GB，清除遭自動核准拒絕，已告知 Tony，未刪。

【美學評分】主線派工 0101-0456-zy（Tony TG 6041）：首頁＋作答頁＋詳解頁一次一起拍、一起改。準備好了（brief、檢查腳本在 ~/.cache/kaohero/work/aes/，原版檢查全過、試拍沒有個資）。
- 順序：今天的「【每晚檢視 01/01】」處理完 → 背景跑 `bash ~/.cache/kaohero/work/aes/run.sh > ~/.cache/kaohero/work/aes/run.log 2>&1`（斷了跑同一行會接著做；開跑後在這裡註明「已開跑」）。01/01 09:00 還沒收到檢視就先開跑。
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
部署檔數停止線 19,500，12/30 全部放完估約 18,680 檔（餘量約 820，img/q 另傳 R2）。題本 .js 搬 R2：1/17 先搬未上架卷，已上架不動、1/31 前搬完新上架卷，不用等 #DE4Q（那只是加速）。搬完前估計會超過 19,000 檔的新考試不排進 queue；dip 766 卷會多約 1,500 檔，就屬於這種。

- [x] 建築師（12/29 收卷完成，brain ~/exam-pdfs/arc，102～115 年 14 組、56 卷、443 張圖，103 年 0103 第 50 題用選項分題；營建法規與實務、建築結構、建築環境控制、建築構造與施工；115180 場）
- [x] 專責報關人員（12/29 收卷完成，brain ~/exam-pdfs/cbr，102～115 年 14 組、56 卷、2,240 題、23 張圖，110 年 cbr002 第 36 題還原純文字；關務英文、關務法規概要、通關實務概要、稅則概要；115050 場）
- [x] 保險代理人、經紀人、公證人（12/29 收卷完成，brain ~/exam-pdfs/ins，102～115 年 14 組、6 類科、18 科、225 卷、9,000 題、25 張圖、跳過 0，102～104 年各 9 卷、105～115 年各 18 卷；補裁 ins-108-1-ins010 #12 表格圖、整修 ins-113-1-ins010 #17～20、ins-114-1-ins001/005 #17 確認原卷 A/C 相同列 OK_SAME；重用詳解 0 題；115050 場）
- [x] 會計師（12/29 收卷，brain ~/exam-pdfs/cpa，102～115 年 14 組、73 卷、1,820 題、76 圖、重用 1 題。含 102 年國文及六門專業科目；12 卷含複選題、103～107 年國文 5 卷題號辨識不完整且補裁失敗，未收。115130 場）
- [x] 大地工程技師第一階段 4 科（12/30 收卷完成，brain ~/exam-pdfs/geo，105～115 年 11 組、44 卷、1,760 題、464 張圖（初裁 100＋補裁 339＋公式與選項補裁 25）、跳過 0、重用 0 題；4 科統一為材料力學、工程材料與土壤力學、鋼筋混凝土、平面測量與營建管理；115050 場）
- [x] 專利師（12/30 brain ~/exam-pdfs/pat，102～115 年 14 組 84 卷 2,240 題，34 份更正 58 題，664 圖、跳過 0、重用 0；專利行政與救濟法規、審查基準與實務、專利法規、普通物理與普通化學、專業英文、專業日文；115130 場）
- [x] 植物診療師（12/30 收卷完成，brain ~/exam-pdfs/plt，114、115 年 2 組、6 科、12 卷、960 題、5 張圖、更正 13 題、跳過 0、重用 0；115 年第 1 科題號是小圖，先用 tools/numimg.py 補字；115130 場）
- [ ] 原住民族、外交、國際經濟商務、民航特考（115140 場，193 科有答案）
- [x] 升官等與升資（12/31 進站，brain ~/exam-pdfs/ups，102～115 年 14 組、241 卷、8,285 題、4 張圖、重用詳解 8 題；公務、關務、警察升官等，鐵路、公路、港務、郵政升資；103160 國文含複選題不收，國軍上校轉任全申論不收；次回 2027-11-06，代碼 116160）
- 不收：國防法務官（只有 1 科有答案）、高考一二級（0 科）。115100 的法醫師還沒查有沒有選擇題答案，做到升官等那批時順便查。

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

## 2026-12-10～11 復工與上架紀錄（原本擠在表頭，2026-12-11 夜檢 K5 移下來）

- 12/11 04:22 worker 已收工（記帳士 7 題全部判定官方答案有疑義，改記 exp-skips，全站待寫 0）。上架照常。12/10 Tony 選 B，13:01～13:43 補完站上已上架卷空白題（37 卷 365 題、跳 11，已上架待寫 0）；14:23 Tony 選 A，14:23～17:06 3 條寫完待上架 192 卷 6,917 題、跳 161、失敗 0，全站待寫 0。19:20 Tony 選 A 恢復勘誤：第 65 批（關務 106、107）29 題提醒＋3 題改補詳解已上（14b0aa9b67、efd7ad6f63）；第 66 批記帳士、消防、導遊、會計法 16 題官方答案經核對成立，改補詳解。腳本小修照做。寫作由本線當班的引擎寫。
- 12/11：② 勘誤第 109～120 批做完，已上架待看題 145 → 0（共補詳解 28 題、勘誤提醒 8 題、判定不寫 97 題；判定不寫的理由都記進 exp-skip-log）。③ 待上架卷 law-impact 已清 0（07:20）；⑤ skip-recheck 345 題全部複查完（「先看」65＋「其次」280，標【12/11】：157 題補詳解、143 則勘誤提醒，其餘維持跳過或已有處理）。

## 2026-12-11 修法核對清到 0（law-impact）

- `node tools/release-next.js --law` 由 719 → 0；`tools/law-checked.json` 累計 1,193 題。
- 最後 59 題（59 組法條，每組 1 題）分三批：勞工環測辦法 5／勞保 66／學校衛生法 6／藥事法 48-2／職安法 2・32・43 等 20 條 21 題（3 題補提示）、野保法 21-1／刑法 286・79-1／道交 21・56・78／選罷法 80・73／保障法 19 等 20 條 20 題（4 題修正）、勞工請假規則 2・7／衛福部組織法 2・5／地方立法機關組織準則 5／菸酒稅法 21 等 19 條 18 題（5 題補提示）。
- 真正改到詳解內容的：jud-114-1-judb013#25「假釋撤銷後出獄日數不算入刑期」引註由刑法第 79 條之 1 第 5 項改為第 78 條第 4 項，並補第 78 條第 2 項「得撤銷」的區別。
- 其餘多為條次重排、機關改名或新增項款，不影響考點；判斷依據逐條寫在 law-checked.json 的 why。
- 做法：`python3 tools/law-review.py --art '<法規> <條>'` 看舊新差異 → dump 題目 → 只改引註或數字已失效的 → set-exp／build-index／test／build-pages → `law-review.py --ok … --fixed --why`。

## 2026-12-07 題庫修補（ff33272b9、72b0a2938 與之後的 commit）

- 上一批 139 卷 12/07 03:05 寫完：7,568 題、跳 794、失敗 0。
- 最後三輪：新掛原卷圖 3,039＋1,131＋17 題、承上題共用圖 324＋66 題、韓語導遊 105 年整卷還原、相容區漢字換回一般漢字 183,809 字（考卷 2,079 檔、申論 995 檔）。考卷、模考、申論靜態頁已全量重產。
- 8 種轉檔毛病做成 test/lint.js，併進 test.js（只測已上架卷）；單獨跑 node test/lint.js 連待上架卷一起看，目前 0 筆。
- 早上續修（都已上線）：上下標 1,869 卷次 9,303 題、整題是圖還原成文字 1,073 題、題組補文章 175 題、公式拆散 135 題、選項開頭掉字 59 題、教檢頁尾記號 416 處。做法與工具在 CLAUDE.md「轉檔毛病」。檢查增為 12 種。
- 題幹表格分列 848 題、沒圖的補圖 366 題（tabfix／set-tab）；截斷選項、缺文章、掛錯圖 17 題放回詳解佇列；靜態頁 08:16 全量重產。
- 10:17 已上線：填空空格、底線、圈號還原，裁錯的圖重裁 187 張，圖片題還原文字 74 題，承上題附前題（細目在 plans data-quality／learning-tools）。
- 10:52 已提交（66d0273c17 為止）：題幹表格改「｜」分欄約 70 題、題幹照原卷分行 1,236 卷 7,263 處、列舉項分開約 3,800 題、誤插填空線刪掉約 315 題、程式題分行 69 題、圖片題還原文字 133＋305 題。
- 接著做：其餘 needfig 題（約 1,990 題）看圖分辨純文字或真圖，純文字的抄成文字；因毀損跳過、現在已修好的題放回詳解佇列。
- 下一步：`tools/pdfdiff.py` 的 pdf 端（原卷有、題庫沒有的字）逐卷看，先看 jud-111-1-judc005／judb010／judc002、doc-103-1-med4、tou-104-1-d001／d017、rai-107-1-raia007、rai-106-1-raia002、pol-106-1-b006。
- 未完清單（都要對原卷，不急）：
  - [x] 「乙、刑事訴訟法部分」這類分節標題黏在選項尾，約 8～9 卷，切掉並加進 lint
  - [x] 補了文章的 5 組題詳解要複查：gao-102-1-g001 #9～10、loc-102-1-a001 #9～10、pol-102-1-b001 #7～10、pol-102-1-c001 #8～10
  - [x] 掉下來的上下標、分式：gao-112-1-g020 #20、loc-102-1-c029 #19、loc-110-1-b024 #14、pha-105-1-ph2 #36、rad-103-1-rad5 #45、loc-107-1-b023 #15、rai-102-1-raib004 #7、gao-107-1-g005 #5、rai-108-1-raib006 #12、rai-103-1-raib006 #9、rai-102／104／106-1-raia009 #4／#13／#9、gao-108-1-g020 #9、jud-104-1-juda004 #42、phs-113-1-phs002 #17（12/17 逐題對現況：都已修好）
  - [x] 圖片題其實是純文字：rai-104-1-raic019 #25、rai-107-1-raia009 #19、loc-103-1-c029、loc-103-1-c028、rai-112-1-raia006 #3／4／12、pol-103-1-c007 #25／37、jud-111-1-judb010 #16／17、slp-103-2-slp2 #32／58／66、tou-105-1-d015、tou-105-1-l008（12/17 逐題對現況：都已修好）
  - [x] 可能仍缺文章：psg-miss 全站掃過，剩 pol-108-1-b018 #54、loc-104-1-b002 #39 沒補
  - [x] 圖被裁切要重裁：rai-110-1-raic016 #39、rad-113-2-rad4 #80、gao-103-1-p024 #20（12/17 逐題對現況：都已修好）
  - [x] 選項被截斷：psy-113-1-psyb003 #18、psy-115-1-psya002 #37、psy-115-1-psyb003 #19／#23、rad-102-2-rad4 #46、loc-110-1-c028 #13、loc-107-1-a002 #35
  - [x] 選項是圖、可改 needfig：gao-106-p024 #18、gao-108-p024 #1、gao-106-p027 #11、loc-112-a008 #4、nsi-114-nsib008 #30、rai-102-raic014 #3、rai-109-raia011 #14（12/17 逐題對現況：都已修好）
  - [x] 題幹換行處誤插「＿＿＿」，要比對 PDF 行尾；外文換行少空格（12/17 逐題對現況：都已修好）
  - [x] 舊圖片題題幹尾黏著四個選項文字（nut-103-2、slp-103-2、nur-103～105 等）（12/17 逐題對現況：都已修好）
  - [x] loc-107-1-a008 #7 有 alt:[3]，詳解卻寫 D 錯

## 2026-12-04 語言治療師完成，暫停詳解

102～115 年 84 卷均無待寫題，14 組已排入待上架。最後 6 卷寫入 430 題、49 題附理由跳過。19:45 brain 的 exp-worker 成功退出，範圍保留 ^slp-（kaohero-slp.conf）。

## 2026-12-04 14:50 喚醒檢查

- exp-worker active、5 條正常寫卷（14:48 最後一卷 mid-115-2-mid3），剩約 378 卷；exp-worker.failed 24 筆都已被後續重試寫完（缺的是有理由跳過）。改 blocked 等完工，不輪詢。

## 2026-12-04 04:15 codex 週限停下、第 1 條問題

- 5 條 12/03 11:45～12/04 02:37 共寫 370 卷 25,885 題（跳 3,130、失敗 21）。02:31 起各條連續 rc=1（4 秒）＝codex 週限，重置 12/10 07:57 UTC＝台北 15:57。
- 第 1 條：vet-114-2-vet5（獸醫傳染病學，4 張圖）21:10～23:10 連 3 次 40 分逾時就收工；第 2 條 23:50 用 2,236 秒寫完。成功卷最慢 2,381 秒，逾時 2400 太緊 → exp-codex.py 改 3600。
- Tony 22:27／23:20／23:23 三則（怎麼停了、5 條有沒有在跑、第 1 條查出來）codex 沒回，12/04 由 Claude 一次回覆。

## 2026-12-03 11:45 補收醫事類 8 種（Tony TG 1629）

- 掃 102～115 年：46＋3（105 年考試標題沒「專技」，手補 105020／105090／105100）次考試。轉檔：rad 168、rt 132、vet 132、mid 90、opt 65、slp 84、aud 83（106 行為聽力學題數不符跳過）、dtt 56 卷，共 810 卷 56,910 題；不收：牙體技術師術科 2 科、「相當高考」特考類科、106111 花東補辦、106060 驗光師特考。一年只一次的考試標題拿掉「第二次」。
- 補圖：題幹提到圖表卻沒 fig 的題，從原 PDF 整題裁圖 1,891 題（figfix.py）；手修題幹被拆進選項的 14 題（fixes.json）。release-queue preparing 加 108 組（每考試每年一組）。commit f962d0b84、e725b16af、9285d5438。
- 踩坑：codex 引擎在 runner 讀圖，runner clone 沒 pull 就「ValueError: image unavailable」整卷失敗 → exp-worker.sh 每卷前 codex 也 pull（原本只 agy）。

## 2026-12-03 10:40 exp-worker 多條同時寫（Tony TG 1618）

- 司法特考 10:29 全部寫完（codex 段 12 卷 419 題、跳 48、失敗 0），待上架 53 組、備稿 0。
- exp-worker.sh 加 EXP_PAR：認領 ~/.cache/exp-claims、commit 鎖 ~/.cache/kaohero-exp-commit.lock；exp-engine.sh --par N。複製 repo＋假模型 3 條 6 卷測過、單條模式照舊。unit 已設 codex 5 條（目前無待寫卷，啟動即收工）。commit b017ae7b4。
- 抽查司法特考含條號詳解（4,723 題中隨機 8 題：刑法 210／212／216／315／315-1、刑訴 18／20／213、民法 1／2、行程 110、行政罰 11～13、憲法 141、兩公約施行法 2）：條號與內容 8／8 正確。

## 2026-12-03 09:31 Tony TG 1604「先存好改切codex做」

- 跑 tools/exp-engine.sh codex（背景，等手上那卷寫完 commit 再重啟；紀錄 ~/.claude/exp-engine-switch.log）。司法特考剩下的卷改由 codex 寫。

## 2026-12-03 04:17 喚醒接續

- exp-worker active，正在寫 jud-111 卷（每卷約 2–3 分）；preparing 剩 10 組、queue 44 組。exp-worker.failed 的 jud-112-1-juda004 03:25 已重寫成功（50／50），是舊紀錄。沒有本線可做的事，改 blocked 等完工通知，不輪詢。

## 2026-12-02 Tony「備下一種考試」→ 司法特考

- 轉檔：S/Q/M 下載 1,540 份→選擇題 239 份；gen_civil jud 成卷 223、8,530 題，跳過 16（複選 13、題數不符 3）；裁圖 592 張（1 張失敗：113 民法概要 #21 選項手補）。gen_civil 新增 cutopen（截斷括號）、tfix（類科名統一）兩個 spec 選項，只 jud 開。KH_NOHOLD 測 76,333 項、一般 65,406 項通過。commit 72ac26d8b。
- Tony TG 1545「讓claude寫」：exp-engine.sh／exp-worker.sh 放行 claude（訂閱），CLAUDE.md 頂端記錄；kh-exp-switch-claude 等 codex 寫完手上那卷再切。
- 開工：~/exam-pdfs/jud，rows 只留司法／調查／海巡（原檔在 rows-all/），1,540 份卷；systemd unit kh-jud-sweep 下載 S→Q→M，完成後 --say 喚醒本線。

## 2026-12-01 例行接續：改 blocked，靠低水位派工喚醒

- 待上架 41 組、備稿 0 組，exp-worker 11/26 收工（失敗 0）；12/01 07:00 正常上架 103 年社工師。離 ≤7 組門檻還約 34 天，B 也在等外部證據，每天喚醒只是空轉。
- daily-release.sh 加低水位：放完剩 7 組就 tg-wake-line.sh --say 派工本線；STATUS 改 blocked。驗證：bash -n 通過，未實跑（避免多放一組）。

## 2026-11-29 考英雄 API 隧道恢復

brain 的 DNS 查詢 Cloudflare 隧道節點失敗，cloudflared 退出後自動重試。08:52:18 四條連線全部恢復，09:00 從外部查詢 /api/kgh/whoami 收到預期的未登入回應 HTTP 401。此服務為常駐隧道，無批次可補跑。回收單 1129-0848-5z。

## 2026-11-27 四類國考備稿完成

- 已核對 tools/release-queue.json：鐵路 11 組、移民行政 3 組、退除役轉任 6 組、國安情報 6 組，共 26 個年度組全數排入待上架佇列。備稿中 0 組，待上架共 46 組。

## 2026-11-27 GitHub Pages 備援部署

- 已核對 edccabff5 僅保留手動觸發，操作指令與事故原因已補入 CLAUDE.md 及站台維護記錄：https://tony-plans.pages.dev/kaohero/kaohero-site 。

## 2026-11-24 現有國考試卷一次備稿

- 護理師 115170 已於 11/10 09:05 完成，222 題寫入、28 題有理由跳過。11/24 既有正式題庫及原待上架 22 組的可寫題為 0。
- 從 brain 已下載的合併考期原卷補出鐵路 309 卷、移民行政 30 卷、退除役轉任 66 卷、國安情報 25 卷，排除 110 份共卷。共 16,210 題，519 題沿用同年度完全相同的題幹、選項和答案所對應之既有詳解，15,551 題可寫，其餘為送分或多答案。僅處理現有 PDF 與答案配對、題型及內容驗證通過的卷。
- 26 組先置 release-queue.json 的 preparing；Codex 訂閱逐卷寫，每個年度完成才移入 queue 尾端，每天 07:00 依既有順序上架。新卷及新圖到輪到該組前排除於部署外。當前已備妥的 queue 仍有 22 組；本批後恢復 ≤7 組才再備。含備稿試跑 72,687 項通過、正常索引 64,100 項通過。

## 2026-11-15 例行接續：分享定位與瀏覽器入口

- 補記 Tony 11/14 三則定位說明及 17:39 討論方案，全文見 docs/external-first-post-drafts.md 末段。免費資源分享開場已備好；Facebook／Threads 尚屬建議，沒有視為新平台執行授權。
- 已找到 scout-browse 工具；runner、brain 僅比對 kaohero／kaoguhero profile 名稱的快取記錄，皆無符合。缺的是可使用的既有會話對照，不是證明帳號未註冊。未讀憑證、未使用其他線會話。
- 已停止重複掃描同樣的帳號交付紀錄；等新會話證據或方案回覆再接續。背景詳解與上架照舊，不輪詢、不重啟。
- 僅文件差異及七欄檢查，未改程式；企劃頁維護文字留本線草稿，未發布。

## 2026-11-14 例行接續：四平台公開規則查核

- 查核與來源已補 docs/external-first-post-drafts.md；Dcard 看板稿標暫不適用，PTT 稿標現行規則未核實。Medium／方格子應補具體範例與人工審閱，不將外部連結作為主要內容目的。
- 本次無可讀既有登入態的瀏覽器工具；遠端瀏覽器入口尚未核對，四帳號均維持未驗證，不要求 Tony 重交。公開頁面結果不能證明帳號狀態。
- 只改本線文件；未登入、發文、發布 plans 或操作背景 worker。企劃頁待發布維護文字留在草稿末段。詳解等完工通知、每日上架照排程，不輪詢。
- 驗證：文件 diff、git diff --check、交接七欄與日期檢查；未改程式，不跑全站測試。

## 2026-11-13 例行接續：四平台首篇草稿

- 完成 docs/external-first-post-drafts.md：方格子、Medium、Dcard、PTT 各一份，均揭露維護方身分，不假扮考生、不聲稱提分成效。
- 帳號仍為 0 件證實完成、4 件待核對；本輪未登入平台，亦未重複催交。既有紀錄查證見 11/12 段，既有瀏覽器登入尚未驗證。
- 依本次指示「對外發布之前先問 Tony」，未發文；企劃頁維護文字依 planning-web-record 預備在草稿末段，未發布 plans 更新。後續先核對目標看板規則及登入證據，再附草稿請 Tony 確認發布。
- 文件差異與部署排除規則已檢查：docs 與 Markdown 不上站；本輪僅文件，未跑程式測試。背景詳解依 NEXT_ACTION 等通知，不輪詢或重啟。

## 2026-11-12 舊待確認核對（回收單 1112-0924-qf）

- 口徑：本次四個帳號完成結案 0 件；保留待核對 4 件；四個平台的「等 Tony」催問標籤撤下，改本線查證，不代表帳號完成。已自動執行的 C 排程移出 BLOCKERS，不列入四件帳號數。
- 決策證據：11/05 台北 14:39 TG 1225 同意 A、B 並自行查 GSC；14:41 TG 1227 要經營外部連結、需要帳號再提出；15:00 TG 1233「A. B. C都做」。plans commit 2fcf44c 已記四平台決定，因此不重問選平台。
- 方格子：待核對，未找到交付／登入成功／發文結果；Medium：待核對，未找到交付／登入成功／發文結果；Dcard：待核對，未找到交付／登入成功／發文結果；PTT：待核對，未找到交付／登入成功／發文結果。
- 查證範圍：本線記憶、PROGRESS、SEO 案子頁與 git 歷史；brain 本線 Claude 對話（含 queued channel，11/05 起去重 11 則）、neutral inbox/jobs。四個指定交付檔僅檢查存在性，均未見，未讀任何憑證。缺檔不能證明從未交付，亦未驗證既有瀏覽器登入，故保留待核對，不冒稱結案。
- 下一步責任在本線：核對既有登入或其他交付紀錄並準備草稿，不請 Tony 重答。本次只清理狀態，未登入平台或對外發文。案子頁同步：https://tony-plans.pages.dev/kaohero/seo 。

## 2026-11-10 08:37 全線撰寫改 Codex

- Tony 指定以後本線都用 Codex。Claude exp-worker 已停止，尚未寫入任何新詳解。
- 新增 runner exp-codex.py：Codex 訂閱輸出結構化 JSON，題號完整性／重複／pid 先驗，再交既有 set-exp 與全站測試；brain worker 固定 codex，舊引擎切換擋下。舊 Claude 批次停用，申論與勘誤由 Codex 線本體寫。
- Codex 單題試跑通過 set-exp 格式與內容抽查；題號完整性測試通過（缺題、重複、錯 pid 都擋下）。接續啟動護理師 250 題，沿用逐卷測試、提交與部署；不使用其他模型或 API 贈額。

## 2026-11-10 上架後直接補詳解

- Tony 08:34「有上就直接寫詳解，以後這都不用問」：已寫入 CLAUDE.md，授權包含詳解與後續站台更新；新考期收錄仍先詢問。
- 本次待寫只剩 nur-115-3-nur1～nur5，共 250 題。沿用 brain exp-worker（08:37 起改 runner Codex 訂閱），不使用 API 贈額。
- 批次會逐卷測試、提交推送，cf-deploy 每十分鐘更新；完成或失敗會回報 kaohero。背景執行期間不以 AI 輪詢監工。

## 2026-11-10 115170 護理師第三次轉檔

- Tony「做115170」授權轉檔、檢查並上架。5 科試題與標準答案已齊，無更正答案；獨立工作目錄 brain ~/exam-pdfs/nurse-115170，避免覆寫舊 inv。
- 產出 nur-115-3-nur1～nur5，共 5 卷 250 題，無圖片、送分或多答案題；250 題答案逐題與官方 PDF 一致，逐卷首／中／末題抽查。
- build-index、全站 test（62,450 項）通過，build-pages 全量完成；本次先上試題與官方答案，自撰詳解尚未補。
- 台北 08:31 已部署 4333a7757；五卷頁 HTTP 200 且第三次標題正確，護理師總覽含五卷；IndexNow 六網址回 200。本次轉檔上架完成。

## 2026-11-10 新考期通知先徵詢同意

- 已確認 brain daily-release.timer 每天台北 07:00 執行，11/10 07:01 正常結束；moex-watch 是同一支腳本的第二步，沒有獨立 timer。
- 通知改為詢問是否轉檔、檢查並上架；Tony 明確同意前不轉檔、不加入上架佇列。既有待上架區排程不變。
- 115170（115 年第三次護理師）Tony 11/10 08:29 已同意轉檔上架。掃描只比對考期清單與題本 code，不代表試題／標準答案已齊。
- 驗證：bash -n tools/daily-release.sh；通知文案差異檢查。未執行每日上架腳本，避免額外放出一組。

## 2026-11-06 消防設備進待上架區、OpenAI 詳解引擎試寫（主線派工 1106-1215-az）

- 地政士（同場專技普考）64／70 卷沒答案（專業科目全申論），只國文 6 卷，不收。改收同場消防設備師（高考 f001）／士（普考 h001～h004）：102～115 年 70 卷 2,800 題、0 跳過；115 年類科前綴改「消防設備人員高等考試」，gen_civil 改用 高等／普通 判等別。新分類「消防設備」🧯，release-queue 接在社工師後 14 組。commit eb2434d7b。
- tools/exp-openai.js（照 exp-deepseek.js，經 openai-credit.py；圖用 --image 附上；rc 10 停／11 截斷撈部分／12 等 60 秒重打）；worker／exp-engine 加 openai 選項，預設仍 claude。
- 試寫 3 卷（法規 fir-114-1-h002、有圖 fir-103-1-h001、技術 fir-113-1-h004）：gpt-6-astra flex 每卷 US$0.32／0.20／0.29、88／50／65 秒，107 題一次過格式、跳 12（偏保守）；抽查條號都對，1 題計算依據錯（h004 #25 蓄水池每 12,500 m² 寫成 10,000，已改）→ 已正式寫入 f64488b29。對照 gpt-5.4-mini 每卷 US$0.07～0.09，格式全過但 33／117 題錯誤選項只寫「不符」沒理由，不採用（只在 scratch）。總花費 US$1.06。

## 2026-11-06 社會工作師進待上架區

- 10:40 主線派工（回收單 1106-0916-9z）：每卷啟動瘦身。舊設定每卷重新載入 shared.md＋CLAUDE.md＋MEMORY.md 約 43k token 快取寫入；改 `--setting-sources ""`＋`--max-turns`，同兩卷 US$0.92／0.91 → 0.41／0.41。我之前估「贈額剩 US$112、每卷 0.55」是錯的（帳本外還有別的服務用 API；實際每卷 0.77–0.95），以後用 `claude-credit.sh --spent`。
- 不動產經紀人／記帳士 97 卷詳解 11/05 19:26 寫完（3,171 題、跳 110、US$66.8）。發現 worker 每卷 commit 都靜默失敗（待上架卷沒有 exam/<pid> 頁，git add 整個失敗），04:00 存檔才收進 git；已修 exp-worker.sh（CLAUDE.md 症狀 D）。
- 社會工作師：專技高考、一年兩次，專業科目申論 2 題＋測驗 40 題；102～115 年 28 次考試 178 卷 6,868 題（含 102～108 年第一次國文測驗段），0 跳過；102 年第一次國文題號是圖片不收。gen_civil 加 sw spec＋一年兩次（rows 帶 nth）。新分類「社會工作」🤝。release-queue 接在不動產經紀人之後，115→102 每年一組。

## 2026-11-05 每日小更新：機制上線、第一種新考試進待上架區

- daily-release.sh＋timer（台北 07:00，1632bd3f0）；build-index 跳過 release-queue 裡的卷、沒卷的考試不進分類；build-pages 內容沒變的頁沿用舊日期。
- 不動產經紀人 58 卷＋記帳士 39 卷（102～114 年，3,281 題待寫）：~/exam-pdfs/rea，codes.json 手補 110180（標題被截斷沒抓到）；rows 只留兩個類科再 sweep。gen_civil 加 rea／acc spec＋`trackreq`（同一考試代碼只收指定類科）。記帳士國文跟不動產經紀人同一卷，只收在 rea。新分類 pro「不動產與記帳」，gao-groups 加「專技普考類科」。commit 470480ad0。
- exp-next 改成待上架區的卷照上架順序先寫（不然 rea 全寫完才輪到 acc，114 那組要等很久）。
- 坑：gen_civil 每跑一個 spec 就覆蓋 figs.json，兩個 spec 共用工作目錄時要各存一份再合併（figs-rea.json＋figs-acc.json）。
- Tony 回 B：A＋B＋C 都做，seo 頁改成等四個平台帳號。

## 2026-11-05 #SCGO：模擬考頁上線、GSC 查證、每日小更新企劃

- GSC（scout 真瀏覽器，scout-search-console.js view）：人工處置無、安全性無；10/14 起曝光 −95% 是演算法降級（熱門頁變已檢索未索引）。
- A：/mock/＋16 考試頁（build-pages.js mockHtml），SPA 深連結 #/mock/<考試>/<科目>（app.js viewMock 收參數後 replaceState 回 #/mock），commit 32a155051，台北 14:52 部署；IndexNow 5,961 網址、GSC 重交 sitemap。WebKit 382／594×368／951／320 無橫向溢出。
- 小坑：check.js --preview 對子路徑會把 robots／sitemap 當 404（它找的是子路徑底下），不是真的壞。靜態頁（exam／mock）都沒有 favicon link，下次全量重產時順手加。
- C 盤點：已收 16 種都更新到 115 年最近一次考期；115 地方特考（12 月）、115 第三次護理師還沒考。補收順序見 daily-update 頁。

## 2026-10-21 inapp-escape v2 重套（main 派工，§26）

- 00:49 v2.1 重抄正本（claude-shared 5c14ac99，自家 App 殼不動作），?v=20261021.2，commit 23d55e9d2；--live ✅（v 2026-10-21.2）。

- 重抄正本（2026-10-21，cmp 一致）、index.html ?v=20261021；sync.js 刪 UA 判斷與 TelegramWebviewProxy，改讀 InAppEscape.inApp。內建瀏覽器不載 GIS、不畫 Google 鈕，renderInApp() 原位放指引＋「用 Safari 開」（canEscape 才有，只在 onclick 呼叫 open）＋「複製網址」（InAppEscape.copy）；EN 字串加進 i18n.js。sync／i18n／v2.css 版號 20261021a。
- 頁首寬度坑：820～1200px 時多放說明文字會把導覽擠成直排，所以 <1400px 只留按鈕、能跳時再藏「複製網址」（底部提示列有）。
- 07d7e5bce，台北 00:27 部署；`test.js --live https://kaohero.com/` ✅、`audit.sh --print --no-live` 沒有 kaohero ❌。企劃頁已補。

## 2026-10-20 inapp-escape（main 派工）

- 照 claude-shared/tools/inapp-escape/README.md 接好：js/inapp-escape.js 原封複製、index.html `<head>` 第一個同步 script（v=20261020）；sync.js 拿掉自己的 LINE openExternalBrowser 導向，登入鈕 IN_WEBVIEW 分支最前面加 `InAppEscape.open(顯示指引)`，sync.js 版號 20261020a。本站沒有 Service Worker。
- test.js 全過；cf-deploy --force 部署 7b7826cf1（台北 21:54）；brain `test.js --live https://kaohero.com/` ✅。企劃頁 kaohero-site 已補維護記錄。main 統一回報 Tony，本線不另回。

## 2026-10-19 企劃和維護記錄網頁

- 主線轉達 Tony TG 3245：本線 8 案都開了頁（連結見 PATHS），legacy 三筆改由案子頁收。以後任何案子有改動，同一輪在該頁「維護記錄」補一行並改 status／updated。

## 2026-10-16 切回 Claude 前交接

- 本次對話工作已完成，沒有新工程或批次啟動；STATUS 維持 done。下方 10/05 以前的批次／重開指令是歷程，不要只看到舊「進行中」就重啟。主線預告台北 10/16 約 04:50 切回 Claude，由 line-engine 處理，本線不自行切換。
- Tony 10/15 14:00 問「朋友說有心理諮商師國考我們沒放. 有這考試嗎?」：已回覆正式名稱為諮商心理師，另有臨床心理師；本機 tools/index-spec.json 兩類皆未收錄。考選部 115 年簡介確認諮商心理師六科均為申論與測驗混合式。只是查詢，Tony 尚未要求新增題庫，不自動開工。來源：https://wwwc.moex.gov.tw/main/exam/wFrmPropertyDetail.aspx?c=115100&m=7808
- Tony 10/15 20:42 問「修好了嗎?」，附件 /home/tonychuangtw/.line-inbox/kaohero/1214-photo.jpg 為 Search Console 404 通知；20:44 再送 /home/tonychuangtw/.line-inbox/kaohero/1216-photo.jpg，無文字。第二張顯示唯一範例為 https://img.kaohero.com/，上次檢索 2026-10-13。已回覆圖片 R2 網域根目錄沒有首頁，該筆 404 可保留，不必驗證修正；不代表考卷頁壞掉。沒有修改或部署。
- 驗證界線：本機 sitemap.xml 4,448 筆＋sitemap-essay.xml 1,496 筆全部有對應本機檔案。runner urllib 線上抽查收到 403，web 工具能讀首頁、/exam/ 抓取失敗；沒有完成全站 HTTP 驗證，也未測實際 R2 圖片，不可宣稱全站已驗收。404 結論僅針對截圖的圖片站根網址。
- Gmail 通知已存 ~/.line-memory/kaohero/gmail-capability-check.md：需要時查當下完整／延遲工具並在授權內最小唯讀驗證。10/15 本線曾發現 Gmail 工具名稱，但未呼叫讀信，因此 Gmail 帳號存取尚未驗證。
- 待回 Tony 訊息：無（本次存檔確認將由 final 自動送本線）。未 commit 的程式／題庫變更：無；本輪只有此交接文件與本線記憶。附件為上述 runner 路徑，沒有要求跨機複製附件。

存檔時間（台北）：2026-10-16 00:45

---
【9～10 月舊紀錄，已不適用】OBJECTIVE：Tony 2026-09-23「全都做」指定的四件，依序 1→2→3→4：
　**① 補圖救回「有題目沒圖」的題 ② 官方答案與現行法衝突的題寫勘誤提醒
　③ 詳解出處歸不出考點的修掉 ④ 模考排名（固定題組＋分數分布＋百分位）**
　③④ 已完成上線；① 的圖全部補完，剩「補詳解」這條長尾在跑；② 批次進行中。
　（變現工程仍卡在 Tony 那三件事，見下方「等 Tony 的三件事」；付費牆是關的，功能照常免費。）

【9～10 月舊紀錄，已不適用】NEXT_ACTION：② 勘誤第 109 批起；③ 待上架卷 law-impact 已清 0（12/11 07:20 完成）；④ 抽 30 則勘誤對條文，錯 2 則以上整批複查；⑤ docs/skip-recheck.md「先看」65 題 12/11 全部複查完（標【12/11】：31 題補詳解、20 則勘誤提醒、其餘維持跳過並寫明原因），接著看「其次」280 題；⑥ 補 115 年 980 題申論參考架構
　沒在跑就照下面兩行重開（先 systemctl --user reset-failed）：
　　systemd-run --user --unit essay-ref-pua -p WorkingDirectory=$PWD -E PATH="$PATH" -E HOME="$HOME" -E ESSAY_WARN_OK=fig,math,pua -E ESSAY_SHARD=0/2 -E ESSAY_TAG=pua /usr/bin/bash tools/essay-ref-batch.sh 12 0
　　同一行換 essay-ref-fig／ESSAY_SHARD=1/2／ESSAY_TAG=fig
　✅ 10/05 14:51 申論 warn 題參考架構寫完（兩片 targets 皆 0）。全站申論 56,016 題：已寫 54,795（warn 6,007 題中寫了 5,888），其餘為模型判 skip／格式退回。
　　本輪工作全部收工；剩下的都卡 Tony（見 BLOCKERS），有新指示再開。
　✅ 閱讀測驗詳解 10/04 22:55 收工（合計 1,595 題，跳 27）；01:45 補 commit 了 worker 撞鎖沒 commit 的 loc-106-1-b002（14 題）
　✅ 10/04 22:55 www→apex 轉址完成，SEO 83%／AEO 70%
　✅ 10/04 00:55 申論參考架構全部寫完（targets 0 題），五支批次都已自行停止。全站申論 56,016 題：已寫 48,907、warn 6,007（有圖表不寫）、skip 1,087。
　10/04 19:48 Tony 問還有什麼沒做 → 回建議順序（msg 1099），19:50 Tony「好」→ 依序做：
　　✅① 19:55 閱讀測驗／克漏字文章救回 1,622 題（245 卷，tools/psg-recover.py＋set-psg.js，commit 13ea531f0），克漏字空白題補選項 496 題、
　　　 切掉黏在上一題選項尾巴的文章 297 處；只做語言類（chu／gao／loc／pol／tou），醫事類那 ~20 題是「承上題」不是文章。
　　　 🔄 詳解：exp-worker（engine claude）19:56 起寫這 1,622 題，紀錄 ~/.claude/exp-worker.log；停了就 systemctl --user start exp-worker
　　🔄②③ 申論 warn 題（pua 符號亂碼＋math 公式＋fig 圖表，共約 6,005 題）20:01 起兩支 Claude 各寫一半科目：
　　　 essay-ref.py 加 ESSAY_WARN_OK（可寫的警示種類）；fig／math 題自動把原卷那頁轉 PNG（~/.cache/essay-pages/），prompt 叫模型先 Read 圖
　　　 （只能用本機 Claude 引擎，codex／agy 在 runner 讀不到圖）。試寫 111 社會研究法 #2 表格題，讀表數值全對
　　　 unit essay-ref-pua（ESSAY_SHARD=0/2）、essay-ref-fig（1/2），紀錄 ~/.claude/essay-ref-{pua,fig}.log。重開：
　　　 systemd-run --user --unit essay-ref-<tag> -p WorkingDirectory=$PWD -E PATH="$PATH" -E HOME="$HOME" -E ESSAY_WARN_OK=fig,math,pua -E ESSAY_SHARD=<0|1>/2 -E ESSAY_TAG=<tag> /usr/bin/bash tools/essay-ref-batch.sh 12 0
　　　 ✅ pha-111-1-ph3 查過：09/24 是 claude 路徑暫時不見，第三次就寫成功，已清掉 exp-worker.failed
　　✅④ 選擇題考卷靜態頁其實早就有（tools/build-pages.js，exam/<pid>/ 4,431 頁、sitemap，worker 寫完自動重產）。
　　　 20:05 改提議申論每科一頁（題目全文＋每題只放【破題】）→ 20:28 Tony「好」。tools/build-essay-pages.js 寫好（essay/<f>/、essay/index.html、
　　　 sitemap-essay.xml；robots.txt 還要加一行 Sitemap），試算 1,495 頁 56MB，**未 --write、未上線**。
　　　 20:29 Tony 問 GitHub Pages 快滿怎麼辦 → 建議搬 Cloudflare Pages（免費、無 1GB 上限、限 2 萬檔；現 15,705 檔＋申論 1,496）
　　　 ＋題目圖片 img/q 5,216 張搬 R2（免費 10GB），等 Tony 開 Pages＋R2 編輯權限的 API token（~/.config/cloudflare/kaohero.env 那支只有 DNS）（msg 1109）。
　　　 上線後要做：essay-ref-batch.sh 每批 set 完跑 build-essay-pages.js --only <key> --write、git add essay/
　　✅⑤ 21:15 搬到 Cloudflare Pages 完成（細節與部署方式寫在 CLAUDE.md「站台」）：Pages 專案 kaohero、R2 kaohero-img（img.kaohero.com，5,213 張）、
　　　 DNS apex／www CNAME→kaohero.pages.dev、cf-deploy.timer 每 10 分、_redirects /img/q/*→R2。申論靜態頁 1,495 科上線、sitemap-essay.xml 已交 GSC。
　　　 SEO 81%／AEO 70%（跟搬前一樣）；唯一新 ❌ host-canonical（www 與 apex 都 200）→ 已請 Tony 在後台加 www→apex 轉址規則（msg 1123，token 沒有 Rulesets 權限）
　下一步都卡 Tony：申論「批改」（要 Anthropic API 帳號＋付費牆）與變現三件事，見 BLOCKERS。以下是批次歷程紀錄。
　（舊）①～④ 都收工；申論「參考架構」長尾批次在背景跑。
　- ☁️ 雲端試點 09/30 15:01 結束（Tony：「雲端剩 23 塊先停了，之後用原本 Claude 額度接著做」）：5 輪共 +6,364 題；essay-cloud-watch.timer 已停，舊 session 不再送 continue、新 session 連結作廢
　- 🔄 本機第三支 Claude 批次（15:02 起，transient unit `essay-ref-nolaw-claude`）：`ESSAY_SCOPE=nolaw ESSAY_SHARD=3/4 ESSAY_RECENT_ONLY=1 ESSAY_TAG=nolaw-claude bash tools/essay-ref-batch.sh 12 0`，
　　 紀錄 ~/.claude/essay-ref-nolaw-claude.log，寫完第 3 片 110 年起（約 1,681 題）會自己停。沒在跑就用 systemd-run 重開同一行
　- 🔄 codex 第四支（10/01 09:20 起，Tony「chatgpt 重置券多，開 codex 用 sol 同時寫」，transient unit `essay-ref-nolaw-codex`）：
　　 `REF_ENGINE=codex ESSAY_SCOPE=nolaw ESSAY_SHARD=1/4 ESSAY_TAG=nolaw-codex bash tools/essay-ref-batch.sh 12 0`（runner gpt-5.6-sol（09:35 試過 6.1-sol，10:45 換回：額度吃兩倍又較慢），，第 1 片 6,640 題全是 110 年前），
　　 紀錄 ~/.claude/essay-ref-nolaw-codex.log。沒在跑就 systemd-run 重開同一行；額度用完 Tony 會手動用重置券
　　 09:31 Tony：Gemini 額度少先不寫，它的第 0 片改派第二支 codex（unit `essay-ref-nolaw-codex0`，ESSAY_SHARD=0/4 ESSAY_TAG=nolaw-codex0）
　　 第 2 片舊年度（約 6,800 題）Tony：「等前兩片寫完再接」→ codex 0/4 或 1/4 寫完就開 ESSAY_SHARD=2/4 接手；essay-nolaw-resume.timer 已用過（不會再觸發）
　　 11:01 兩支 codex 撞 5 小時限流停下 → Tony：14:02 重置再開。已排 timer essay-ref-nolaw-codex{,0}.timer 台北 14:04 自動重開
　　 10/01 17:11 全部科目 110 年起寫完（law 與 nolaw 都 0）。剩舊年度約 2.86 萬題：law 1,770、nolaw 0/4 6,906、1/4 6,292、2/4 6,839、3/4 6,842
　　 17:22 nolaw-claude 改寫第 3 片舊年度（拿掉 ESSAY_RECENT_ONLY）。codex 兩支 15:20 又撞 5 小時限流，自動等到 19:06 接續（每 5 小時約能寫 1 小時多）
　　 10/01 21:07 Tony：Claude 額度快沒了，兩支 Claude 存檔暫停（law 剩 1,596、nolaw 第 3 片剩 6,623）。
　　 已排 timer essay-ref-law／essay-ref-nolaw-claude 於 10/02 04:15 台北自動接續（週限 04:00 重置）；codex 兩支照跑（限流自動等）
　　 10/02 04:15 兩支 Claude 已由 timer 接續（確認 active）；codex 兩支限流中，約 05:10 自動接續
　　 10/02 05:58 codex 兩支撞週限（try again at Oct 4th 1:02 AM UTC）連錯 3 次停 → 06:51 Tony 用重置券後重開（systemd-run 同一行，環境變數用 -E 帶）
　　 10/02 09:18 Tony「kaohero 改成 opus5.5」：essay-ref／exp-worker／exp-batch／note-batch 預設模型 claude-opus-5 → claude-opus-5-5（含 ~/.config/systemd/user 的 exp-*.service）；law、nolaw-claude 用停止記號收掉後以 5.5 重開（ps 確認 --model claude-opus-5-5）
　　 🔄 10/02 09:39 Tony「這星期多開線加快寫，會用掉 Claude 重置券」→ Claude 改 6 支（取代 essay-ref-law／essay-ref-nolaw-claude）：
　　　 unit essay-ref-{law0,law1,nolaw-c2,nolaw-c6,nolaw-c3,nolaw-c7}＝ESSAY_SCOPE law 0/2、1/2；nolaw 2/8、6/8、3/8、7/8，ESSAY_TAG 同 unit 去掉 essay-ref- 前綴
　　　 重開：systemd-run --user --unit <unit> -p WorkingDirectory=$PWD -E PATH -E HOME -E ESSAY_SCOPE -E ESSAY_SHARD -E ESSAY_TAG /usr/bin/bash tools/essay-ref-batch.sh 12 0
　　　 寫完的那幾支改去幫 codex 的第 0、1 片（例 nolaw 0/8、4/8 給 Claude，codex0 改 …；改前先停 codex 同片避免撞科目）。約 2 天燒完一個週限，Tony 會用重置券
　　 ⏸ 10/02 11:05 主線通知帳號 5 小時額度 86%（12:59 重置）→ 6 支 Claude 已放停止記號，這批寫完就停。下一步：13:04 喚醒後用上面那行 systemd-run 重開 6 支（先 systemctl --user reset-failed）；codex 兩支照跑
　　 ▶ 10/02 13:05 額度重置，6 支 Claude 已重開（active）
　　 ✅ 10/02 14:52 法律科（law0／law1）全部寫完（0 題）
　　 ⏸ 10/02 15:12 主線通知 5 小時額度 81%（17:59 重置），c2／c3／c6／c7 已停。剩：2/8 2,180、6/8 2,568、3/8 3,340、7/8 1,801；codex 片 0/8 3,032、4/8 3,355、1/8 2,759、5/8 2,771
　　 🐛 15:40 修 bug（commit 2fd0b394c）：同科同年兩份卷對題對錯，c3 在外國文（新聞組）空轉 91 批；清掉 26 題錯位 ref，批次加空轉偵測
　　 NEXT（18:04 喚醒後）：重開 c2／c6／c3／c7 四支；law 兩支的空位拿去分 codex 的片：
　　　 codex 兩支在批與批之間停（touch ~/.claude/essay-ref-nolaw-codex{,0}.stop），改 ESSAY_SHARD=0/8（codex0）、1/8（codex）重開，
　　　 Claude 新開 nolaw-c4（4/8）、nolaw-c5（5/8）→ Claude 共 6 支
　　 ▶ 10/02 18:09 上面那步做完：Claude 6 支 nolaw-c{2,3,4,5,6,7}＝ESSAY_SHARD 同編號/8；codex 兩支 codex0＝0/8、codex＝1/8（REF_ENGINE=codex）。
　　　 c3 修 bug 後剩餘數正常下降（3350→3338）。全部 unit 重開都用：systemd-run --user --unit essay-ref-<tag> -p WorkingDirectory=$PWD -E PATH -E HOME -E ESSAY_SCOPE=nolaw -E ESSAY_SHARD=<i>/8 -E ESSAY_TAG=<tag> [-E REF_ENGINE=codex] /usr/bin/bash tools/essay-ref-batch.sh 12 0
　　 ⚠ Gemini 改回不分片時要排除第 1 片，否則跟 codex 撞科目（可改寫 2/4 或 0/4）
　　 ▶ 10/02 19:07 Tony「這輪完 claude 降成 3 支」：nolaw-c2＝2/8,6/8（4,202 題）、c3＝3/8,7/8（4,614）、c4＝4/8,5/8（5,622）（ESSAY_SHARD 可逗號合併）；c5／c6／c7 不再開。codex 0/8、1/8 照跑
　　 ⏸ 10/02 主線通知 5 小時額度 84%（22:59 重置）→ c2／c3／c4 已放停止記號，寫完當批停；codex 兩支照跑
　　 NEXT（23:04 喚醒後）：照原支數重開 3 支 Claude：
　　　 systemd-run --user --unit essay-ref-nolaw-c2 -p WorkingDirectory=$PWD -E PATH="$PATH" -E HOME="$HOME" -E ESSAY_SCOPE=nolaw -E ESSAY_SHARD=2/8,6/8 -E ESSAY_TAG=nolaw-c2 /usr/bin/bash tools/essay-ref-batch.sh 12 0
　　　 c3＝3/8,7/8、c4＝4/8,5/8 同一行換名字與片（先 systemctl --user reset-failed）
　　 ▶ 10/02 23:04 額度重置，3 支 Claude 已重開（active）；codex 兩支 21:58 起自動接續在跑
　　 ⏸ 主線通知 5 小時額度 84%（03:59 重置）→ c2／c3／c4 已放停止記號；NEXT（04:04 喚醒後）：照上面同一組指令重開 3 支（c2＝2/8,6/8、c3＝3/8,7/8、c4＝4/8,5/8）；codex 照跑
　　 ▶ 10/03 04:04 額度重置，3 支 Claude 已重開（active）；codex 兩支在跑
　　 ⏸ 10/03 08:19 主線通知 5 小時額度 81%（09:00 重置）→ c2／c3／c4 已放停止記號，寫完當批停（剩 c2 1,800、c3 2,169、c4 3,235）；codex 兩支照跑
　　 NEXT（09:05 喚醒後）：先 systemctl --user reset-failed，照上面同一組 systemd-run 指令重開 3 支（c2＝2/8,6/8、c3＝3/8,7/8、c4＝4/8,5/8）
　　 ▶ 10/03 09:05 額度重置，3 支 Claude 已重開（active）；codex 兩支在跑
　　 ⏸ 10/03 13:27 主線通知 5 小時額度 81%（13:59 重置）→ c2／c3／c4 已放停止記號，寫完當批停（剩 c2 612、c3 952、c4 2,038）；codex 兩支照跑
　　 NEXT（14:04 喚醒後）：先 systemctl --user reset-failed，照上面同一組 systemd-run 指令重開 3 支（c2＝2/8,6/8、c3＝3/8,7/8、c4＝4/8,5/8）
　　 ▶ 10/03 14:04 額度重置，3 支 Claude 已重開（active）；codex 兩支在跑
　　 ▶ 10/03 16:58 c2 16:17 寫完 → Tony「好」：c2 改分 codex 的片，16 分片重切（0/8＝0/16+8/16、1/8＝1/16+9/16，已驗加總）：codex0＝0/16、codex＝1/16（REF_ENGINE=codex）、c2＝8/16,9/16；c3／c4 不變。全站待寫 5,435 題（另 warn 6,007、skip 1,020 刻意不寫）
　　 ✅ 10/03 17:30 c3（3/8,7/8）寫完
　　 ⏸ 10/03 18:41 主線通知 5 小時額度 81%（18:59 重置）→ c2／c4 已放停止記號，寫完當批停（剩 c2 1,482、c4 757）；codex 兩支照跑
　　 NEXT（19:04 喚醒後）：先 systemctl --user reset-failed，重開 c2（ESSAY_SHARD=8/16,9/16）與 c4（4/8,5/8），同一行 systemd-run（ESSAY_SCOPE=nolaw、ESSAY_TAG=nolaw-<名>）。
　　　 c3 空位：可依 16 分片再切 c4（4/8＝4/16+12/16、5/8＝5/16+13/16）讓 c3 拿一半，維持 3 支 Claude
　　 ▶ 10/03 19:05 額度重置，Claude 3 支重開：c2＝8/16,9/16、c4＝4/16,5/16（255 題）、c3＝12/16,13/16（478 題，接 c4 一半）；codex 兩支照跑
　　 ▶ 10/03 20:48 c4 寫完 → Tony「好」：c2 的片改 32 分片分三支：c2＝8/32,24/32、c3＝9/32,12/16,13/16（含自己剩的）、c4＝25/32（加總 1,033 已驗）；codex 兩支限流中 23:05 接續。全站剩 2,919 題（20:35）
　　 ✅ 10/03 22:19 Claude 三支（c2／c3／c4）全部寫完。全站剩 1,777 題，全在 codex 0/16、1/16（23:05 限流解除接續）。22:30 已問 Tony 要不要把 codex 的片分給 Claude 加速，等回覆
　　 ▶ 10/03 22:36 Tony「好」：codex 的片改 64 分片，Claude 接大部分：c2＝0/64,48/64（531）、c3＝16/64,32/64（494）、c4＝17/64,33/64（487）；codex0＝49/64（140）、codex＝1/64（125）（REF_ENGINE=codex，23:05 限流解除接續）。加總 1,777 已驗
　　 ⏸ 10/03 23:42 主線通知 5 小時額度 80%（10/04 00:00 重置）→ c2／c3／c4 已放停止記號，寫完當批停（剩 c2 240、c3 197、c4 194）；codex 兩支照跑
　　 NEXT（10/04 00:05 喚醒後）：先 systemctl --user reset-failed，照 22:36 那組片重開 3 支：c2＝0/64,48/64、c3＝16/64,32/64、c4＝17/64,33/64（systemd-run 同一行，ESSAY_SCOPE=nolaw、ESSAY_TAG=nolaw-<名>）
　　 ▶ 10/04 00:05 額度重置，Claude 3 支重開（c2 剩 200、c3 165、c4 145）；codex（1/64）00:11 寫完，codex0 剩 32
　- ⏰ Gemini 10/01 09:10 自動重開（essay-nolaw-resume，ESSAY_SHARD=0/4）。nolaw-claude 收工後，Gemini 要改回不分片（stop 再不帶 ESSAY_SHARD 重跑）
　- ✅ 補圖詳解 exp-worker 09/24 16:01 收工：606 卷、1,635 題、跳 45；pha-111-1-ph3 失敗 2 次（未查，留在 ~/.claude/exp-worker.failed）
　- ✅ topic-audit 09/25 重跑：135 好／164 普通／0 差，跟補詳解前一樣，沒拉低（docs/topic-audit-2026-09-25.csv）
　- ✅ 申論題目下載 gao／local／pol 09/24 21:19 全部完成，21:23 已 essay-refresh 上線
　- 🔄 參考架構 `essay-ref-batch.sh 12 0` 09/25 04:15 重開（剩約 5 萬題）。之前 09/24 21:12 因一題超過 1500 字整批退回而停；
　　 09/25 04:58 又因同一種情況停（一科只剩那一題），23:17 改成同題退回兩次記 skip、prompt 目標 600～1200 字後重開。
　　 09/27 10:22 Tony 問為什麼這麼慢 → 12:40 起分兩支：Claude 只寫法律科（`ESSAY_SCOPE=law … 12 0`，在跑），
　　 其他科改 Gemini flash，13:05 Tony OK 後全速在跑（`REF_ENGINE=agy ESSAY_SCOPE=nolaw bash tools/essay-ref-batch.sh 20 0`）；兩支沒在跑就各自重跑同一行
　　 23:35 Tony 同意改順序：先寫全部科目 110 年起（約 1.8 萬題、約一週），再回頭寫舊年度（`ESSAY_RECENT` 可調）沒在跑就重跑同一行；撞額度會自己停
【9～10 月舊紀錄，已不適用】VALIDATION：前端 `node test/test.js`（62,417 項）、`node test/smoke.mjs`、`node test/rank-test.js`（9 項）全綠；
　後端 `node test/kgh-rank-test.js`（15 項）、`kgh-pay-test.js`（32 項）、`kgh-export-test.js`、`kgh-board-test.js` 全綠。
　補圖抽查：Read 開 webp 確認圖表完整（102 年初等經濟學大意 #15 的表格）。
　對照表 `figmap.py --check` 拿 1,026 卷既有圖檔驗證，0 不一致。
　主題歸類 `topic-audit`：135 好／164 普通／0 差（改之前 135／156／8）。
　後端已 `sudo systemctl restart lanexammock-backend`，`/api/kgh/rank` 回 401（有路由、要登入）而非 404。
【9～10 月舊紀錄，已不適用】BLOCKERS：申論批改等 Tony 開 Anthropic API 帳號儲值＋決定開付費牆；變現等 Tony 三件事（綠界正式金鑰、後端搬家、價格拍板），見下方。

## 雲端 session 試點（2026-09-29 Tony 在 main 線同意，main 線開的）

- 目的：Max 方案送的 US$250 雲端 session 贈額（10/7 前要領、11/4 作廢）平行寫「非法律科 110 年起」參考架構，不吃本機週限。
  官方文件：雲端 session 跟本機共用帳號額度，只有贈額那段是額外的 → 贈額用完就停，不續跑
- 分片：`ESSAY_SHARD=i/n`（essay-ref.py，依 sha1(科目 key) 分；四片加總＝原總數已驗）。雲端三條寫 0/4、1/4、2/4，`ESSAY_RECENT_ONLY=1` 只寫 110 年起
- 雲端流程：`tools/essay-ref-cloud.md`（雲端主代理照做：`essay-ref-cloud.sh next` → 子代理 sonnet 寫 → `set` 驗格式＋commit → 每 5 批 push），
  結果 push 到 branch `cloud/essay-ref-{0,1,2}`，每條一輪 60 批（約 700 題）就停
- 合併：`python3 tools/essay-ref-merge.py [--dry]`（逐題聯集，不走 git merge；可重複跑）。
  看守 `tools/essay-ref-cloud-watch.sh`（`essay-cloud-watch.timer` 每 15 分，0 token）：有進度每 2 小時報 kaohero 頻道；三條都停 45 分 → 自動合併＋test＋push＋回報
- 開法：brain 的 `claude --cloud` 開不了（debug：`GitHub app is not installed on tonychuangtw/kaohero (status is null)` → 改打包本機 repo → 527MB 超過 100MB 上限
  → 「Repo is too large to teleport」；網頁 Connectors 明明顯示 App 已裝）。改由 Tony 從網頁開（預填連結，模型 Sonnet、Accept edits）
- Session 網址（09/29 15:16 起 Tony 從網頁開）：https://claude.ai/code/session_01RVLXSgx9Ra4DpgLzEUhiGG（第 1 條）、https://claude.ai/code/session_016hV9nohC6UuXeWszMEiEZ2（第 2 條）、https://claude.ai/code/session_013pF6AyZCvYprEsyyRkMhpx（第 3 條）；依開啟順序應是分片 0、1、2，以 branch 名為準；續跑一輪：`claude -p "continue" --cloud <session 網址>`（走 ~/bin/claude shim）
- 第 1 輪（09/29 16:45 合併）：+1,649 題／87 科，贈額 250→213（約 US$0.022／題）。09/30 00:05 Tony「繼續做」→ 三條都送 continue 開第 2 輪；照這價錢 213 約可再寫 9 千題，夠寫完非法律科 110 年起（約 6.7 千）
- 第 2 輪（09/30 02:15 合併）：+1,416 題。09/30 08:52 Tony「雲端跑下一輪」→ 三條都送 continue 開第 3 輪
- 第 3 輪（09/30 11:00 合併）：+1,412 題，贈額 165→118（US$47，約 US$0.033／題）。11:02 Tony「繼續」→ 開第 4 輪
- 第 4 輪（09/30 13:00 合併）：+1,178 題。13:30 查：0～2 片 110 年起只剩 472 題（第 2 片 0）→ 第 5 輪改分片（branch 不變）：
  essay-ref-2 → 3/8（1,105 題）；essay-ref-1 先寫完 1/4 再 7/16（498）；essay-ref-0 先寫完 0/4 再 15/16（417）。3/8＋7/16＋15/16＝第 3 片全部
  → 本機 essay-nolaw-resume（10/01 09:10 台北）已重建成 ESSAY_SHARD=0/4（第 0 片近年屆時寫完，Gemini 寫它的舊年度，不跟雲端撞）
  13:30 截圖贈額 US$58：第 4 輪 118→58＝US$60／1,178 題＝US$0.051／題（一路漲：0.022→0.034→0.033→0.051，推測是長命 session 的主代理 context 越積越大）→ 第 5 輪 MAXB 改 30 批，免得贈額用完後吃 Max 週限
  13:31 Tony 問怎麼換新 session → 答應第 5 輪合併後給三個預填連結（新 branch cloud/essay-ref-3/4/5，watch／merge 用 glob 自動涵蓋；
  新 session 從 main 開，不能沿用舊 branch，否則 push 非 fast-forward）。連結格式：https://claude.ai/code?prompt=<urlencode「讀 tools/essay-ref-cloud.md 照做。參數：SHARD=…、BRANCH=…、MAXB=…」>&repositories=tonychuangtw%2Fkaohero&environment=Default
- 第 5 輪（09/30 15:00 合併）：+709 題（MAXB 30），雲端累計 6,364。剩 110 年起：0/4 83、1/4 0、3/8 824、7/16 440、15/16 417（共 1,764）
  15:05 已傳 Tony 新 session 三個連結（MAXB 25）：essay-ref-3＝3/8、essay-ref-4＝7/16、essay-ref-5＝0/4 再 15/16；請他先截 Usage，剩 < US$10 就不開。等他貼回 session 網址
- 試點結束 09/30 15:01：贈額剩 US$23（第 5 輪約 US$35／709 題）；贈額 11/05 過期作廢，剩的不用
  贈額 08:56 截圖 US$165（第 2 輪 213→165＝US$48／1,416 題，約 US$0.034／題，比第 1 輪貴一半）；到期 11/05 15:59 台北
- 下一步：每輪合併後請 Tony 截 claude.ai Usage 看贈額餘額 → 算每題成本 → 決定下一輪；試點結束 `systemctl --user stop essay-cloud-watch.timer`

## 申論題庫＋批改（2026-09-24 Tony「開工」）

第一段「申論題庫＋參考架構」已上線（commit 1d09c5293，https://kaohero.com/#/essays），做法寫在 CLAUDE.md「申論題庫」。
背景在跑（09/24 21:00 台北起）：
- 題目下載 `moex-sweep.py <dir> Q --essay`（gao→local→pol，約 1.38 萬份、每秒約 1 份），完成後自動 `essay-refresh.sh` 轉檔上線＋TG 通知
- 參考架構 `essay-ref-batch.sh 12 0`（claude，約 40 秒／題，紀錄 ~/.claude/essay-ref.log），行政類優先；剩 ~2 萬題（還會隨下載增加），
  一個 Claude 週限寫不完，是長尾。撞額度會自己停，要再開就重跑同一行
下一步：
1. 下載完確認 essay-refresh 通知、抽查幾科（切題失敗約 1.5%）
2. 第二段「批改」：要 Tony 開 Anthropic API 帳號儲值＋付費牆開（綠界）。模型建議 Opus 5（約 US$0.1／篇）；
   法條題接全國法規資料庫原文；分數要真實成績校準（沒有就只給缺漏要點）。拍照上傳手寫答案要做

## 等 Tony 的三件事（變現，2026-09-21 起）

　1. **綠界正式金鑰** → 後端 `.env` 的 `ECPAY_MERCHANT_ID`／`ECPAY_HASH_KEY`／`ECPAY_HASH_IV`（三個都設齊才切正式）
　2. **後端搬家**：建議東京小 VPS（約 US$5～6／月）。⚠️ 綠界回呼是伺服器直接打我們的網址，開賣前要搬離家裡那台
　3. **價格拍板**：目前單科 180 天 990、全站 180 天 1980（走環境變數，改價不改程式）
　拿到金鑰後順序：填 .env → 測試卡跑一次真實付款 → 確認回呼開通 → 才 `KAOHERO_PAYWALL=on`。
　⛔ Tony 沒說開賣之前不要打開付費牆。⛔ 除非他當次指定，不用 DeepSeek。

## 要跟工程師要什麼（綠界「全方位金流 AIO」）

1. 正式環境 MerchantID／HashKey／HashIV　2. 測試環境（Stage）同三項
3. 已開通哪些付款方式（信用卡一次付清／ATM／超商代碼／LINE Pay／Apple Pay）
4. 誰能在綠界後台設定 ReturnURL／OrderResultURL（要把我們的網址加進去）
5. 有沒有用綠界電子發票（B2C）——那是另一組金鑰
6. 信用卡帳單上顯示的商店名稱、公司統編　7. 退款走後台還是 API、誰有權限
8. 單筆／單日限額、要不要開「平台商」分潤　9. 測試卡號、回呼是否限制來源 IP

### 舊檔案位置（2026-09～10）

企劃和維護記錄網頁（shared.md §25，2026-10-19 起每案一頁，改動同一輪補維護記錄；正本 ~/TelegramClaude/plans/kaohero/）：
　站台總覽 https://tony-plans.pages.dev/kaohero/kaohero-site ／ 詳解 …/kaohero/explanations ／ 申論 …/kaohero/essays ／ 付費 …/kaohero/monetization
　LINE 社群 …/kaohero/line-community ／ 學習功能 …/kaohero/learning-tools ／ 題庫品質 …/kaohero/data-quality ／ SEO …/kaohero/seo
　（舊 Artifact 索引 L2JAGTXZ6yDsEtejzympPY 已凍結，legacy 三筆已拿掉）、
　tools/{figmap.py,figmap-tqa.py,fig-targets.js,figfill.py,set-fig.js,pid-pdf.json}（補圖）、
　tools/{note-targets.js,note-prompt.md,note-batch.sh,set-note.js}（勘誤提醒）、
　js/rank.js ＋ test/rank-test.js ＋ 後端 kaohero.js 的 kgh_ranked／test/kgh-rank-test.js（排名賽）、
　js/diagnose.js（topicOf／bookTail／topicKeys／chapterKey）、docs/topic-audit-2026-09-23.csv、
　~/exam-pdfs/{den,tcm,pha}（2026-09-23 重抓的牙醫／中醫／藥師原卷）、
　js/pay.js（方案／帳戶／付費牆）、js/export.js、js/app.js（排程與各 xxxApi）、
　css/v2.css 末段（`.px-*`／`@media print`／`.dg-*`／`.pay-*`）、js/i18n.js、js/versions.js、
　tools/pick-json.js、tools/build-anki.py、tools/topic-audit.js、docs/topic-audit-2026-09-21.csv、
　test/smoke.mjs、~/.venvs/anki（genanki，**不在 repo 裡，重灌要重建**）、
　claude-shared/projects/LanExamMock/backend/{ecpay.js,kaohero.js,test/kgh-pay-test.js,test/kgh-export-test.js}、
　js/data/exam/*.js、js/data/exams.js（build-index 產生，勿手改）、
　~/exam-pdfs/{tqa,chu,gao,local,med4,nurse,pol,tour}/pdf（官方試題與答案原檔）

## 2026-09-22：首頁效能做穩定（Tony「做穩定」）

結果：線上 Lighthouse 手機 **10 次 97～100**（改之前 9 次裡 3 次 94～99、其餘 73～79），桌機 100，
CLS 0；無障礙／最佳做法／SEO 仍 100；seoaeo SEO 83%／AEO 70% 與改前相同。同條件本機對照 76 → 99～100（LCP 4.8 → 1.5 s）。
做法（細節與「改的時候要注意」寫在 CLAUDE.md 改前端第 5 點）：hero 寫死進 index.html、body 開頭 inline script 先套頁別與偏好、
腳本改由 loader 在 first-contentful-paint 之後才載、hero 標題與副標只滑不淡。
順手修掉一個真 bug：`js/pay.js` 非同步載完會把「我的帳戶」畫到使用者已經換去的別頁上（smoke 抓到）。
⚠ smoke 的「模考弱點診斷」3 項偶發失敗（新版 12 次中 1 次；舊版 commit 重跑 8 次全過，次數太少分不出來）。
失敗那次模考本身開始、交卷、計分都正常，只是診斷歸出 0 個主題 → 較像模考隨機抽題抽到出處只寫書名的題，
不像載入時序。**未證實**；再遇到就把那次抽到的科目印出來查。

## 2026-09-22：首頁動起來（site-motion 試點，brain 派工）

已上線 https://kaohero.com （commit 1b31251c2、後續 LCP 小修）。做法照技能 `site-motion`：
- `css/motion.css`、`js/motion.js` 從 `claude-shared/tools/motion/` 複製進 repo；`motion.js` 放在 app.js **前面同步載入**，
  首次 render 就有 `window.Motion`。`<html class="m-vt">` 開 View Transitions
- 首屏：kicker → 標題 → 副標 → 按鈕 → 數字依序進場（`.hero .m-in{--m-dur:.55s}`，總長約 1 秒）；
  題數／卷數／詳解數用 `m-count` 從 0 跑到**即時算出的真值**（目前 223,921 題／4,430 卷，派工寫的 179,521／3,794 是舊數字）
- 捲動揭示：優勢卡、詳解實例、考試分類卡（`m-stagger`）、三步驟、新增的**常見問題區**（內容直接讀 index.html 的 FAQPage JSON-LD，畫面與結構化資料同一份）
- 作答：`answer()` 記 `justAnswered`，`viewQuiz` 對選的那顆與回饋框呼叫 `Motion.feedback`；「下一題」「跳過」包 `vt()`（startViewTransition，reduced-motion 時直接換）
- 靜態 SSR／FAQ／llms.txt 的總數順手更新成 4,430 卷、223,921 題；版本紀錄 v19

驗證：test.js 60,739 項、smoke.mjs 全綠；playwright 實跑首頁（5 個 m-in、29 個 m-reveal 捲到底全部顯示、數字正確、7 題 FAQ、
答題有 m-ok、下一題換到第 2 題、無 pageerror），reduced-motion 同樣全部可見，關 JS 看到 SSR 靜態內容。
Lighthouse：無障礙／最佳做法／SEO 皆 100。**效能不穩定**：線上 9 次裡 3 次 94～99、其餘 73～79。
本機同條件新舊對照（devtools throttling 各 3 次）：舊版 76、新版 74（LCP 4.9→5.1 s）——動效只多花約 2 分，
**LCP 慢是原本就有的**：首頁整頁由 app.js 同步產生（exams.js gzip 後 77KB 但要 parse＋render），
SSR 靜態內容先畫出來的那幾次才會拿到 9x。要穩定 ≥ 90 得另外動「首頁不等 app.js 就能畫出 hero」，不在這次範圍，等 Tony 決定。

⚠️ 踩到的坑：`.m-reveal` 在載入時已在視窗內的，共用包原本也會從 opacity 0 淡入 → 在 Lighthouse 被選成 LCP 元素、render delay 多 1.7 s。
本 repo 的 motion.js 已改成這種情況加 `m-now`（不跑 transition），已在 discussion.md 請 brain 決定要不要併回共用包。
⚠️ 另一個坑：`pkill -f "<字串>"` 會把正在跑這行指令的 shell 自己殺掉（exit 144），因為命令列裡就有那串字，改用 `pgrep` 後逐一 kill。

## 2026-09-21：綠界金流與付費牆（Tony「開始做」）

**後端**（`ecpay.js` ＋ `/api/kgh/pay/*`）：方案表、建單、綠界回呼開通權益、訂單與權益查詢。
金額一律以後端方案表為準；只有綠界 server-to-server 的 `/pay/notify` 能開通權益
（`/pay/result` 是使用者瀏覽器導回的，可偽造，只用來換頁）；回呼會驗簽章、比對金額、檢查 RtnCode；
綠界重送同一筆不會重複加天數；續購是從原到期日往後累加。

**前端**（`js/pay.js` ＋ `#/plans`、`#/account`）：方案頁、我的帳戶（權益與訂單）、
三個入口的付費牆。牆關著或還沒問到後端一律放行。被擋時只擋那一項，免費的部分照常
（複習全部錯題、依科目清單、診斷本身都還在）。

**踩到的坑**：綠界的 CheckMacValue 錯了只會回一句「CheckMacValue Error」。
算法要照 .NET 的 UrlEncode（空白變 `+`、`~` 編成 `%7e`、`'` 編成 `%27`），
已用官方文件的範例值釘在測試裡，改那段一定要跑 `node test/kgh-pay-test.js`。

## 2026-09-21：主題歸類品質抽查（Tony「好」）

`tools/topic-audit.js` 跑 299 科（每科 6 卷）：135 科好、156 普通、8 差，
結果存 `docs/topic-audit-2026-09-21.csv`。抽查中修掉三個瑕疵（外語科每題自成一個主題、
法規名稱的正則下限寫錯導致民法類完全沒聚合、整份同一部法時聚合過頭），修完觀光類 0 科差。
剩下 8 科差全是牙醫與解剖／生理——**那些詳解的出處只寫書名版次**，沒有章節名就歸不出考點；
站上遇到會多印一行說明，`tools/exp-prompt*.md` 也加了「書名一定要帶到章節名」的規定。

## 2026-09-21：間隔重複排程與模考弱點診斷（Tony「兩個都做」）

**間隔重複（v16）**：錯題帶 `box`(1~3) 與 `due`(本地日期)。答錯排隔天、答對排 +3 天、
再答對排 +7 天、第三次答對才移出錯題本。「今日複習」只出今天到期的題、一次 20 題，
關數低的（還沒答對過）排最前面；入口在錯題本頁最上方與首頁 KPI／按鈕。
舊資料（只有 `s`）開頁時換算成 box 並補 due，補完寫回 localStorage。

**模考弱點診斷（v17，`js/diagnose.js`）**：交卷後給三件事——
① 前半段／後半段正確率與未作答數，並依數據給配速建議
② 錯最多的 6 個主題（主題從詳解「📚 出處」自動歸類）
③ 「練同主題的其他題」：就弱主題從同科其他年份抽最多 20 題，這次考過的不重複。

**主題歸類的規則是一條一條踩出來的**（完整說明與抽樣指令寫在 `CLAUDE.md`）：
括號內容要先剝掉（「斷章取義」會被當成章節）、「章」在名字前後兩種寫法都要認
（只認一種的話實測 6 卷有 5 卷歸不出主題）、英文 `Ch.8 Head` 也要認、
只有書名（`第 8 版`／`8th ed.`）的不歸類、法規題聚合到法規名稱（`行政訴訟法第 6 條` → `行政訴訟法`）。
補弱題單用**寬鬆包含**比對（主題字串出現在出處行即可），嚴格相等在醫科幾乎抽不到題。

## 2026-09-21：Anki 牌組（.apkg）改由後端產（Tony「要」）

`POST /api/kgh/export/anki`（backend `kaohero.js`）：前端只送 `[{pid,n}]`，
後端 `tools/pick-json.js` 挑題（pid 走 `exams.js` 索引白名單，擋路徑穿越）→
`tools/build-anki.py`（genanki，`~/.venvs/anki`）產檔回傳。
每 IP 每小時 10 次、同時最多 2 份、單次最多 2,000 題、子行程逾時 90 秒。
repo 或 venv 不在時回 503 附 reason，**前端自動退回純文字匯入檔**並告知使用者，頁面也留手動入口。
⚠️ `~/.venvs/anki` 不在 repo 裡，重灌或換機要重建，否則 .apkg 這條路會一直走退路。

## 2026-09-21：個人錯題 PDF／Anki 匯出（付費層第一個功能）

Tony 00:15 台北回「1」＝三個付費候選裡先做錯題匯出。當天做完上線（commit 75dce9c9c）。

**做了什麼**：錯題本頁多一顆「匯出 PDF／Anki」→ `#/export`。可選全部或單一科目、
可只挑「連一次都還沒答對」的題、可取消「含正解與詳解」印成沒有答案的自我測驗卷。
PDF 是 A4 列印版講義（封面寫收錄範圍與授權對象、每科另起一頁、一題不跨頁、圖片題帶原圖、
正解選項與詳解分區標色）；Anki 是官方純文字匯入檔，牌組自動建成「考英雄::錯題本」，
每張卡帶年度／科目／卷代碼／還沒答對過標籤。全程在瀏覽器完成，錯題資料不送伺服器，沒登入也能用。

**為什麼不是後端產檔**：前端 PDF 函式庫要嵌中文字型（好幾 MB）；`.apkg` 是內含 SQLite 的 zip，
瀏覽器端要載 sql.js（約 1MB wasm）。兩邊都改走「瀏覽器本來就有的能力」。

**踩到的坑（已寫進 `CLAUDE.md`）**：① 改完 localStorage 一定要整頁重載，換 hash 不會重讀 state；
② `js/i18n.js` 的 EN 字典重複 key 會靜默覆蓋（撞到 4 個，已改名避開）；
③ 列印樣式要 `!important` 才壓得過深色主題那條 (0,4,2) 權重的 body 底色規則。

## 2026-09-21：(A) exp-batch 收工結算

09/20 11:24 起跑、19:09 台北收工，**失敗 0**，待處理題數歸零
（`node tools/exp-batch-dump.js --match '^(loc|gao|den|pha|chu|tcm|tea|nur)-' --count` → `{"text":0,"fig":0,"nofig":0}`）。

| mode | 批數 | 寫 | 跳過 | 花費 |
|---|---|---|---|---|
| text（純文字，一批 15） | 86 | 426 | 849 | $67.17 |
| fig（有圖檔要 Read webp，一批 6） | 53 | 37 | 281 | $23.71 |
| nofig（題幹提圖表但沒圖檔，一批 40） | 38 | 361 | 1123 | $35.12 |
| **合計** | **177** | **824** | **2253** | **US$126.00** |

跳過的 2,253 題照 `CLAUDE.md` 既定規則：題幹或選項轉檔毀損、題幹寫「下圖／下表」但物件沒有 `fig`、
官方答案與教科書明顯衝突。fig 模式寫得少（37/318）是因為那批多半是圖檔本身判讀不出答案的題。

收工後驗收（09/21 04:1x 台北）：build-index 重建、test.js 60,739 項全綠、smoke 全綠，commit 全部已 push。
花費已回報 Tony（kaohero 線）。

## 2026-09-20：(B) 變現前置兩件已完成

`docs/monetization-plan.md` 第 14 行（Tony 09-12）列的兩件前置，09/20 做完：

**① 存錯的正解**——找到真正的成因並修好。`tools/parse.py` 的 `parse_answers` 是把答案表的
「題號」列與「答案」列 `zip` 起來配對，遇到 **「A/B」這種兩個答案都給分的格子**會多抓一個字母，
**該列後面整排往前位移，而且不報錯**。新增 `tools/check-answers.py`：改用 `pdftotext -bbox` 的
x 座標把每個字母對回題號欄（同一欄兩個字母就回 `A/B`），兩版不一致的就是受害卷。

| 家族 | 掃過 | 有出入 | 實際受影響 |
|---|---|---|---|
| 教檢 tqa | 408 | 9 | **6 卷 17 題已修**（`tools/fix-answers.js`），並清掉 6 則照錯答案寫的詳解 |
| 初等 chu | 402 | 15 | 0（全在複選題第 36~45 題，本站沒收錄那些卷）|
| 地方特考 local | 792 | 13 | 0（同上）|
| 警察 pol | 1,057 | 15 | 0（同上）|
| 高普考 gao／其他醫事 med4／護理 nurse | 1,440 | 0 | 0 |

- 覆蓋了原本記在這裡的 13 個疑點裡的 10 個。
- 另外 3 個核對後**不是轉檔錯位**（答案表逐題與題庫相符）：`tea-112-1-t2002` #17 的官方答案(A)
  其實站得住（鈣片是保健食品不在託藥範圍，現有詳解已寫明），保留；`tea-105-1-t5009` #11 與
  `tea-100-1-t5008` #25 屬「官方答案與教科書定義衝突」，已記進 `exp-skips.json` 不寫詳解。
- 順帶查過：`parse_corrections` 的「備註」更正在 tqa／gao 都是 0 份，沒有漏套的更正答案。

**② 英雄榜假資料**——移除無出處的「歷年上榜水準 78」基準線（不要再加回來）。
當時用程式產生假名單補滿榜單的做法已作廢：2026-12-25 Tony（#PUAG A）定案整段拿掉，榜單只放真實成績、沒登入只看到「登入後看排行榜」。

## 2026-09-20：補舊科目改用跨卷批次（exp-batch）

原本估 $300 的做法是逐卷開 session。實掃後剩下的題**散在 675 卷、每卷只剩 1～2 題**，
逐卷等於為了 1 題把整卷 80 題塞進 context（實測 $0.37/卷）。改成跨卷湊批：

| mode | 內容 | 一批 | 題數 |
|---|---|---|---|
| text | 純文字題 | 15 | 1,276 |
| fig | 有 `fig` 圖檔，模型要 Read webp | 6 | 317 |
| nofig | 題幹提到圖／表但沒有圖檔（多數會被判跳過） | 40 | 1,484 |

實測一批 15 題約 $0.84（輸出 token 是成本主體）。漏題防呆：同一個批頭連三輪沒動就寫
`DEFER-批次連續三輪未回覆此題` 讓清單往前，事後 `node tools/exp-skip-drop.js --reason-match '^DEFER' --write` 放回來。

## DeepSeek 接成第三個引擎（2026-09-18 Tony 指定，已上線）

`tools/exp-engine.sh deepseek` 即可切。實作 `tools/exp-deepseek.js`：切 20 題一段、平行 3 段送、
撈回覆裡完整的 JSON 物件（不整包 parse，截斷的自然丟掉）、用 `set-exp.js` 驗格式、被退或沒回來的重試一次。
實測 tou-105-1-l009 80 題：**29 秒、80 題全寫、格式一次過**，餘額兩位數沒動（對照 claude 每卷 8 分 $1.5）。

**整批實績（2026-09-18 18:21–19:20 台北，導遊領隊）**：103 卷、7,428 題、跳／延後 696 題、失敗 0 卷，
59 分鐘跑完；費用 **US$0.86**（餘額 19.41 → 18.55，每卷約 0.008 美金）。同一批用 claude 約 $150、14 小時。

**⚠ 一定要帶 `--no-think`（今天卡最久的地方）**：`deepseek-flash` 預設會先思考，思考的字數也算在
`max_tokens` 裡。一次送 15 題時 8192 全被思考吃光 —— **API 回 200、usage 顯示 out=8192，但 content 是空字串**，
看起來像「模型什麼都沒回」而且不會報錯（症狀：`harvest` 撈到 0 題、每段都「少了 15 題」）。
加 `--no-think`（送 `reasoning_effort=none`）後同一份 prompt 從 133 秒／30,373 tokens 變成 10 秒／2,552 tokens，
品質一樣。這個選項已加進共用的 `claude-shared/tools/deepseek-cli.py`，其他線批次產長內容時照用。

**讀不了圖怎麼辦**：純文字 API，有 `fig` 的題一律不送，記成 skip 理由 `DEFER-FIG：…`。
不記的話那一卷永遠有未寫題、worker 每輪再挑到它，會無限重做。文字題整批跑完後：
```
node tools/exp-skip-drop.js --reason-match '^DEFER' --match '^tou-' --write   # 放回佇列
tools/exp-engine.sh claude                                                     # 切回 claude 補圖片題
```
真正寫不出來的題（轉檔毀損、官方答案有疑義）理由不是 DEFER 開頭，不會被放回去。
兩輪都沒回來或格式兩次不合的題記成 `DEFER-DS`，同樣由 claude 補。

## 外語科目的解析被寫成外語（2026-09-18 Tony 抓到，已修）

**症狀**：導遊領隊日語科目（`tou-*-d005`／`l005`）的詳解，✅／❌ 說明整段用日文寫，
例如「『心を込めた』は『真心を注いだ』の意味の慣用表現」。台灣考生看不懂。韓語卷也查過，沒中。

**真正的原因**：`tools/exp-dump.js` 的「風格範例」會挑「同科目代碼其他年度已寫好的一題」塞進 prompt。
日語科目第一卷被寫成日文之後，後面每一卷拿到的範例都是日文，模型照抄語言，一路繁殖 ——
tou-110-1-d005 80 題、tou-106-1-l005 76 題全中，而且直到 09/18 17:15 都還在產生（d005 又中 9 題）。
prompt 裡原本只有「繁體中文」四個字，擋不住「這科是日語，所以用日語解釋」的直覺。

**怎麼避開**（都已進 repo）：
- `tools/exp-lang.js`：認法＝把 ✅／❌ 行裡「」『』引用的原文拿掉後，假名／諺文仍佔 30% 以上。
  門檻實測過：0.12～0.21 是正常中文解析（引用很多日文但用中文解釋），0.33 以上是整段日文。
  ⛔ 不要用「整則解析的假名佔比」判斷，會把正常的日語科目解析全部誤判。
- `exp-dump.js` 挑風格範例時用它濾掉外語解析；`exp-prompt.md` 加了硬規則（外語科目正文一律中文）。
- `tools/exp-clear-foreign.js --write` 清掉已寫的外語解析，`exp-next.js` 就會把那幾卷重新排進佇列。
  原文備份在 `tools/exp-foreign-backup.json`（重寫確認沒問題後可刪）。
- 已清 165 題（tou-110-1-d005 80、tou-106-1-l005 76、tou-106-1-d005 9），17:20 起由 worker 重寫，排在佇列最前面。

**順手修掉的地雷**：`exp-engine.sh` 沒帶模型參數時會沿用 unit 裡上次的 `EXP_AGY_MODEL`，
而 09/17 實驗留下的是 `claude-sonnet-4-6`。誰打一句 `exp-engine.sh agy` 就會去燒 agy 的 Claude 桶
（按請求計量、一卷吃 17～18% 週限、只夠 5～6 卷），而不是 flash。已改成不指定就一律回 gemini-3.8-flash-high。

## DeepSeek 當第三個引擎：實測結果（2026-09-18 Tony 指定比較）

實測卷 tou-102-1-d003（102 年導遊　觀光資源概要，77 題），prompt 用 exp-prompt.md 改成「直接輸出 JSON」
（DeepSeek 是純文字 chat API，沒有 Write／Read 工具），切 3 段送，`deepseek -f /tmp/dsN.md --max-tokens 8192`。

| | DeepSeek flash | agy／gemini-3.8-flash-high | 本機 claude opus-5 |
|---|---|---|---|
| 每卷 | 約 2 分（26 題／40 秒 ×3）| 244 秒 | 467 秒 |
| 費用 | 34k tokens 後餘額仍 $19.57（動不到 1 分錢）| $0（訂閱）| $1.38／卷 |
| 格式 | 撈回的 51 題 set-exp 全過 | 一次過 | 偶爾退回重試 |
| 品質抽查 | 金廣福、賴和、和平溪三題皆正確且出處具體 | 好 | 好 |

**兩個硬限制（要接進 worker 前先解掉）**：
1. **讀不了圖**。純文字 API，`Read` 那個 webp 的步驟做不到 → 剩 110 卷裡 435 題（5.1%）要看圖的只能跳過，
   得留給 claude／agy 補。（查法：`exp-next.js` 列出的卷裡數 `q.fig`）
2. **輸出上限 8192 tokens**，一卷 80 題約要切 4 段；本次切 3 段有 2 段被 max_tokens 截斷，
   只撈回 51/77 題。截斷時回的是半截 JSON，要能一個一個撈完整物件，不能整包 JSON.parse。

其他：資料會送到中國伺服器，考古題是考選部公開資料，§13 只禁帳密／銀行／私信／個資，這個用途沒問題。
計價尖峰是北京週一到五 09–12、14–18（兩倍價），本次就是在尖峰測的，仍然便宜到量不出來。
餘額查法：`https://api.deepseek.com/user/balance` 帶 key，回 total_balance。

結論：整批剩 112 卷用 DeepSeek 估不到 $1／約 4 小時，用 claude 約 $152 等值／14.5 小時。已建議 Tony 改用
DeepSeek 跑批次、圖片題最後用 claude 補，等他決定要不要接成第三個引擎。

## 兩個引擎的成本與速度（2026-09-18 實算，導遊領隊同一批卷）

| | agy／gemini-3.8-flash-high | 本機 claude opus-5 |
|---|---|---|
| 卷數 | 73 | 96 |
| 每卷 | 244 秒 | 467 秒（1.9 倍）|
| 費用 | $0（Google AI Pro 訂閱）| 合計 $132.92、每卷 $1.38（Claude Code 記的等值金額，實際吃訂閱週限）|

剩 112 卷：claude 約 14.5 小時／再約 $152 等值；flash 約 7.6 小時／$0。
Gemini 週限 09/23 10:26 才重置，在那之前只有 claude 可用。已把 A（繼續跑）／B（停到 09/23）／C（只補日語卷）問 Tony，等他回。

<!-- exp-worker:start -->
（自動更新，勿手改）詳解批次由 tools/exp-worker.sh 逐卷開新 session 執行（範圍 .，引擎 claude/claude-opus-5-6（訂閱））。最後一卷：dip-115-1-dipa025 115 年　三等　外國文（俄文），寫 20 題、跳過 0 題，12/30 09:52 台北。跳過的題記在 tools/exp-skips.json；失敗的卷在 ~/.claude/exp-worker.failed；每卷紀錄 ~/.claude/exp-worker.log。
<!-- exp-worker:end -->

## DeepSeek 的法條條號不可信（2026-09-18 Tony 要求抽查後發現）

抽查 98 卷 7,273 題（27 個科目代碼各一題＋全卷自動掃）：**結構與內容判斷都好**，
外語寫成外語 0 題、過短 0 題、空出處 0 題；語言題（日韓法德西泰越印馬俄義）文法點講得準確，
史地、禮儀、觀光常識也對。**問題只有一個：引用的法條條號常常是掰的。**

證據（同一個考點在不同卷被寫成不同條號 ＝ 幻覺，不是版本差異）：

| 考點 | DeepSeek 寫的 | 實際（全國法規資料庫查證） | claude 寫的 |
|---|---|---|---|
| 責任保險・每一旅客證件遺失 2,000 元 | 第 24／12／5 條（三卷三種） | 旅行業管理規則第 66 條（舊編 53） | 第 53 條 ×2，一致 |
| 緊急事故 24 小時內報備 | 第 54 條 | 第 52 條（舊編 39） | 第 39 條 ×3，一致 |
| 自行組團非經旅客書面同意不得轉讓 | 第 26／28 條 | 第 40 條 | 第 24 條 ×1 |

範圍：7,284 題裡只有 **531 題（7.3%）** 引了條號，集中在 26 卷、四個科目代碼
（導遊實務二 `d002`／`d017`、領隊實務二 `l002`／`l009`），語言與史地題完全不碰條號。

**處理**：用 `tools/exp-clear.js` 把這 531 題清掉，交給 claude 重寫（Tony 09/18 選項 A）：
```
node tools/exp-clear.js --grep '第\s*\d+\s*條' --pids tools/exp-ds-papers-2026-09-18.txt --write
node tools/build-index.js --write && node test/test.js
git add -A && git commit && git push
systemctl --user start exp-worker          # 引擎已是 claude
```
⚠ 一定要等 worker 閒著（`exp-next` 剩 0 卷或 unit inactive）再清，不然會跟它同時寫同一個題庫檔。
原文備份在 `tools/exp-clear-backup.json`；DeepSeek 那批卷的清單在 `tools/exp-ds-papers-2026-09-18.txt`。

**以後怎麼用 DeepSeek**：語言、史地、常識、計算題放心用（一卷 30 秒、$0.008）；
**法規題（會引條號的科目）不要用 DeepSeek**，或用了之後把條號拿掉只留法規名稱。

**⚠ 09/19 補記：上面那段「處理」在 09/18 從來沒被執行過**（Tony 09/19 11:36 問「昨天 DeepSeek 做的修完了嗎」才發現）。
認法：`tools/exp-clear-backup.json` 不存在＝`exp-clear.js` 沒被 `--write` 跑過；
抽查「證件遺失 2,000 元」那三題，站上仍是第 14／24／12 條（正確：旅行業管理規則第 66 條、舊編 53）。
**為什麼漏掉**：09/18 當天 worker 一直忙（規則說要等它閒著才能清），就先擱著；但這一步沒有寫進 `PROGRESS.md`
表頭的 `NEXT_ACTION`，只寫在下面這節的內文裡 —— 04:00 重啟後的新 session 只照 `NEXT_ACTION` 做事，就整個跳過了。
**教訓：凡是「等某個條件成立才能做」的待辦，一定要寫進 `NEXT_ACTION`，不能只寫在下面的說明段落裡。**
已排進第二段的 (b)，跟醫事類那批一起清。

## 初等考試 106～115 年人工逐卷時期的紀錄（2026-09-13～14，由 kaohero 線在對話裡做；之後改 worker）

**115 年已全部做完（2026-09-13）**，只剩下列刻意跳過的題：
- `e017` #22（樣本數決定，官方答案 162 與 (z(α/2)+z(β))²σ²/δ²＝81 不符）
- `e026` #24（考績法第 12 條下，選項 B 與 D 皆為錯誤敘述，官方只給一個答案）
- `e027` #25（選項 B「禁止停車標誌標線」依道安規則仍得臨時停車，與官方單一答案衝突）
- `e029` 13 題、`e030` 16 題（題幹指向電路圖，但轉檔沒有 fig 圖檔）
**114 年已全部做完（2026-09-14）**，只剩下列刻意跳過的題：
- `e002` #41～#45（克漏字題組，本文未隨轉檔保留，圖檔只剩選項那一行）
- `e028` #38 #46（題幹附表未隨轉檔保留）
- `e029` 4 題、`e030` 12 題（題幹指向電路圖／波形圖，但轉檔沒有 fig 圖檔）
**113 年已全部做完（2026-09-14）**（27 卷），只剩下列刻意跳過的題：`e030` 14 題、`e029` 3 題（電路圖未隨轉檔保留）、`e028` #44 #49、`e017` #15、`e010` #43、`e008` #15 #35（官方答案與教科書／法條衝突或兩選項皆可）。
**112 年已全部做完（2026-09-14）**（29 卷），只剩下列刻意跳過的題：`e030` 13 題、`e029` 9 題（電路圖／波形圖未隨轉檔保留）、`e018` #46 #47 #49 #50（程式碼圖未保留）、`e002` #46～#50（克漏字本文未隨轉檔保留）、`e026` #29、`e017` #2、`e013` #16 #24、`e012` #8（官方答案與法條／教科書衝突，或題幹選項轉檔毀損）。
**111 年已全部做完（2026-09-14）**（33 卷），只剩下列刻意跳過的題：`e030` 16 題、`e029` 22 題（電路圖未隨轉檔保留，其中 e029 #35 轉移函數、#40 二階濾波器轉檔毀損）、`e028` #13、`e025` #15、`e021` #20、`e019` #39、`e018` #39、`e017` #33、`e012` #24、`e002` #35（官方答案與教科書定義衝突或題目圖表未保留）。
**110 年已全部做完（2026-09-14）**（26 卷），只剩下列刻意跳過的題：`e030` 18 題、`e029` 26 題（電路圖／波形圖未隨轉檔保留）、`e031` #42、`e028` #5 #6、`e027` #20 #37 #44、`e026` #12 #47、`e025` #13、`e021` #28、`e015` #34、`e013` #16 #46、`e012` #37、`e011` #42（官方答案與現行法條／教科書衝突，或兩選項皆可）。110 年起多了 `e015` 貨幣銀行學大意、`e016` 保險學大意兩科。
**109 年已全部做完（2026-09-14）**（27 卷），只剩下列刻意跳過的題：`e030` 24 題、`e029` 15 題（電路圖／波形圖未隨轉檔保留）、`e017` #10 #30 #37（公式上標轉檔錯位、選項與波松計算不符）、`e019` #1 #27 #31、`e018` #47（二元樹圖未保留）、`e025` #15（排架號碼交錯毀損）、`e011` #16 #46 #50、`e031` #1（官方答案與現行條文衝突或兩選項皆可）。
**108 年已全部做完（2026-09-14）**（27 卷），只剩下列刻意跳過的題：`e030` 27 題、`e029` 24 題（電路圖／波形圖未隨轉檔保留）、`e022` #45 #49、`e021` #5 #9 #10（圖形題與需求函數轉檔毀損）、`e019` #43、`e018` #16、`e012` #38 #46、`e011` #18、`e010` #39（官方答案與法條／定義有疑義）。
**106 年已全部做完（2026-09-14）**（29 卷，略過題見各 commit）。**下一步＝105 年**（31 卷，多了 e032 臺灣原住民族史、e033 原住民族行政及法規），由 `e033` 開始依序往 e032…e002。做完 105 年再往 104…一路到 102 年。
初等考試的特性：全部是四選一測驗題、一年一次（第三段固定為 1）、只有一個等別，考科多為「◯◯大意」（法學大意、行政學大意、社會工作大意、會計學大意、基本電學大意…），難度低於高普考，寫解析時要對應的是「大意」層級的基本概念。
護理師（159 卷 11,280 題）已於 2026-09-13 全部做完，已寫 11,185 題／99.2%；剩 95 題全是寫不出來的（廢題 22、官方雙答案 12、①②③④組合選項在轉檔時全變成同一個圈圈字 31、要看圖但沒有 fig 或官方答案與教科書衝突 30）。
⚠ 全站「選項排多欄、文字黏在題幹尾端但有 fig」的未寫題還有 gao 107、loc 167、tcm 6、den 1、tea 1（共 282 題），這些是可以寫的（做法見下），等初等考試告一段落再回頭補。
之後的科目順序（Tony 2026-09-09 定）：初等考試 → 警察特考 → 導遊領隊 → 其他醫事類（醫檢師、物理治療師、營養師、職能治療師）。
每卷流程：讀題 → Write patch JSON 到 scratchpad → `node $SP/chk.js` → `node tools/set-exp.js <patch> --write` → `node tools/build-index.js --write` → `node test/test.js` → `node tools/build-pages.js --only <pid> --write` → `git add js/data/exam/<pid>.js js/data/exams.js exam/<pid> sitemap.xml` → commit+push。SP=`/tmp/claude-1000/-home-tony-TelegramClaude-kaoguhero/<session>/scratchpad`，換 session 要重寫 chk.js（規格見下）。
⚠ 111 年以前每卷多為 80 題，讀題分兩批（q.n<=40 / >40）。全站 2,536 卷、120,561 題，已寫詳解 118,032 題。護理師五科：nur1 基礎醫學、nur2 基本護理學與護理行政、nur3 內外科護理學、nur4 產兒科護理學、nur5 精神科與社區衛生護理學（108 年第一次沒有 nur5）。⚠ 要跳過的題（都要在 commit 訊息寫明）：`void:true` 送分題（set-exp 會擋）、題幹提到圖表但物件沒有 `fig` 欄位、圖檔解析度不足無法可靠判讀、官方答案與教科書／計算衝突或雙答案題。寫完護理師再依 Tony 2026-09-09 定的順序做下一科：初等考試 → 警察特考 → 導遊領隊 → 其他醫事類。

掃「選項全空但有 fig、尚未寫詳解」的題：
```
node -e "const fs=require('fs');const norm=s=>String(s||'').normalize('NFKC').replace(/[\s]/g,'');const by={};fs.readdirSync('js/data/exam').forEach(f=>{global.window={};require(process.cwd()+'/js/data/exam/'+f);const pid=f.replace('.js','');const p=window.APP_EXAM_PAPERS[pid];if(!p)return;let c=0;p.qs.forEach(q=>{if(q.exp||q.void)return;const o=q.o.map(norm);if((new Set(o).size<o.length||o.some(x=>!x))&&q.fig)c++});if(c)by[pid]=c});console.log(by)"
```


## 剩下的 2,737 題是什麼（2026-09-12 全站盤點，不是漏做）

| 類別 | 題數 | 說明 |
|---|---|---|
| 廢題（`void:true`） | 101 | 官方公告不計分，本來就不寫 |
| 有 fig 但寫不出來 | 282 | 幾乎都是英文／國文的克漏字與閱讀題組：圖檔只截到「選項那一行」，題組原文那一段在轉檔時只剩前一題選項 (D) 尾端的一兩句，整段遺失。另有少數中醫藥材辨識照片、牙科 X 光片、生藥圖，無法可靠判讀 |
| 沒有 fig 也寫不出來 | 2,354 | ①電路圖／波形圖題但物件沒有 fig 欄位（基本電學、電子學、數位邏輯）②有機化學結構式、矩陣、公式在轉檔時掉成亂碼 ③題組原文整段遺失 ④官方答案與法條／教科書算式衝突（每一題都寫在該卷的 commit message 裡） |

判斷「有 fig 的題組能不能寫」的方法（下次要再掃時用）：題組 [a..b] 的原文，通常排在第 a-1 題那張圖的下半部。所以
`fig(a-1)` 或 `fig(a)` 是大檔（>40KB）才有機會；如果第 a-1 題沒有 fig，原文就只剩它選項 (D) 尾端那一兩句，寫不出來。
## ⚠️ 待查：題庫裡「存的正解跟題目對不上」的題（2026-09-12 Tony 問教檢時發現）

重掃教檢剩下的 91 題時發現，其中**至少 13 題不是內容遺失，而是題庫存的 `a`（正解索引）與題目內容明顯不符**，例如：

| 卷 | 題 | 存的正解 | 看起來應該是 |
|---|---|---|---|
| tea-112-1-t2002 | #17 | 老師將藥物混入果糖讓幼兒服用 | (C) 請家長填妥餵藥單後協助餵服 |
| tea-111-1-t5002 | #24 | 忽視法的運用 | (A) 行為塑造 |
| tea-111-1-t5002 | #25 | 該生無法透過教學訓練改善發音 | (B) 需評估是否有聽力損失 |
| tea-115-1-t2002 | #7 | 遞移推論 | (C) 觀點取替 |
| tea-115-1-t2002 | #10 | 甲乙丁（含「用酒精替代漂白水」） | (D) 丙丁戊 |
| tea-106-1-t5007 | #37 | 人本主義取向 | (B) 認知主義取向 |
| tea-106-1-t5007 | #39 | 種族偶像 | (C) 市場偶像 |

其餘：tea-106-1-t4005 #29、tea-105-1-t5009 #11、tea-104-1-t5008 #10、tea-100-1-t5008 #25、tea-115-1-t2002 #6 #9。

- 同一卷前後題的答案都對，**不是整卷位移**，比較像個別題在建題庫時對錯行（`tools/parse.py` 的 `parse_answers` 是把「題號」列與「答案」列 zip 起來，某一列少抓到一個字母，那一列後面就會整排位移）。
- **影響**：這些題目前沒有詳解，所以沒有寫出錯誤的解析；但站上仍會把存的答案標成「正解」，會誤導人。
- **要做的話**：教檢的試題與參考答案是教育部教師資格考試網站公布的（不是考選部），要另外寫一支抓取＋核對。已在 Telegram 問 Tony 要不要做，等他決定。
- **順帶**：全站 commit message 裡有 153 個 commit 記過「官方答案與法條／算式衝突所以跳過」，那一批也是同一個可疑來源，值得一起查。

## 為什麼高考三級有些類科只有 2～3 科（2026-09-19 Tony 問，查證結論：不是漏轉檔）

Tony 09/19 09:14 問「社會行政應該不只三科」。**原因：那些科目是純申論題，考選部考畢試題平臺只放試題、不放標準答案**
（`moexlib.download(code, c, s, 'S')` 回非 PDF），本站只收得起有標準答案的測驗題卷。

實測（113 年高考三級社會行政，類科碼 308）：行政法 `t=S` 有 45KB 答案檔；
社會學／社會工作／社會福利政策與法規 `t=S` 全部沒有，但 `t=Q` 試題都在。

| | 平臺科目卷次 | 有標準答案（＝我們收得到） |
|---|---|---|
| 高考三級 | 9,832 | 3,394（35%）|
| 普通考試 | 4,828 | 2,278（47%）|
| 地方特考三等／四等／五等 | — | 35%／48%／**100%** |
| 警察特考三等／四等 | — | 65%／77～83% |

- 152 個高考三級類科裡有 **103 個只剩共同科目**（≤2 科有測驗題），工程、醫事、法制類尤其明顯。
- 普考專業科目多是「申論 2 題＋測驗 25 題」，我們收測驗那半 → 每卷 25 題是正常的，不是被截斷
  （例：`gao-*-1-p009` 社會工作概要，102～115 年每年一卷、每卷 25 題）。
- **轉檔沒有漏**：平臺上有答案的 641 卷 → 收進 633 卷，差的 8 卷記在 `~/exam-pdfs/gao/gao-skipped.json`
  （題數≠答案張數）。查法：`pdf/*_a.pdf` 的 (code,s) 集合 ∩ `rows-<年>.json` 的全部科目列。
- 順手查過：全站沒有「申論題被當成題目收進來」的卷（`parse_gao.py` 的 `乙、測驗部分` 切段有效），
  掃描條件＝選項全空且題幹含「（N 分）」、或選項字串裡黏著下一題。醫事類的那個坑見上面「其他醫事類」那節。

**待辦**：站上沒有任何說明，使用者點進社會行政只看到 3 科會以為是我們做壞了。
已向 Tony 提議在類科頁（`js/app.js` 的 `viewTrack`，科目清單下面）加一行小字：
「本站只收有標準答案的測驗題卷；本類科其他科目為申論題，考選部未公布答案，故未收錄。」等他決定。

## 最後一科完工紀錄（2026-09-20 03:28 台北）

worker 收工：281 卷 7,181 題、跳過 85、失敗 0 卷。這一段是 claude 引擎，範圍＝法規四科 106 卷
＋被清掉重寫的（條號 660 題、簡體 49 題）＋DeepSeek 讀不了圖放回的 296 題。

**其他醫事類這一科的總花費**：DeepSeek US$5.06（實付）＋ claude $224.69 等值（吃訂閱週限）。
claude 段分布：nut 88 卷 $73.64、pt 70 卷 $64.78、ot 64 卷 $48.14、mlt 38 卷 $17.42、tou 條號重寫 26 卷 $20.71。
（對照：導遊領隊整科 agy $0 ＋ DeepSeek $0.86 ＋ claude $168.42。）

**修正後的驗證**（兩項都要，以後重寫完照抄）：
```
# 殘留簡體字與中國法規：兩個都要是 0
node -e "...q.exp 比對 /[药养检医疗试验标规国际这见来说对时会长发现关点当门问题实组织细产业务员导师签级结构专区处进过还应无与]/ 與 /中國居民膳食|食品安全國家標準|衛健委|中華人民共和國/"
# 條號抽查：拿一個跨卷重複出現的考點，看不同卷是否一致且正確
```
結果：醫事類 43,521 題詳解，簡體 0、中國法規 0；條號抽查 `tou-104-1-l009 #10` 已寫「旅行業管理規則第 66 條」、
`tou-104-1-d002 #48` 寫「大陸地區人民來臺觀光許可辦法第 14 條（題幹本來就有）＋旅行業管理規則第 53 條」，正確。

## DeepSeek 停用與那批詳解的體檢（2026-09-19 Tony 定案＋全批掃描）

**Tony 09/19 11:40：「除非我有指定，不然不要再用 DeepSeek」**，11:59 補充「不用重寫，條號有缺陷修就好」。
已寫進 `CLAUDE.md`。預設引擎＝claude；agy／gemini flash 在 Claude 週限吃緊時仍可用。

**花費結算**：醫事類 530 卷 36,907 題＝**US$5.06**（餘額 18.51 → 13.45，每卷約 0.0095、每題約 0.00014 美金）。
加上 09/18 導遊領隊那批 0.86，儲值的 $20 用掉 6.55。今天跑在北京尖峰（週一～五 09–12、14–18 兩倍價），
所以每卷比 09/18 的 0.008 貴一些。

**「會不會查到大陸資料」全批掃描結果（36,805 題）**：方向是對的。
- 引用中國標準／法規（中國居民膳食指南、食品安全國家標準 GB、衛健委、國家衛生健康委、執業醫師法、中華人民共和國）：**0 題**
- 引用台灣機關與標準（衛福部、國健署、DRIs 國人膳食營養素參考攝取量、我的餐盤、疾管署、健保）：**420 題**
- 出現「中國」的 25 題全是內容本來就該提的：克山病（中國東北缺硒地方病）、白喉桿菌的「中國字排列」形態、
  G6PD Canton（廣東型）變異、2008 年中國毒奶粉三聚氰胺；另有一批其實是「開發**中國**家」被關鍵字誤抓。
  ⚠ 下次再掃要把 `開發中國家` 先排除，否則誤報一堆。

**真正抓到的缺陷：49 題混進簡體字**（34 卷），其中 `pt-102-1-pt4` 有 11 題整段都是簡體。
認法（這台沒有 opencc，用字元集判斷就夠）：
```
node -e "...q.exp.match(/[药养检医疗试验标规国际这见来说对时会长发现关点当门问题实组织细产业务员导师签级结构专区处进过还应无与]/)..."
```
⛔ 字元集不要放「繁簡同形」的字（胞、准、范、后、么、据…），我第一次把「胞」放進去，5,000 多題全誤報。
處理：`exp-clear.js` 用同一個字元集當 `--grep` 清掉那 49 題（備份 `tools/exp-clear-backup-simplified.json`），claude 重寫。

## 新增科目：其他醫事類（2026-09-19 轉檔完成）

醫事檢驗師、物理治療師、職能治療師、營養師四個類科，102～115 年每年兩次（職能治療師只在第二次）。
**結果：成卷 636、44,400 題、24 個科目，裁圖 94 張全部成功，0 卷失敗。**
（mlt 168 卷 13,440 題／pt 168 卷 13,440 題／ot 132 卷 10,560 題／nut 168 卷 6,960 題）

- 工作目錄 `~/exam-pdfs/med4`（scan.py／scan2.py／fetch.py／crop-all.py／codes.json／inv.json／pdf 都留著，要重跑不用重抓）。
- 流程（跟護理師同一條線，不是 gen_civil 那條）：
  `scan.py`（掃代碼→inv.json）→ `fetch.py`（抓 Q/S/M 共 1,578 檔）→
  `gen_bank.py <mlt|pt|ot|nut> --lenient` → `crop-all.py` → 搬 out/*.js 與 outimg/*.webp 進 repo →
  `build-index.js --write` → `test/test.js` → `build-pages.js --write`。
- `tools/index-spec.json` 的 medical 分類手動加了 4 個考試項目與 24 個科目（mlt1-6／pt1-6／ot1-6／nut1-6）。

**這次踩到、以後會再遇到的四個坑**（都已修進工具）：

1. **考試標題會漏字，篩代碼不能靠標題**。第一輪 `scan.py` 只查標題含「專技／專門職業及技術人員」的代碼，
   105 年的標題寫成「105年第二次醫師牙醫師藥師分階段…」，整個 105 年被漏掉（48 卷）。
   認法：某一年整年 0 卷、但前後年都有。→ `scan2.py` 改用寬鬆關鍵字（醫師／藥師／治療師／營養師…）重掃補回。
   **以後加科目一律只用「類科名」比對，不要用考試標題。**
2. **同一份 inv.json 混多個類科要用 `track` 分開**。`gen_bank.py` 的 SPEC 新增 `track`（比對類科名），
   不加的話職能治療師的「解剖學與生理學」和營養師的「生理學與生物化學」這種同名／近名科目會混進彼此的卷。
   ⚠ 平臺的類科名前綴歷年寫法不一（`專技高考_`／`高考_`／`高等_`／`高等考試_`），只能比對後半的類科名。
3. **申論＋測驗混合卷會讓整卷答案位移（最危險的一個，題數檢查抓不到）**。
   營養師 113～115 年的膳食療養學（nut3）、團體膳食設計與管理（nut4）是「一、申論題／二、測驗題」混合卷。
   `parse.py` 把 2～3 題申論題當成圖片題收進來，又把後面兩三題測驗題黏進申論題的「選項」裡，
   **題數剛好還是 40、跟標準答案張數對得上**，所以 `gen_bank.py` 的題數檢查過關 ——
   結果是第 4 題拿到第 4 題的答案、但它其實是測驗第 1 題，**整卷答案往後位移 3 題**。
   認法：某題的選項字串裡出現被黏進來的下一題（例：`"膳食管理2.有關血清中前白蛋白…？A.病人處於飢餓…"`），
   或題幹長得像申論題（「請試述…（15 分）」）卻四個選項全空。
   修法：`parse.py` 新增 `_drop_essay()`，看到「二、測驗題」就把它前面的申論段整段丟掉。12 卷已重轉。
   **以後轉任何可能有申論題的考試（高普考、專技各師）都要先確認這關。**
4. **題幹裡的「 A、B、C、D」會被當成選項起點**。`mlt-114-1-mlt3` #47 原文是
   「受質 A、B、C、D 的 Km 值分別為 1、2、3、4…」，parse 從「 A、」開始切選項，
   題幹只剩「受質」兩個字、選項 A 吃進了後半題幹。只有這一題中，已手修（`js/data/exam/mlt-114-1-mlt3.js`
   與 `~/exam-pdfs/med4/out/` 兩邊都改了）。認法＝`test/test.js` 的「題幹過短」會叫。

**`gen_bank.py` 新增 `--lenient`**：轉一整批（636 卷）時，個別卷壞掉不要整批 `SystemExit` 中止，
改成跳過並在最後印出來。⛔ 不是「默默收下」—— 跳掉的一定會列出來（這次 0 卷）。
`test/test.js` 的 id 格式斷言放寬成 `^[a-z]{2,4}-`（新前綴 `pt`／`ot` 只有兩個字母）。

## 新增科目：導遊領隊（2026-09-17 轉檔完成，詳解由 worker 進行中）

- 專技普考導遊人員、領隊人員考試，考試代碼 `<roc>040`，102～112 年每年一次；
  **113 年起停辦**（改由交通部觀光署辦理訓練發證），所以這 11 次就是全部，日後不會再增加。
- **結果：成卷 277、20,840 題、29 個科目、21 個類科，裁圖 540 張全部成功。**
  跳過 12 卷：11 卷外國語（阿拉伯語）的 PDF 是右至左排版、pdftotext 抽不出題目（整卷 0 題），
  1 卷 105 年外語領隊英語（題數 65≠答案 80）。
- 站台新增 `tourism`「觀光考試」分類（第五個大類），底下 `tour` 考試分導遊人員（lvlkey `d`）、
  領隊人員（`l`）兩個等別 —— 這個考試沒有「等別」這層，拿導遊／領隊當等別。
  類科＝華語導遊／領隊與各語別外語導遊（14 語別）／外語領隊（5 語別）。
- `tools/gao-groups.json` 加「華語類科」「外語類科」兩個類群（列出全部 21 個類科名）。
- gen_civil.py 這次加的三個機制（之後加科可能再用到）：
  ① `keepparen`：「外國語（英語）」括號裡是語別、不是說明，canon 不能拿掉，否則 14 個語別併成一科
  ② `dupmark`：同一科 102～106 年華語與外語各考一份、107 年起合併成一份。
     依「這份卷掛的類科集合」決定加註（全外語→外語組、全華語→華語組、兩邊都掛→不加註），
     不用「主類科」加註，否則合併後那份會掛著（外語組）誤導華語考生。
     結果：導遊實務（二）有三個 key（d002 外語組／d017 華語組／d018 合併後），領隊實務（二）同理。
  ③ `track_name` 統一半形／全形括號（平臺跨年份混用，不統一同一類科會裂成兩個節點）；
     索引只收真的有成卷的科目（阿拉伯語整批失敗，否則站上會多一個點進去沒有卷的科目）
- 全圖卷只有 1 卷（102 年泰語，PDF 文字抽不出來，整卷 80 題都改裁圖），其餘 60 卷是部分圖。
- ⚠ 待觀察：外國語（泰語／越南語／印尼語／馬來語／土耳其語／俄語）這些卷的詳解品質，
  worker 用 gemini 寫，寫不出來的照規則跳過即可。
  已抽驗：`tou-112-1-l008` 外語領隊西班牙語（09/17 14:38 寫 75／80）品質好——正解理由與三個誘答
  都解釋到位、出處合理，只跳過 #71~#75（題組原文遺失）。小語種（泰／越／印尼／馬來／土耳其／俄）
  的卷還沒輪到，下次被喚醒時抽一卷看（`grep -E 'tou-.*-d0(10|12|14|15|16)|d019' ~/.claude/exp-worker.log`）。
- 工作目錄 `~/exam-pdfs/tour`（codes.json、rows-*.json、pdf/、out/、outimg/ 都留著，要重跑不用重抓）。

## 新增科目：警察特考（2026-09-15 轉檔完成，詳解由 worker 進行中）

- 考選部把警察人員、一般警察人員、交通事業鐵路人員、退除役軍人轉任、國家安全情報人員、移民行政人員
  **綁在同一個考試代碼底下**（例：115060）。本站只收前兩種（警察人員＝警大警專畢業生的內軌、
  一般警察人員＝一般生的外軌），其餘四種是不同考試，日後要收再另開科目。
- 擋法：`tools/gen_civil.py` 的 SPEC 新增 `require: ('警察',)`，類科名前綴不含「警察」就不收。
- 兩軌有同名類科（都有「行政警察人員」），靠 SPEC 的 `tmark` 在類科名前加「一般警察・」／「警察人員・」
  區分，否則分類樹會把兩者併成同一個節點。`civil-index-merge.py` 查分群時會把「・」前綴切掉。
- `papers_of()` 多一層保險：同一份卷掛在好幾個類科底下，平臺列出來的第一個若是被 `require` 擋掉的
  （例：國文同時掛在鐵路高員三級與警察三等，鐵路排前面），改挑第一個判得出等別的類科，
  否則整卷會被誤判成「無法判斷等別」丟掉。下載用的 `c` 不變。
- 等別：二等（a）／三等（b）／四等（c）。102～115 年每年一次，去重後 2,791 份卷探標準答案，
  其中 1,057 份是選擇題卷；三等多為申論卷（沒有標準答案 PDF，自動被篩掉）。
- **結果：成卷 596、19,410 題、49 個科目、34 個類科，裁圖 837 張全部成功。**
  跳過 461 卷：459 卷是被 require 擋掉的鐵路／退除役／國安／移民行政（本來就不收），
  真正失敗只有 2 卷 —— 107 年英文（50 題中 21 題選項混到別的選項代號）、
  107 年普通物理學概要與普通化學概要（題數 31≠答案 40）。
- `tools/index-spec.json` 的 civil 分類已手動加一筆 `pol` 考試項目（civil-index-merge 只更新既有 id，
  不會自己新增）。`tools/gao-groups.json` 已補 5 個警察類群：警察行政與管理、刑事與犯罪防治、
  交通與警察資訊、消防與水上警察、外事與國境警察。
- `track_name()` 改成整串移除「類別」兩字：警察特考把分組類科寫成「交通警察人員類別交通組」，
  只去尾巴的話同一個類科會裂成兩個節點。
- 工作目錄 `~/exam-pdfs/pol`（codes.json、rows-*.json、pdf/、out/、outimg/ 都留著，要重跑不用重抓）。
- **轉檔完整指令（下一科導遊領隊照抄，把 pol 換成新代號）**：
  ```
  mkdir -p ~/exam-pdfs/<代號>/{pdf,out,outimg}
  # codes.json：用 moexlib.year_codes(西元年) 掃 102~115，挑該考試的主代碼
  cp ~/exam-pdfs/pol/{inv-full.py,docrop.py} ~/exam-pdfs/<代號>/
  cd ~/exam-pdfs/<代號> && python3 inv-full.py
  python3 ~/TelegramClaude/kaoguhero/tools/moex-sweep.py ~/exam-pdfs/<代號> S              # 探標準答案，慢，背景跑
  python3 ~/TelegramClaude/kaoguhero/tools/moex-sweep.py ~/exam-pdfs/<代號> Q --has-answer # 抓試題
  python3 ~/TelegramClaude/kaoguhero/tools/moex-sweep.py ~/exam-pdfs/<代號> M --has-answer # 抓更正答案
  # gen_civil.py 先加該考試的 SPEC（等別、lvlkey、prefix、必要時 require／tmark）
  python3 ~/TelegramClaude/kaoguhero/tools/gen_civil.py <代號> --limit 25   # 先試跑抽驗
  python3 ~/TelegramClaude/kaoguhero/tools/gen_civil.py <代號>
  python3 docrop.py
  # index-spec.json 的分類底下先手動加一筆該考試項目（live:false、stages:[]）
  cd ~/TelegramClaude/kaoguhero
  python3 tools/civil-index-merge.py ~/exam-pdfs/<代號>/<代號>-index.json
  cp ~/exam-pdfs/<代號>/out/*.js js/data/exam/ && cp ~/exam-pdfs/<代號>/outimg/*.webp img/q/
  node tools/build-index.js --write && node test/test.js && node tools/build-pages.js --write
  git add -A && git commit && git push
  ```

## 新增科目：初等考試（2026-09-13 完成轉檔，詳解待寫）

- 規模：385 卷、18,710 題，102～115 年各一次，35 個科目（`e001`～`e035`）。
- 工作目錄 `~/exam-pdfs/chu`（pdf/、out/、outimg/ 都留著，要重跑不用重抓）。
- 流程：`codes.json`（掃 year_codes 找「初等考試」）→ `inv-full.py` 產 `rows-<roc>.json`
  → `tools/moex-sweep.py ~/exam-pdfs/chu S|Q|M`（以科目代碼去重，402 份卷）
  → `python3 tools/gen_civil.py chu` → `docrop.py`（裁 188 張圖）
  → `python3 tools/civil-index-merge.py ~/exam-pdfs/chu/chu-index.json`
  → 搬 out/*.js 進 `js/data/exam/`、outimg/*.webp 進 `img/q/`
  → `node tools/build-index.js --write` → `node test/test.js` → `node tools/build-pages.js --write`。
- 工具改了兩處：`tools/gen_civil.py` 加 `chu` SPEC（單一等別、prefix `chu`、lvlkey `e`）；
  `tools/index-spec.json` 的 civil 分類要「先手動加一筆 chu 考試項目」，civil-index-merge 才填得進去
  （它只會更新已存在的 exam id，不會自己新增）。
- **跳過 17 卷**：15 卷國文含複選題（本站作答介面尚未支援）、2 卷題數與標準答案張數不符。
  因此 `e001`／`e005` 國文只各有 2 卷。
- 102～106 年的國文、公民與英文、法學大意各有兩份不同的卷（一般行政組／社會行政組），
  gen_civil 的 collisions() 會自動加「（◯◯組）」區分，107 年起只剩一份。

## 新增科目：護理師（2026-09-12 轉檔、2026-09-13 詳解全部寫完）

- 規模：159 卷、11,280 題，102～115 年共 32 次考試，五科（nur1～nur5）。
- 流程：`moex-fetch.py 護理師 ~/exam-pdfs/nurse 102 115` → `tools/nurse-inv-fix.py`（補次別）→
  `gen_bank.py nurse` → `crop-all.py`（裁 265 張圖）→ 搬進 repo → `build-index.js --write` →
  `test/test.js` → `build-pages.js --write`。工作目錄 `~/exam-pdfs/nurse` 保留著，要重跑不用重抓。
- **次別有三個例外**：112～114 年各有第三次；106 年另有「第二次花東考區補辦考試」（平臺標題被截斷成一樣，
  只能讀 PDF 表頭才分得出來），記為第 4 次、標題寫「第二次（花東考區補辦）」。`test/test.js` 的次別斷言已放寬到 1～4。
- **跳過 1 卷**：`108020` 精神科與社區衛生護理學整份是掃描影像，pdftotext 抽不出文字，需 OCR（這台沒有 tesseract）。
- 轉檔過程修了三個共用工具的問題，之後加科都會受益，細節見該次 commit：
  ① `parse.py` 的 relaxed 模式（題號後只隔一個空白、題號被拆成單獨一行）
  ② `parse.py` 的 `_opts_by_columns()`（選項代號是子集字型的圈圈字、pdftotext 讀不出來時，改用版面欄位切選項；
     救回 103 年第二次與 105 年第一次共 10 卷、800 題，否則整題會變成圖片題）
  ③ `gen_bank.py` 的硬性檢查（題數 ≠ 標準答案張數就中止，不再默默收下被截斷的卷）
- 手修 1 題：`nur-106-1-nur2` #14「醫囑中 A.D. 的含義」的 `A.D.` 被當成選項代號。

## 靜態頁 /exam/<pid>/（2026-09-12 上線）

- 產生器：`node tools/build-pages.js [--write] [--only <pid>] [--limit N]`，產出 `exam/<pid>/index.html`（2,377 頁，平均 35 KB，合計 80 MB）、總覽 `exam/index.html`，並重寫 `sitemap.xml`。樣式在 `css/paper.css`（獨立輕量，不吃 v2.css 的主題變數）。
- 每頁內容：該卷全部題目、選項與考選部標準答案；**前 3 題詳解免費試讀，其餘詳解不寫進 HTML**。這一條是刻意的——`docs/monetization-plan.md` 階段 0 的目標就是「把付費詳解移出公開靜態檔」，若先把 10.6 萬題詳解烘進靜態頁並被 Google 索引，之後要收回會很麻煩。要改試讀題數改 `tools/build-pages.js` 的 `PREVIEW`。
- 另有 canonical／og／BreadcrumbList 與 WebPage JSON-LD、同科目其他年度的站內連結、一顆連回 `#/paper/<pid>` 的作答 CTA。
- **只新增檔案**，沒有動 index.html 的 SPA 與既有 hash 路由；index.html 只多一行連到 `/exam/`。
- 題本內容有改（補詳解、修題目）之後要重跑 `node tools/build-pages.js --write` 才會同步；不跑不影響現有站台，只是靜態頁的數字會舊。

一次重跑清單的指令：
```
node -e "const fs=require('fs');fs.readdirSync('js/data/exam').forEach(f=>{global.window={};require(process.cwd()+'/js/data/exam/'+f);const p=window.APP_EXAM_PAPERS[f.replace('.js','')];if(!p)return;p.qs.forEach(q=>{if(!q.exp&&!q.void&&q.fig)console.log(f.replace('.js','')+' #'+q.n+' '+q.fig)})})"
```


---

## 這條線是怎麼來的

2026-09-09 Tony：「我想同時做 k12review 和國考這個是不是沒辦法? 我想把國考英雄另開一個頻道分出去可以嗎?」
→ 分線。chinese 線專心 K12Review／LanExamMock／補習複習，本線專責考英雄。
同時指示：**repo 從 kaoguhero 改名為 kaohero，因為網址要用這個。**

## 待辦

- [x] **repo 改名 kaoguhero → kaohero**（2026-09-09 完成）。GitHub repo 已改名、本機 remote 已換 `git@github.com:tonychuangtw/kaohero.git`、新站 https://tonychuangtw.github.io/kaohero/ 回 200、rootsite `404.html` MAP 加 `kaohero` 並把舊鍵 `kaoguhero` 指向新站（GitHub Pages 對舊路徑不會自動轉址，靠這層救援）。內部識別碼 `APP: 'kaoguhero'` 與 localStorage `kaoguhero.*` 刻意不動，避免既有使用者紀錄與雲端同步斷掉
- [x] **藥師 168 卷 12,600 題全數做完**（2026-09-10 寫了 12,123 題；2026-09-11 再補完全部 199 題圖片題，現為 12,322 題／97.8%）
- [x] （12/17 結：已完成或由各案子頁接手）教師檢定 → 高普考 → 地方特考 補解析（見 NEXT_ACTION）
- [x] **牙醫、中醫的圖片題補完**（2026-09-09）：這兩科先前宣告完工時，和藥師同樣漏掉「選項在圖上」的題。牙醫 57 題補了 56 題（`den-109-1-dent5` #79 四張髁頭影像只差在投照角度，判讀不可靠故跳過）；中醫 73 題補了 67 題（餘 6 題是生藥辨識，三個誘答選項的藥材無法可靠辨識，依「寧可不寫」規則跳過）。高普考 574 題、地方特考 658 題的圖片題，等主線做到那兩科時一起補
- [x] **藥師圖片題 199 題全數補完**（2026-09-11）：查證發現「選項是空字串」的題其實都有 `fig` 圖檔（img/q/*.webp），網頁上看得到圖、考生能作答，之前是用終端機讀題看不到圖才跳過。做法＝用 Read 工具開 webp 判讀後再寫（CLAUDE.md 已記）。剩下的 278 題未寫是另兩類：題幹寫「下圖／下表」但題庫沒有 `fig` 欄位、以及官方答案與教科書明顯衝突者，依規則跳過。已在 Telegram 回覆 Tony：不刪這些題（刪了會與考選部原卷缺號對不起來）
- [x] **自訂網域正式上線**（2026-09-09 完成，https://kaohero.com）。建議 kaohero.com（RDAP 查過未註冊），Cloudflare Registrar 註冊、DNS 留 Cloudflare、站台續用 GitHub Pages 自訂網域。等 Tony 買完網域後：① DNS 記錄（A/AAAA 或 CNAME 到 tonychuangtw.github.io，先設 DNS only 讓 GitHub 簽憑證）② repo 加 CNAME 檔 ③ GitHub Pages 設 custom domain + Enforce HTTPS ④ 後端加 `EXTRA_ORIGINS=https://kaohero.com`（server.js 已有此環境變數機制，不必改程式）⑤ Google Identity 的 authorized JavaScript origins 加新網域（要 Tony 在 Google Cloud Console 操作）⑥ rootsite 舊網址轉到新網域。已完成：Cloudflare 5 筆 DNS 記錄（DNS only）、repo CNAME 檔、GitHub Pages custom domain、強制 HTTPS（Let's Encrypt 憑證已簽發）、後端 EXTRA_ORIGINS、Google OAuth origins（Tony 操作）。驗證：三個網址皆 200、CORS 放行、站內資源可正常載入
- [x] （12/17 結：已完成或由各案子頁接手）**SEO／AEO 上線清單（依 shared.md §22，2026-09-09 起跑）**。已登記進 seoaeo 監控站（https://tonychuangtw.github.io/seoaeo/ ，站名「考英雄」、線名 kaohero、主關鍵字：國考考古題／高普考考古題／考古題詳解）。首次檢查 SEO 37%／AEO 35% → 三輪修正後 **SEO 77%／AEO 71%（AEO 已無 ❌）**
  - 已做：title 與 description 帶主關鍵字、canonical、og:url／og:image／twitter 大圖卡、JSON-LD（WebSite／Organization 含 logo／WebPage dateModified／FAQPage 七題）、首頁 1,200 字靜態內容（H1、問句式 H2＋直答段落、分類清單、FAQ 可見文字、站內外連結、更新日期）、robots.txt（明示不擋 AI 爬蟲）、sitemap.xml、llms.txt、img/og.png 與 img/logo.png
  - 還沒做（要 Tony 登入的手動項，做完用 `node ~/TelegramClaude/seoaeo/tools/mark.js kaohero.com <id> done "備註"` 打勾）：~~`gsc`~~、~~`gsc-sitemap`~~、~~`gsc-index`~~（2026-09-09 全部完成：Google 自動偵測 Cloudflare 走 OAuth 驗證網域；Tony 另建 GCP 服務帳戶 kaohero-seo@lanexammock.iam.gserviceaccount.com 並在 GSC 給「完整」權限，金鑰在 `~/.config/gcloud-sa/kaohero-gsc.json`（chmod 600，不進 git），工具是 `seoaeo/tools/gsc.py`，可查資源／送 sitemap／拉搜尋成效；sitemap.xml 已送出、要求索引已按）、`bing`（從 GSC 一鍵匯入）、`analytics`（建議 Cloudflare Web Analytics，免 cookie）、`kw-rank-check`、`cwv`、`indexnow`、上線兩週後的 `ai-cite-*` 三項引用測試
  - 剩下的自動項 ❌ 只有 `kw-coverage` 3/16：其餘建議關鍵字是 dcard／ptt／臨床心理師／消防設備師／不動產經紀人／高點等我們沒收錄的科目或別家品牌，硬塞違反 §22「不要為了衝分數硬塞關鍵字」，維持現狀
  - 待評估的大工程：題庫頁目前是 `#/paper/<id>` 的 hash 路由，Google 只算首頁一頁。要讓 2,377 卷各自被索引，需改成 `/exam/<id>/` 靜態頁並列進 sitemap（build 腳本產生）。這會同時大幅提升長尾搜尋流量，但要動路由與部署流程，等詳解主線告一段落再做
- [x] （12/17 結：已完成或由各案子頁接手）**擴充新科目（Tony 2026-09-09 定案的順序）**：現有八類的解析全部做完後，再一科一科加；每加一科就把該科解析寫完，才動下一科。順序：護理師 → 初等考試 → 警察特考 → 導遊領隊 → 其他醫事類（醫檢師、物理治療師、營養師、職能治療師）
  - 建築師、會計師暫緩：主力是申論與手繪設計題，站台的單選題架構只吃得下部分測驗題；等申論批改功能成熟再收（`docs/plan-log.md` 有申論 AI 批改實驗結論）
  - 站上「題多解少」的缺口：地方特考 27,010 題只寫了 2,020；高普考 17,995 題已寫 5,280+（29%＋；2026-09-09～10 這輪從 1,406 一路推上來）；教師檢定已完成
- [x] （12/17 結：已完成或由各案子頁接手）詳解全部寫完後：題解分離、變現四階段（`docs/monetization-plan.md`）

## 藥師詳解進度（`pha-*`，168 卷 12,600 題）

已完成 **28 個梯次（全部），共 12,123 題／12,600 題（96.2%）**：

| 梯次 | 藥一 | 藥二 | 藥三 | 藥四 | 藥五 | 藥六 | 小計 |
|---|---|---|---|---|---|---|---|
| 115-2 | 74 | 76 | 76 | 80 | 79 | 49 | 434 |
| 115-1 | 66 | 77 | 77 | 80 | 79 | 49 | 428 |
| 114-2 | 73 | 77 | 76 | 80 | 80 | 47 | 433 |
| 114-1 | 73 | 75 | 77 | 80 | 80 | 50 | 435 |
| 113-2 | 66 | 77 | 77 | 79 | 80 | 50 | 429 |
| 113-1 | 73 | 76 | 75 | 79 | 80 | 49 | 432 |
| 112-2 | 66 | 78 | 80 | 78 | 80 | 49 | 431 |
| 112-1 | 70 | 76 | 74 | 79 | 80 | 50 | 429 |
| 111-2 | 73 | 76 | 77 | 80 | 80 | 50 | 436 |
| 111-1 | 71 | 76 | 70 | 80 | 80 | 50 | 427 |
| 110-2 | 72 | 78 | 72 | 79 | 79 | 49 | 429 |
| 110-1 | 75 | 77 | 77 | 80 | 80 | 50 | 439 |
| 109-2 | 69 | 73 | 70 | 79 | 80 | 49 | 420 |
| 109-1 | 74 | 77 | 74 | 78 | 79 | 50 | 432 |
| 108-2 | 70 | 77 | 73 | 80 | 80 | 50 | 430 |
| 108-1 | 71 | 79 | 76 | 80 | 80 | 50 | 436 |
| 107-2 | 73 | 78 | 74 | 78 | 80 | 50 | 433 |
| 107-1 | 74 | 79 | 73 | 80 | 80 | 50 | 436 |
| 106-2 | 71 | 79 | 73 | 80 | 79 | 50 | 432 |
| 106-1 | 74 | 78 | 77 | 80 | 80 | 50 | 439 |
| 105-2 | 74 | 80 | 78 | 80 | 80 | 50 | 442 |
| 105-1 | 69 | 77 | 77 | 77 | 80 | 50 | 430 |
| 104-2 | 72 | 78 | 79 | 80 | 80 | 50 | 439 |
| 104-1 | 73 | 78 | 71 | 78 | 80 | 50 | 430 |
| 103-2 | 72 | 77 | 76 | 79 | 78 | 50 | 432 |
| 103-1 | 75 | 80 | 74 | 80 | 80 | 50 | 439 |
| 102-2 | 72 | 78 | 76 | 80 | 80 | 50 | 436 |
| 102-1 | 71 | 78 | 76 | 80 | 79 | 50 | 434 |

未寫的題全是：選項在圖上而題庫只存到空字串、題幹或選項轉檔毀損、官方答案與教科書衝突者。這三類刻意跳過，不要硬寫。

## 教師檢定進度（`tea-*`，261 卷 8,098 題）

已完成 **115～109 年、106～99 年共 205 卷、6,516 題（80.5%）**。教檢**沒有 107、108 兩個年度的卷**（考選部那兩年未舉辦或題庫未收）。

| 年度 | 卷數 | 已寫／總題數 |
|---|---|---|
| 115 | 15 | 362／376 |
| 114 | 16 | 394／401 |
| 113 | 15 | 370／376 |
| 112 | 15 | 369／376 |
| 111 | 15 | 369／376 |
| 110 | 15 | 375／376 |
| 109 | 14 | 456／460 |
| 106 | 15 | 474／485 |
| 105 | 15 | 486／490 |
| 104 | 15 | 478／490 |
| 103 | 15 | 479／490 |
| 102 | 12 | 412／415 |
| 101 | 14 | 485／485 |
| 100 | 15 | 524／525 |
| 99 | 14 | 485／485 |
| 98 | 13 | 470／470 |
| 97 | 14 | 509／511 |
| 96 | 14 | 510／511 |

跳過的題：選項或題幹在圖上（數學能力測驗較多）、轉檔缺公式、官方答案與教科書明顯衝突者。
每年 15 卷的結構：國語文 1、數學 1、其餘為幼兒園／國小／中等／特教四類科的「教育理念與實務」「學習者發展與適性輔導」「課程教學與評量」。四類科的「教育理念與實務」重複率極高（115 年四卷幾乎完全相同），用 `tools/reuse-exp.py` 套用即可。

## 之前已完成的其他類別

- **中醫師**（`tcm-*`）168 卷 13,440 題 → 已寫 13,104 題（97.5%），全數做完
- **高普考**（`gao-*`）633 卷 17,995 題 → 已寫 17,455 題（97.0%），115～102 年全數做完（2026-09-11）
- **地方特考**（`loc-*`）774 卷 27,010 題 → 進行中，已寫 19,816 題（73.4%）；114～105 十個年度全部完成，進行中為 104 年
- **地方特考共同科目**（`loc-*`）102～114 年 → 1,975 題，全數做完
- 牙醫師、醫師等類別的完成度見 chinese 線舊 PROGRESS.md 的紀錄

## 申論題 AI 批改小實驗（2026-09-08 完成）

結論記在 `docs/plan-log.md`。

## 2026-10-19 SEO 關鍵字查核（TG 1222）
- 28 天 5,033 曝光／188 點擊，幾乎全是題目長尾；「模考」0 曝光
- 10/14 起每日曝光 −95%（400～700 → 15～30），索引與抓取正常；已請 Tony 查 GSC 專人介入處理（TG 1223）
- 等 Tony 回：A 各考試「模擬考」靜態頁、B 外部連結。記錄頁 https://tony-plans.pages.dev/kaohero/seo
