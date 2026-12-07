/* 104 年　四等　計算機概要（身障・電子工程組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-104-1-cusb025'] = {
 "id": "cus-104-1-cusb025",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 104,
 "nth": 1,
 "code": "104050",
 "subj": "cusb025",
 "title": "104 年　四等　計算機概要（身障・電子工程組）",
 "subjName": "計算機概要（身障・電子工程組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "在一個分頁系統（paging system）中，假設分頁表（page table）儲存於實體記憶體（physical memory）內，且實體記憶體與轉譯旁觀緩衝區（Translation Look-aside Buffer, TLB）的存取時間各為 100 毫微秒（ns）與20 毫微秒（ns），TLB 的失誤率（miss rate）為 20%。請問在不考慮頁錯失（page fault）的條件下，有效記憶體存取時間（effective memory access time）為何？",
   "o": [
    "36 ns",
    "140 ns",
    "136 ns",
    "40 ns"
   ],
   "a": 1
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "連續性（continuous）訊號經取樣轉換為離散式（discrete）訊號時，取樣率（sampling rate）至少必須是原連續性訊號頻寬的幾倍以上，方能從該離散式訊號完整還原為原連續性訊號？",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 1
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "對多媒體通信中常見的 QCIF 格式，如以每秒 25 張畫面速度播放，不做任何壓縮，則每秒資料量為何？（注意 QCIF 的影像解析度為 176×144，為計算方便 1Mb = 10⁶ bits，每個畫素以 24 位元表示）",
   "o": [
    "5 Mb",
    "20 Mb",
    "15 Mb",
    "60 Mb"
   ],
   "a": 2
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列何者是將整數-2₍₁₀₎由 4 位元擴充為 8 位元時的 2’s 補數表示法？",
   "o": [
    "1000 0010",
    "1000 1110",
    "0000 1110",
    "1111 1110"
   ],
   "a": 3
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "在採用管線化處理（pipelined processing）的中央處理器中，下列那種技術並非直接用於解決控制危障（control hazard）的問題？",
   "o": [
    "管線停頓（pipeline stall）",
    "分支預測（branch prediction）",
    "延遲分支（delayed branch）",
    "資料前傳（data forwarding）"
   ],
   "a": 3
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "下列何者是利用分頁機制（paging）來管理主記憶體（main memory）？",
   "o": [
    "Direct Memory Access（DMA）",
    "Virtual Machine",
    "Disk Controller",
    "Virtual Memory"
   ],
   "a": 3
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "下列何者是循序存取的輸出入設備？",
   "o": [
    "硬碟機",
    "磁帶機",
    "軟碟機",
    "CD 光碟機"
   ],
   "a": 1
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下圖是布林函數（boolean function）F(A, B, C, D)的卡諾圖（K-map），其中 X 表示「不在意項（don’t care）」，則下列何者為 F 的表示式？",
   "o": [
    "(A+C)B'(B+C'+D')",
    "(C'+D')(A+D')B'",
    "(A+B')(C'+D')",
    "(A+B')(A'+C)(C'+D')"
   ],
   "a": 1,
   "fig": "img/q/104050_418_1318_8.webp"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "下列電路之布林函數 F 為何？",
   "o": [
    "(A+B)(C+D)",
    "(A+B)'+(C+D)'",
    "A+B+C+D",
    "(A+B+C+D)'"
   ],
   "a": 3,
   "fig": "img/q/104050_418_1318_9.webp"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "在傳統 UNIX 系統上，關於行程（process）及執行緒（thread）的描述何者錯誤？",
   "o": [
    "屬於同一個行程的執行緒擁有共同記憶體空間，而不同行程則無",
    "屬於同一個行程的執行緒擁有不同樣的堆疊（stack）空間，不同的行程也有不一樣的堆疊空間",
    "屬於同一個行程的執行緒擁有同樣的暫存器（register）內容，但不同的行程有不一樣的暫存器（register）內容",
    "一個行程擁有一個或者一個以上的執行緒"
   ],
   "a": 2
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "在一個可以讓多人同時使用的作業系統中，為了讓每個使用者可以即時得到系統的回應，作業系統會將中央處理器（CPU）的時間切割成很多小時段，分配給各個使用者。此類作業系統稱為：",
   "o": [
    "批次系統（batch system）",
    "多程式系統（multiprogramming system）",
    "分時系統（time sharing system）",
    "多處理器系統（multiprocessor system）"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "下列何者不屬於嵌入式作業系統？",
   "o": [
    "UNIX",
    "Windows Mobile",
    "Palm OS",
    "Symbian OS"
   ],
   "a": 0
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是為了桌上型電腦設計的作業系統？",
   "o": [
    "Windows XP",
    "FreeBSD",
    "Android",
    "Linux"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "用於攜帶式 3C 消費性產品中的嵌入式系統（embedded system），其設計考量一般為何？①省電的設計 ②比桌上型電腦處理器效能好 ③儲存裝置的防震性 ④節省成本",
   "o": [
    "①②③",
    "①③④",
    "②④",
    "①②③④"
   ],
   "a": 1
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "陣列（array）與鏈結串列（linked list）皆可用來實作一已知長度序列的插入排序法（insertion sort），且各有其優缺點。下列敘述何者錯誤？",
   "o": [
    "陣列所需的記憶體較少",
    "陣列較有利於搜尋某一元素是否存在一已排序之序列中",
    "在插入一元素到已排序之序列中的某一位置時，鏈結串列所需的時間複雜度較低",
    "在最差的情形（worst case）下，鏈結串列所需的時間複雜度較低"
   ],
   "a": 3
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "將一個程式具有遞迴（recursion）的部分改寫成沒有遞迴的版本，其目的最可能為下列何者？",
   "o": [
    "使程式的執行變得有效率",
    "減少堆積（stack）的使用",
    "減少佇列（queue）的使用",
    "減少迴圈（loop）的使用"
   ],
   "a": 0
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "在一個空的二元搜尋樹（binary search tree）依序插入關鍵值（keys）5、2、1、3、4 後，則對於存有關鍵值4 的節點，其與根節點（root）之距離為多少條邊？",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 2
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "下圖為一運算式樹（expression tree），其所描述的運算式為何？",
   "o": [
    "(a*b) + ((c+ (d*e)) - f)",
    "(a*b) + (e*f)",
    "(a*b) + (((c+d)*e)-f)",
    "((c+d)*e)-f"
   ],
   "a": 2,
   "fig": "img/q/104050_418_1318_18.webp"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "已知一連通圖（connected graph），圖中一個子樹、一個生成圖（spanning graph，即含原圖中所有節點的連通子圖）與一個最小生成樹（spanning tree），下列敘述何者正確？",
   "o": [
    "子樹邊數 ≦ 生成圖的邊數 ≦ 最小生成樹的邊數",
    "子樹邊數 ≦ 最小生成樹的邊數 ≦ 生成圖的邊數",
    "最小生成樹的邊數 ≦ 生成圖的邊數 ≦ 子樹邊數",
    "最小生成樹的邊數 ≦ 子樹邊數 ≦ 生成圖的邊數"
   ],
   "a": 1
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "在下列的圖形中，從節點 A 開始作深度優先搜尋（depth first search, DFS），則走訪節點的順序可能為下列何者？",
   "o": [
    "ABEFCDG",
    "ABFGCDE",
    "ABFECGD",
    "ABECDGF"
   ],
   "a": 1,
   "fig": "img/q/104050_418_1318_20.webp"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "下列排序演算法中，何者在最差情況（worst case）下的時間複雜度最佳？",
   "o": [
    "選擇排序（selection sort）",
    "快速排序（quick sort）",
    "合併排序（merge sort）",
    "插入排序（insertion sort）"
   ],
   "a": 2
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "某雜湊表（hash table）有 13 個空格。假設雜湊函數（hash function）為 h(k) = k mod 13，且此雜湊表使用平方探測法（quadratic probing，公式為 h(k,i) = ( h(k) + i² ) mod 13）來處理碰撞（collision）。依此方法，若將28、30、41、24、47、54、17 等 7 個數字依序存入後，則搜尋數字 2 時，需要與表內多少個數字作比對？",
   "o": [
    "3",
    "4",
    "5",
    "6"
   ],
   "a": 3
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式後，產生的輸出為何？\n #include <stdio.h>\n#define SIZE 5\nvoid modifyElement1 (int b []);\nvoid modifyElement2 (int e);\nint main (void) {\n    int a[SIZE] = {0, 1, 2, 3, 4};\n    modifyElement1 (a);\n    printf (\"%d \", a[3]);\n    modifyElement2 (a[3]);\n    printf (\"%d\", a[3]);\n    return 0;\n}\nvoid modifyElement1 (int b[]) {\n    b[3] *= 2;\n}\nvoid modifyElement2 (int e) {\n    e *= 2;\n}",
   "o": [
    "3 3",
    "6 12",
    "3 6",
    "6 6"
   ],
   "a": 3,
   "fig": "img/q/104050_418_1318_23.webp"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式後，產生的輸出為何？\nvoid cube( int *nPtr, int nPtr2 ){\n   *nPtr = *nPtr * *nPtr * *nPtr;\n   nPtr2 = nPtr2 * nPtr2 * nPtr2;\n}\nint main( void ){\n    int num1 = 5;\n    int num2 = 4;\n    printf( \"%d %d \", num1, num2 );\n    cube( &num1, num2 );\n    printf( \"%d %d\", num1, num2 );\n}",
   "o": [
    "5 4 5 4",
    "5 4 125 64",
    "5 4 125 4",
    "5 4 5 64"
   ],
   "a": 2,
   "fig": "img/q/104050_418_1318_24.webp"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "下列以 C++語言撰寫的程式中，請問①②③④中共有幾個語法（syntax）上的錯誤？\nclass T1 {\npublic:\n    void foo() { val_ = val2_ = 0; } // ①\n    int val_; // ②\nprivate:\n    int val2_;\n};\nint main()\n{\n    T1 t;\n    t.foo(); // ③\n    t.val2_ = 0; // ④\n    return 0;\n}",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 0,
   "fig": "img/q/104050_418_1318_25.webp"
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式後，產生的輸出為何？\n #include <stdio.h>\n#include <iostream>\nint main()\n {\n     double i;\n     i=4.5+1/2;\n     printf(\"%f\", i);\n     system(\"PAUSE\");\n    return 0;\n}",
   "o": [
    "4.5",
    "5.0",
    "5",
    "2.75"
   ],
   "a": 0,
   "fig": "img/q/104050_418_1318_26.webp"
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "呼叫下列 C 語言函式 f 時，選項中何者會回傳 10？\nint f (int a) {\n    if( a <= 1 ) return 1;\n    else return a + f(a-1);\n}",
   "o": [
    "f(4)",
    "f(5)",
    "f(6)",
    "f(10)"
   ],
   "a": 0,
   "fig": "img/q/104050_418_1318_27.webp"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "有關 C 語言撰寫之程式，下列敘述何者正確？\n#include <stdio.h>\n#include <iostream>\nint main()\n {\n     char size;\n     scanf(\"%c\", &size);\n     switch(size)\n     {\n         case 'L': printf(\"171~180\");\n         case 'M': printf(\"166~170\");\n         case 'S': printf(\"160~165\");\n         default: printf(\" ERROR\\n\");\n         system(\"PAUSE\");\n     }\n     return 0;\n}",
   "o": [
    "輸入 L，則輸出 171~180",
    "輸入 M，則輸出 166~170",
    "輸入 S，則輸出 160~165",
    "輸入 S，則輸出 160~165 ERROR 並畫面暫停"
   ],
   "a": 3,
   "fig": "img/q/104050_418_1318_28.webp"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "有關 C 語言撰寫之程式，下列敘述何者正確？\n#include <stdio.h>\n#include <iostream>\nint main()\n{\n    int kbox(float x, float y);\n    int a, b, c;\n    scanf(\"%d, %d\", &a, &b);\n    c=kbox(a, b);\n    printf(\" %d\", c);\n    system(\"PAUSE\");\n    return 0;\n}\nint kbox(int x, int y)\n{\n     int z;\n     z=x>y ? x:y;\n     return(z);\n}",
   "o": [
    "若輸入兩個整數 16, 12，則輸出為 16",
    "若輸入兩個整數 16 12，則輸出為 16",
    "若輸入兩個整數 16, 12，則輸出為 12",
    "會出現錯誤訊息"
   ],
   "a": 3,
   "fig": "img/q/104050_418_1318_29.webp"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "有關 C++中 class 對於 data member 與 member function 存取權限的敘述，下列何者錯誤？",
   "o": [
    "提供 public、protected 與 private 三種存取權限",
    "若某 class A 的 data member 為 public，則在同一程式的其他函式都可以讀寫該 public data member",
    "class 的 constructor 的存取權限必須為 public",
    "若某 class A 的 data member 為 private，則所有不屬於 class A 的函式都不可以讀寫該 private data member"
   ],
   "a": 3
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "100 BaseT 乙太網路其中的 100 指的是：",
   "o": [
    "最大傳輸距離為 100 m",
    "傳輸的時脈頻率為 100 MHz",
    "最大傳輸速率為 100 Mbps",
    "最大網路容量為 100 個節點"
   ],
   "a": 2
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "對有關封包交換（packet switching）傳輸的敘述，下列何者錯誤？",
   "o": [
    "資料傳送路徑由網路節點動態選擇",
    "同步傳輸",
    "各個封包的傳送路徑不必相同",
    "傳輸通道頻寬不必固定"
   ],
   "a": 1
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "網址開頭的 https 係指 http 協定加上：",
   "o": [
    "SMTP",
    "SSL",
    "SNMP",
    "Web service"
   ],
   "a": 1
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "網路中負責尋找適當路徑以傳輸封包的設備是：",
   "o": [
    "橋接器（bridge）",
    "中繼器（relay）",
    "集線器（hub）",
    "路由器（router）"
   ],
   "a": 3
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "TCP 使用重複回應（duplicate ACK）機制之主要目的為何？",
   "o": [
    "控制單一連線上的網路流量",
    "偵測封包遺失",
    "進行封包排序",
    "建立網路連線"
   ],
   "a": 1
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "有關駭客攻擊的敘述，下列何者錯誤？",
   "o": [
    "不使用未加密的無線網路，是防禦欺騙基地台（rouge access point）的有效方法",
    "於網頁瀏覽器位址欄內輸入 http://3232238858，是使用隱藏欄位竄改（hidden field tampering）攻擊",
    "跨網站腳本（cross-site scripting, XSS）攻擊，是將腳本指令（script instruction）插入網頁中，造成使用者瀏覽網頁時受到影響",
    "所謂白帽駭客（whitehat hacker）是以類似駭客手法檢驗網路與系統安全的資訊安全專家"
   ],
   "a": 1
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "有關網路安全中蜜罐（honey pot）的敘述，下列何者錯誤？",
   "o": [
    "蜜罐可以讓攻擊者的行動受限制，以保護系統",
    "蜜罐可能先遭受攻擊，因而可以對管理者提供警示",
    "蜜罐可以引誘攻擊者攻擊，降低系統其他部分遭受攻擊的機會",
    "管理者可以在蜜罐中追蹤攻擊者的行動"
   ],
   "a": 0
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "超文件標記語言（HyperText Markup Language；HTML）是用來產生網頁的語言。下列有關超文件標記語言的敘述何者錯誤？",
   "o": [
    "網頁是由標頭（head）和主文（body）兩部分組成",
    "標籤（tag）說明了文件的格式",
    "標籤（tag）具備定義資料型態的能力",
    "標頭包含網頁標題及瀏覽器使用的參數"
   ],
   "a": 2
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "下列何種網際網路（Internet）的應用使用了 P2P（Peer-to-Peer）的架構？",
   "o": [
    "電子郵件",
    "VoIP（Voice over IP）",
    "搜尋引擎",
    "網頁瀏覽"
   ],
   "a": 1
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "我們經常使用 ping 指令得知網路連線是否正常，該指令使用何種協定？",
   "o": [
    "SMTP",
    "RFC",
    "ICMP",
    "RTP"
   ],
   "a": 2
  }
 ]
};
