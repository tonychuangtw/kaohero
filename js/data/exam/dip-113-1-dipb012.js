/* 113 年　四等　計算機概要（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-113-1-dipb012'] = {
 "id": "dip-113-1-dipb012",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 113,
 "nth": 1,
 "code": "113140",
 "subj": "dipb012",
 "title": "113 年　四等　計算機概要",
 "subjName": "計算機概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "一個 8-bit 加法器（adder）於進行加法運算時，亦會同時送出 overflow flag 訊號 V：當相加的結果超過 8-bit 有號數（以 two’s complement 編碼）可表示的範圍時 V = 1，否則 V = 0。下列的加法運算，何者會產生 V = 1 的輸出？",
   "o": [
    "70 + (－80)",
    "25 + 45",
    "70 + 80",
    "(－70) + (－25)"
   ],
   "a": 2
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "某嵌入式微控制晶片上內建 16 KByte 的記憶體用於儲存程式碼，在運作時，所有指令皆需儲存於此程式記憶體上執行。該晶片的處理器中，其 program counter 寬度至少為何？",
   "o": [
    "13",
    "14",
    "15",
    "16"
   ],
   "a": 1
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "將含有小數點的 2 進位數字 0.0101 轉換成 10 進位數字，其結果為：",
   "o": [
    "0.1250",
    "0.3125",
    "0.3750",
    "0.4275"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "某計算機系統以 paging 的方式實現 virtual memory，其 virtual memory 大小為 2³² bytes，能支援的最大physical memory 大小為 2²⁴ bytes，每個 page 的大小為 2¹² bytes。該系統的 page table 至少需有多大？",
   "o": [
    "2²⁰ * 12 bits",
    "2²⁰ * 24 bits",
    "2¹² * 20 bits",
    "2¹⁰ * 15 bits"
   ],
   "a": 0
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "二進制數值(1 1 1 1 0 1 0)轉換為十六進制時，其值為何？",
   "o": [
    "59H",
    "69H",
    "7AH",
    "8AH"
   ],
   "a": 2
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "假設 A、B、C、F 都是布林變數，F= not(A or(B and C))，找出與 F 等效的布林運算式：",
   "o": [
    "(not A)or((not B)and(not C))",
    "(not A)and(B or C)",
    "(not A)or(B or C)",
    "(not A)and((not B)or(not C))"
   ],
   "a": 3
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "當一個 process 包含多個 threads 時，下列資料何者不是多個 thread 共享？①register values ②global variables ③stack memory ④heap memory",
   "o": [
    "①②",
    "①③",
    "③④",
    "②④"
   ],
   "a": 1
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "印出品質為 300 dpi（每英吋的列印點數）、寬約 10 公分且高約 5 公分的圖片，該圖片至少應具有多少像素（Pixel）？",
   "o": [
    "1萬5千",
    "72 萬",
    "200 萬",
    "450 萬"
   ],
   "a": 1
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "若某個程序（process）P1 剛剛完成 I/O 的動作，想要獲得再次使用 CPU 的機會，則作業系統會將程序 P1 改變成何種狀態？",
   "o": [
    "Ready state",
    "Running state",
    "Waiting state",
    "Finished state"
   ],
   "a": 0
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "假設有三個行程，其完成工作需要的時間分別為 30、15 和 18 單位時間。若使用最短工作優先排班法（SJF），則平均等待時間為多少單位？",
   "o": [
    "11",
    "16",
    "21",
    "25"
   ],
   "a": 1
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "關於巨型開放式線上課程（Massive Open Online Courses，簡稱 MOOCs）的敘述，下列何者錯誤？",
   "o": [
    "MOOCs 也採用線上教學的模式",
    "MOOCs 所提供的教材就是多媒體的數位教材",
    "不管選修國內或是國外的 MOOCs 都是免費",
    "不少 MOOCs 可以選修學分"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "下列何者是關聯式資料庫中，常見的二元運算子（binary operator），其運作需要二個關聯（relation）表？",
   "o": [
    "difference",
    "select",
    "update",
    "project"
   ],
   "a": 0
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "有關 DBMS 是指：",
   "o": [
    "資料庫",
    "資料庫管理系統",
    "資料庫管理師",
    "管理資訊系統"
   ],
   "a": 1
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列那一個結構，採取空間換取時間的策略，藉以提昇在該結構中搜尋資料、新增、刪除的時間複雜度？",
   "o": [
    "二元搜尋樹（Binary Search Tree）",
    "紅黑樹（Red-Black Tree）",
    "有序鏈結串列（Sorted Linked List）",
    "雜湊表（Hash Table）"
   ],
   "a": 3
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "在空的佇列（Queue）中依序插入（Enqueue）1, 9, 7, 2, 5 和 10 等數字，接著執行三次刪除（Dequeue），最後插入 15。完成上述運算後，該佇列的前端（Front）元素為何？",
   "o": [
    "1",
    "2",
    "7",
    "15"
   ],
   "a": 1
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "以中序式（Infix）表示的算術運算式 A–(B*C)+D，轉換成後序式（Postfix）的結果是：",
   "o": [
    "ABCD*–+",
    "BC *A–D+",
    "D+A–BC*",
    "ABC *–D+"
   ],
   "a": 3
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "若以廣度優先拜訪（Breadth-first traversal）走訪此樹，拜訪順序應為下列何者？",
   "o": [
    "abidkchef",
    "bacdeikhf",
    "bacdikehf",
    "aikdhfecb"
   ],
   "a": 1,
   "fig": "img/q/113140_514_1904_17.webp"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "關於二元樹（Binary tree）、完整二元樹（Complete binary tree）、完滿二元樹（Full binary tree）的敘述，下列何者正確？",
   "o": [
    "每棵完整二元樹也都是完滿二元樹",
    "每棵完滿二元樹也都是完整二元樹",
    "一棵二元樹不可能同時是完整二元樹且是完滿二元樹",
    "每棵二元樹是完整二元樹、或是完滿二元樹"
   ],
   "a": 1
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "10 個城市之間彼此的距離如下圖所示，若您預計從 a 城市出發前往 z 城市，最短的路線長度為多少？",
   "o": [
    "14",
    "15",
    "16",
    "17"
   ],
   "a": 1,
   "fig": "img/q/113140_514_1904_19.webp"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "以快速排序法（Quick Sort）與堆積排序法（Heap Sort）來排序 n 筆資料，其最壞狀況（Worst case）的時間複雜度為：",
   "o": [
    "前者：O(n²)，後者：O(n log n)",
    "前者：O(n log n)，後者：O(n²)",
    "兩者均是 O(n log n)",
    "兩者均是：O(n²)"
   ],
   "a": 0
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "當輸入到陣列的資料，本身就已排序好或幾乎排序好，至多只有 1 或 2 個資料次序不正確。以一般實作言，採用那種排序法效率較佳？",
   "o": [
    "快速排序（Quick Sort）",
    "堆積排序（Heap Sort）",
    "合併排序（Merge Sort）",
    "插入排序（Insertion Sort）"
   ],
   "a": 3
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "關於搜尋的敘述，下列何者錯誤？",
   "o": [
    "二元搜尋（Binary search）可應用於已排序的資料",
    "循序搜尋（Sequential search）可應用於已排序的資料",
    "二元搜尋可應用於未排序的資料",
    "循序搜尋可應用於未排序的資料"
   ],
   "a": 2
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "假設我們利用 BNF（Backus-Naur Form）定義一個程式的語法（grammar）如下：\n<statement> → <id> := <integer>\n<id> → ＿＿＿ x|y\n<integer> → 0 | 1| 2\n此語法<statement>會產生下列那個語句（sentence）？",
   "o": [
    "x=2",
    "x := 3",
    "y := 1",
    "y→ 0"
   ],
   "a": 2
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列何者最能描述陣列（array）的特性？",
   "o": [
    "顯示階層（hierarchical）行為的一種資料結構",
    "適於儲存相似型態物件的一種容器（container）",
    "陣列一旦初始化就不可變（immutable）",
    "節省記憶體空間的一種資料結構"
   ],
   "a": 1
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，產生的輸出為何？\n#include <stdio.h>\nint f(int n) {\n   if ( n == 1 || n == 2 ) {\n    return 10;\n }\n else {\n    return f(n-1) * f(n-2);\n }\n}\nint main(){\n  printf (\"%d\\n\", f(5) );\n  return 0;\n}",
   "o": [
    "1000",
    "10",
    "100000",
    "50000"
   ],
   "a": 2
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "針對下列 C 遞迴函式：\nint fn(int a, int b)\n{ int c;\n  if (b==0)\n   return 1;\n  else\n  if (b%2==0)\n   {\n    c=fn(a, b/2);\n    return c*c;\n   }\n  else\n   return a*fn(a, b-1);\n}\n若以下列方式呼叫，將產生何種輸出？\nprintf(\"%d\", fn(10, 5))",
   "o": [
    "2",
    "15",
    "50",
    "100000"
   ],
   "a": 3
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "關於 C 語言中的 int（整數）型態資料，下列指令何者錯誤？\nint i;",
   "o": [
    "i='A';",
    "i=0b10000001;",
    "i=0101;",
    "i=0x41;"
   ],
   "a": 1
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "考慮下列 C 語言結構變數（Structure variable）的宣告：\nstruct customer {\n  int number;\n  char name[20];\n  int age;\n  char sex;\n};\nstruct customer John;\n下列何者不是讀取一個 struct customer 欄位（Attribute）的位址（Address）？",
   "o": [
    "&John.number",
    "John.name",
    "John&age",
    "&John.sex"
   ],
   "a": 2
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "下列所定義的 C 語言結構變數：\ntypedef struct {\n             enum{A, B}kind;\n             union{int i; short s;}u;\n            }Number;\nNumber a;\na.kind = A;\na.u.i = 2;\n執行以下的 printf 指令，將會產生何種輸出？\nprintf(\"%d %hd\", a.kind, a.u.s);",
   "o": [
    "0　0",
    "0　2",
    "1　0",
    "1　2"
   ],
   "a": 1
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "假設一個文字檔案共有 3600 個字元，且檔案指標 fptr 指在該檔的第 400 個字元的位置。下列何種 C語言的程式片段執行後，feof(fptr)的值為 0？",
   "o": [
    "fread(buffer, 1, 3600, fptr);",
    "fseek(fptr, 3200, SEEK_CUR); fgetc(fptr);",
    "fseek(fptr, 3200, SEEK_SET); fgetc(fptr);",
    "while(!feof(fptr)); getc(fptr);"
   ],
   "a": 2
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言撰寫之程式，產生之輸出結果為何？\n#include <stdio.h>\nvoid subA(void);\nint a = 0, b = 4;\nint main() {\n  printf(\"a = %d, b = %d, \", a, b);\n  subA();\n  printf(\"a = %d, b = %d\", a, b);\n  return 0;\n}\nvoid subA() {\n  int a;\n  a = 2;\n  b = b + 1;\n  printf(\"a = %d, b = %d, \", a, b);\n}",
   "o": [
    "a=4, b=4, a=2, b=5, a=0, b=5",
    "a=0, b=4, a=2, b=5, a=2, b=5",
    "a=0, b=4, a=2, b=5, a=0, b=4",
    "a=0, b=4, a=2, b=5, a=0, b=5"
   ],
   "a": 3
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "在下列 Java 程式中的兩個 method 方法運用到物件導向程式設計中的何種概念？\nclass Test {\n   public int method(int a) { return a*a; }\n}\nclass Test2 extends Test {\n   public int method(int a) { return a*a*a; }\n}",
   "o": [
    "多載（Overloading）",
    "重載（Overriding）",
    "抽象化（Abstraction）",
    "封裝（Encapsulation）"
   ],
   "a": 1
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "UDP 協定對應到 OSI 所定義之網路模型的那一層？",
   "o": [
    "Data Link Layer",
    "Network Layer",
    "Transport Layer",
    "Session Layer"
   ],
   "a": 2
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "有關區域網路使用 1000 Base Tx 乙太網路，其中 1000 代表的意義：",
   "o": [
    "佈線最長 1000 m",
    "佈線最長 1000 Tm",
    "1000 Kbps",
    "1000 Mbps"
   ],
   "a": 3
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "封包經過下列何種網路設備後，可能會使得封包的接收端無法看到傳送端原本的 IP 位址？",
   "o": [
    "路由器（Router）",
    "網路位址轉換器（Network Address Translation）",
    "集線器（Hub）",
    "中繼器（Repeater）"
   ],
   "a": 1
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "當一台電腦剛開機後欲瀏覽網頁，最有可能先送出下列何種協定的封包？",
   "o": [
    "HTTP（Hyper Text Transfer Protocol）",
    "ARP（Address Resolution Protocol）",
    "DNS（Domain Name System）",
    "ICMP（Internet Control Message Protocol）"
   ],
   "a": 1
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "下列何種無線通訊協定的傳輸距離最短？",
   "o": [
    "NFC",
    "Bluetooth",
    "Wi-Fi",
    "4G"
   ],
   "a": 0
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "透過網頁快取（Web Cache）的方式，儲存最近被請求的網頁物件的副本，以降低用戶請求網頁回應的時間，這樣的網頁服務設施稱為：",
   "o": [
    "FTP 伺服器",
    "Proxy 伺服器",
    "DHCP 伺服器",
    "Command and Control（C&C）伺服器"
   ],
   "a": 1
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "IPv6 是為了解決目前 IPv4 網際網路地址不足的問題而提出的新一代網際網路定址系統，一個 IPv6 的位址長度有幾個位元？",
   "o": [
    "32",
    "48",
    "64",
    "128"
   ],
   "a": 3
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "當發現某公司產品有資安漏洞時，下列何者為負責任的披露方式（Responsible disclosure）？",
   "o": [
    "將漏洞資訊賣給出價最高的人",
    "先將漏洞資訊公開披露在網路，再通知這家公司",
    "先通知這家公司，在漏洞修復之前，不隨意披露詳細漏洞資訊",
    "利用此漏洞進一步取得這家公司的機密文件，藉此訓練這家公司的資安意識"
   ],
   "a": 2
  }
 ]
};
