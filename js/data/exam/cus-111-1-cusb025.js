/* 111 年　四等　計算機概要（身障・電子工程組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-111-1-cusb025'] = {
 "id": "cus-111-1-cusb025",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 111,
 "nth": 1,
 "code": "111050",
 "subj": "cusb025",
 "title": "111 年　四等　計算機概要（身障・電子工程組）",
 "subjName": "計算機概要（身障・電子工程組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "透過下列那一種機制，可讓記憶體和硬碟之間的大量資料轉移的工作，不需要依賴中央處理器去逐筆處理？",
   "o": [
    "I/O 映射 I/O（I/O-mapped I/O）",
    "記憶體映射 I/O（memory-mapped I/O）",
    "直接記憶體存取（direct memory access）",
    "快取記憶體（cache）"
   ],
   "a": 2
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "某一處理器的指令運算碼（operation code）長度為 7 個位元，該運算碼最多可解碼出幾種不同的指令？",
   "o": [
    "7",
    "28",
    "64",
    "128"
   ],
   "a": 3
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "下列技術，何者可以協助電腦系統實現虛擬記憶體？",
   "o": [
    "管線（Pipeline）",
    "分頁（Paging）",
    "推測執行（Speculative execution）",
    "快取（Caching）"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "將十進制含有小數點的數字 0.625 用二進制表示，答案為：",
   "o": [
    "0.10100",
    "0.11001",
    "0.11010",
    "0.11011"
   ],
   "a": 0
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "將三進位數值(2012)₃ 轉換為九進位數值表示，下列何者正確？",
   "o": [
    "(65)₉",
    "(67)₉",
    "(52)₉",
    "(81)₉"
   ],
   "a": 0
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "若要用同樣數量的位元來描述 100 種不同狀態中的任一狀態，則至少要用多少個位元才足夠？",
   "o": [
    "5",
    "6",
    "7",
    "8"
   ],
   "a": 2
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "下列那一個布林運算式與（F = A xor B）完全等效？",
   "o": [
    "F =（（not A）or B）and（A or（not B））",
    "F = （（not A）and B）or（A and（not B））",
    "F =（A and B）or （（not A）and（not B））",
    "F =（A or B）and（（not A）and（not B））"
   ],
   "a": 1
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "對 10110110 按位元進行 NOT 的運算，結果為下列何者？",
   "o": [
    "00110110",
    "00110111",
    "01001001",
    "01101101"
   ],
   "a": 2
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "有關作業系統中的 Critical section problem，主要是在討論：",
   "o": [
    "CPU job scheduling",
    "Process synchronization",
    "Deadlock prevention",
    "Memory management"
   ],
   "a": 1
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "當一個程序（Process）得到 CPU 控制權後，可以被更高優先權的程序暫時暫停，是下列那一種作業系統的排程策略？",
   "o": [
    "先到先做排程（FCFS）",
    "不可搶先排程（Non-Preemptive Scheduling）",
    "可搶先排程（Preemptive Scheduling）",
    "最短工作先做排程（SJF）"
   ],
   "a": 2
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "某處理器為具有 5 個 stages 的管線式處理器，各管線階級（pipeline stage）分 別 為 instruction fetch (IF), instruction decode (ID), execution (EX), memory (MEM), write back (WB)。各 stage 所需的運算時間分別如下：IF: 2.5 ns\nID: 1.0 ns\nEX: 1.5 ns\nMEM: 4 ns\nWB: 3.0 ns\n則該處理器可執行的最快時脈頻率為何？",
   "o": [
    "1 GHz",
    "0.5 GHz",
    "0.25 GHz",
    "0.10 GHz"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "一般而言，增加管線階級（Pipeline stages）數，可以造成下列何種結果？",
   "o": [
    "處理器時脈頻率的提高",
    "記憶體容量的增加",
    "危障（Hazard）發生機會的減少",
    "效能的降低"
   ],
   "a": 0
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "在 UNIX 系統中，fork()這個系統呼叫的作用為何？",
   "o": [
    "產生子程序（Child process）",
    "開啟檔案（File）",
    "傳送資料給作業系統",
    "接收作業系統所傳遞之資料"
   ],
   "a": 0
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，產生的輸出為何？\n#include<stdio.h>\nmain()\n{\n  int a[] = {3, 0};\n  int b[] = {1, 2, 3, 10};\n  printf(\"%d\", b[1]/a[1]);\n}",
   "o": [
    "0.5",
    "0.333",
    "編譯時出現錯誤",
    "執行時出現錯誤"
   ],
   "a": 3,
   "fig": "img/q/111050_407_1413_14.webp"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "對一個堆疊（Stack）可以執行推入（Push）、彈出（Pop）和清空（Empty）等基本運算。現在接連對一個空堆疊連續執行推入 A、推入 B、清空、推入 C、推入 D、推入 E、彈出，最後執行推入 F。在執行以上運算後，堆疊中共存在多少元素？",
   "o": [
    "2",
    "3",
    "4",
    "5"
   ],
   "a": 1
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "在一個圖（Graph）中進行深度優先搜尋（Depth-first Search），應使用下列那種資料結構設計，可使得搜尋的過程最符合深度優先的順序？",
   "o": [
    "佇列（Queue）",
    "堆積（Heap）",
    "堆疊（Stack）",
    "雜湊表（Hash Table）"
   ],
   "a": 2
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "下列何者是平衡樹（Balanced Tree）？",
   "o": [
    "AVL tree",
    "Binary Search Tree",
    "Huffman Tree",
    "Spanning Tree"
   ],
   "a": 0
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "( A × B + C ) + D × E 之前序式表示法為何？",
   "o": [
    "+ ×+ AB × CDE",
    "×++ × ABCDE",
    "×+ × AB + CDE",
    "++ × ABC × DE"
   ],
   "a": 3
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "Dijkstra 演算法是一很有名的找出最短路徑演算法，根據其方法特性，屬於下列何類演算法？",
   "o": [
    "Dynamic Programming Algorithm",
    "Linear Programming Algorithm",
    "Genetic Algorithm",
    "Deep Learning Algorithm"
   ],
   "a": 0
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "從圖中的節點 a 開始進行廣度優先搜尋（Breadth first search，簡稱 BFS），產生的廣度優先擴張樹（BFS spanning tree）可能為下列何者？",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "needfig": true,
   "fig": "img/q/111050_407_1413_20.webp",
   "a": 1
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "將下列六個整數依下列步驟由小到大排序的演算法為何？\n原始資料 9 8 6 10 9 3\n第一次比序並交換位置後 8 6 9 9 3 10\n第二次比序並交換位置後 6 8 9 3 9 10\n第三次比序並交換位置後 6 8 3 9 9 10\n第四次比序並交換位置後 6 3 8 9 9 10\n第五次比序並交換位置後 3 6 8 9 9 10",
   "o": [
    "合併排序（merge sort）",
    "快速排序（quick sort）",
    "選擇排序（selection sort）",
    "氣泡排序（bubble sort）"
   ],
   "a": 3
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "搜尋未排序的串列，應使用那種搜尋法？",
   "o": [
    "二元搜尋法",
    "插入搜尋法",
    "循序搜尋法",
    "氣泡搜尋法"
   ],
   "a": 2
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "假設要撰寫一個 C 程式來處理學生資料，而每一個學生有兩類資料，第一類為其姓名、型態為字串，第二類為其班級排名、型態為整數，則應該使用 C 語言的何種型態來表示每一筆學生資料最合適？",
   "o": [
    "struct",
    "union",
    "enum",
    "double"
   ],
   "a": 0
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "若是一個高階程式語言支援強型態（strong typing），有關其程式特性的敘述，下列何者錯誤？",
   "o": [
    "一個變數會固定對應到一種型態",
    "一個運算式通常會固定對應到一種型態",
    "編譯器會檢查型態的使用是否一致",
    "比起弱型態的程式執行時間通常較長"
   ],
   "a": 3
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "如下所示之 C 程式，其輸出為下列何者？\n#include<stdio.h>\nint func(int a, int b)\n{\n      int p;\n      if (b == 0) return 1;\n      p = func (a, b / 2);\n      p *= p;\n      return (b % 2) ? a * p : p;\n}\nint main(int argc, char *argv)\n{\n      printf(\"%d\\n\", func(2, 11));\n      return 0;\n}",
   "o": [
    "211",
    "2048",
    "22",
    "121"
   ],
   "a": 1,
   "fig": "img/q/111050_407_1413_25.webp"
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，產生的輸出為何？\n#include<stdio.h>\nint main(){\n  int i;\n  for(i= 0; i < 3; i++){\n    switch(i){\n       case 0: break;\n       case 1: printf(\"one \");\n       case 2: printf(\"two \");\n       case 3: printf(\"three \");\n    }\n    printf(\"four \");\n  }\n  return 0;\n}",
   "o": [
    "four one four two four",
    "four one two three four two three four",
    "one two three four two three four three four",
    "four one two three four two three four three four"
   ],
   "a": 1,
   "fig": "img/q/111050_407_1413_26.webp"
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "對下列之 C 函式：\nint f(char *s, char *t)\n{\n char *p1,*p2;\nfor (p1 = s; *p1; p1++)\n{\n    for (p2 = t; *p2; p2++)\n        if (*p1 == *p2) break;\n   if (*p2 == '\\0') break;\n}\nreturn p1-s;\n}\n若執行此函式呼叫 f(\"abcd\", \"babc\"), 所得到的回傳值為何？",
   "o": [
    "0",
    "1",
    "2",
    "3"
   ],
   "a": 3,
   "fig": "img/q/111050_407_1413_27.webp"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "下列 C 程式的執行結果為何？\nint fn(char s[])\n{\n int i=0, num=0;\n while (s[i])\n   if (str[i++]=='e')\n    num++;\n return num;\n}\nint main()\n{\n char c[]=\"To be or not to be, that's the question\";printf(\"%d\", fn(c));\n return 0;\n}",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 3,
   "fig": "img/q/111050_407_1413_28.webp"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，產生的輸出為何？\n#include <stdio.h>\nint f (int *a) {\n    int i, t;\n    t = *a;\n    for( i=1; i<t; i++ ) {\n        *a += t;\n    }\n    return t;\n}\nmain() {\n    int x =5, y =0;\n     y = f(&x);\n    printf(“%d, %d\\n”, x, y);\n}",
   "o": [
    "5, 5",
    "5, 25",
    "25, 5",
    "25, 25"
   ],
   "a": 2,
   "fig": "img/q/111050_407_1413_29.webp"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "在一個有 n 個節點（Nodes）的二元樹（Binary tree）中，包含多少個空鏈結（Null links）？",
   "o": [
    "n-1",
    "n",
    "n+1",
    "2n-1"
   ],
   "a": 2
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "給定以下類別定義：\nclass A\n{\n public:\n      A() { cout << \":::\" ; }\n      A(int a) { cout << \"***\" ; }\n      A(int a,int b) { cout << \"$$$\" ; }\n private:\n};\n若在 main()中執行以下指令，則將產生的輸出為何？\nA v1;\nA v2(1,2);\nA v3(3);",
   "o": [
    "$$$***",
    ":::$$$***",
    ":::***",
    "$$$***"
   ],
   "a": 1,
   "fig": "img/q/111050_407_1413_31.webp"
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "在物件導向程式中，在一個類別（Class）中，可定義多個名稱相同但參數（Parameter）不同的方法（Method），此稱為 ：",
   "o": [
    "Override",
    "Overload",
    "Encapsulation",
    "Polymorphism"
   ],
   "a": 1
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "依順序插入下列整數以建立一棵二元搜尋樹（Binary search tree）：51，16，63，6，21，59，92，4，9，則該二元搜尋樹的樹根（Root）的左子樹（Leftsubtree）、右子樹（Right subtree）各有多少個節點？",
   "o": [
    "（5, 3）",
    "（4, 4）",
    "（6, 2）",
    "（2, 6）"
   ],
   "a": 0
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "下列何者屬於廣域網路（Wide Area Networks, WAN）使用的技術？",
   "o": [
    "藍牙（Bluetooth）",
    "ADSL（Asymmetric Digital Subscriber Line）",
    "乙太網路（Ethernet）",
    "Wi-Fi"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "關於企業電子化的軟體系統，下列敘述何者錯誤？",
   "o": [
    "KM （Knowledge Management）用現代資料倉儲技術、線上分析處理技術、資料探勘和資料展現技術進行資料分析以實現商業價值",
    "SCM （Supply Chain Management）連結供應鏈中的合作夥伴，加強互動和整合，提供供應鏈中成員的競爭力",
    "CRM （Customer Relationship Management）使用資訊科技建立與客戶彼此互動的管道，提高對客戶的了解",
    "ERP （Enterprise Resource Planning）讓企業內部共享快速、正確、一致、完整的資訊，可提供組織內部的協調能力"
   ],
   "a": 0
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "在 TCP/IP 的架構下，為方便管理，讓每一臺電腦能夠有不同 IP，確保其位址的唯一性，網路管理員通常會採用什麼機制？",
   "o": [
    "DNS 系統（Domain Name System）",
    "DHCP 協定（Dynamic Host Configuration Protocol）",
    "ARP 協定（Address Resolution Protocol）",
    "ASLR（Address Space Layout Randomization）技術"
   ],
   "a": 1
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "有關傳輸控制通訊協定（Transmission Control Protocol；TCP），下列敘述何者錯誤？",
   "o": [
    "TCP 是屬於傳輸層（Transport layer）的一個協定",
    "TCP 提供流量控制（Flow control） 和壅塞控制（Congestion control）功能",
    "TCP 適合用在即時的音訊或視訊傳輸",
    "TCP 是「連接式協定（Connection-oriented protocol）」"
   ],
   "a": 2
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是 Web 安全協定？",
   "o": [
    "HTTP 傳輸協定",
    "SSH 傳輸協定",
    "SET 傳輸協定",
    "IPsec 傳輸協定"
   ],
   "a": 0
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "具有下列各類常見副檔名的檔案中，相對比較安全，不易含有惡意程序碼者為何？",
   "o": [
    ".doc",
    ".pdf",
    ".txt",
    ".zip"
   ],
   "a": 2
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "有關數位簽章（Digital Signature）的敘述，下列何者正確？",
   "o": [
    "數位簽章為了簽署的效率，因此通常會運用雜湊函數（Hash Function）技術在訊息摘要（Message Digest）上面簽章",
    "數位簽章使用公開金鑰（Public Key）進行簽章，而使用私密金鑰（Private Key）進行驗證",
    "數位簽章本身是安全的，因此不需要數位憑證（Certificate）技術的支援",
    "HMAC（Hash-based Message Authentication Code）是數位簽章的標準之一"
   ],
   "a": 0
  }
 ]
};
