/* 115 年　四等　計算機概要（電子工程組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['loc-115-1-b023'] = {
 "id": "loc-115-1-b023",
 "cat": "civil",
 "exam": "local",
 "stage": 2,
 "roc": 115,
 "nth": 1,
 "code": "115190",
 "subj": "b023",
 "title": "115 年　四等　計算機概要（電子工程組）",
 "subjName": "計算機概要（電子工程組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "處理器採用管線（pipelining）技術可獲得的優點，下列敘述何者錯誤？",
   "o": [
    "縮短單一指令的執行時間",
    "提高單位時間內完成的指令數",
    "縮短程式的執行時間",
    "同時有多個指令在 CPU 的管線中運行"
   ],
   "a": 0
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "下列三種電腦記憶體裝置：①暫存器（Registers） ②主記憶體（Main Memory） ③快取記憶體（CacheMemory），根據存取速度排列出由慢到快的順序？",
   "o": [
    "③②①",
    "①②③",
    "③①②",
    "②③①"
   ],
   "a": 3
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "將二進位表示法的加法結果(1010.001+1.101)轉換為十進位數值，下列何者正確？",
   "o": [
    "12.25",
    "11.525",
    "11.75",
    "12.75"
   ],
   "a": 2
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "給定 11 位元二補數 10000010111，求十進位值，下列何者正確？",
   "o": [
    "-1011",
    "1110",
    "-1001",
    "1010"
   ],
   "a": 2
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "有關「陣列（array）」，在資料結構中的定義，下列敘述何者正確？",
   "o": [
    "一種可以動態擴充容量並支援先進先出（FIFO）原則的結構",
    "一種索引連續且具有固定長度的線性結構",
    "一種可以彈性刪除或插入資料於任意位置的非連續結構",
    "一種以樹形節點連結而成的非線性結構"
   ],
   "a": 1
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "若某邏輯電路只由 NAND 閘組成，關於該電路的敘述，下列何者正確？",
   "o": [
    "只能做加法運算",
    "只能做減法運算",
    "無法實現 NOT 功能",
    "可以實現任何邏輯功能"
   ],
   "a": 3
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "假設有三個 CPU 處理程序（Process），分別為（P1, 3, 2）、（P2, 1, 25）、（P3, 2, 12），其中程序P1 優先權為 3，所需時間為 2 毫秒；程序 P2 優先權為 1，所需時間為 25 毫秒；程序 P3 優先權為 2，所需時間為 12 毫秒。若 CPU 使用優先權為排班（Priority Scheduling）依據，CPU 執行程序的順序為何？",
   "o": [
    "（P3, P2, P1）",
    "（P1, P3, P2）",
    "（P1, P2, P3）",
    "（P2, P3, P1）"
   ],
   "a": 3
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "關於死結（Deadlock）產生條件的敘述，下列何者正確？",
   "o": [
    "死結發生時，必須同時滿足競爭可共享資源、部分請求資源及資源可被強制收回三個條件",
    "一旦發生死結，作業系統無法採取任何行動，只能重開機解決",
    "若將不可共享的資源轉換成可共享資源，例如使用 spooling，可用來避免死結",
    "只要有兩個程序同時執行，就一定會產生死結"
   ],
   "a": 2
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "有關 Android 作業系統的特性，下列敘述何者錯誤？",
   "o": [
    "系統核心為 Linux 作業系統",
    "開放性作業系統",
    "系統無法客製化",
    "可以使用 Java 語言編寫應用程式"
   ],
   "a": 2
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "在多媒體資料運算與應用情境中，如果沒有事先給定正確答案而是設計特定的演算法來判斷程式何時應該終止，並嘗試擷取有用的資訊，屬於下列何種機器學習模式？",
   "o": [
    "非監督式學習（Unsupervised Learning）",
    "增強式學習（Reinforcement Learning）",
    "監督式學習（Supervised Learning）",
    "半監督式學習（Semi-Supervised Learning）"
   ],
   "a": 0
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "餐廳 RRPlus 有一套資料庫最近需要維修，過去的系統設計如下圖，這個設計有一個很大的缺點是使用者無法多次下單，也不能指定某道餐點要點幾份，假設現在要修改這個設計，執行以下那一批 SQL 比較合理？",
   "o": [
    "DROP Orders; CREATE TABLE Orders ( CName VARCHAR(255) Not NULL, Phone VARCHAR(20) Not NULL, DName VARCHAR(255) Not NULL, OrderTime TIMESTAMP Not NULL, Quanity INT, PRIMARY KEY (CName,Phone,DName,OrderTime));",
    "DELETE Orders; CREATE TABLE Orders (CName VARCHAR(255) Not NULL, Phone VARCHAR(20) Not NULL, DName VARCHAR(255) Not NULL, OrderTime TIMESTAMP Not NULL, Quanity INT, PRIMARY KEY (CName,Phone,DName,OrderTime));",
    "ALTER TABLE ADD OrderTime TIMESTAMP;",
    "ALTER TABLE ADD OrderTime TIMESTAMP; ALTER TABLE ADD Quanity INT;"
   ],
   "a": 0,
   "fig": "img/q/115190_439_2013_11.webp"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "關於子綱要（Subschema）在資料庫中的角色，下列敘述何者正確？",
   "o": [
    "子綱要（Subschema）是資料庫的整體結構，定義所有資料表的關聯",
    "子綱要（Subschema）允許不同使用者存取資料庫的不同部分，以確保資料的安全性",
    "子綱要（Subschema)與綱要（Schema）相同，兩者都描述整個資料庫的完整結構",
    "使用者必須存取完整的資料庫綱要（Schema），否則無法進行任何查詢"
   ],
   "a": 1
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "有關 Python 的字典（Dictionary）類型，下列何者正確？",
   "o": [
    "a= ['大毛', '二毛' , 123]",
    "b = ('大毛', '二毛', 123)",
    "c= {1:'一月', 2:'二月', 3:'三月'}",
    "d = {'大毛', '二毛', 123}"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "有關後置式（Postfix）：abc+d/-ce+f-*，其中 a=4，b=1，c=5，d=3，e=6，f=4，計算結果，下列何者正確？",
   "o": [
    "14",
    "-6",
    "-10.5",
    "18"
   ],
   "a": 0
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "下列 Python 程式碼的執行成果為？\nx=['red', 'green', 'blue']\nx.pop()\nprint(x)",
   "o": [
    "['red', 'green']",
    "['green', 'blue']",
    "['red']",
    "['blue']"
   ],
   "a": 0
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "某一二元樹（binary tree）有 26 個節點，關於此樹的最小高度，下列何者正確？",
   "o": [
    "3",
    "4",
    "5",
    "6"
   ],
   "a": 2
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "有關程式中建立的緩衝區，下列敘述何者錯誤？\nchar buff[4];\nbuff[5] = 'a';",
   "o": [
    "程式中的緩衝區是指一塊特定的記憶體空間",
    "程式將資料寫入緩衝區時，超過它的範圍",
    "此程式的緩衝區溢位（buffer overflow）是屬於 stack 的溢位",
    "此程式的緩衝區溢位（buffer overflow）是屬於 heap 的溢位"
   ],
   "a": 3
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "如下之無向圖（Undirected Graph），依照 Prim's 演算法找最小生成樹（Minimum Spanning Tree），假設從節點 A 開始，下列何者為其建構邊之順序？",
   "o": [
    "(A, G), (A, B), (G, F), (F, E), (C, D), (C, B)",
    "(A, G), (G, F), (F, E), (F, B), (B, A), (C, D)",
    "(A, B), (B, F), (F, G), (G, E), (E, D), (D, C)",
    "(A, B), (B, F), (F, G), (F, E), (B, C), (C, D)"
   ],
   "a": 3
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "對於圖（Graph）的表示方式與特性，下列敘述何者錯誤？",
   "o": [
    "一個圖包含兩個集合 V 及 E。V 代表非空且有限的頂點（Vertices）集合，而 E 代表成對頂點所形成的邊（Edges）集合",
    "圖的分類可以包含無向圖（Undirected Graph）及有向圖（Directed Graph）",
    "一個圖可用相鄰矩陣（Adjacency Ｍatrix）來表示",
    "對於無向圖而言，任一頂點的分支度（Degree）必定為偶數"
   ],
   "a": 3
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "下列何種排序法（Sort）的概念是利用「分割」來達到排序目的？",
   "o": [
    "插入（Insertion）排序法",
    "選擇（Selection）排序法",
    "快速（Quick）排序法",
    "泡沫（Bubble）排序法"
   ],
   "a": 2
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "有關穩定（Stable）的排序演算法，下列敘述何者正確？",
   "o": [
    "排序過程中鍵值（Key）比較小的一定在前面",
    "鍵值相同的兩筆資料排序後，維持排序之前的前後相對位置",
    "排序演算法的時間複雜度是 O（nlog n），（Log 以 2 為底）",
    "排序演算法簡單，但執行時間較長"
   ],
   "a": 1
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "若二元搜尋法（Binary Search）最多需要進行 10 次比較來找到數列中的某元素，該數列的最大長度最接近多少？",
   "o": [
    "128",
    "256",
    "1024",
    "4096"
   ],
   "a": 2
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "C 語言的程式碼如下方所示：\nint num = 33 / (22 % 5);\n其運算結果 num 為何？",
   "o": [
    "7",
    "8",
    "16",
    "17"
   ],
   "a": 2
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列何者為本 C++程式之輸出？\n#include <iostream>\n#include <cstring>\nusing namespace std;\nint main() {\n  char teamtw[] = \"Team Taiwan!\";\n  cout << strlen(teamtw);\n  return 0;\n}",
   "o": [
    "11",
    "12",
    "13",
    "無輸出"
   ],
   "a": 1
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "高階語言寫出來的程式還要經過編譯（compile）的步驟方能執行，有關編譯的主要任務，下列何者錯誤？",
   "o": [
    "語義分析（semantic analysis）",
    "檔案加密（data encryption）",
    "語法分析（syntactic analysis）",
    "進行最佳化（optimization）"
   ],
   "a": 1
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "執行下列的 C 語言程式碼後，變數 s 的值為何？\nint i=0,j=1,s=0;\nwhile(i<10){\n   s=s+i*i*j;\n   i=i+2;\n   j=j*(-1);\n}",
   "o": [
    "-60",
    "-40",
    "40",
    "120"
   ],
   "a": 2
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "考慮下列的 C 語言程式片段\nstruct employee {\n  char name[20];\n  int age;\n  int gender;\n};\nstruct employee company[6], *ptr;\nptr =&company[0];\n下列敘述何者錯誤？",
   "o": [
    "ptr.age 是 company[0] 成員 age 的值",
    "ptr 指向 company[0] 的位址",
    "ptr+2 指向 company[2] 的位址",
    "&（ptr+3）->gender 是 company[3] 成員 gender 的位址"
   ],
   "a": 0
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "參考下列程式，執行 gcd(12,64)的結果為何者？\nint gcd(int a,int b){\n   if(b>a)\n     RefSwap(a,b);\n//若 a=5, b=11, RefSwap(a,b)後 a 的值變為 11, b 值變為 5\n   while(a%b!=0){\n         a=a%b;\n         swap(a,b);\n    }\n   return b;\n}\nvoid RefSwap(int& x, int& y) {\n   int temp = x;\n   x = y;\n   y = temp;\n}",
   "o": [
    "1",
    "4",
    "6",
    "12"
   ],
   "a": 1
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式，結果為何？\n#include <stdio.h>\nint fun(int a) {\n   return a+5;\n}\nint main(){\n   int a=5;\n   a=a+fun(&a);\n   printf(\"%d\",a);\n   return 0;\n}",
   "o": [
    "10",
    "15",
    "20",
    "25"
   ],
   "a": 1
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "下列指標與陣列處理指令執行後的輸出為何？\nint a[10],*p,*q,*r;\np=a;\nq=&a[5];\nr=a+5;\nprintf(\"%d %d %d\",q-p,r-p,r-q);",
   "o": [
    "20 5 -15",
    "5 20 0",
    "20 20 -15",
    "5 5 0"
   ],
   "a": 3
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "物件導向程式中，關於多型（polymorphism）的敘述，下列何者錯誤？",
   "o": [
    "同一個類別（class）中，可以定義多個相同名稱的方法（method），利用傳入不同的參數個數或型態，會執行相對應的方法",
    "父類別（class）和子類別之間可以擁有相同名稱但不同功能的方法（method）",
    "可以通過多載（overloading）和複寫（overriding）來實現",
    "隱藏類別（class）內部實作細節，但可以對屬性（attribute）或方法（method）設定不同層級的存取權限"
   ],
   "a": 3
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "網路卡（Network Interface Card, NIC）的主要功能，下列敘述何者正確？",
   "o": [
    "控制資料封包的路由轉送與最短路徑選擇",
    "將數位資料轉換成可於網路中傳送的電訊號並處理資料的收發",
    "執行 IP 位址與網域名稱之間的轉換",
    "管理區域網路中的資料儲存與備份"
   ],
   "a": 1
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "有關 C++程式語言的型態轉換運算（cast operator），下列敘述何者正確？",
   "o": [
    "一個型態轉換運算可以是友函式（friend function）",
    "一個型態轉換運算需要回傳（return）一個轉換後的物件",
    "一個型態轉換運算可以是靜態函式成員（static function member）",
    "一個型態轉換運算可以允許將類別物件轉換成內建型態的資料"
   ],
   "a": 3
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "有一個 IPv4 無類別域間路由（Classless Inter-Domain Routing，CIDR）網域為 10.0.0.0/16，在這個網路中，有多少個 IP？",
   "o": [
    "256",
    "1024",
    "16384",
    "65536"
   ],
   "a": 3
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "如果你想在網際網路上保護個人隱私並加密連線，應該使用下列何種工具？",
   "o": [
    "虛擬私人網路（VPN）",
    "搜尋引擎",
    "串流媒體服務",
    "電子郵件"
   ],
   "a": 0
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "關於使用 P2P（點對點）網路傳輸檔案的優勢，下列何者正確？",
   "o": [
    "讓網站載入速度更快",
    "使檔案變得更安全，不易被竊取",
    "減少對單一伺服器的依賴，提高資料可用性",
    "確保所有檔案都來自官方來源"
   ],
   "a": 2
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "Domain Name System Security Extensions（DNSSEC）能提升網域名稱系統（DNS）的安全性。關於DNSSEC 的敘述，下列何者錯誤？",
   "o": [
    "DNSSEC 能保障 DNS 資料的完整性（Integrity）",
    "DNSSEC 能認證 DNS 資料來源（Authenticity）",
    "DNSSEC 能保障 DNS 資料的保密性（Confidentiality）",
    "DNSSEC 需仰賴公鑰密碼學（Public key cryptography）"
   ],
   "a": 2
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "在資訊安全的三大核心目標中，「可用性（Availability）」指的是系統與資源能在需要時提供合法用戶正常存取。下列何種駭客攻擊類型，最主要針對系統的可用性進行破壞？",
   "o": [
    "中間人攻擊（Man-in-the-Middle）",
    "分散式阻斷服務攻擊（DDoS）",
    "跨站腳本攻擊（XSS）",
    "密碼破解攻擊（Password Cracking）"
   ],
   "a": 1
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "小明與小花使用 AES 進行加密通訊，他們需要共享同一把密鑰來進行加解密，這種加密方式屬於下列何種類型？",
   "o": [
    "對稱式加密（Symmetric Encryption）",
    "非對稱式加密（Asymmetric Encryption）",
    "哈希加密（Hash Encryption）",
    "混合加密（Hybrid Encryption）"
   ],
   "a": 0
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "日新中學購買了一份單機版文書處理軟體，學校應該如何處理才符合資訊倫理？",
   "o": [
    "將它複製到電腦教室所有的 50 台電腦",
    "只能安裝到一台電腦使用",
    "複製成檔案讓學生自行下載並私下使用",
    "複製成光碟片給教室裡的學生每人 1 份"
   ],
   "a": 1
  }
 ]
};
