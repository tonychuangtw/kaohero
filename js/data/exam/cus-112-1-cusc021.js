/* 112 年　五等　計算機大意（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-112-1-cusc021'] = {
 "id": "cus-112-1-cusc021",
 "cat": "civil",
 "exam": "cus",
 "stage": 3,
 "roc": 112,
 "nth": 1,
 "code": "112050",
 "subj": "cusc021",
 "title": "112 年　五等　計算機大意",
 "subjName": "計算機大意",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "電腦 CPU 使用重複的機器週期（Machine Cycle）逐行執行程式（Program）中的指令。一個機器週期包含三個步驟的先後順序是：",
   "o": [
    "擷取（Fetch）、執行（Execute）、解碼（Decode）",
    "解碼、執行、擷取",
    "擷取、解碼、執行",
    "解碼、擷取、執行"
   ],
   "a": 2
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "若系統使用 8-bit ASCII 編碼每個字元（Character），且螢幕由 24 行（Lines）組成，每行有 80 個字元。要儲存整個螢幕的資料需要多少個位元組（Bytes）的記憶體？",
   "o": [
    "1920",
    "7680",
    "13440",
    "15360"
   ],
   "a": 0
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "某實數（Real Number）用十進制表示（Decimal Representation）為 23.75。若該數改用二進制表示（Binary Representation），結果是下列何者？",
   "o": [
    "10101.11",
    "11011.01",
    "10011.01",
    "10111.11"
   ],
   "a": 3
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "有關記憶體容量的度量單位，下列何者最大？",
   "o": [
    "GB（Giga Byte）",
    "MB（Mega Byte）",
    "PB（Peta Byte）",
    "TB（Tera Byte）"
   ],
   "a": 2
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "當一個行程（Process）需要從鍵盤讀取資料時，該行程會進入什麼狀態（Status）？",
   "o": [
    "預備狀態（Ready State）",
    "等待狀態（Waiting State）",
    "執行狀態（Running State）",
    "保留狀態（Hold State）"
   ],
   "a": 1
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "若在某單程式作業系統（Mono-programming Operation System）執行程式，平均使用 CPU 的時間是 20 微秒（Microseconds）、使用 I/O 設備的時間是 60 微秒。則該系統 CPU 空閒的時間百分比是多少？",
   "o": [
    "20%",
    "45%",
    "60%",
    "75%"
   ],
   "a": 3
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "將類比音頻信號（Audio Signal）每秒取樣（Sampling）8,000 次，每個樣本使用 8 個位元（Bits）表示。則要儲存 1 秒鐘的音頻信號需要多少個位元的記憶體？",
   "o": [
    "32000",
    "48000",
    "64000",
    "96000"
   ],
   "a": 2
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "有關陣列（Array）結構，下列敘述何者錯誤？",
   "o": [
    "陣列的元素無法隨機存取（Random Access）",
    "陣列的元素可以循序存取（Sequential Access）",
    "是適於儲存相似型態物件的一種結構",
    "可用以實現堆疊（Stack）結構"
   ],
   "a": 0
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "陣列（Array）Cars[50]的每個元素占用 2 個位元組（bytes）。若陣列 Cars之起始元素 Cars[0]在記憶體中的位址（Address）為 1200，則元素 Cars[20]的位址為何？",
   "o": [
    "1219",
    "1220",
    "1238",
    "1240"
   ],
   "a": 3
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "已知資料來源的先後順序是：a、b、c、d（a 最先、d 最後），利用堆疊（Stack）做為緩衝區。將來源資料輸入、輸出堆疊，即存入（Push）或取出（Pop），下列何者是可能的資料輸出順序？",
   "o": [
    "c、d、a、b（c 最先、b 最後）",
    "c、d、b、a（c 最先、a 最後）",
    "a、d、b、c（a 最先、c 最後）",
    "d、c、a、b（d 最先、b 最後）"
   ],
   "a": 1
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "若佇列（Queue）的內容組態是：a、b、c、d（a 在前端、d 在尾端）。依序對佇列做插入（Enqueue）、取出（Dequeue）：Dequeue => Dequeue =>Enqueue(e)=> Enqueue(f)。則佇列的最後組態為何？",
   "o": [
    "a、b、e、f（a 在前端、f 在尾端）",
    "f、e、c、d（f 在前端、d 在尾端）",
    "c、d、e、f（c 在前端、f 在尾端）",
    "e、f、c、d（e 在前端、d 在尾端）"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "若一棵完滿二元樹（Full Binary Tree）有 N 個葉節點（Leaf Node），則該二元樹有多少個非葉節點（Non-leaf Node）？",
   "o": [
    "N-1",
    "N+1",
    "N",
    "2N-1"
   ],
   "a": 0
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "使用選擇排序法（Selection Sort）對資料串列 “7 5 4 6” 進行遞增排序，第一個回合後的結果是：",
   "o": [
    "4 5 7 6",
    "5 4 7 6",
    "6 5 4 7",
    "7 5 4 6"
   ],
   "a": 0
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列那種排序演算法，無法在原輸入資料的陣列上（in-place）進行排序，需要額外的暫存記憶體空間？",
   "o": [
    "Bubble Sort",
    "Insertion Sort",
    "Merge Sort",
    "Selection Sort"
   ],
   "a": 2
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "下列 C 程式執行的結果為何？char ch; int x; ch='F'; x=ch-'B'; printf(\"%d\", x);",
   "o": [
    "4",
    "5",
    "F",
    "B"
   ],
   "a": 0,
   "fig": "img/q/112050_504_1409_15.webp"
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "假設 C++ 程式中已宣告整數變數 score、指標變數 scorePtr。下列那個敘述會將變數 score 的記憶體位址（Memory Address）指定給 scorePtr？",
   "o": [
    "scorePtr = &score;",
    "scorePtr = *score;",
    "&scorePtr = score;",
    "*scorePtr = score;"
   ],
   "a": 0
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "下列敘述何者錯誤？",
   "o": [
    "匯流排拓樸（Bus Topology）是由一條主纜線串接所有的電腦或其他設備",
    "網狀拓樸（Mesh Topology）的每一台電腦至少連結網路中一個以上的電腦",
    "在環狀拓樸（Ring Topology）網路上的電腦彼此通訊不必透過一台主電腦",
    "在星狀拓樸（Star Topology）當任一連線損壞或故障將癱瘓所有傳輸"
   ],
   "a": 3
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "下列何者是指提供網際網路存取服務給個人和企業客戶的公司？",
   "o": [
    "ARPAnet",
    "Cyber Net",
    "Internet Provider",
    "Internet Service Provider"
   ],
   "a": 3
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "下列那種方法可以防範傳送電子郵件的內容遭到竄改或偽造？",
   "o": [
    "將郵件內容壓縮",
    "插入商標圖片",
    "使用數位簽章簽署郵件",
    "使用網頁郵件帳號"
   ],
   "a": 2
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "下列那項技術可以為資料提供驗證性、完整性和不可否認性的安全特性？",
   "o": [
    "加密/解密",
    "數位簽章",
    "資料壓縮",
    "金鑰交換"
   ],
   "a": 1
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "關於 Word 中，何者是目前無法支援檔案格式的副檔名？",
   "o": [
    "docx",
    "odt",
    "wmv",
    "xml"
   ],
   "a": 2
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "有一整數以二的補數儲存於記憶體中(1110 1110 0110)₂，該整數十進位數值為何？",
   "o": [
    "3814",
    "-3814",
    "282",
    "-282"
   ],
   "a": 3
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "欲儲存 RGB 全彩影像中的一個像素，需幾個位元？",
   "o": [
    "8",
    "16",
    "24",
    "32"
   ],
   "a": 2
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列布林表示式（Boolean expressions），何者錯誤？",
   "o": [
    "X'⊕Y=X⊕Y'",
    "若 XY=0，則 X⊕Y=X'+Y",
    "(X'⊕Y)'=(X⊕Y')'",
    "Y⊕1=Y'"
   ],
   "a": 1
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "關於電腦動畫，若以下列速率（frame rate）播放時，何者看起來最不順暢？",
   "o": [
    "1/65 sec",
    "1/45 sec",
    "1/30 sec",
    "1/10 sec"
   ],
   "a": 3
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "關於電腦開機過程與作業系統（OS），下列敘述何者錯誤？",
   "o": [
    "OS 是硬體與應用程式間的介面",
    "OS 是硬體與使用者間的介面",
    "電腦開機過程中，須由 CPU 先載入 OS，再執行啟動程式（Bootstrap）",
    "電腦開機過程中，須由 CPU 先執行啟動程式（Bootstrap），再載入 OS"
   ],
   "a": 2
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "作業系統中需使用排程器（Scheduler），使得執行行程（Process）的切換更具效率，下列策略何者比較不適合？",
   "o": [
    "最先到的工作先做",
    "最後到的工作先做",
    "耗時最短的工作先做",
    "具高優先權的工作先做"
   ],
   "a": 1
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "C 語言運算式 r = !((3 <= 8)||(3 != 8))，其計算結果是：",
   "o": [
    "0",
    "1",
    "3",
    "8"
   ],
   "a": 0
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "由下列資料庫的關聯表（Courses），欲得到另一個新的關聯表（Courses_Subset），須使用那種 SQL 查詢指令的運算？\nCourses\nCourse-No｜Course-Name｜Credits\nSEM20｜Intro to C++｜6\nSEM23｜Intro to Java｜3\nSEM56｜Database｜3\nCourses_Subset\nCourse-No｜Credits\nSEM20｜6\nSEM23｜3\nSEM56｜3",
   "o": [
    "刪除運算（Delete）",
    "更新運算（Update）",
    "差異運算（Difference）",
    "映射運算（Project）"
   ],
   "a": 3,
   "fig": "img/q/112050_504_1409_29.webp"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "國際標準組織所提出的開放式系統互聯模型（OSI 模型）中，下列何者是負責建立與終止通訊連線的層級？",
   "o": [
    "應用層（Application Layer）",
    "展示層（Presentation Layer）",
    "會議層（Session Layer）",
    "傳輸層（Transport Layer）"
   ],
   "a": 2
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "有關無人商店其最終目標，可能利用到的 Internet 應用服務，下列何者不適合？",
   "o": [
    "供應鏈服務",
    "智慧物聯網服務",
    "商業智慧服務",
    "現金交易服務"
   ],
   "a": 3
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "廣義上，關於網路傳輸相關技術的網路服務，何者涵蓋距離與範圍最大？",
   "o": [
    "Star Link 服務",
    "5G 服務",
    "Wi-Fi 服務",
    "Bluetooth 服務"
   ],
   "a": 0
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "關於網際網路通訊協定 IPv4 其 IP 位址長度有 4 Bytes，試問 IPv6 其 IP 位址長度是多少位元（Bits）？",
   "o": [
    "32",
    "48",
    "64",
    "128"
   ],
   "a": 3
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "瀏覽器中為建立安全連線，防止交換資料時受到竊聽及篡改，下列那個傳輸層安全協定之安全性與效能為最佳？",
   "o": [
    "TLS 1.1",
    "TLS 1.3",
    "SSL 2.0",
    "SSL 3.0"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "階層值 m!(m>=0)的遞迴演算法的虛擬碼如下，下列何者錯誤？Algorithm:F(m)\n{ if (m=0)\n     return X\n   else\n     return Y×F(Z) }",
   "o": [
    "Z = (m-1)",
    "Z=m",
    "Y=m",
    "X=1"
   ],
   "a": 1
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "關於二元樹狀結構的後序走訪（traversal），所產生的後置運算式，下列何者正確？",
   "o": [
    "+ × a + b c d",
    "a ×(b + c)+ d",
    "abc+×d+",
    "abc×++d"
   ],
   "a": 2,
   "fig": "img/q/112050_504_1409_36.webp"
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "從來源代碼（Source code）到目標代碼（Object code）的翻譯過程包含以下步驟，1：目標代碼生成、2：語意分析（Semantic）、3：語法分析（Syntax）、4：詞彙法分析（Lexical），正確順序為：",
   "o": [
    "3→2→4→1",
    "3→4→2→1",
    "4→2→3→1",
    "4→3→2→1"
   ],
   "a": 3
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "作業系統是採用那種資料結構，來存取程式撰寫中遞迴函式呼叫（recursive function call）的整個過程？",
   "o": [
    "陣列（Array）",
    "佇列（Queue）",
    "平行佇列（Parallel Queue）",
    "堆疊（Stack）"
   ],
   "a": 3
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "佇列所使用的儲存策略（strategy）為何？",
   "o": [
    "先進先出（FIFO）",
    "先進後出（FILO）",
    "後進先出（LIFO）",
    "只進不出（JINO）"
   ],
   "a": 0
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "使用者可用多種裝置去同步讀取與處理在遠端的電子郵件，該電子郵件伺服器的通訊協定為何？",
   "o": [
    "SMTP",
    "POP3",
    "ICMP",
    "IMAP"
   ],
   "a": 3
  }
 ]
};
