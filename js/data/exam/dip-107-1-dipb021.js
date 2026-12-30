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
   "a": 1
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
   "a": 0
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
   "a": 1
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
   "a": 1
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
   "a": 0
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
   "a": 2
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
   "a": 3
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
   "a": 3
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
   "a": 0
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
   "a": 2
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
   "a": 3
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
   "a": 0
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
   "a": 3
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
   "a": 3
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
   "a": 2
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
   "a": 1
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
   "a": 0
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
   "a": 2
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
   "a": 2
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
   "a": 1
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
   "a": 3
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
   "a": 0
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
   "a": 1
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
   "a": 3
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
   "a": 0
  }
 ]
};
