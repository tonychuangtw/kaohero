/* 113 年　四等　計算機概要（身障・電子工程組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-113-1-cusb025'] = {
 "id": "cus-113-1-cusb025",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 113,
 "nth": 1,
 "code": "113040",
 "subj": "cusb025",
 "title": "113 年　四等　計算機概要（身障・電子工程組）",
 "subjName": "計算機概要（身障・電子工程組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "關於 VLIW（Very Long Instruction Word）處理器的敘述，下列何者錯誤？",
   "o": [
    "其設計策略是要開發指令階層平行度（instruction level parallelism），每個時脈週期可同時執行多個運算（operation）",
    "可透過 software pipelining 編譯技術增加迴圈（loop）程式的執行效率",
    "具備硬體機制偵測運算間的資料相依性，並於程式執行時自動發掘可平行執行的運算",
    "可透過 trace scheduling 編譯器指令排程技術提高程式執行效率"
   ],
   "a": 2
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "在程式執行過程中，CPU 須至各不同的記憶元件抓取資料。在下列記憶元件中，何者抓取一筆資料所需的時間最長？",
   "o": [
    "CPU 內部的暫存器",
    "CPU 晶片上的快取（cache）記憶體",
    "主機板上的主記憶體（由 DRAM 構成）",
    "位於硬式磁碟機上的 swap space"
   ],
   "a": 3
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "假設下列 4 個數字都是以 4 位元的二補數（2’s complement）表示，何者數值最大？",
   "o": [
    "0100",
    "0111",
    "1000",
    "1111"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "將十進位數字 35 以三進位表示，下列何者正確？",
   "o": [
    "(2110)₃",
    "(1201)₃",
    "(2012)₃",
    "(1022)₃"
   ],
   "a": 3
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "下列常見的位元組個數單位如 GB、MB、KB、TB，從少到多排列的順序為何？",
   "o": [
    "GB、MB、KB、TB",
    "KB、GB、MB、TB",
    "MB、GB、KB、TB",
    "KB、MB、GB、TB"
   ],
   "a": 3
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "關於 AVL 樹的敘述，下列何者錯誤？",
   "o": [
    "AVL 樹是一種二元搜尋樹",
    "在 AVL 樹中，任一節點的兩棵子樹的最大高度差為 1",
    "在一有 n 個節點的 AVL 樹中插入或刪除一個節點資料，平均複雜度為O(1)",
    "AVL 樹可用來進行排序"
   ],
   "a": 2
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "將布林運算式（F=A'BC'+ABC'+ABC）做邏輯化簡可得：",
   "o": [
    "F= BC' + AB",
    "F= B'C + A'B",
    "F= A'C + AB'",
    "F= AC' + AB"
   ],
   "a": 0
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "同一台電腦上的兩個程序（Process），可利用下列何種技術，透過記憶體共用來溝通？",
   "o": [
    "記憶體映對式輸出入（Memory-Mapped I/O）",
    "記憶體映對式檔案（Memory-Mapped Files）",
    "動態連結（Dynamic Linking）",
    "動態載入（Dynamic Loading）"
   ],
   "a": 1
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "DVD（Digital versatile disk）系列儲存裝置的存取速度若為 16×，則其每秒可存取的資料量，最接近下列何者？",
   "o": [
    "1 MB",
    "2 MB",
    "16 MB",
    "21 MB"
   ],
   "a": 3
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是死結（deadlock）出現的必要條件？",
   "o": [
    "循環等待（circular waiting）",
    "允許搶佔（preemption）",
    "互相排斥（mutual exclusion）",
    "資源持有（resource holding）"
   ],
   "a": 1
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "假設原始資料是 <BBBBBCCCCCCCCAAAAAA> ，編碼後的資料是<B,5,C,8,A,6>，則此編碼方式是採用下列何種方法？",
   "o": [
    "Huffman coding",
    "JPEG encoding",
    "Run-length encoding",
    "Lempel Ziv（LZ）encoding"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "在 TCP/IP 協定堆疊中，最上層為應用層，最下層為實體層。中間三層從上至下，依序為下列何者？",
   "o": [
    "網路層、傳輸層、連結層",
    "傳輸層、網路層、連結層",
    "連結層、網路層、傳輸層",
    "連結層、傳輸層、網路層"
   ],
   "a": 1
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "若一維陣列 A 包含 400 個元素，且已知 A[150] 和 A[250] 的記憶體位置分別為 9200 和 10400，存放陣列 A 共需要多大的記憶體空間？",
   "o": [
    "600 個位元組",
    "715 個位元組",
    "4800 個位元組",
    "5720 個位元組"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "若執行下列 C 語言程式，所建立的二元樹為下列何者？ #include<stdio.h> #include<stdlib.h> struct node {",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "a": 2,
   "fig": "img/q/113040_413_1412_14.webp",
   "needfig": true
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "下列那項不是佇列（Queue）資料結構固有特性的應用？",
   "o": [
    "樹狀結構的廣度優先拜訪（Breadth-first traversal）",
    "作業系統的工作排程（Job scheduling）問題",
    "函數呼叫與返回（Function call and return）",
    "列印多工緩衝處理器（Print spooler）"
   ],
   "a": 2
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "一個二元樹中，若其分支度（Degree）為 2 的節點共有 n 個，則此二元樹的樹葉（Leaf）節點個數，為下列何者？",
   "o": [
    "n-1",
    "n",
    "n+1",
    "2n"
   ],
   "a": 2
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "某二元搜尋樹（Binary Search Tree）內存有一些數目，且任一節點所含的值大於等於其左子樹所含的值。有關此二元搜尋樹的敘述，下列何者錯誤？",
   "o": [
    "依照「左子樹（Left subtree）—根（Root）—右子樹（Right subtree）」的順序走動（Traverse），可將這些數目排序",
    "這些數目中，最大的數目存於最右邊的節點（Rightmost node）",
    "刪除含有某數值的一個節點後，再插入含有該數值的一個節點，所得的二元搜尋樹與原來相同",
    "如果根節點沒有左子樹，則存於根中的數目是最小的數目"
   ],
   "a": 2
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "下圖所示為連接 a 到 g 共 7 個觀光景點的快速道路分布圖。若小明想請你幫忙規劃行車路線，讓他能從某一個景點出發，並瀏覽到每一個路段的景色，但每個路段只想走一次，以免欣賞到重複的景色。下列何者應為提供給小明的資訊？",
   "o": [
    "不可能規劃出滿足小明要求的路線",
    "從任一個景點出發皆可以規劃出滿足小明要求的路線",
    "可以規劃出從 a 出發，行經每個路段一次，並回到 a 作為終點的路線",
    "可以規劃出從 a 出發，行經每個路段一次，但終點不是 a 的路線"
   ],
   "a": 3,
   "fig": "img/q/113040_413_1412_18.webp"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "有關十進位的-13 在 6 位元二補數，如何表示？",
   "o": [
    "110110",
    "110101",
    "110011",
    "101100"
   ],
   "a": 2
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "十進位 (73.375)₁₀ 相當於二進位：",
   "o": [
    "1001001.0101",
    "1001001.011",
    "101001.0101",
    "101001.011"
   ],
   "a": 1
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "若針對一串數字 2, 6, 4, 1, 3, 5 進行排序，且排序過程的 5 個回合如下：第一回合：1, 2, 6, 4, 3, 5\n第二回合：1, 2, 3, 6, 4, 5\n第三回合：1, 2, 3, 4, 6, 5\n第四回合：1, 2, 3, 4, 5, 6\n第五回合：1, 2, 3, 4, 5, 6\n上述排序採用的是何種演算法？",
   "o": [
    "合併排序演算法（Merge sort algorithm）",
    "泡沫排序演算法（Bubble sort algorithm）",
    "插入排序演算法（Insertion sort algorithm）",
    "選擇排序演算法（Selection sort algorithm）"
   ],
   "a": 1
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "使用循序搜尋法（Sequential Search），當要尋找的目標資料是何種情況時，會發生最壞的情況（Worst case）？",
   "o": [
    "要尋找的資料是陣列的中間元素",
    "要尋找的資料不存在於陣列",
    "要尋找的資料是陣列的最後元素",
    "要尋找的資料是陣列的最後元素或不存在於陣列"
   ],
   "a": 3
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "int i;\nshort s;\ni = s = 65536;\nprintf(\"%d %d\", i, s);\n上述 C 指令的輸出為何？",
   "o": [
    "00",
    "65536 0",
    "65536 65536",
    "0 65536"
   ],
   "a": 0,
   "fig": "img/q/113040_413_1412_23.webp"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "int a[10]={0, 1, 2, 3, 4, 5, 6, 7, 8, 9};\nint *p=a;\nfor (; p < &a[10]; p++)\n    printf(\"%d, \",*p++);\n上述 C 指令的輸出為何？",
   "o": [
    "0, 1, 2, 3, 4, 5, 6, 7, 8, 9,",
    "0, 2, 4, 6, 8,",
    "1, 3, 5, 7, 9,",
    "1, 2, 3, 4, 5, 6, 7, 8, 9,10,"
   ],
   "a": 1,
   "fig": "img/q/113040_413_1412_24.webp"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "假設 C 語言的陣列變數（Array variables）int a[5][6] 中 a 的位址（Address）為 0X62FDA0，下列何者不是 a[3][2] 的位址？",
   "o": [
    "*a+20",
    "a[2]+8",
    "*(a+2)+3",
    "&a[4][1]-5"
   ],
   "a": 2
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "執行下列 Python 程式，並輸入“love”字串，輸出結果為何？item = input()\nYes = 0\nNo = 0\nsentence = ['I', 'love', 'Computer', 'love', 'Piano']\nfor i in sentence:\n    if (i == item):\n        Yes = Yes+1\n     else:\n        No = No+1\nprint(Yes, \":\", No)",
   "o": [
    "1:3",
    "2:3",
    "2:4",
    "2:5"
   ],
   "a": 1
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "下列 C 語言程式片段執行後，變數 x 的值為何？\nint x=0;\nchar s='x';\nswitch (s) {\n     case 'a': x += 1;\n     case 'b': x += 3;\n     case 'c': x += 5;\n    default: x += 3;\n}",
   "o": [
    "0",
    "1",
    "3",
    "5"
   ],
   "a": 2,
   "fig": "img/q/113040_413_1412_27.webp"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "下列 C 迴圈指令執行的結果為何？\nint i=12345,cnt=0;\ndo{\n    i/=10;\n     cnt++;\n}while (i);\nprintf(\"%d\",cnt);",
   "o": [
    "5",
    "4",
    "3",
    "2"
   ],
   "a": 0,
   "fig": "img/q/113040_413_1412_28.webp"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "給定下列 C 函式：\nint f(const int b[],int p){\nif (p==1)\n    return b[0];\nelse\n    return b[p-1]*f(b,p-1);\n}\n若在主函式 main()中執行下列指令：\nint a[6]={1,2,3,4,5,6};\nprintf(\"%d\",f(a,5));\n則輸出為何？",
   "o": [
    "6",
    "24",
    "120",
    "720"
   ],
   "a": 2,
   "fig": "img/q/113040_413_1412_29.webp"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "執行下列 Python 程式後，程式的輸出包含下列何者？\ndef bigger(x):\n    return 2*x\nlist = [1, 3, 5]\nfor i in list:\n    print(i, \":\", i*bigger(i))",
   "o": [
    "1:2",
    "3:6",
    "3:9",
    "5:10"
   ],
   "a": 0
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "若執行下列 C++程式語言的指令：「cout << \"She said, \\\"OK!\\\"\";」，其輸出為何？",
   "o": [
    "She said, OK!",
    "She said, \"OK!\"",
    "She said, \\\"OK!\\\"",
    "\"She said, \\\"OK!\\\"\""
   ],
   "a": 1,
   "fig": "img/q/113040_413_1412_31.webp"
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "文件物件模型（Document Object Model, DOM）提供一個文件樹的結構化表示法，並定義讓程式可以存取與改變文件架構、風格和內容的方法，下列那種程式語言，最常用來解析與操作 DOM 文件？",
   "o": [
    "VB",
    "Java",
    "VBScript",
    "JavaScript"
   ],
   "a": 3
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "OSI 參考模型下網路架構層次，與網際網路應用下網路架構層次，差異為何？",
   "o": [
    "無差異",
    "實體層、表現層",
    "資料連結層、網路層",
    "會議層、表現層"
   ],
   "a": 3
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "關於 Media Access Control（MAC）位址，下列何者錯誤？",
   "o": [
    "又稱為實體位址（Physical Address）",
    "同一台裝置的多個網卡會有相同的 MAC 位址",
    "MAC 位址長度為 48 bits",
    "MAC 位址用於資料連結層"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "localhost 主機解析為下列那個 IP 位址？",
   "o": [
    "172.16.0.0",
    "127.0.0.1",
    "192.168.0.1",
    "10.0.1.1"
   ],
   "a": 1
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "關於 ARP（Address Resolution Protocol）協定，下列敘述何者正確？",
   "o": [
    "ARP 請求（Request）封包是屬於網路層的廣播封包",
    "ARP 的主要功能是取得某個 IP 位址相對應的實體位址（MAC Address）",
    "主機所發送的 ARP 請求封包可以透過路由器轉送至其所在區域網路以外的位址",
    "主機裡的 ARP 快取（ARP Cache）資料會自動更新，且絕對是正確無誤的"
   ],
   "a": 1
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "下列何種服務通常使用 443 通訊埠（port）？",
   "o": [
    "HTTP",
    "HTTPS",
    "Telnet",
    "FTP"
   ],
   "a": 1
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "架設在伺服器與使用者間，可以將使用者瀏覽過的網頁資料儲存起來，加快下次相同網頁資料的存取速度，另可以進行安全方面的管理與控制，為下列何者功能？",
   "o": [
    "代理伺服器（Proxy server）",
    "防火牆（Firewall）",
    "DNS",
    "NAT"
   ],
   "a": 0
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "如果在一個 Class B 的網路中，要切出每個子網路有 2048 個 IP 數（包括第一個網路位址與最後一個群播位址），那麼子網路遮罩的 1 位元數量應為下列何者？",
   "o": [
    "19",
    "20",
    "21",
    "22"
   ],
   "a": 2
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "下列何者非防範加密勒索軟體（Ransomware）的方法？",
   "o": [
    "時常備份資料",
    "只存取值得信賴的網站",
    "安裝防毒軟體",
    "關閉作業系統的自動更新，避免安裝到惡意軟體"
   ],
   "a": 3
  }
 ]
};
