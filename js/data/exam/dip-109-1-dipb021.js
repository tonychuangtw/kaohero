/* 109 年　四等　系統分析及設計與資料庫應用概要（25 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-109-1-dipb021'] = {
 "id": "dip-109-1-dipb021",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 109,
 "nth": 1,
 "code": "109150",
 "subj": "dipb021",
 "title": "109 年　四等　系統分析及設計與資料庫應用概要",
 "subjName": "系統分析及設計與資料庫應用概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 75,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "下列那一項通常不屬於專案管理中之專案利害關係人（Project Stakeholders）？",
   "o": [
    "供應商（Suppliers）",
    "一般公眾（General Public）",
    "專案對手（Project Opponents）",
    "專案經理（Project Manager）"
   ],
   "a": 1,
   "exp": "✅ (B) 利害關係人是指會參與專案、能影響專案，或利益會受專案影響的特定個人與組織。「一般公眾」範圍籠統，和特定專案通常沒有直接的利害連結，所以通常不列入。\n❌ (A) 供應商提供專案所需的設備、軟體或服務，交期與品質直接影響專案成果，屬於利害關係人。\n❌ (C) 專案對手雖然反對專案，但其利益受專案影響，也可能阻礙專案進行；利害關係人包含持負面立場的人，不是只有支持者。\n❌ (D) 專案經理負責規劃、執行與控制專案，是最核心的利害關係人之一。\n📚 出處：《Information Technology Project Management》（Schwalbe）專案管理導論章「專案利害關係人」；若是公共建設等直接影響民眾的專案，公眾也可能成為利害關係人，但題目問的是「通常」的情形。"
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "當進行軟體大小評估（Size Estimation）時，專案經理通常可依據過去開發完成軟體專案的歷史資料，找出影響開發工作量（Effort）的因素，再以統計迴歸方法得以導出軟體工作量估算方程式。以上敘述為下列何者？",
   "o": [
    "碼行數（Lines of Code）",
    "參數式模型（Parametric Models）",
    "類比法（Analogy）",
    "德菲法（Delphi Method）"
   ],
   "a": 1,
   "exp": "✅ (B) 參數式模型以歷史專案資料為基礎，找出影響工作量的因素當作參數，再用統計迴歸導出估算方程式。典型形式為 E＝a×(規模)^b，COCOMO 即屬此類，與題目敘述相符。\n❌ (A) 碼行數是衡量軟體規模的單位，可以當成估算模型的輸入，本身不是用迴歸導出方程式的方法。\n❌ (C) 類比法是找出性質相近的已完成專案，拿它的實際工作量比照調整；雖然也用歷史資料，但不建立迴歸方程式。\n❌ (D) 德菲法是由多位專家匿名估計、反覆回饋直到意見收斂，依靠專家判斷，不是統計迴歸。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）軟體專案估算章「經驗估算模型」。"
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "當我們進行軟體測試時可把自上而下整合測試方法（Top-Down Integration Testing）和自下而上整合測試方法（Bottom Up Integration Testing）組合起來以克服這兩種方法的缺點並擷取這兩種方法的優點。以上敘述為下列何者？",
   "o": [
    "效能測試（Performance Testing）",
    "迴歸測試（Regression Testing）",
    "三明治測試（Sandwich Testing）",
    "驗收測試（Acceptance Testing）"
   ],
   "a": 2,
   "exp": "✅ (C) 三明治測試把整合測試分成上下兩路：上層模組採自上而下、下層模組採自下而上，最後在中間層會合。這樣能兼取早期驗證主控流程與早期驗證底層模組的優點，並減少所需的虛擬模組（stub）與驅動模組（driver）。\n❌ (A) 效能測試檢驗系統的回應時間、處理量等執行表現，不是模組整合的順序策略。\n❌ (B) 迴歸測試是在程式修改或加入新模組後重跑既有測試，確認原有功能沒有被改壞。\n❌ (D) 驗收測試由客戶或使用者確認系統是否符合需求，是交付前的測試，與兩種整合方向的組合無關。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）軟體測試策略章「整合測試」。"
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列那一項非敏捷開發方法（Agile Methods）的優點？",
   "o": [
    "能與客戶進行面對面溝通為最有效的資訊傳遞方法",
    "能夠快速、持續開發和交付有用的軟體",
    "與其他開發方法相比，敏捷方法的實施成本低",
    "遵循漸進式的開發與交付"
   ],
   "a": 2,
   "exp": "✅ (C) 敏捷方法強調的是快速回應變更與及早交付價值，並沒有保證實施成本比其他方法低。它需要客戶持續參與、有經驗的團隊與頻繁的測試整合，成本高低要看專案情況，因此不能列為敏捷的優點。\n❌ (A) 面對面溝通是最有效率、最有效果的資訊傳遞方式，這是敏捷宣言背後的原則之一，屬於敏捷的特點與優點。\n❌ (B) 及早並持續交付有價值、可用的軟體，是敏捷方法最核心的優點。\n❌ (D) 敏捷以短週期反覆、漸進的方式開發與交付，便於及早取得回饋並調整方向，屬於優點。\n📚 出處：〈敏捷宣言背後的原則〉（Principles behind the Agile Manifesto）；《Software Engineering: A Practitioner's Approach》（Pressman）敏捷開發章。"
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "就管理的範疇（Management Spectrum）而言，有效的軟體專案管理通常聚焦於所謂的四個Ｐ，除了人員（People）外，下列何者非屬四個Ｐ的項目？",
   "o": [
    "專案（Project）",
    "優先順序（Priority）",
    "產品（Product）",
    "過程（Process）"
   ],
   "a": 1,
   "exp": "✅ (B) 有效的軟體專案管理聚焦在四個 P：人員（People）、產品（Product）、過程（Process）、專案（Project）。優先順序（Priority）雖然也是 P 開頭，但不在其中。\n❌ (A) 專案是四個 P 之一，指以有計畫、可控制的方式進行開發，以掌握複雜度並避免失敗。\n❌ (C) 產品是四個 P 之一，指在規劃前先確立產品的目標與範疇。\n❌ (D) 過程是四個 P 之一，提供軟體開發的活動架構，讓團隊據以訂出完整的開發計畫。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）專案管理概念章「管理的範疇」。"
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "在一個理想的需求工程（Requirement Engineering）中，起始（Inception）、導出（Elicitation）和細緻化（Elaboration）等工作能確保開發人員得到足夠詳細的客戶需求以便展開後續的軟體工程步驟，但在實務上這些似乎不太可能發生。基本上實務人員（Practitioner）可定義每個軟體過程反覆（Iteration）啟動時的一系列協商活動。而這非定義單一的客戶交流活動，他們會去辨識出系統或子系統主要的利害關係人（Stakeholders），之後確認利害關係人獲利的條件，接著再就這些條件進行協商，使其與軟體專案所有關係人的互惠條件一致，透過這些步驟的成功實施便可達到雙方皆滿意與獲利的結果，這是展開後續軟體工程開發活動的關鍵。以上敘述為下列何者？",
   "o": [
    "演進流程模型（Evolutionary Process Models）",
    "敏捷方法（Agile Method）",
    "雙贏螺旋模型（WinWin Spiral Model）",
    "統一流程（The Unified Process）"
   ],
   "a": 2,
   "exp": "✅ (C) 題目描述的三個步驟是「辨識主要利害關係人 → 確認各方的獲利條件（win conditions）→ 協商成各方都能接受的雙贏條件」，並在每次反覆開始時進行。這正是 Boehm 在螺旋模型上加入協商活動所提出的雙贏螺旋模型。\n❌ (A) 演進流程模型是雛型法、螺旋模型等反覆式流程的總稱，重點是逐步做出更完整的版本，並未特別定義獲利條件的協商。\n❌ (B) 敏捷方法重視客戶合作與快速交付，但沒有以「獲利條件」為核心的這套協商步驟。\n❌ (D) 統一流程以使用案例驅動、以架構為中心，採反覆與漸增方式開發，並非以雙贏協商為特徵。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）需求工程章「需求協商」。"
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "關聯式資料庫（Relational Database）之整體邏輯結構（logical structure）可用圖形來表示，請問下列何種圖形代表實體類型（Entity Type）與實體類型間的關係（Relationship）？",
   "o": [
    "圓形",
    "矩形",
    "橢圓形",
    "菱形"
   ],
   "a": 3,
   "exp": "✅ (D) 在 Chen 式的實體關係圖（ER 圖）中，菱形代表關係，用線連接參與該關係的實體類型，例如「學生—〈選修〉—課程」。\n❌ (A) 圓形不是 Chen 式 ER 圖用來表示關係的符號；在鴉爪式標記中，連線上的小圓圈代表最少可為 0，也不是關係本身。\n❌ (B) 矩形代表實體類型，例如學生、課程，是被關係連接的對象。\n❌ (C) 橢圓形代表屬性，例如學號、姓名。\n📚 出處：《Database System Concepts》（Silberschatz、Korth、Sudarshan）實體關係模型章。"
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "決策表（Decision Table）技術可適用於系統分析與測試階段，當決策表應用於軟體測試（Software Testing）時，請問它被歸類於下列何種測試？",
   "o": [
    "白箱測試（White-Box Testing）",
    "迴歸測試（Regression Testing）",
    "煙霧測試（Smoke Testing）",
    "黑箱測試（Black-Box Testing）"
   ],
   "a": 3,
   "exp": "✅ (D) 決策表測試依規格列出各種輸入條件的組合，以及每種組合應有的動作，再由每一條規則導出測試案例。它只看規格的輸入與輸出，不必知道程式內部結構，所以屬於黑箱測試。\n❌ (A) 白箱測試依程式內部邏輯設計案例，例如敘述涵蓋、分支涵蓋、基本路徑測試；決策表測試的依據是規格，不是程式碼。\n❌ (B) 迴歸測試是修改後重跑既有測試，確認原功能未受影響，是依測試時機與目的區分，不是設計案例的方法。\n❌ (C) 煙霧測試是對新建置的版本快速檢查主要功能能否運作，以決定是否繼續深入測試，與條件組合分析無關。\n📚 出處：《The Art of Software Testing》（Myers）測試案例設計章「因果圖」；ISTQB 基礎級課程大綱「黑箱測試技術」之決策表測試。"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "軟體組態管理（Software Configuration Management）是一組用於在電腦軟體的整個生命週期內管理變更（Change）的活動，當開發一個組態管理系統（Configuration Management System）時我們應該確定四個重要元素（Elements）。除了元件元素（Component Elements）外，下列何者並不屬於組態管理系統元素？",
   "o": [
    "過程元素（Process Elements）",
    "資訊元素（Information Elements）",
    "建構元素（Construction Elements）",
    "人員元素（Human Elements）"
   ],
   "a": 1,
   "exp": "✅ (B) 組態管理系統的四個元素是：元件元素、過程元素、建構元素、人員元素。「資訊元素」不在其中。\n❌ (A) 過程元素是一組動作與任務，用來界定變更管理及相關人員的有效做法，屬於四元素之一。\n❌ (C) 建構元素是自動化建置軟體的工具，確保組合出來的是一組正確且經過驗證的元件版本，屬於四元素之一。\n❌ (D) 人員元素是指團隊為了落實有效的組態管理所使用的工具與流程特性，屬於四元素之一。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）軟體組態管理章「組態管理系統的元素」。"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "風險管理策略（Risk Management Strategy）可以包含在軟體專案計畫中，我們亦可將風險管理步驟（Steps）組織成一個獨立的 RMMM 計畫，RMMM 計畫記錄了所有風險分析工作，專案經理（Project Manager）還可將 RMMM 計畫作為整個專案計畫的一部分。RMMM 計畫中第一個字Ｒ代表風險（Risk），請問下列何者非屬 RMMM 計畫中之其他三個 M 的原意？",
   "o": [
    "減輕（Mitigation）",
    "監測（Monitoring）",
    "建模（Modeling）",
    "管理（Management）"
   ],
   "a": 2,
   "exp": "✅ (C) RMMM 是 Risk Mitigation, Monitoring and Management 的縮寫，三個 M 依序為減輕、監測、管理。建模（Modeling）是分析與設計階段的活動，不在其中。\n❌ (A) 減輕（Mitigation）是事先採取行動，降低風險發生的機會或避免風險，是三個 M 之一。\n❌ (B) 監測（Monitoring）是在專案進行中追蹤風險徵兆，並確認減輕措施是否有效，是三個 M 之一。\n❌ (D) 管理（Management）是指風險真的發生時，依應變計畫處理，是三個 M 之一。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）風險管理章「RMMM 計畫」。"
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "能力成熟度模型整合（Capability Maturity Model Integration，簡稱為 CMMI）是一種流程與行為模型（Process and Behavioral Model），為美國卡內基美隆大學軟體工程學院（CMU-SEI）所制定。CMMI 提供了一個組織該如何做方能提升績效（Performance）之明確定義，請問下列何者非屬CMMI 第二級（Level 2）關鍵流程領域（Key Process Areas）？",
   "o": [
    "需求管理（Requirements Management）",
    "需求發展（Requirements Development）",
    "組態管理（Configuration Management）",
    "流程與產品品質保證（Process and Product Quality Assurance）"
   ],
   "a": 1,
   "exp": "✅ (B) 需求發展（RD）是要導出、分析並確立客戶需求與產品需求，在 CMMI 開發模型 1.3 版的階段式表述中屬於第三級（已定義級），不是第二級。\n❌ (A) 需求管理（REQM）負責管理需求的變更，並維持需求與計畫、工作產品的一致，屬於第二級；它和需求「發展」只差兩個字，是本題最容易混淆的地方。\n❌ (C) 組態管理（CM）負責建立並維持工作產品的完整性，屬於第二級。\n❌ (D) 流程與產品品質保證（PPQA）客觀評估流程與工作產品是否符合規定，屬於第二級。\n📚 出處：《CMMI for Development, Version 1.3》（CMU/SEI）各流程領域與成熟度等級對照；第二級另有專案規劃、專案監控、供應商協議管理、度量與分析。"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "請問程式碼（Code）的審查（Review）與檢查（Inspection）箇中最主要差異為下列何者？",
   "o": [
    "主持人（Moderator）不同",
    "審查是一個人做，檢查是一個團隊（Team）來執行",
    "目標（Objective）不同",
    "程式碼的涵蓋範圍（Coverage）不同"
   ],
   "a": 1,
   "exp": "✅ (B) 這裡的「審查」指個人審查：開發人員自己逐行檢視程式碼找缺陷；「檢查」則是由同儕組成團隊，分派主持人、紀錄等角色，依正式程序進行。兩者最主要的差異就在個人進行或團隊進行。\n❌ (A) 主持人是正式檢查才有的角色，個人審查根本沒有主持人，所以不是「主持人不同」；這也是由個人或團隊執行所衍生的結果。\n❌ (C) 兩者目標相同，都是在測試之前及早找出並排除程式碼的缺陷。\n❌ (D) 兩者都可以涵蓋全部或選定的程式碼，涵蓋範圍不是區分的依據。\n📚 出處：《PSP: A Self-Improvement Process for Software Engineers》（Humphrey）設計與程式碼審查章；廣義的「審查」也可包含多人進行的技術審查，但就本題四個選項比較，仍以 (B) 最能區分兩者。"
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "針對以下的 ER 圖（Entity Relationship Diagram）：\n下列的描述何者錯誤？",
   "o": [
    "每一位學生至少要選一門課程",
    "每一位學生可以選多門課程",
    "每一門課程至少要有一位學生選",
    "每一門課程的選修人數不限"
   ],
   "a": 2,
   "fig": "img/q/109150_202_1602_13.webp",
   "exp": "✅ (C) 看一門課程有多少學生，要看「學生」端的符號：圖上是圓圈加鴉爪，代表 0 到多位。所以一門課程可以沒有任何學生選，「至少要有一位學生選」是錯誤的描述，即為本題答案。\n❌ (A) 看一位學生選幾門課，要看「課程」端的符號：直線加鴉爪代表 1 到多門，所以每位學生至少要選一門，描述正確。\n❌ (B) 課程端有鴉爪，表示最多可以是多門，所以每位學生可以選多門課程，描述正確。\n❌ (D) 學生端有鴉爪且沒有標示上限，所以每門課程的選修人數不限，描述正確。\n📚 出處：《Modern Database Management》（Hoffer 等）組織資料塑模章「關係的基數限制」；判讀要領是某實體對應的數量，要看對面那一端的符號，圓圈＝0、直線＝1、鴉爪＝多。"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "有一 order 資料表有以下的欄位及部分資料紀錄：\n訂單編號｜書號｜業務員編號｜負責業務員｜客戶名稱｜書籍名稱｜數量\n0100｜F5301｜1011｜周偉｜九如書店｜Linux實務應用｜15\n0100｜F5120｜1011｜周偉｜九如書店｜XOOPS架站王｜80\n0100｜F5662｜1011｜周偉｜九如書店｜威力導演｜40\n0102｜F5662｜1012｜李洋｜天下量販店｜威力導演｜60\n運用第二正規化原則進行資料表拆解，請問可以拆成幾個表格？",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 2,
   "exp": "✅ (C) 同一張訂單有多本書，所以主鍵是（訂單編號, 書號）。第二正規化要移除部分相依：訂單編號→業務員編號、負責業務員、客戶名稱；書號→書籍名稱；只有數量依賴整個主鍵。因此拆成 3 個表：訂單（訂單編號, 業務員編號, 負責業務員, 客戶名稱）、書籍（書號, 書籍名稱）、訂單明細（訂單編號, 書號, 數量）。\n❌ (A) 維持 1 個表時，書籍名稱只依賴書號、客戶名稱只依賴訂單編號，仍有部分相依，不符合第二正規化。\n❌ (B) 只拆成 2 個表，會留下訂單或書籍其中一組部分相依沒有處理。\n❌ (D) 拆成 4 個表是再把「業務員編號→負責業務員」獨立成業務員表；這是移除遞移相依，屬於第三正規化，超出題目要求。\n📚 出處：《Fundamentals of Database Systems》（Elmasri、Navathe）函數相依與正規化章「第二正規化」。"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "要從選課表中查詢出選修 2 科及 2 科以上的學生學號之 SQL 敘述，下列何者正確？",
   "o": [
    "SELECT 學號，count（*）FROM 選課表 Having COUNT（*）>=2",
    "SELECT 學號，count（*）FROM 選課表 GROUP BY 學號 Where COUNT（*）>=2",
    "SELECT 學號，count（*）FROM 選課表 GROUP BY 學號 Having COUNT（*）>=2",
    "SELECT 學號，count（*）FROM 選課表 Where COUNT（*）>=2"
   ],
   "a": 2,
   "exp": "✅ (C) 先用 GROUP BY 學號把每位學生的選課紀錄分成一組，再用 HAVING COUNT(*)>=2 篩選組別，留下選修 2 科及以上的學生。對聚合結果下條件要用 HAVING，而且寫在 GROUP BY 之後。\n❌ (A) 缺少 GROUP BY，整張表會被視為一組，無法逐一計算每位學生的科數；SELECT 中未聚合的學號在標準 SQL 也不合法。\n❌ (B) WHERE 必須寫在 GROUP BY 之前，而且是在分組前逐列篩選，不能使用 COUNT(*) 這類聚合函數。\n❌ (D) 沒有分組，又在 WHERE 中使用聚合函數，語法錯誤。\n📚 出處：《Database System Concepts》（Silberschatz、Korth、Sudarshan）SQL 導論章「聚合函數：GROUP BY 與 HAVING」。"
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "我們會將常用且固定的資料表異動操作或查詢動作撰寫成預存程序（Stored Procedure）。下列敘述，何者不是預存程序的優點？",
   "o": [
    "提高執行效率",
    "增加資料的安全性",
    "模組化方便重複使用",
    "達成資料的機密性"
   ],
   "a": 3,
   "exp": "✅ (D) 機密性是指資料內容不被未授權者得知，主要靠加密與完整的存取控制達成。預存程序只是存放在資料庫中的一組 SQL 敘述，本身不會把資料加密，所以「達成資料的機密性」不是它的優點。\n❌ (A) 預存程序存放在伺服器端，執行計畫可以重複使用，也能減少用戶端與伺服器之間往返的敘述，有助於提高執行效率。\n❌ (B) 可以只授權使用者執行預存程序，而不開放直接存取底層資料表，藉此限制操作方式，增加安全性；但這是「有助於」控管，不等於已達成機密性。\n❌ (C) 把常用邏輯寫成一個程序，各個應用程式都能呼叫，修改時也只需改一處，符合模組化與重複使用。\n📚 出處：《Fundamentals of Database Systems》（Elmasri、Navathe）SQL 程式設計技術章「資料庫預存程序」。"
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "在開發軟體系統時，模組的設計原則是下列何者？",
   "o": [
    "高內聚力（cohesion）及高耦合力（coupling）",
    "低內聚力及高耦合力",
    "高內聚力及低耦合力",
    "低內聚力及低耦合力"
   ],
   "a": 2,
   "exp": "✅ (C) 好的模組應該高內聚力、低耦合力。內聚力高表示模組內各部分共同完成單一明確的功能；耦合力低表示模組之間的相依少，修改其中一個比較不會牽動其他模組，因此容易理解、測試、維護與重複使用。\n❌ (A) 高內聚力正確，但高耦合力會使模組互相牽制，一處修改容易引發連鎖影響。\n❌ (B) 低內聚力使模組功能雜亂，高耦合力又使模組難以獨立，兩者都與設計原則相反，是最差的組合。\n❌ (D) 低耦合力正確，但低內聚力表示模組內塞了不相關的功能，不易理解與維護。\n📚 出處：《Software Engineering: A Practitioner's Approach》（Pressman）設計概念章「功能獨立性」。"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "在物件導向塑模中，類別之間有 4 種關係，其中有一種關係用來表示一個類別會使用到其他類別，且被使用類別的改變可能會影響到使用它的類別。請問此種關係為下列何者？",
   "o": [
    "相依（Dependency）",
    "一般化（Generalization）",
    "聯結（Association）",
    "實現化（Implementation）"
   ],
   "a": 0,
   "exp": "✅ (A) 相依關係表示一個類別「使用」另一個類別，例如把它當成方法的參數或區域變數；被使用的類別改變時，可能影響使用它的類別。UML 以帶箭頭的虛線表示，箭頭指向被使用的類別。\n❌ (B) 一般化是父類別與子類別之間的繼承關係（is-a），子類別承接父類別的屬性與操作，重點不在使用。\n❌ (C) 聯結是類別之間結構性的連結，表示物件之間有較長期的關係，例如學生與課程；題目強調的是使用與變更的影響，以相依最貼切。\n❌ (D) 實現化是類別實作介面所定義的規格，也就是一方訂出約定、另一方負責完成。\n📚 出處：《The Unified Modeling Language User Guide》（Booch、Rumbaugh、Jacobson）關係章「相依」。"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "UML（Unified Modeling Language）的各種圖（diagram）在系統設計時是很有用的工具，下列那兩種圖可用來表示物件間的互動（interaction）？",
   "o": [
    "順序圖與狀態圖",
    "合作圖與狀態圖",
    "順序圖與部署圖",
    "合作圖與順序圖"
   ],
   "a": 3,
   "exp": "✅ (D) 合作圖與順序圖都屬於互動圖，用來表示物件之間如何傳遞訊息。順序圖強調訊息的時間先後，合作圖強調物件之間的連結與組織；合作圖在 UML 2.0 之後改稱通訊圖（Communication Diagram）。\n❌ (A) 順序圖符合，但狀態圖描述的是單一物件因事件而產生的狀態轉換，不是物件之間的互動。\n❌ (B) 合作圖符合，但狀態圖同樣是描述單一物件的生命週期，不屬於互動圖。\n❌ (C) 順序圖符合，但部署圖表示軟體元件在硬體節點上的實體配置，屬於結構面的圖。\n📚 出處：《The Unified Modeling Language User Guide》（Booch、Rumbaugh、Jacobson）互動圖章。"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "為了效率，必須允許多個使用者可以同時並行存取資料庫，但同時存取資料庫可能導致 3 個問題的發生，分別是⑴遺失更新（lost update），⑵未交付相依（uncommitted dependency），⑶非一致性回取，包括不正確總結（incorrect summary）、幽靈讀取（phantom read）及無法重覆讀取（nonrepeatable read）。不乾淨讀取（Dirty read）是下列的那一種問題？",
   "o": [
    "未交付相依",
    "遺失更新",
    "不正確總結",
    "幽靈讀取"
   ],
   "a": 0,
   "exp": "✅ (A) 不乾淨讀取是指一筆交易讀到另一筆交易已修改但「尚未交付（commit）」的資料；萬一對方後來撤回（rollback），讀到的就是從未真正存在的值。因為依賴了未交付的結果，所以就是未交付相依問題。\n❌ (B) 遺失更新是兩筆交易讀取同一資料後各自更新，後寫入者蓋掉先寫入者的結果，問題出在寫入被覆蓋。\n❌ (C) 不正確總結是一筆交易正在計算加總等彙總值時，另一筆交易同時修改其中部分資料，使彙總混用了新舊值。\n❌ (D) 幽靈讀取是同一交易以相同條件查詢兩次，因其他交易新增或刪除資料列，使第二次的結果多出或少了資料列。\n📚 出處：《An Introduction to Database Systems》（Date）並行控制章「三個並行問題」。"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "三層式架構（3-tier architecture）是目前系統的主要架構，下列所列出的資訊 3-tier 名稱，何者正確？",
   "o": [
    "Client Tier、Application Tier、Data Tier",
    "Client Tier、Business Logic Tier、Data Processing Tier",
    "Presentation Tier、Business Logic Tier、Data Tier",
    "Presentation Tier、Application Tier、Data Processing Tier"
   ],
   "a": 2,
   "exp": "✅ (C) 三層式架構依職責分為展示層（Presentation Tier，使用者介面）、商業邏輯層（Business Logic Tier，處理規則與運算）與資料層（Data Tier，資料儲存與存取），三個名稱都對應到邏輯上的職責，是最標準的說法。\n❌ (A) Client Tier 指的是用戶端的實體位置，不是「展示」這項職責。實務上也有人用 Client／Application／Data 描述部署方式，但作為三層職責的名稱，仍不如 (C) 完整一致。\n❌ (B) 第一層應稱展示層；第三層負責資料的儲存與存取，稱資料層，「Data Processing Tier（資料處理層）」容易和中間層的運算處理混淆，並非通用名稱。\n❌ (D) 中間層稱 Application Tier 雖然常見，但第三層寫成 Data Processing Tier 不正確，應為 Data Tier。\n📚 出處：Elmasri & Navathe《Fundamentals of Database Systems》Database System Concepts and Architecture 章（三層式主從架構）"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "下列有關資料倉儲的描述，何者正確？",
   "o": [
    "線上交易處理（On-Line Transaction Processing）是資料倉儲的應用之一",
    "線上分析處理（On-Line Analytical Processing）能即時的、快速的提供整合性的決策資訊",
    "資料倉儲是資料市集的子集合",
    "資料倉儲通常需要進行正規化"
   ],
   "a": 1,
   "exp": "✅ (B) 線上分析處理（OLAP）以資料倉儲中已整合的資料為基礎，提供多維度的切片、下鑽、彙總等操作，讓管理者能快速、互動地取得整合性的決策資訊。這裡的「即時」是指查詢回應迅速，不是指資料與交易同步更新。\n❌ (A) 線上交易處理（OLTP）是日常營運的新增、修改、查詢作業，屬於作業性資料庫的應用，通常是資料倉儲的資料來源；資料倉儲的應用是 OLAP、資料探勘等。\n❌ (C) 關係說反了。資料市集是針對特定部門或主題的小型資料倉儲，一般視為資料倉儲的子集合。\n❌ (D) 資料倉儲以查詢分析為主，常採星狀綱要等反正規化設計，以減少合併（join）、加快查詢；強調正規化的是需要頻繁異動的 OLTP 資料庫。\n📚 出處：Elmasri & Navathe《Fundamentals of Database Systems》Overview of Data Warehousing and OLAP 章"
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "有一個專案共有A、B、C、D、E 等 5 個工作項目，它們的工作天數如下表：\n工作項目｜工作天數\nA｜3\nB｜7\nC｜7\nD｜5\nE｜6\nC 必須在 A 完成之後才能開始，E 必須在 B 完成之後才能開始，請問此專案最少需要幾個工作天數才能完成？",
   "o": [
    "10",
    "13",
    "15",
    "12"
   ],
   "a": 1,
   "exp": "✅ (B) 專案最短工期等於最長路徑（要徑）的長度。三條可並行的路徑為：A→C＝3＋7＝10 天；B→E＝7＋6＝13 天；D＝5 天。最長者為 B→E，所以至少需要 13 天。\n❌ (A) 10 天只是 A→C 路徑的長度，此時 B→E 路徑還沒完成（E 要到第 13 天才結束）。\n❌ (C) 15 天超過最長路徑 13 天。各路徑可以同時進行，不需要這麼久。\n❌ (D) 12 天短於要徑 B→E 的 13 天；E 必須等 B 完成才能開始，無法在 12 天內做完。\n📚 出處：PMI《專案管理知識體系指南（PMBOK Guide）》專案時程管理章（要徑法）"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "軟體開發是專案管理的過程，專案幾乎都會遇到風險。針對發生機會小，但衝擊大的風險項目，我們應該採取下列那一種風險因應策略？",
   "o": [
    "防災（Hazard Prevention）",
    "減險（Likelihood Reduction）",
    "避險（Risk Avoidance）",
    "風險轉移（Risk Transfer）"
   ],
   "a": 3,
   "exp": "✅ (D) 發生機會小但衝擊大的風險，平時很少發生，一旦發生卻難以自行承受，最適合以保險、外包或契約等方式，把損失的財務後果轉由第三方承擔，也就是風險轉移。\n❌ (A) 防災是事先投入資源、建立防範措施來防止危害發生。對機會本來就很小的風險，持續投入大量預防成本通常不划算。\n❌ (B) 減險（Likelihood Reduction）的重點是降低發生機率，適合發生機會大的風險；本題的機率已經很低，再降低的效益有限，也沒有處理衝擊大的問題。\n❌ (C) 避險是改變計畫或放棄該項活動，以完全避開風險，適合發生機會大、衝擊也大的項目。若衝擊完全無法接受，也可能選擇避險，但機率小時就放棄活動，代價通常過高，仍不如轉移適當。\n📚 出處：PMI《專案管理知識體系指南（PMBOK Guide）》專案風險管理章（風險回應策略）"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "V-Model 開發模型強調在系統建置與發展的各個時期都應該有其對應的測試來給予適時回饋，請問下列有關 V-Model 的描述，何者正確？",
   "o": [
    "V-Model 是瀑布式的開發模型的延伸",
    "驗證（Verification）強調「我們是否正確建構產品（Are we building the product right？）」",
    "確認（Validation）強調「我們是否建構對的產品（Are we building the right product？）」",
    "系統設計對應允收測試（Acceptance Testing）"
   ],
   "a": 0,
   "note": "⚠ 官方公布答案是 (A)，但 (B)、(C) 的敘述同樣正確，本題不只一個正確選項。\n軟體工程教科書對兩者的經典區分就是：驗證（Verification）問「Are we building the product right?」，確認（Validation）問「Are we building the right product?」，與 (B)、(C) 的寫法完全一致。\n真正錯誤的只有 (D)：允收測試對應的是需求分析，系統設計對應的是系統測試。\n考生請記住 V-Model 是瀑布模型的延伸，也要記住驗證與確認的定義，不要因為本題答案而以為 (B)、(C) 有錯。",
   "ref": [],
   "checked": "2027-01-01",
   "basis": "教科書",
   "src": "Ian Sommerville《Software Engineering》Software Testing 章（verification 與 validation 的區分）"
  }
 ]
};
