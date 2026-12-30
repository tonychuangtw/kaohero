/* 105 年　四等　計算機概要（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-105-1-dipb012'] = {
 "id": "dip-105-1-dipb012",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 105,
 "nth": 1,
 "code": "105140",
 "subj": "dipb012",
 "title": "105 年　四等　計算機概要",
 "subjName": "計算機概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "在 I/O 控制技術中，下列何者的程式執行時 CPU 會逐筆等待 I/O 設備處理完成？",
   "o": [
    "programmed I/O",
    "interrupt-driven I/O",
    "isolated I/O",
    "DMA"
   ],
   "a": 0
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "若解析度為 300 DPI（dots per inch），則一張 4 × 6 吋的影像總共有多少個像素（pixels）？",
   "o": [
    "7,200 個",
    "540,000 個",
    "2,160,000 個",
    "6,480,000 個"
   ],
   "a": 2
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "有關關聯式資料庫（relational database）系統中查詢最佳化（query optimization）的敘述，下列何者錯誤？",
   "o": [
    "查詢最佳化是系統分析使用者輸入的 SQL 查詢句，找出最有效率的執行策略",
    "查詢最佳化是使用者根據經驗，輸入最有效率的 SQL 查詢句",
    "估算一個查詢句的成本花費（cost）與系統維護的表格之大小有關",
    "查詢中若有包含連結運算（JOIN operation），因必須處理兩個表格，所以通常比選擇運算（SELECT operation）還要費時"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列對主鍵（primary key）及外來鍵（foreign key）的敘述何者錯誤？",
   "o": [
    "一個資料表中只可以有一個主鍵，但可以有多個外來鍵",
    "主鍵和外來鍵可用來維護「資料表內容」的正確性",
    "主鍵和外來鍵皆不可為虛值（null）",
    "一個資料表的外來鍵指向另一資料表的主鍵"
   ],
   "a": 2
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "以計算機進行數值運算，假設運算過程中皆不產生溢位（overflow），則下列敘述中，何者正確？",
   "o": [
    "變數 A、B、C 皆為浮點數（floating point）則（A + B）+ C = A +（B + C）",
    "變數 A 與 B 皆為無號整數（unsigned integer）則（A > > B）< < B = A（註：>>代表右移位；<<代表左移位）",
    "變數 A 與 B 皆為浮點數則 A + 2 * B =（A + B）+ B",
    "變數 A、B、C 皆為有號整數則（A + B）+ C = A +（B + C）"
   ],
   "a": 3
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "在 I/O 控制技術中，下列何者為當 I/O 設備完成每筆資料的傳輸時，會發出訊息通知 CPU 以免 CPU等待 I/O 期間無法處理其他工作？",
   "o": [
    "programmed I/O",
    "interrupt-driven I/O",
    "isolated I/O",
    "DMA"
   ],
   "a": 1
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "計算機系統中快取記憶體（cache memory）的設計可以增快計算機系統的速度，是因為：",
   "o": [
    "快取記憶體的目的是可以加快 CPU 內 pipeline 的執行速度",
    "快取記憶體的目的是利用程式的平行性（parallelism）",
    "快取記憶體的目的是利用程式的區域性（locality）",
    "快取記憶體的目的是讓 CPU 同時抓取數個指令來執行"
   ],
   "a": 2
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列何者是布林函數（Boolean function）F(A,B,C,D) = Σm(0, 2, 8, 10, 11, 15)的最簡式？",
   "o": [
    "F(A,B,C,D) = ABD + CD",
    "F(A,B,C,D) = AB + ACD",
    "F(A,B,C,D) = ABC + BC",
    "F(A,B,C,D) = ACD +B'D'"
   ],
   "a": 3
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "下圖是某種組合電路的符號表示法及其功能表。下列何者是該組合電路的名稱？",
   "o": [
    "Decoder",
    "Encoder",
    "Demultiplexer",
    "Multiplexer"
   ],
   "a": 3,
   "fig": "img/q/105140_614_1704_9.webp"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "某處理器以八位元（bit）加法器（adder）進行運算。下列運算中，何者將產生進位旗標（carry flag）？",
   "o": [
    "32 + 48",
    "132 + 151",
    "25 + 23",
    "137 + 26"
   ],
   "a": 1
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "試問下列有關可程式化邏輯陣列（Programmable Logic Array, PLA）的敘述何者正確？",
   "o": [
    "及陣列（AND array）可以程式化，但或陣列（OR array）不可以程式化",
    "或陣列（OR array）可以程式化，但及陣列（AND array）不可以程式化",
    "及陣列（AND array）與或陣列（OR array）兩者均可以程式化",
    "及陣列（AND array）與或陣列（OR array）兩者均不可以程式化"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "一個磁碟的磁柱（cylinder）由內往外編號，目前磁頭正位於編號為 50 的磁柱，且正朝著磁柱編號 0的方向移動。若有一檔案其內容分布的磁柱編號依序為 75、150、30、100、20，請比較 FCFS（first come, first served）、LOOK、SCAN（亦稱 elevator）三種磁碟排程（disk scheduling）演算法讀取該檔案時磁頭所需移動的總距離：",
   "o": [
    "FCFS > LOOK > SCAN",
    "FCFS > SCAN > LOOK",
    "SCAN > FCFS > LOOK",
    "LOOK > FCFS > SCAN"
   ],
   "a": 1
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "假設電腦中有五個程序A、B、C、D、E 等待執行，它們的執行時間分別是 5、4、3、2、1 分鐘，如果該電腦以最短工作優先（shortest-job-first）的順序執行，請問該五個程序的平均回轉時間（turnaround time）為幾分鐘？",
   "o": [
    "5 分鐘",
    "7 分鐘",
    "9 分鐘",
    "11 分鐘"
   ],
   "a": 1
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列何項 I/O 傳輸介面是屬於並列式（parallel）資料傳輸模式？",
   "o": [
    "SCSI Bus",
    "USB",
    "RS232",
    "Bluetooth"
   ],
   "a": 0
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "對一個數值序列 8 4 5 2 3 6 1 7（假設各數值均為一位數）施行排序演算法 A 由小到大排序。若該演算法執行之過程中，此數列會依序調整成為 8 4 5 2 3 1 6 7、8 4 5 2 1 3 6 7、8 4 5 1 2 3 6 7、8 4 1 5 2 36 7、8 1 4 5 2 3 6 7、1 8 4 5 2 3 6 7…，則可推知此演算法 A 為何種排序法？",
   "o": [
    "選擇排序法（selection sort）",
    "氣泡排序法（bubble sort）",
    "插入排序法（insertion sort）",
    "合併排序法（merge sort）"
   ],
   "a": 1
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "考慮堆疊（stack）的操作方式，「用鏈結串列（linked list）實作堆疊」比「用陣列（array）實作堆疊」有何優點？",
   "o": [
    "鏈結串列較適合從堆疊中刪除任一資料",
    "鏈結串列較適合從堆疊中任一位置插入新的資料",
    "在取出（pop）資料時，鏈結串列所需的時間複雜度較低",
    "在推入（push）資料時，鏈結串列比較不需擔心滿溢（overflow）問題"
   ],
   "a": 3
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "一最小堆積（min-heap）儲存有 n 個關鍵值（keys），其取出最小關鍵值（extract-min）及插入（insert）一個關鍵值之最差時間複雜度分別為何？",
   "o": [
    "extract-min：Θ（1），insert：Θ（n）",
    "extract-min：Θ（1），insert：Θ（log n）",
    "extract-min：Θ（log n），insert：Θ（log n）",
    "extract-min：Θ（log n），insert：Θ（n）"
   ],
   "a": 2
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "下列何者可能是在二元搜尋樹中從樹根至某樹葉節點的尋訪過程？",
   "o": [
    "4 → 90 → 82 → 80 → 75 → 73 → 76 → 74 → 78 → 77",
    "4 → 95 → 80 → 20 → 25 → 70 → 50 → 55 → 60 → 59",
    "10 → 20 → 30 → 60 → 55 → 35 → 40 → 45 → 47 → 58",
    "100 → 2 → 90 → 70 → 30 → 60 → 65 → 55 → 58 → 57"
   ],
   "a": 1
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "下圖之邊長（edge length）均為不一樣的整數，邊上之數字表示長度。若其最小生成樹（minimum spanning tree）含有連接 b 與 c 的邊(b, c)，則(b, c)之長度最大值為何？",
   "o": [
    "19",
    "25",
    "27",
    "29"
   ],
   "a": 1,
   "fig": "img/q/105140_614_1704_19.webp"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "下列何者可以是下圖的深度優先搜尋（depth-first search）順序？",
   "o": [
    "1234567",
    "1237654",
    "1234576",
    "1472356"
   ],
   "a": 1,
   "fig": "img/q/105140_614_1704_20.webp"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "對下圖用深度優先搜尋（depth first search）從端點（vertex）v0 開始訪問，則可能的訪問順序為何？",
   "o": [
    "v0, v1, v2, v3, v4, v5, v6, v7",
    "v0, v7, v3, v4, v5, v6, v1, v2",
    "v0, v1, v3, v7, v4, v2, v5, v6",
    "v0, v1, v3, v7, v4, v5, v2, v6"
   ],
   "a": 3,
   "fig": "img/q/105140_614_1704_21.webp"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "某雜湊表（hash table）有 13 個空格，編號為 0 到 12。假設雜湊函數（hash function）為 h(k) = k mod 13，且此雜湊表使用平方探測法（quadratic probing，公式為 h(k,i) = (h(k) + i²) mod 13）處理碰撞（collision）。依此方法，若將 28、30、41、23、47、54、17 等 7 個數字依序存入後，則此時編號 5 的空格所存之數字為何？",
   "o": [
    "17",
    "30",
    "54",
    "沒有數字"
   ],
   "a": 0
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，輸出的數字為何？\n#include <stdio.h>\nint main(void)\n{\n  int b[] = { 10, 20, 30, 40 };\n  int *bPtr = b+2;\n  printf( \"%d \", *(bPtr+1)+2 );\n  return 0;\n}",
   "o": [
    "42",
    "33",
    "32",
    "15"
   ],
   "a": 0
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列的 Java 語言程式執行後輸出為何？\nimport java.lang.*;\nclass A\n{\n public int fun(){ return 1; }\n}\nclass B extends A\n{\n public int fun(){ return 2; }\n}\nclass C extends A\n{\n public int fun(){ return 3; }\n}\nclass test\n{\n public static void main (string[] argv)\n {\n  A[] a={new A(), new B(), new C()};\n  int x=0;\n  for(int i=0;i<a.length;i++)\n   x+=a[i].fun();\n  System.out.println(x);\n }\n}",
   "o": [
    "3",
    "5",
    "6",
    "9"
   ],
   "a": 2
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "下列 C 程式片段執行完畢後，變數 cnt 的值應為多少？cnt=0;\nfor(X=1;X<=3;X++){\n  for(Y=X;Y<=3;Y++){\n    cnt=cnt+Y;\n  }\n}",
   "o": [
    "14",
    "16",
    "18",
    "21"
   ],
   "a": 0
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式後，產生的輸出為何？\n#include <stdio.h>\nint f(int a){\n  int i,t;\n  t=0;\n  for(i=0; i<a; i++){\n    t+=a;\n  }\n  return t;\n}\nmain(){\n  int x=5, y=0;\n  y=f(x);\n  printf(\"%d, %d\\n\", x,y);\n}",
   "o": [
    "5, 0",
    "5, 5",
    "5, 25",
    "25, 25"
   ],
   "a": 2
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "下述 C 程式執行後將會輸出：\n#include <stdio.h>\nvoid main(void)\n{\n floast x=1.5,e=1.0,x_p=1.0;\n int i,n=2,f=1;\n for(i=1;i<=n;i++){\n    f*=i;\n    x_p*=x;\n    e+=x_p/f;\n  }\n printf(\"%f\",e);\n}",
   "o": [
    "3.625000",
    "4.481686",
    "2.500000",
    "1.000000"
   ],
   "a": 0
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後的輸出為何？\n#include <stdio.h>\nint main(){\n  int a=8,b=6;\n  if(a<0||b<0){\n    a++;\n    b++;\n  }\n  else{\n    a--;\n    b--;\n  }\n  printf(\"a=%d;b=%d\",a,b);\n}",
   "o": [
    "a=7;b=5",
    "a=9;b=6",
    "a=9;b=7",
    "a=8;b=6"
   ],
   "a": 0
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "下列的 Java 語言程式執行後輸出為何？\nimport java.lang.*;\nclass test\n{\n public static void main(String[] argv)\n {\n  int x=0;\n  String s1=\"Hello\";\n  String s2=\"Hello\";\n  String s3=new String(\"Hello\");\n  String s4=new String(\"Hello\");\n  if(s1==s2)x++;\n  if(s1==s3)x++;\n  if(s3==s4)x++;\n  System.out.println(x);\n }\n}",
   "o": [
    "0",
    "1",
    "2",
    "3"
   ],
   "a": 1
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "在下列的 C++程式中，class A 不能稱為 class B 的何者？\n#include <iostream>\n#include <string>\nusing namespace std;\nclass A\n{\n};\nclass B:A\n{\n};\nint main()\n{\n}",
   "o": [
    "base class",
    "parent class",
    "superclass",
    "derived class"
   ],
   "a": 3
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "下列何者是 T 型正反器（T flip-flop）的特徵方程式（characteristic equation）？",
   "o": [
    "Q(t + l) = T",
    "Q(t + 1) = TQ’ + T’Q",
    "Q(t + l) = T + Q",
    "Q(t + 1) = TQ + T’Q’"
   ],
   "a": 1
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "要防止網路上連線的使用者過多，導致資料的傳輸量超過網路負荷時，可使用下列何種方法處理？",
   "o": [
    "多工（multiplexing）",
    "錯誤控制（error control）",
    "壅塞管制（congestion control）",
    "切割與組裝（segmentation & reassembly）"
   ],
   "a": 2
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "路由器選擇資料封包行進路徑的方法稱之為：",
   "o": [
    "繞徑演算法（routing algorithm）",
    "交換演算法（swapping algorithm）",
    "流量控制演算法（flow-control algorithm）",
    "滑動視窗演算法（sliding-window algorithm）"
   ],
   "a": 0
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "在網際網路的資料傳輸技術中，其封包的資料結構中用以標示資料來源與目的地者為下列何者？",
   "o": [
    "負載（payload）",
    "標頭（header）",
    "旗標（flag）",
    "標籤（tag）"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "某公司註冊申請 C 類別（使用前 24 位元於網路編號）IPv4 網址，則該公司可使用的網址共為若干？",
   "o": [
    "2⁸",
    "2¹⁶",
    "2²⁴",
    "2³²"
   ],
   "a": 0
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "下列有關 802.11 無線網路架構與運作的敘述何者錯誤？",
   "o": [
    "PCF（Point Coordination Function）是一種不會產生競爭的傳輸模式",
    "DCF（Distributed Coordination Function）是一種會產生競爭的傳輸模式",
    "先進行載波感測（carrier sense），再進行碰撞偵測，都沒問題就可以傳送資料",
    "每次傳送訊框（frame）前都一定要先等待一個訊框間隔時間（IFS, Inter-Frame Space）"
   ],
   "a": 2
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "欲傳送的原始資訊，分切成一個個大小固定的資料區塊並加以註記後，送進網路連線中；每個資料區塊可能走不同的路徑，最後到了目的地，再將所有的資料區塊組裝回原始的訊息。此種資料傳輸方法稱之為：",
   "o": [
    "路徑交換",
    "封包交換",
    "資料交換",
    "線路交換"
   ],
   "a": 1
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列有關 UNIX 作業系統中所稱的殭屍程序（zombie process）之敘述何者錯誤？",
   "o": [
    "殭屍程序永遠不會被排入中央處理器執行",
    "殭屍程序的識別碼（id）不會儲存於程序表（process table）中",
    "殭屍程序可能導致無法產生新程序",
    "殭屍程序曾開啟的檔案會被關閉"
   ],
   "a": 1
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "偽造大量 ping 指令封包向網路廣播出去，並要求回傳結果到某特定主機 A，是對主機 A 發動何種攻擊？",
   "o": [
    "病毒攻擊",
    "蠕蟲攻擊",
    "特洛伊木馬攻擊",
    "阻斷式攻擊"
   ],
   "a": 3
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "下列何者常被用來提升全球資訊網伺服器（Web server）回應網頁需求的效率？",
   "o": [
    "快取（cache）",
    "小型文字檔案（cookie）",
    "快速應用軟體發展工具（rapid application development tool，簡稱 RAD tool）",
    "超文件標示語言（HTML）"
   ],
   "a": 0
  }
 ]
};
