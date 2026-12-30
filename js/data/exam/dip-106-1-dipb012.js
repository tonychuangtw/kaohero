/* 106 年　四等　計算機概要（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-106-1-dipb012'] = {
 "id": "dip-106-1-dipb012",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 106,
 "nth": 1,
 "code": "106150",
 "subj": "dipb012",
 "title": "106 年　四等　計算機概要",
 "subjName": "計算機概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "某處理器以 8 位元（bit）加法器進行無號整數（unsigned integer）運算，下列運算中，何者將產生溢位（overflow）？",
   "o": [
    "12+25",
    "37+128",
    "206+57",
    "128+127"
   ],
   "a": 2
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "關於執行緒（Thread）的敘述，下列何者錯誤？",
   "o": [
    "可由同一段程式碼產生多個執行緒",
    "與程序（Process）相較，執行緒間的執行可以非常快速地切換",
    "與程序相較，產生及結束的代價低",
    "與程序相較，對共享資料的保護性極佳"
   ],
   "a": 3
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "假設有一個名為 REGISTER 的表格，該表格定義了三個屬性（attribute）並且記錄了三筆資料列（tuple），如下表所示。針對該表格執行以下 SQL 查詢句：「select avg(GRADE) from REGISTER where COURSE = 'DB';」，則會輸出下列何值？\nID｜COURSE｜GRADE\nB01｜DB｜60\nB01｜PL｜30\nB02｜DB｜90",
   "o": [
    "60",
    "75",
    "90",
    "180"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "若使用某個繪圖軟體繪製一張海報，一般而言，將該海報儲存成下列那個格式，所產生的檔案會最大？",
   "o": [
    "GIF（Graphics Interchange Format）",
    "JPEG（Joint Photographic Experts Group）",
    "TIFF（Tagged Image File Format）",
    "BMP（Bitmap）"
   ],
   "a": 3
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "作業系統的檔案結構通常都是以何種結構呈現？",
   "o": [
    "環狀",
    "星狀",
    "樹狀",
    "堆疊"
   ],
   "a": 2
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "下列何者是專指作業系統核心（Kernel）提供給程序（Process）的服務介面？",
   "o": [
    "應用程式介面（API）",
    "系統呼叫（System Calls）",
    "系統中斷（Interrupt）",
    "系統例外（Exception）"
   ],
   "a": 1
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "在 OSI（Open System Interconnection）參考模型下，下列何者為第二層通訊使用的位址？",
   "o": [
    "MAC address",
    "IP address",
    "PORT number",
    "Sequence number"
   ],
   "a": 0
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "在關聯式資料庫設計中，下列那一個過程可降低資料重複？",
   "o": [
    "關聯化",
    "結構化",
    "模組化",
    "正規化"
   ],
   "a": 3
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "根據下列那種進位法，有可能會表示出含有英文字母的合理數字，如「AE.75」？",
   "o": [
    "2 進位",
    "4 進位",
    "8 進位",
    "16 進位"
   ],
   "a": 3
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "有一線上影片以每秒 50 個畫面（frame）來播放，每個畫面的解析度為 800 × 600，每個畫素（pixel）以 24 位元來表示，壓縮率為 100：1，則至少需要多少傳輸頻寬（transmission bandwidth），才能夠即時順暢播放影片？",
   "o": [
    "120 KB/s，其中 B 代表 byte(s)",
    "360 KB/s",
    "1 MB/s",
    "720 KB/s"
   ],
   "a": 3
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "關於下列四圖之說明，何者錯誤？",
   "o": [
    "圖 A 的 preorder 序列為 1 2 3，postorder 序列為 3 2 1",
    "圖 B 的 preorder 序列為 1 2 3，postorder 序列為 3 2 1",
    "圖 C 的 preorder 序列為 1 2 3 4 5，postorder 序列為 3 2 5 4 1",
    "圖 D 的 preorder 序列為 1 2 3 4 5，postorder 序列為 3 2 1 5 4"
   ],
   "a": 3,
   "fig": "img/q/106150_816_1706_11.webp"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "若根據 C 語言的語法，執行以下指令宣告一個陣列：「int temp[2][3];」，則此陣列可以存放幾個整數值？",
   "o": [
    "5",
    "6",
    "8",
    "12"
   ],
   "a": 1
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "下圖的二元搜尋樹（Binary Search Tree）中，已知 B < A < C，下列敘述何者正確？",
   "o": [
    "B 是全部數字中最小的",
    "F 是全部數字中最小的",
    "C 是全部數字中最大的",
    "G 是全部數字中最大的"
   ],
   "a": 2,
   "fig": "img/q/106150_816_1706_13.webp"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "一個有向圖（Directed Graph），以深度搜尋法（Depth-first Search）尋訪各節點，下列何種走訪順序是可能產生的？",
   "o": [
    "ADECBFG",
    "ADECFGB",
    "ABCDEFG",
    "ABCDEGF"
   ],
   "a": 3,
   "fig": "img/q/106150_816_1706_14.webp"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "若某一無迴路無向圖（acyclic undirected graph）含有 n 個頂點（vertices），則該圖最多有幾個邊（edges）？",
   "o": [
    "n–1",
    "n",
    "n+1",
    "2n–1"
   ],
   "a": 0
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "對一個有 12 個節點的二元搜尋樹（Binary Search Tree）作後序訪問（Postorder Traversal），並依序輸出訪問節點的數值，其結果如下（次序由左至右）：3, 4, 6, 5, 8, 15, 19, 18, 16, 12, 24, 20。在此樹中有多少個節點為葉節點（Leaf）？",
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
   "q": "關於實作快速排序法（quick sort），下列那種資料結構是有助益的？",
   "o": [
    "堆疊（stack）",
    "集合（set）",
    "串列（list）",
    "佇列（queue）"
   ],
   "a": 0
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "執行下列指令的輸出為何？\nint a[3][3]={0},i,j;\nfor (i=0,j=i;i<3;i++,j=i)\n  for (;j<3;j++)\n   {\n     if (i==j)\n       a[i][j]=1;\n     printf(\"%d \",a[i][j]);\n   }",
   "o": [
    "1 0 0",
    "1 0 0 0 1 0 0 0 1",
    "1 0 0 1 0 1",
    "1 1 1"
   ],
   "a": 2
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "下列 C++程式執行後螢幕呈現的結果為何？\nclass fraction {\nprivate:\n  int num;\n  int den;\npublic:\n  fraction(int x=0, int y=1) { num = x; den = y; }\n  fraction operator ++() { num += den; return *this; }\n  fraction operator +(int i) { num =2*(num+ i*den); den += den; return *this; }void print() { printf(\"%d/%d\\n\", num, den);}\n};\nint main(){\n  fraction BB(2, 3);\n  fraction CC(1, 2);\n  CC = ++BB + 2;\n  CC.print();\n  return 0;\n}",
   "o": [
    "22/6",
    "1/2",
    "8/3",
    "11/3"
   ],
   "a": 0
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C++程式碼後，螢幕印出的數字為何？\nint f1(int x){\n     if(x<=0) return 1;\n     return f1(x-2)+f1(x-4);\n}\nint main() {\n     cout<< f1(8) <<endl;\n     return 0;\n}",
   "o": [
    "6",
    "8",
    "10",
    "12"
   ],
   "a": 1
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C++程式碼後，螢幕印出的數字為何？\nint f2(int x){\n     static int y=3;\n     y++;\n     return (x+y);\n}\nint main() {\n     cout<< f2(1)+f2(2)+f2(3) <<endl;\n     return 0;\n}",
   "o": [
    "15",
    "18",
    "20",
    "21"
   ],
   "a": 3
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是使用程序（procedure）的優勢？",
   "o": [
    "將功能模組化",
    "抽離複雜運算中的部分運算，以利於理解程式",
    "減少程式中重複出現的程式碼片段",
    "加快程式執行速度"
   ],
   "a": 3
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "使用選擇排序法（selection sort）對 n 個數字排序，在最佳情況（best case）及最糟情況（worst case）下，其時間複雜度（time complexity）為何？",
   "o": [
    "最佳情況：Θ(n)；最糟情況：Θ(n²)",
    "最佳情況：Θ(n²)；最糟情況：Θ(n²)",
    "最佳情況：Θ(n)；最糟情況：Θ(n log n)",
    "最佳情況：Θ(n log n)；最糟情況：Θ(n²)"
   ],
   "a": 1
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "關於副程式之敘述，下列何者正確？",
   "o": [
    "副程式對程序式語言（procedural languages）是很重要的，但不被用於物件導向式語言（object-oriented languages）",
    "副程式可叫用（call）預先定義好的程序，對隸屬於副程式的區域變數（local variables）進行運算",
    "主程式在叫用副程式之前，會先幫副程式建立所屬的區域變數",
    "主程式無法要求副程式，對主程式所產生的變數（variables），進行運算"
   ],
   "a": 1
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，產生的輸出為何？\n#include <stdio.h>\nint main() {\n    int a = -1, b = -2;\n    if ( a < 0 && b < 0 ) {\n       a++;\n       b++;\n    }\n    else if (a < 0 || b > 2) {\n       a++;\n       b--;\n    }\n    else {\n       a--;\n       b--;\n    }\n    printf(\"a=%d; b=%d\\n\", a, b);\n    return 0;\n}",
   "o": [
    "a = 1; b = -2",
    "a = 0; b = -1",
    "a = -2; b = -3",
    "a = -1; b = -4"
   ],
   "a": 1
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "下列那一個電路可以實現布林函數 Y = A̅ + BC + D ？",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "needfig": true,
   "fig": "img/q/106150_816_1706_26.webp",
   "a": 1
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "在 C 語言中可以定義巨集（Macro），有關巨集的敘述，下列何者錯誤？",
   "o": [
    "與函數相比，使用巨集所生成的程式碼執行較快速",
    "與函數相比，使用多次巨集所生成的程式碼大小比較小",
    "使用巨集可以提高程式可讀性",
    "巨集不牽涉程式控制權的移轉"
   ],
   "a": 1
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "下列那一種網路傳輸技術，單位時間可以傳遞的資料量最大？",
   "o": [
    "WiFi",
    "Ethernet",
    "Bluetooth",
    "Zigbee"
   ],
   "a": 1
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "Windows 作業系統中改變下列那一樣設定，可能造成系統安全上的疑慮？",
   "o": [
    "防火牆",
    "佈景主題",
    "資源回收桶之大小",
    "螢幕解析度"
   ],
   "a": 0
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "標準 C 語言中關於迴圈（loop）的控制敘述（control statements），下列何者錯誤？",
   "o": [
    "do 迴圈是一種後測試的迴圈",
    "for 迴圈是一種先測試的迴圈",
    "foreach 迴圈是一種先測試的迴圈",
    "while 迴圈是一種先測試的迴圈"
   ],
   "a": 2
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "IP 封包包含了 IP 表頭（header）與 IP 承載資料（payload）兩部分，在表頭中，TTL 指的是下列何種資訊？",
   "o": [
    "封包在網路上的存活時間",
    "封包的總長度",
    "分割後的封包相對原來封包的位移量",
    "使用的 IP 版本"
   ],
   "a": 0
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "配有無線網路功能的裝置，須配合下列何者才可連上網路？",
   "o": [
    "AP",
    "分配器",
    "集線器",
    "分享器"
   ],
   "a": 0
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "下列何者可用來對網路使用者做身分認證？",
   "o": [
    "數位簽章技術",
    "資料加密技術",
    "電腦稽核",
    "存取控制技術"
   ],
   "a": 0
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "小明知道如何燒錄光碟，班上同學請他幫忙燒錄一份版權軟體帶回家使用，他最符合資訊倫理的回答是：",
   "o": [
    "「我幫你拷貝，但你要答應我不告訴任何人哦！」",
    "「我不知道如何燒錄光碟耶！」",
    "「我不能夠幫你拷貝光碟，因為這違反著作權法！」",
    "「我幫你拷貝，但你不可以再拷貝給其他人哦！」"
   ],
   "a": 2
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "縮短網路實體線路的長度，可以降低路由器在轉送封包時之何種延遲？",
   "o": [
    "處理延遲（Processing Delay）",
    "佇列延遲（Queuing Delay）",
    "傳輸延遲（Transmission Delay）",
    "遞送延遲（Propagation Delay）"
   ],
   "a": 3
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "雲端計算是目前熱門的網路服務觀念，其服務類型不包含下列何者？",
   "o": [
    "使用者即服務（User as a Service, UaaS）",
    "軟體即服務（Software as a Service, SaaS）",
    "平台即服務（Platform as a Service, PaaS）",
    "基礎設施即服務（Infrastructure as a Service, IaaS）"
   ],
   "a": 0
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "給定以下的 C 語言函式宣告：\ndouble fn1(void);\nint fn2(int n,double x);\ndouble fn3(double,int,double,int) ;\ndouble fn4(int a,int b,int c,int d);\n則下列各函式呼叫敘述中，何者在編譯時會發生錯誤？",
   "o": [
    "int a; a = fn1();",
    "int a = 0, b = 0; b = fn2(a,b);",
    "double r = 0.0; int a = 0; a = fn3(r,a,r,a) ;",
    "int a = 0, b = 0, c = 0, d = 0, e = 0; a = fn4(a,b,c,d,e);"
   ],
   "a": 3
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "關於 LTE 的描述，下列何者錯誤？",
   "o": [
    "具有傳輸範圍廣的特性",
    "是目前正在推動的行動網路技術",
    "屬於 3.5G",
    "能與 GSM 網路相容"
   ],
   "a": 2
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "二元搜尋法（binary search）最適合下列那種情況？",
   "o": [
    "非排序的項目（unordered items），循序存取設備（sequential access devices）",
    "非排序的項目，隨機存取設備（random access devices）",
    "已排序的項目（ordered items），循序存取設備",
    "已排序的項目，隨機存取設備"
   ],
   "a": 3
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 程式後，產生的輸出為何？\n#include <stdio.h>\nint f1(int *x, int y, char *z);\nint main (void){\n    int a = 3;\n    int b = 10;\n    char c[] = \"Uave a great day!\";\n    f1(&a,b,c);\n    printf(\"a = %d, b = %d, c = %s\\n\", a, b, c);\n   return 0;\n}\nint f1(int *x, int y, char *z){\n    *x = *x+2;\n    y = *x + y;\n    *z = 'H';\n    *(z+7) = 'G';\n}",
   "o": [
    "a = 5, b = 10, c = Have a Great day!",
    "a = 3, b = 10, c = Have a great day!",
    "a = 3, b = 13, c = Uave a Great day!",
    "a = 3, b = 10, c = Uave a great day!"
   ],
   "a": 0
  }
 ]
};
