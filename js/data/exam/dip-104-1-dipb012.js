/* 104 年　四等　計算機概要（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-104-1-dipb012'] = {
 "id": "dip-104-1-dipb012",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 104,
 "nth": 1,
 "code": "104140",
 "subj": "dipb012",
 "title": "104 年　四等　計算機概要",
 "subjName": "計算機概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "假設有三個資料表，其中客戶資料表包含（【身分證字號】、名字），帳戶資料表包含（【帳號】、身分證字號、餘額），帳號資料表包含（【身分證字號】、帳號），底線欄位表示主要鍵值所在。請問此資料庫設計，代表下列何種意義？",
   "o": [
    "只利用身分證字號就可直接查詢餘額",
    "只利用名字就可直接查詢餘額",
    "只利用名字就可直接查詢身分證字號",
    "只利用帳號就可直接查詢餘額"
   ],
   "a": 3
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "有關結構化查詢語言（structured query language）的功能何者錯誤？",
   "o": [
    "可用來定義資料表",
    "圖形化輸出資料",
    "資料存取與變更",
    "管理與整理資料表"
   ],
   "a": 1
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "若下列算術式成立，則式子中之數字為幾進位數字？\n51 ÷ 3 = 15",
   "o": [
    "6",
    "7",
    "8",
    "9"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "將十進位數值–25 以二補數（two’s complement）編碼並記錄於八位元（bit）暫存器中，則該暫存器之內容應為何？",
   "o": [
    "1010 1001",
    "1110 0111",
    "1001 1001",
    "1110 0110"
   ],
   "a": 1
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "磁碟（disk）的搜索時間（seek time）是指：",
   "o": [
    "磁頭（disk head）移動到欲存取之區塊（sector）所在的磁柱（cylinder）之時間",
    "欲存取之區塊（sector）旋轉至磁頭（disk head）下之時間",
    "磁頭（disk head）在磁柱（cylinder）內找尋欲存取之區塊（sector）之時間",
    "磁頭（disk head）在欲存取之區塊（sector）內找尋之資料時間"
   ],
   "a": 0
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "有關 CPU 與 I/O 介面的溝通，下列何者錯誤？",
   "o": [
    "Programmed I/O 較 interrupt driven I/O 浪費 CPU 的時間",
    "採用 memory mapped I/O 的方式時，CPU 需有專用的指令來與 I/O 介面收送資料",
    "DMA（direct memory access）適合高速且傳輸量大的 I/O 介面",
    "採用 memory mapped I/O 的方式時，有些記憶體位置會保留給特定的 I/O 介面"
   ],
   "a": 1
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "USB 為現行電腦系統中常用的一種輸入輸出連接埠介面，其功能應為何？",
   "o": [
    "資料傳輸",
    "資料儲存",
    "資料顯示",
    "資料運算"
   ],
   "a": 0
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列電路何者為正確利用 8 對 1 多工器（8×1 MUX）實現函數 F(A, B, C) = ∑ₘ(1,2,4,5) 的方法？",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "needfig": true,
   "fig": "img/q/104140_511_1503_8.webp",
   "a": 1
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "下列電路為何種計數器？",
   "o": [
    "BCD 漣波計數器",
    "二進位漣波計數器",
    "四位元同步二進位計數器",
    "詹森計數器"
   ],
   "fig": "img/q/104140_511_1503_9.webp",
   "a": 0
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "對十六位元資料（16-bit data）而言，若採漢明編碼法（Hamming code），最少需要加入幾個同位檢查位元（parity check bit）才能具有更正單獨一個位元錯誤的功能？",
   "o": [
    "3",
    "4",
    "5",
    "6"
   ],
   "a": 2
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "下列現象何者將直接導致作業系統進入輾轉（thrashing）？",
   "o": [
    "處理器使用率過高",
    "讀取硬碟過於頻繁",
    "網路壅塞",
    "所有行程的工作集（working set）大小大於實體記憶體大小"
   ],
   "a": 3
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "假設個人電腦其處理器為 Intel Pentium Core i7，且其記憶體大小為 8GB。下列那一個作業系統可以完全利用到 8GB 記憶體？",
   "o": [
    "Windows 7 64 位元版",
    "Windows XP 專業版",
    "Linux Ubuntu x86 版（可適用於所有 x86 處理器）",
    "Windows 3.1 群組版（for workgroup）"
   ],
   "a": 0
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "作業系統中，程式執行過程中需將虛擬記憶體位址（virtual address）轉換成實體記憶體位址（physical address）。下列那一個元件負責執行這個任務？",
   "o": [
    "虛擬機器（virtual machine）",
    "程序計數器（program counter）",
    "記憶體管理單位（memory management unit）",
    "記憶體位址暫存器（memory address register）"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列那些中央處理器排程（CPU scheduling）演算法可能造成程序餓死（process starvation）現象？①先到先做排程（first-come first-served） ②最短工作優先（shortest job first） ③循環分時排程（round robin） ④優先權排程（priority）",
   "o": [
    "①②",
    "③④",
    "①③",
    "②④"
   ],
   "a": 3
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "在一個長度為 n 且數值已排序的陣列（array）中，若插入（insert）一新數值並要求保持排序好的狀態，則此動作最差之時間複雜度為何？",
   "o": [
    "Θ（1）",
    "Θ（log n）",
    "Θ（n）",
    "Θ（n²）"
   ],
   "a": 2
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "一個空堆疊（empty stack）經過一連串的放入（push）及取出（pop）動作，其中放入的值先後順序為 A，B，C，D，則下列何者不可能為其取出值的先後順序？",
   "o": [
    "ABDC",
    "CABD",
    "BDCA",
    "BCDA"
   ],
   "a": 1
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "在存有 5 個關鍵值（key）的二元搜尋樹（binary search tree）中搜尋某數字時，最差的情況下此數字需要與樹中多少個關鍵值比對？",
   "o": [
    "2",
    "3",
    "4",
    "5"
   ],
   "a": 3
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "在一個以英文字母 A、B、C、D、E 組成的檔案裡，各字母出現的次數分別為：A = 250 次，B = 1000 次，C = 200 次，D = 250 次，E = 500 次。如利用 Huffman 編碼（Huffman encoding），則任一字母最長需要多少個位元（bit）來表示？",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 3
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "已知下列的圖形結構，則在下列各選項中，何者是此圖的生成樹（spanning tree）？",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "needfig": true,
   "fig": "img/q/104140_511_1503_19.webp",
   "a": 1
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "下列相鄰矩陣（adjacency matrix）所表示的無向圖（undirected graph）中，共有多少個連通單元（connected component）？\n[0 1 0 1 0 0]\n[1 0 0 1 0 0]\n[0 0 0 0 0 1]\n[1 1 0 0 0 1]\n[0 0 0 0 0 1]\n[0 0 1 1 1 0]",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 0
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "下列何者為合併排序法（merge sort）的計算時間複雜度？",
   "o": [
    "Θ（log n）",
    "Θ（n）",
    "Θ（n log n）",
    "Θ（n²）"
   ],
   "a": 2
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "在一個有 500 個數字並已排好順序的陣列（array）中，若使用二元搜尋法（binary search）尋找某一數時，至多要對陣列內多少個數字作比對？",
   "o": [
    "7",
    "8",
    "9",
    "10"
   ],
   "a": 2
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "下列 C 語言程式碼執行後輸出為何？\nint i,*p,a[4]={0,1,2,3};\np=a;\ni=*p++;\nprintf(\"%d\",*p);",
   "o": [
    "0",
    "1",
    "2",
    "3"
   ],
   "a": 1
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列程式碼中的 swap 其作用應該是可以將兩個傳入的整數值相互交換。則程式碼中的空格(1)至(6)依序應分別填入那些字元？\nvoid swap (int (1)x, int (2)y) {\n   int tmp=(3)x;\n   (4)x=*y;\n   *y=tmp;\n}\nint main() {\n   int x=3, y=4;\n   swap((5)x, (6)y);\n   printf(\"%d, %d\", x,y);\n}",
   "o": [
    "'*' '*' '*' '*' '&' '&'",
    "'&' '&' '&' '*' '*' '*'",
    "'&' '&' '*' '*' '*' '*'",
    "'*' '*' '&' '*' '&' '&'"
   ],
   "a": 0
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "下列以 C++語言撰寫的程式中，①②③④各行共有幾行可以通過編譯？\nclass P\n{\npublic:\n   void foo() {}\nprotected:\n   void goo() {}\n};\nclass C : public P\n{\npublic:\n   void hoo() {}\nprotected:\n   void ioo() {}\n};\nint main()\n{\n   P p; C c;\n   p.hoo();  // ①\n   p.ioo();  // ②\n   c.foo();  // ③\n   c.goo();  // ④\n   return 0;\n}",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 0
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "有關以下 C 語言撰寫之程式，下列敘述何者正確？\n#include <stdio.h>\n#include <iostream>\nmain()\n{\nint a, b, c, d;\nc=(a=2, 3* a);\nd=(a=b=2, 4* b);\nprintf(\"%d, %d, %d, %d\", a, b, c, d);\nsystem(\"PAUSE\");\n}",
   "o": [
    "執行後輸出 2,2,6,8",
    "執行後輸出 2,2,2,2",
    "執行後輸出 2,4,6,8",
    "編譯後顯示錯誤訊息"
   ],
   "a": 0
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式後產生的輸出為何？\n#include <stdio.h>\nmain() {\n   int x = 5, y = 25;\n   if( y > 15) {\n      x += y;\n   }\n   if( x > 15) {\n      y += x;\n   } else {\n      y -= x;\n   }\n   printf(\"%d, %d\\n\", x, y);\n}",
   "o": [
    "5,20",
    "30,25",
    "30,55",
    "30, −5"
   ],
   "a": 2
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "若執行以下 C 語言撰寫之程式，下列敘述何者正確？\n#include <stdio.h>\n#include <iostream>\nmain()\n{\n   int a, b, c, m;\n   scanf(\"%d, %d\", &a, &b);\n   m = a * b;\n   c = a % b;\n   while (c != 0)\n   {\n      a = b;\n      b = c;\n      c = a % b;\n   }\n   printf(\"%d, %d\\n\", b, m/b);\n   system(\"PAUSE\");\n}",
   "o": [
    "輸入兩個整數 24,18 則輸出 18,24 並跳行",
    "輸入兩個整數 24,18 則輸出 6,72 並跳行",
    "輸入兩個整數 30,25 則輸出 5,25 並跳行",
    "輸入兩個整數 36,12 則輸出 6,72 並跳行"
   ],
   "a": 1
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "若執行以下C 語言撰寫之程式，下列敘述何者正確？\n#include <stdio.h>\n#include <stdlib.h>\n#include <iostream>\nvoid funcA(void);\nvoid funcB(void);\nint a, b = 2;\nint main(void) {\n   funcA();\n   printf(''%d, %d\\n'', a, b);\n   funcB();\n   printf(''%d, %d\\n'', a, b);\n   system(''PAUSE'');\n   return 0 ;\n}\nvoid funcA() {\n   int a;\n   a = 3;\n}\nvoid funcB() {\n   a = 3;\n   b = 4;\n}",
   "o": [
    "呼叫funcA()之後，輸出為3,2 並跳行",
    "呼叫funcB()之後，輸出為0,2 並跳行",
    "呼叫funcA()之後，輸出為0,2 並跳行",
    "呼叫funcB()之後，輸出為3,2 並跳行"
   ],
   "fig": "img/q/104140_511_1503_29.webp",
   "a": 2
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "在 Java 語言中，編譯器（compiler）會在下列那一種情況下自動定義一個建構子（constructor）？",
   "o": [
    "當程式設計者已為一類別定義一個預設建構子時",
    "當程式設計者沒有為一類別定義任何建構子時",
    "當程式使用到一個沒有參數的建構子時",
    "當程式設計者定義一個類別時"
   ],
   "a": 1
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "下列關於雙絞銅線（twisted-pair copper wire）的敘述何者錯誤？",
   "o": [
    "雙絞銅線比同軸電纜便宜",
    "雙絞銅線使用兩條銅線相互交叉的主因為減少電磁干擾",
    "雙絞銅線是大樓架設網路常用的傳輸媒介",
    "電話線使用的第 5 類雙絞銅線其速率可達 100 Mbps"
   ],
   "a": 3
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "下列那一種技術是採用存轉（store-and-forward）方式來傳遞訊息？",
   "o": [
    "Circuit switching",
    "Signal switching",
    "Packet switching",
    "Delay switching"
   ],
   "a": 2
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "下列有關 IPSec（IP Security）協定的敘述，何者錯誤？",
   "o": [
    "可以用於實現虛擬私有網路的通道（tunneling）技術",
    "使用 AH（Authentication Header）協定以管理金鑰交換程序",
    "可以阻斷重送攻擊",
    "可以確保資料完整性與機密性"
   ],
   "a": 1
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "每部可連上網際網路（Internet）的電腦，都會有一個IP（Internet Protocol）位址，請問IP 是位於那一個網路分層中？",
   "o": [
    "Application layer",
    "Network layer",
    "Data Link layer",
    "Transport layer"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "下列有關 WiFi（IEEE 802.11）網路之敘述，何者錯誤？",
   "o": [
    "一個網路站點（station）可以透過通道掃瞄（channel scanning）的方式以找尋適合的存取點（access point）",
    "一個網路站點可以透過發送要求（request）給附近的存取點以找尋適合的存取點",
    "存取點並非必要，多個網路端點間可以自行組成一個 ad-hoc 網路",
    "一個網路的存取點是由該網路的各端點輪流擔任"
   ],
   "a": 3
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "下列有關入侵偵測的敘述，何者錯誤？",
   "o": [
    "特徵偵測（signature-based detection）對已知入侵威脅非常有效",
    "異常偵測（anomaly-based detection）可以偵測未知入侵威脅",
    "相較於特徵偵測（signature-based detection），異常偵測（anomaly-based detection）通常較為簡單",
    "協定狀態分析（stateful protocol analysis）必須依靠廠商提供描述檔，說明特定的協定如何使用"
   ],
   "a": 2
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "下列有關無線網路攻擊的敘述，何者錯誤？",
   "o": [
    "有線等效隱密（wired equivalent privacy）WEP 通訊協定使用 RC4 對稱式加密，它的初始值（initialization vector）會被重複使用，因此遭到破解",
    "有線等效隱密（wired equivalent privacy）WEP 通訊協定沒有將傳輸的資料完整加密，表頭（header）和表尾（trailer）都是明碼",
    "解除授權洪水攻擊（deauthentication flood attack）會不斷對基地台發出身分認證請求，會讓認證伺服器無法接受對其他正常使用者的正常請求，形成拒絕服務",
    "所謂欺騙基地台（rogue access point）攻擊，會讓連接上基地台的使用者，所有資料都遭到攔截"
   ],
   "a": 2
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列有關 XML 的敘述何者錯誤？",
   "o": [
    "HTML 符合 XML 的語法",
    "XML 允許使用者自由地定義標籤",
    "使用 XML 可將資料依使用者的希望以不同方式呈現",
    "使用 XML 語法的優點之一是：可使用現有的函式庫來 parse（進行語法分析）符合 XML 規格的敘述"
   ],
   "a": 0
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "下列何者可用於撰寫網頁時控制顯示的樣式？",
   "o": [
    "ASP（Active Server Pages）",
    "CSS（cascading style sheets）",
    "Javascript",
    "C++"
   ],
   "a": 1
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "在使用 Berkeley socket 函式庫開發網路程式時，若以 UDP 收送資料時，不會使用到下列那個函式功能？",
   "o": [
    "呼叫 socket 函式產生一個 socket",
    "呼叫 bind 函式將一個 socket 和一個 port bind 在一起",
    "呼叫 listen 函式將一個 socket 設定至 listen 模式",
    "呼叫 shutdown 函式關閉一個 socket"
   ],
   "a": 2
  }
 ]
};
