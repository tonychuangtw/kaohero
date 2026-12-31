/* 107 年　四等　系統分析及設計與資料庫應用概要（25 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-107-1-dipb021'] = {
 "id": "dip-107-1-dipb021",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 107,
 "nth": 1,
 "code": "107150",
 "subj": "dipb021",
 "title": "107 年　四等　系統分析及設計與資料庫應用概要",
 "subjName": "系統分析及設計與資料庫應用概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 75,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "下列何者是反正規化（de-normalization）的目的？",
   "o": [
    "提昇資料的一致性",
    "提昇資料查詢速度",
    "提昇資料的機密性",
    "提昇資料的靈活性"
   ],
   "a": 1,
   "exp": "✅ (B) 反正規化是刻意把已正規化而拆開的資料表合併，或加入重複欄位、彙總欄位，以減少查詢時的合併（JOIN）運算，目的是提昇資料查詢速度。代價是資料重複，更新時要多費工夫維持一致。\n❌ (A) 提昇一致性是正規化的效果；反正規化會增加資料重複，反而提高資料不一致的風險。\n❌ (C) 機密性要靠存取控制、加密等安全機制達成，與資料表是否反正規化無關。\n❌ (D) 反正規化是針對特定查詢需求調整結構，通常會使資料表較難因應需求變動，靈活性並非其目的。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》正規化與實體資料庫設計（反正規化）相關章節"
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "關於正規化（normalization）的描述，下列那一描述是正確的？",
   "o": [
    "正規化的目的之一是為了避免「更新異常」的情況發生",
    "對於大部分資料庫來說，通常會進行到第四正規化階段",
    "完成越嚴格的「正規化型式」，查詢時就可以比較快速",
    "正規化是循序漸進的過程，亦即正規化的步驟是將關聯從滿足第 N+1 正規化型式「正規化」成滿足第N 正規化型式"
   ],
   "a": 0,
   "exp": "✅ (A) 正規化藉由分解關聯來減少資料重複，目的之一就是避免新增、刪除與更新異常。例如同一筆資料重複存放多處時，只改了其中一處就會造成不一致，這就是更新異常。\n❌ (B) 實務上多數資料庫做到第三正規化（3NF）或 BCNF 即可，第四正規化是處理多值相依，通常不會進行到這一步。\n❌ (C) 正規化程度越高，資料表拆得越細，查詢時需要更多合併（JOIN）運算，速度通常較慢，而非較快。\n❌ (D) 方向寫反了。正規化是把滿足第 N 正規化型式的關聯，進一步轉換成滿足第 N+1 正規化型式。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》函數相依與正規化（Functional Dependencies and Normalization）相關章節"
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "下列關於 SQL 語法 UPDATE 指令之敘述，何者正確？",
   "o": [
    "用來變更資料表的名稱",
    "用來修改資料表之資料紀錄的欄位值",
    "不可以加入 WHERE 條件式",
    "用來變更查詢條件"
   ],
   "a": 1,
   "exp": "✅ (B) UPDATE 屬於資料操作語言（DML），用來修改資料表中既有紀錄的欄位值，基本語法為：UPDATE 資料表 SET 欄位 = 新值 WHERE 條件。\n❌ (A) 變更資料表名稱是修改結構，屬於資料定義語言的範圍，常見做法是 ALTER TABLE … RENAME 或資料庫系統提供的更名指令，不是 UPDATE。\n❌ (C) UPDATE 可以加入 WHERE 條件式來限定要修改的紀錄；若省略 WHERE，會修改資料表的所有紀錄。\n❌ (D) 查詢條件是寫在 SELECT 敘述的 WHERE 子句中，UPDATE 改的是資料內容，不是查詢條件。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》基本 SQL（INSERT、DELETE、UPDATE 敘述）相關章節"
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列敘述，何者錯誤？",
   "o": [
    "主鍵（Primary Key）的鍵值不可以重複",
    "消除遞移相依為第一正規化的主要目的",
    "CREATE DATABASE 是建立新資料庫所使用的 SQL 語法",
    "可以從預存程序中呼叫另一個預存程序"
   ],
   "a": 1,
   "exp": "✅ (B) 本題選錯誤的敘述。消除遞移相依是第三正規化（3NF）的主要目的；第一正規化（1NF）要求的是每個欄位只存放不可再分割的單一值，去除多值欄位與重複群組。\n❌ (A) 敘述正確。主鍵用來唯一識別每一筆紀錄，鍵值不可重複，也不可為空值（NULL）。\n❌ (C) 敘述正確。CREATE DATABASE 是用來建立新資料庫的指令，例如 CREATE DATABASE 資料庫名稱。\n❌ (D) 敘述正確。預存程序內可以再呼叫另一個預存程序，形成巢狀呼叫，便於將邏輯模組化重複使用。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》正規化（第一、第二、第三正規化型式）相關章節"
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "有一個資料表的資料紀錄有一欄位 city，記錄了城市名稱，要查詢出那些以「高」為第一個字元，「市」為最後一個字元的資料紀錄，那麼在 SQL-99 的 Select 語法中使用 LIKE 關鍵字時，要使用下列那一個字串來做比對比較精確？",
   "o": [
    "'高%市'",
    "'高_市'",
    "'高$市'",
    "'高 X 市'"
   ],
   "a": 0,
   "exp": "✅ (A) 在 LIKE 的樣式中，% 代表零個或多個任意字元。'高%市' 表示以「高」開頭、以「市」結尾，中間不限字數，正好符合題目只限定首尾字元的條件。\n❌ (B) 底線 _ 只代表恰好一個任意字元，'高_市' 只能比對出三個字的資料（如「高雄市」），中間字數不同的資料會漏掉，不如 % 符合題意。\n❌ (C) $ 不是 SQL-99 LIKE 的萬用字元，會被當成一般字元，只能比對出「高$市」這個字串。\n❌ (D) X 不是萬用字元，會被當成一般文字比對，只能找到內容就是該字串的資料。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》基本 SQL（LIKE 子字串樣式比對）相關章節"
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "下列關於 SQL 語法的描述，何者錯誤？",
   "o": [
    "大部分的關聯式資料庫管理系統都支援 SQL",
    "SQL 包括資料定義語言（Data definition language）與資料操作語言（Data manipulation language）",
    "SQL 是 Sequence Query Language 的縮寫",
    "SQL 語法可以是巢狀結構"
   ],
   "a": 2,
   "exp": "✅ (C) 本題選錯誤的敘述。SQL 是 Structured Query Language（結構化查詢語言）的縮寫，不是 Sequence Query Language。\n❌ (A) 敘述正確。SQL 是關聯式資料庫的標準語言，Oracle、SQL Server、MySQL、PostgreSQL 等主要系統都支援。\n❌ (B) 敘述正確。SQL 包括資料定義語言（DDL，如 CREATE、ALTER、DROP）與資料操作語言（DML，如 SELECT、INSERT、UPDATE、DELETE）。\n❌ (D) 敘述正確。SQL 可以在一個查詢中再嵌入另一個查詢，也就是子查詢（巢狀查詢），例如在 WHERE 子句中使用 IN (SELECT …)。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》基本 SQL 與進階 SQL（巢狀查詢）相關章節"
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "將物件之共同特徵歸類成一個類別，這個動作稱為：",
   "o": [
    "特殊化",
    "具體化",
    "聚集化",
    "一般化"
   ],
   "a": 3,
   "exp": "✅ (D) 一般化（Generalization）是由下而上的抽象化過程，把多個物件或類別的共同特徵抽取出來，歸納成一個較通用的類別。例如從汽車、機車抽出共同屬性，形成「車輛」類別。\n❌ (A) 特殊化（Specialization）方向相反，是由上而下，依據差異從一般類別再細分出具有獨特特徵的子類別。\n❌ (B) 具體化是把抽象的概念落實成具體的實例或實作，不是抽取共同特徵形成類別。\n❌ (C) 聚集化（Aggregation）描述整體與部分的組成關係，例如電腦由主機板、硬碟等組成，並非歸納共同特徵。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》擴充實體關係模型（特殊化與一般化）相關章節"
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "對於資料流程圖（Data Flow Diagram, DFD）的描述，下列何者錯誤？",
   "o": [
    "DFD 無法表示處理（process）的並行（Concurrent）的關係",
    "DFD 無法表示資料實體間的基數關係",
    "DFD 的處理之編號並不意味著執行順序",
    "DFD 是用來塑模事物間的關係"
   ],
   "a": 3,
   "exp": "✅ (D) 本題選錯誤的敘述。DFD 是用來塑模資料在系統中的流動與處理，也就是資料從哪裡來、經過哪些處理、存到哪裡、送往何處；塑模事物（實體）之間關係的是實體關係圖（ERD）或類別圖。\n❌ (A) 敘述正確。DFD 只描述資料流動，沒有表示時序、同步或並行的專用符號，無法明確表達處理之間的並行關係。\n❌ (B) 敘述正確。一對一、一對多等基數關係要用實體關係圖表示，DFD 沒有這種標示。\n❌ (C) 敘述正確。DFD 處理的編號只供識別與表達分解的階層（如 1 分解為 1.1、1.2），不代表執行的先後順序。\n📚 出處：Kendall、Kendall《Systems Analysis and Design》資料流程圖（Using Data Flow Diagrams）相關章節"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "UML（Unified Modeling Language）的那一種圖形可以呈現物件間之資料流程、控制流程，以及訊息的傳遞？",
   "o": [
    "合作圖",
    "類別圖",
    "狀態圖",
    "活動圖"
   ],
   "a": 0,
   "exp": "✅ (A) 合作圖（Collaboration Diagram，UML 2 改稱溝通圖 Communication Diagram）以物件及其連結為主體，在連結上標示編號的訊息，呈現物件之間如何傳遞訊息、控制流程與資料，符合題目「物件間」與「訊息的傳遞」的描述。\n❌ (B) 類別圖是靜態結構圖，描述類別的屬性、操作與類別之間的關係，不呈現執行時的流程或訊息傳遞。\n❌ (C) 狀態圖描述單一物件在生命週期中因事件而產生的狀態轉換，重點不在多個物件間的訊息傳遞。\n❌ (D) 活動圖可以表示活動之間的控制流程與物件流，但主體是活動（工作步驟）而非物件間的互動，也不以物件間的訊息傳遞為重點，因此不如合作圖貼切。\n📚 出處：Booch、Rumbaugh、Jacobson《The Unified Modeling Language User Guide》互動圖（Interaction Diagrams）章節"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "下列何者是軟體品質管理的標準？",
   "o": [
    "ISO27001",
    "ISO17025",
    "CMMI",
    "IEEE 1394"
   ],
   "a": 2,
   "exp": "✅ (C) CMMI（能力成熟度模型整合）由軟體能力成熟度模型（CMM）發展而來，提供軟體開發流程的評估與改善架構，藉由提升流程成熟度來確保軟體品質，是四個選項中唯一與軟體品質管理相關者。\n❌ (A) ISO 27001 是資訊安全管理系統（ISMS）的標準，規範的是資訊安全管理，不是軟體品質。\n❌ (B) ISO 17025 是測試與校正實驗室能力的一般要求，用於實驗室認證。\n❌ (D) IEEE 1394 是高速序列匯流排介面標準（俗稱 FireWire），屬於硬體傳輸規格。\n📚 出處：Roger S. Pressman《Software Engineering: A Practitioner's Approach》軟體流程改善（CMMI）相關章節"
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是專案管理的五大過程之一?",
   "o": [
    "規劃",
    "結束",
    "監控",
    "查核"
   ],
   "a": 3,
   "exp": "✅ (D) 專案管理的五大過程群組為起始（Initiating）、規劃（Planning）、執行（Executing）、監控（Monitoring and Controlling）與結束（Closing），「查核」不在其中。查核（Check）是 PDCA 品質管理循環的步驟，容易與此混淆。\n❌ (A) 規劃是五大過程之一，負責界定範圍、訂定目標與擬定專案管理計畫。\n❌ (B) 結束是五大過程之一，負責完成驗收、移交成果並正式結案。\n❌ (C) 監控是五大過程之一，負責追蹤進度與績效，發現偏差時採取修正措施。\n📚 出處：PMI《A Guide to the Project Management Body of Knowledge (PMBOK Guide)》專案管理過程群組（Project Management Process Groups）相關章節"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "軟體的程式碼修改後，之前修正的程式臭蟲（Bug）又再次產生。下列那一種測試技巧可以用來解決此問題？",
   "o": [
    "迴歸測試（Regression Test）",
    "單元測試（Unit Test）",
    "錯誤處理測試（Error Handling Test）",
    "組態測試（Configuration Test）"
   ],
   "a": 0,
   "exp": "✅ (A) 迴歸測試是在程式修改後，重新執行先前已通過的測試案例，確認修改沒有破壞原有功能，也沒有讓已修正的臭蟲再次出現，正好針對題目所述的問題。\n❌ (B) 單元測試是針對單一模組或函式驗證其功能是否正確，著重測試的範圍大小，並非專門檢查修改後舊錯誤是否重現。\n❌ (C) 錯誤處理測試是檢查系統遇到錯誤輸入或異常狀況時，能否適當處理與回應。\n❌ (D) 組態測試是檢查軟體在不同的硬體、作業系統或設定環境下能否正常運作。\n📚 出處：Roger S. Pressman《Software Engineering: A Practitioner's Approach》軟體測試策略（迴歸測試 Regression Testing）相關章節"
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "資料倉儲系統的建置，主要有兩個方法論，分別是瀑布式（Waterfall Methodology）與螺旋式（Spiral Methodology）。下列何者不是螺旋式的特性?",
   "o": [
    "系統能快速上線",
    "分析、設計、建置與測試反覆進行",
    "並非一次建置就達成所有需求",
    "使用者的意見無法快速反應到系統設計上"
   ],
   "a": 3,
   "exp": "✅ (D) 本題選不是螺旋式特性者。螺旋式以短週期反覆開發，每一輪都能讓使用者試用並回饋，意見可以很快反映到下一輪的系統設計；使用者意見無法快速反應，是瀑布式依序進行、後期才看到成果的缺點。\n❌ (A) 是螺旋式的特性。它先完成部分功能就能上線使用，不必等全部需求做完，因此能快速上線。\n❌ (B) 是螺旋式的特性。分析、設計、建置與測試會在每一輪週期中反覆進行，逐步擴充系統。\n❌ (C) 是螺旋式的特性。它採漸進方式建置，每一輪完成一部分需求，不要求一次到位。\n📚 出處：資料倉儲教科書之資料倉儲開發方法論（瀑布式與螺旋式）相關章節；Roger S. Pressman《Software Engineering: A Practitioner's Approach》流程模型（螺旋模型）相關章節"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "有關實體關係模式（Entity-Relationship Model）的觀念，何者為正確？",
   "o": [
    "參與關係（Relationship）的實體類別（Entity Type）至少要兩個",
    "所謂的弱實體（Weak Entity）是屬性個數很少的實體",
    "兩個關係（Relationship）間可以再有另一個關係（Relationship）",
    "不同實體（Entity）的屬性名稱可以相同"
   ],
   "a": 3,
   "exp": "✅ (D) 屬性是依附在各自的實體類別之下，不同實體可以有同名的屬性，例如「員工」與「部門」都可以有「名稱」屬性，兩者以所屬實體區分，不會混淆。\n❌ (A) 參與關係的實體類別可以只有一個，稱為一元或遞迴關係，例如「員工」管理「員工」，同一實體類別以不同角色參與。\n❌ (B) 弱實體是指本身沒有足以唯一識別的鍵屬性，必須依賴擁有者實體才能識別的實體，與屬性個數多寡無關。\n❌ (C) 在基本的實體關係模型中，關係只能連結實體，不能直接連結另一個關係；若有此需求，要先把關係轉為關聯實體，或使用擴充模型的聚合概念。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》以實體關係模型進行資料塑模（Data Modeling Using the Entity-Relationship Model）章節"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "假設世界食品公司是成立於 1900 年代、行銷全世界的食品公司，它的資料庫記錄了成立至今的每個月數百種產品、在全世界各城市的銷售數量與金額，由此建立其資料倉儲。若管理者想看北美地區在 2017 年的銷售情況，這樣的資料倉儲操作應是何種最恰當？",
   "o": [
    "向下探究（drill-down）",
    "切片（slice）",
    "切塊（dice）",
    "轉軸（pivot）"
   ],
   "a": 2,
   "exp": "✅ (C) 切塊（dice）是在兩個或以上的維度同時設定條件，取出較小的子資料方塊。題目同時限定地區維度（北美地區）與時間維度（2017 年），因此最恰當的是切塊。\n❌ (A) 向下探究是沿著維度的階層由彙總走向細節，例如由年看到季、再看到月，題目並未要求展開更細的層級。\n❌ (B) 切片（slice）是只在單一維度上選定一個值，例如只限定 2017 年；題目同時限定兩個維度，所以不如切塊貼切。\n❌ (D) 轉軸是旋轉資料方塊的座標軸，例如將列與欄對調，只改變呈現的角度，不會篩選資料範圍。\n📚 出處：Han、Kamber、Pei《Data Mining: Concepts and Techniques》資料倉儲與線上分析處理（典型 OLAP 運算）章節"
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "若我們要以順序圖（Precedence Graph）來檢驗某關聯式資料庫交易排程是否為衝突可序列性（Conflict Serializability），該排程有兩個交易 T1、T2，下列何者正確？",
   "o": [
    "若 T1 執行 read_item(X)後，T2 執行 read_item(X)，繪製一條 T1 至 T2 的有方向性的邊（edge）",
    "若 T1 執行 read_item(X)後，T2 執行 write_item(X)，繪製一條 T1 至 T2 的有方向性的邊（edge）",
    "若 T1 執行 write_item(X)後，T2 執行 write_item(X)，繪製一條 T2 至 T1 的有方向性的邊（edge）",
    "若 T1 執行 read_item(X)後，T2 執行 read_item(X)，繪製一條 T2 至 T1 的有方向性的邊（edge）"
   ],
   "a": 1,
   "exp": "✅ (B) 兩個不同交易對同一資料項操作，且至少一個是寫入，就構成衝突，順序圖要由先執行的交易畫邊指向後執行的交易。T1 先讀 X、T2 後寫 X，屬於讀寫衝突，因此畫 T1→T2。全部畫完後若圖中沒有迴圈，該排程即為衝突可序列化。\n❌ (A) 兩個操作都是讀取，交換順序不影響結果，不構成衝突，不需要畫邊。\n❌ (C) 兩個操作都是寫入，確實構成衝突，但 T1 先執行，邊的方向應為 T1→T2，選項寫成 T2 至 T1，方向相反。\n❌ (D) 兩個操作都是讀取，不構成衝突，不論哪個方向都不需要畫邊。\n📚 出處：Elmasri、Navathe《Fundamentals of Database Systems》交易處理概念（以順序圖檢驗衝突可序列性）章節"
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "若交易 T1、T2 的時間戳記（timestamp）分別為 15、10，遵守基本二階段鎖定協定（basic two-phase locking protocol），T1 已執行 read_item(Y)後，T2 欲執行 write_item(Y)時，若資料庫管理系統（DBMS）的死結預防方案（deadlock prevention scheme）採傷害-等待（Wound-wait），會發生什麼情況？",
   "o": [
    "T2 可執行",
    "T2 必須等待",
    "T2 只好中止（abort），之後從頭開始",
    "T1 繼續執行，不管 T2"
   ],
   "a": 0,
   "exp": "✅ (A) 時間戳記越小代表交易越早開始，所以 T2（10）比 T1（15）老。傷害-等待的規則是：較老的交易要求較年輕交易持有的鎖時，「傷害」對方，使年輕者中止並釋放鎖；較年輕者要求較老者的鎖時才等待。T2 較老，要對 T1 已讀取鎖定的 Y 取得寫入鎖，於是 T1 被中止並釋放鎖，T2 可以執行。\n❌ (B) 在傷害-等待中，只有較年輕的交易向較老的交易要鎖才會等待；本題提出要求的 T2 較老，不必等待。若改採等待-死亡（Wait-die），較老的 T2 才會等待。\n❌ (C) 被中止並稍後以原時間戳記重新開始的是較年輕的 T1，不是 T2。\n❌ (D) T1 持有的讀取鎖與 T2 要的寫入鎖衝突，T1 又較年輕，會被中止，不能繼續執行。\n📚 出處：Elmasri & Navathe《Fundamentals of Database Systems》Concurrency Control Techniques 章（死結預防：Wait-die 與 Wound-wait）"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "假設關聯式資料表 R(A1, A2, A3, A4, A5)\n功能相依為：\n{A1, A2} → {A3, A4}\nA3 → A2\nA4 → A5\n請問 R 有幾組候選鍵（Candidate Key）？",
   "o": [
    "0",
    "1",
    "2",
    "3"
   ],
   "a": 2,
   "exp": "✅ (C) A1 沒有出現在任何功能相依的右邊，所以每一組候選鍵都必須包含 A1。{A1} 的封閉集只有 {A1}，不是鍵。{A1, A2}⁺：先得 A3、A4，再由 A4 → A5 得 A5，涵蓋全部屬性；{A1, A3}⁺：由 A3 → A2 得 A2，再得 A4、A5，也涵蓋全部屬性。{A1, A4}⁺ 只有 {A1, A4, A5}，{A1, A5}⁺ 只有 {A1, A5}，再加上 A2 或 A3 就不是最小。故候選鍵為 {A1, A2} 與 {A1, A3}，共 2 組。\n❌ (A) 任何關聯表至少有一組候選鍵（最差是全部屬性合起來），不可能是 0。\n❌ (B) 只算到 {A1, A2}，漏掉可由 A3 → A2 推得的 {A1, A3}。\n❌ (D) 除了上述兩組外，{A1, A4}、{A1, A5}、{A1, A4, A5} 都推不出 A2、A3，沒有第三組。\n📚 出處：Elmasri & Navathe《Fundamentals of Database Systems》Basics of Functional Dependencies and Normalization for Relational Databases 章"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "有關 UML（Unified Modeling Language）的使用案例（Use Case）圖中參與者（Actor）的描述，下列何者正確？",
   "o": [
    "Actor 只包含使用案例所牽涉到的所有內部、外部人員",
    "Actor 是使用案例中的所有子系統",
    "Actor 是跟系統互動的外部實體",
    "Actor 是系統內部的物件"
   ],
   "a": 2,
   "exp": "✅ (C) 參與者（Actor）是位在系統邊界之外、與系統互動的外部實體所扮演的角色，可以是人，也可以是其他資訊系統、硬體設備或組織。\n❌ (A) 錯在「只包含人員」：外部系統、設備等也可以是 Actor；而且 Actor 代表的是角色，不是把牽涉到的人員逐一列出。\n❌ (B) 子系統屬於系統的組成部分，位在系統邊界之內，不是 Actor。\n❌ (D) Actor 在系統外部；系統內部的物件是用類別圖、循序圖等來描述。\n📚 出處：Booch、Rumbaugh、Jacobson《The Unified Modeling Language User Guide》Use Cases 章與 Use Case Diagrams 章"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "計畫評核術（PERT, Program Evaluation and Review Technique）的某工作寬裕時間（Slack Time）代表什麼？",
   "o": [
    "該工作的最遲開始時間",
    "該工作的最遲完成時間減去最早完成時間",
    "該工作的最遲完成時間減去最早開始時間",
    "該工作的最早完成時間減去最早開始時間"
   ],
   "a": 1,
   "exp": "✅ (B) 寬裕時間（Slack Time）是某工作在不延誤整個專案完工的前提下可以延後的時間，算式為：寬裕時間 = 最遲完成時間 − 最早完成時間 = 最遲開始時間 − 最早開始時間。寬裕時間為 0 的工作通常就在要徑上。\n❌ (A) 最遲開始時間只是一個時間點，還要減去最早開始時間才是寬裕時間。\n❌ (C) 最遲完成時間減最早開始時間，是該工作可使用的全部時段，等於寬裕時間加上工作本身的工期，多算了工期。\n❌ (D) 最早完成時間減最早開始時間，得到的是該工作的工期。\n📚 出處：Kendall & Kendall《Systems Analysis and Design》Project Management 章（PERT 圖與要徑）"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "有關繪製資料流程圖（Data Flow Diagram）中的平衡（Balancing）原則，係指下列何者？",
   "o": [
    "資料流程圖的左右配置應平衡，不應左邊過多或右邊過多程序",
    "資料流程圖的上下應平衡，不應向上資料流偏多或向下資料流偏多",
    "全部程序之總流入資料流、總流出資料流數目應平衡",
    "資料流程圖展開時，上下層次內容應對應"
   ],
   "a": 3,
   "exp": "✅ (D) 平衡原則是指資料流程圖由上層往下層展開（分解）時，子圖的淨輸入與淨輸出資料流，要和上層被展開的那個程序的輸入、輸出資料流一致，也就是上下層次的內容要互相對應。\n❌ (A) 圖形左右的配置是版面美觀問題，與平衡原則無關。\n❌ (B) 資料流朝上或朝下畫的多寡只是畫法，不是平衡原則的要求。\n❌ (C) 平衡看的是上下層之間的資料流是否一致，不是要求流入與流出的數目相等；一個程序有兩個輸入、一個輸出是正常的。\n📚 出處：Kendall & Kendall《Systems Analysis and Design》Using Data Flow Diagrams 章"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "當軟體模組測試完全不考慮程式內部的邏輯結構和內部特性，著重在考慮其輸入、輸出、功能時，這是下列那種方式？",
   "o": [
    "黑箱測試",
    "白箱測試",
    "驗收箱測試",
    "保證箱測試"
   ],
   "a": 0,
   "exp": "✅ (A) 黑箱測試把模組看成一個看不見內部的箱子，不考慮程式的邏輯結構，只依規格檢查給定輸入後的輸出與功能是否正確，常用技術有等價分割、邊界值分析。\n❌ (B) 白箱測試正好相反，是依程式內部的邏輯結構與執行路徑設計測試案例，例如基本路徑測試、條件測試。\n❌ (C) 「驗收箱測試」不是軟體測試的分類名稱；驗收測試（Acceptance Testing）是由使用者確認系統是否符合需求的測試階段。\n❌ (D) 「保證箱測試」不是軟體測試的分類名稱，軟體品質保證是整體的品質管理活動，不是這裡所說的測試方式。\n📚 出處：Pressman《Software Engineering: A Practitioner's Approach》Testing Conventional Applications 章"
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "在設計系統，分割子系統時，下列那一種模組的內聚力（Cohesion）最差？",
   "o": [
    "程序內聚力（Procedural Cohesion）",
    "邏輯內聚力（Logical Cohesion）",
    "功能內聚力（Functional Cohesion）",
    "順序內聚力（Sequential Cohesion）"
   ],
   "a": 1,
   "exp": "✅ (B) 內聚力由弱到強的常見排序為：偶發性 < 邏輯性 < 時間性 < 程序性 < 溝通性 < 順序性 < 功能性。四個選項中邏輯內聚力排在最前面，因此最差。邏輯內聚是把性質類似但彼此沒有直接關係的功能放在同一模組，再靠傳入的控制旗標決定執行哪一個。\n❌ (A) 程序內聚力的各部分依特定的執行順序結合，關聯性雖不高，仍優於邏輯內聚力。\n❌ (C) 功能內聚力是模組內所有部分共同完成單一功能，為最好的內聚力。\n❌ (D) 順序內聚力是前一部分的輸出作為後一部分的輸入，僅次於功能內聚力。\n📚 出處：Yourdon & Constantine《Structured Design》Cohesion 章"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列那項技術可用來評估軟體規模大小？",
   "o": [
    "甘特圖（Gantt Chart）",
    "計畫評核術（PERT, Program Evaluation and Review Technique）",
    "關鍵路徑法（CPM, Critical Path Method）",
    "功能點分析（Function Point Analysis）"
   ],
   "a": 3,
   "exp": "✅ (D) 功能點分析依使用者看得到的功能來衡量軟體規模，計算外部輸入、外部輸出、外部查詢、內部邏輯檔案、外部介面檔案的數量並依複雜度加權，再依系統特性調整，結果可進一步用來估計人力與成本。\n❌ (A) 甘特圖以橫條表示各工作的起訖時間與進度，是排程與進度控制工具。\n❌ (B) 計畫評核術以網路圖表示工作的先後關係，並用樂觀、最可能、悲觀三種時間估計工期，是排程工具，不衡量軟體規模。\n❌ (C) 關鍵路徑法用來找出決定專案最短完工時間的要徑，同樣是排程工具。\n📚 出處：Pressman《Software Engineering: A Practitioner's Approach》Estimation for Software Projects 章"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "假設關聯式資料表 R(A, B, C, D, E)\n功能相依為：\nA → {B, C, D, E}\nD→E\n請問下列何者切割會維持無損連結（lossless join）？",
   "o": [
    "R1(A, B, C, D) R2(D, E)",
    "R1(A, B, C) R2(C, D, E)",
    "R1(A, B) R2(B, C, D, E)",
    "R1(A, E) R2(B, C, D, E)"
   ],
   "a": 0,
   "exp": "✅ (A) 切成兩個關聯表時，無損連結的條件是：兩表的共同屬性能決定其中一個表的全部屬性，即 (R1∩R2) → R1 或 (R1∩R2) → R2。本選項 R1∩R2 = {D}，由 D → E 可得 D → {D, E}，也就是 D 為 R2 的鍵，條件成立，合併後不會產生多餘的假資料列。\n❌ (B) R1∩R2 = {C}，C 的封閉集只有 {C}，既不能決定 R1(A, B, C)，也不能決定 R2(C, D, E)，不保證無損。\n❌ (C) R1∩R2 = {B}，B 的封閉集只有 {B}，不能決定任何一個表的全部屬性，不保證無損。\n❌ (D) R1∩R2 = {E}，已知的是 D → E，不是 E → D；E 的封閉集只有 {E}，不能決定任何一個表，不保證無損。\n📚 出處：Elmasri & Navathe《Fundamentals of Database Systems》Relational Database Design Algorithms and Further Dependencies 章（無損連結分解的檢驗）"
  }
 ]
};
