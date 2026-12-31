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
   "a": 2,
   "exp": "✅ (C) 8 位元無號整數的範圍是 0～255（2⁸－1）。206＋57＝263＞255，最高位會產生進位而放不進 8 位元，結果只剩 263－256＝7，所以溢位。\n❌ (A) 12＋25＝37，遠小於 255，不會溢位。\n❌ (B) 37＋128＝165，仍在 0～255 之內。若誤當成有號數（－128～127）才會覺得 128 放不下，但題目指定無號整數。\n❌ (D) 128＋127＝255，剛好等於最大值 11111111，還沒有超過，不算溢位。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》Arithmetic for Computers 章"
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
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤，故為本題答案。同一程序內的執行緒共用程式碼、全域資料與開啟的檔案，彼此之間沒有記憶體隔離，一個執行緒可能改壞另一個正在用的資料，必須靠互斥鎖等同步機制保護；保護性較好的是各有獨立位址空間的程序。\n❌ (A) 敘述正確。同一段程式碼可以建立多個執行緒，各自擁有自己的程式計數器、暫存器與堆疊。\n❌ (B) 敘述正確。同一程序的執行緒切換時不必更換位址空間，只需保存與回復少量的執行狀態，所以比程序切換快。\n❌ (C) 敘述正確。執行緒共用所屬程序的資源，建立時不必重新配置整個位址空間，產生與結束的代價都較低。\n📚 出處：Silberschatz 等《Operating System Concepts》Threads & Concurrency 章"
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
   "a": 1,
   "exp": "✅ (B) WHERE COURSE = 'DB' 先篩出 B01（60 分）與 B02（90 分）兩筆，再由 avg(GRADE) 取平均：(60＋90)÷2＝75。\n❌ (A) 60 只是 B01 的 DB 成績；若不加 WHERE，三筆平均 (60＋30＋90)÷3 也會是 60，但本題有篩選條件。\n❌ (C) 90 是 DB 課程的最高分，要用 max(GRADE) 才會得到。\n❌ (D) 180 是三筆成績的總和 60＋30＋90，等於沒有篩選又用了 sum(GRADE)。\n📚 出處：Silberschatz 等《Database System Concepts》Introduction to SQL 章（聚合函數）"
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
   "a": 3,
   "exp": "✅ (D) BMP 通常不壓縮，直接逐點記錄每個像素的顏色，檔案大小約為「寬×高×每像素位元組數」，所以同一張海報存成 BMP 一般最大。\n❌ (A) GIF 最多 256 色（每像素最多 8 位元），又使用 LZW 壓縮，檔案較小。\n❌ (B) JPEG 採破壞性壓縮，捨去人眼較不敏感的細節，檔案通常比未壓縮的點陣圖小很多。\n❌ (C) TIFF 可以選擇不壓縮，也可以用 LZW 等方式壓縮；若存成不壓縮，或另外保存圖層等資訊，大小可能接近甚至超過 BMP。但 TIFF 支援並常搭配壓縮，題目問的是「一般而言」，仍以通常不壓縮的 BMP 最適當。\n📚 出處：Brookshear《Computer Science: An Overview》Data Storage 章（影像表示與資料壓縮）"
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
   "a": 2,
   "exp": "✅ (C) 作業系統的檔案系統由根目錄開始，目錄下可以再放子目錄與檔案，一層一層分支，形成階層式的樹狀結構；路徑就是從根走到某個節點的路線。\n❌ (A) 環狀沒有明確的根與上下層關係，常見於網路拓樸，不是一般目錄的組織方式。\n❌ (B) 星狀是所有節點都連到一個中心，也是網路拓樸用語，無法表達多層子目錄。\n❌ (D) 堆疊是後進先出的資料結構，用於函式呼叫等情形，不能用來依名稱分層管理檔案。\n📚 出處：Silberschatz 等《Operating System Concepts》File-System Interface 章（目錄結構）"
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
   "a": 1,
   "exp": "✅ (B) 系統呼叫是核心開放給程序的服務入口。程序執行於使用者模式，要讀寫檔案、建立程序或使用裝置時，須透過系統呼叫切換到核心模式，由核心代為完成。\n❌ (A) API 是提供給程式設計者的函式介面，範圍較廣，可以由函式庫提供，其中有些函式根本不進入核心；它常把系統呼叫包裝起來，但不是「專指」核心提供的介面。\n❌ (C) 中斷是硬體等事件通知 CPU 暫停目前工作、轉去處理的機制，不是供程序要求服務的介面。\n❌ (D) 例外是執行指令時發生的異常狀況，例如除以零或分頁錯誤，由核心接手處理，並不是一組服務介面。\n📚 出處：Silberschatz 等《Operating System Concepts》Operating-System Structures 章（System Calls）"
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
   "a": 0,
   "exp": "✅ (A) OSI 第二層是資料連結層，負責同一鏈路上相鄰節點間的訊框傳送，訊框標頭使用 MAC 位址標示來源與目的網路介面。\n❌ (B) IP 位址用於第三層（網路層），供跨網路的定址與路由。\n❌ (C) 埠號用於第四層（傳輸層），用來分辨同一台主機上的不同應用程式。\n❌ (D) 序號是用來排列資料順序與確認是否遺失的欄位，例如 TCP 的序號，本身不是位址。\n📚 出處：Tanenbaum《Computer Networks》The Medium Access Control Sublayer 章"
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
   "a": 3,
   "exp": "✅ (D) 正規化依照屬性間的相依關係，把一個大表拆成數個較單純的表，再用鍵值關聯，使同一項事實盡量只存一次，因此能降低資料重複，並避免新增、修改、刪除時的異常。\n❌ (A) 「關聯化」不是消除重複資料的標準設計程序；資料放進關聯表之後仍可能大量重複，還要再做正規化。\n❌ (B) 結構化多指有固定格式的資料，或結構化程式設計，與去除重複資料無直接關係。\n❌ (C) 模組化是把程式或系統切成獨立單元，屬於軟體設計的方法。\n📚 出處：Silberschatz 等《Database System Concepts》Relational Database Design 章（正規化）"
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
   "a": 3,
   "exp": "✅ (D) 16 進位需要 16 個符號，除了 0～9 之外，用 A～F 代表 10～15，所以 AE.75 是合理的 16 進位數；其整數部分 AE＝10×16＋14＝174。\n❌ (A) 2 進位只能使用 0 與 1，連 7、5 都不能出現。\n❌ (B) 4 進位只能使用 0～3，不會有英文字母。\n❌ (C) 8 進位只能使用 0～7；小數部分的 75 雖然合法，但 A、E 不是 8 進位的符號。\n📚 出處：Mano《Digital Design》Digital Systems and Binary Numbers 章（數字系統）"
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
   "a": 3,
   "exp": "✅ (D) 每個畫面 800×600×24 位元＝800×600×3 位元組＝1,440,000 B；每秒 50 個畫面為 1,440,000×50＝72,000,000 B/s；壓縮率 100：1，再除以 100 得 720,000 B/s＝720 KB/s（以 1 KB＝1000 B 計）。\n❌ (A) 120 KB/s 只有所需的六分之一，資料來不及送達，播放會停頓。\n❌ (B) 360 KB/s 只有所需的一半，相當於每秒只能傳 25 個畫面。\n❌ (C) 1 MB/s 雖然足以順暢播放，但題目問「至少」需要多少，720 KB/s 就夠了，所以不是最低需求。\n📚 出處：算式 800×600×3×50÷100＝720,000 B/s；概念見 Brookshear《Computer Science: An Overview》Data Storage 章"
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
   "fig": "img/q/106150_816_1706_11.webp",
   "exp": "✅ (D) 此說明錯誤，故為本題答案。圖 D 中 1 的左子為 2、右子為 4，3 是 2 的右子，5 是 4 的右子。前序 1 2 3 4 5 沒錯，但後序是「左、右、根」，根 1 必須最後輸出，正確為 3 2 5 4 1，不是 3 2 1 5 4。\n❌ (A) 說明正確。圖 A 為 1 的左子 2、2 的右子 3，前序 1 2 3，後序 3 2 1。\n❌ (B) 說明正確。圖 B 為 1 的右子 2、2 的左子 3，前序與後序也是 1 2 3 與 3 2 1；可見只有前序與後序，不一定能決定唯一的二元樹。\n❌ (C) 說明正確。圖 C 的 5 是 4 的左子，前序 1 2 3 4 5；後序先走左子樹得 3 2，再走右子樹得 5 4，最後是 1。\n📚 出處：Horowitz 等《Fundamentals of Data Structures in C》Trees 章（二元樹走訪）"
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
   "a": 1,
   "exp": "✅ (B) int temp[2][3] 宣告一個 2 列、每列 3 個元素的二維陣列，元素個數為 2×3＝6，可存 6 個整數，索引由 temp[0][0] 到 temp[1][2]。\n❌ (A) 5 是把 2 與 3 相加，但二維陣列的元素個數要用相乘。\n❌ (C) 8 是 2³，把兩個維度誤當成底數與指數。\n❌ (D) 12 等於 3×4，是誤把索引當成 0～2 與 0～3；C 語言中括號內是元素個數，索引最大值為個數減 1。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Pointers and Arrays 章（多維陣列）"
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
   "fig": "img/q/106150_816_1706_13.webp",
   "exp": "✅ (C) 二元搜尋樹中，左子樹的值都小於根，右子樹的值都大於根，最大值是從根一路往右走到底的節點。圖中 A 的右子是 C，而 C 只有左子 E、沒有右子，所以 C 最大。整棵樹由小到大為 D＜F＜B＜A＜E＜G＜C。\n❌ (A) B 還有左子 D，D 與 F 都比 B 小，所以 B 不是最小。\n❌ (B) F 是 D 的右子，所以 F＞D；最小的是一路往左走到底的 D。\n❌ (D) G 是 E 的右子，只代表 G＞E；但 E、G 都在 C 的左子樹內，所以 G＜C。\n📚 出處：Cormen 等《Introduction to Algorithms》Binary Search Trees 章"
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
   "fig": "img/q/106150_816_1706_14.webp",
   "exp": "✅ (D) 圖中的邊為 A→B、D、F；B→C；D→E、G；E→C；F→E、G；G→C。從 A 走 B、再到 C，C 沒有出邊，回到 A；改走 D、E，E 的 C 已訪問，回到 D；D 還有未訪問的 G，走 G；再回到 A 走 F，得 ABCDEGF。\n❌ (A) ADEC 之後退回 D，D 還有未訪問的鄰點 G，必須先走 G，不能直接回到 A 去走 B。\n❌ (B) ADEC 之後同樣應先走 D 的另一個鄰點 G，不能跳去 F。\n❌ (C) ABCDE 之後退回 D，G 尚未訪問，應先走 G 再走 F，所以不會是 F 在 G 之前。\n📚 出處：Cormen 等《Introduction to Algorithms》Elementary Graph Algorithms 章（Depth-first search）"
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
   "a": 0,
   "exp": "✅ (A) 無迴路的無向圖就是森林。若有 n 個頂點、k 個連通分量，每個分量都是一棵樹，邊數比頂點數少 1，總邊數為 n－k；k 最小為 1（整張圖連通成一棵樹），所以最多 n－1 個邊。\n❌ (B) n 個頂點若有 n 個邊，必定含有迴路，例如 3 個頂點、3 個邊就是三角形。\n❌ (C) n＋1 比 n－1 還多 2 個邊，更不可能沒有迴路。\n❌ (D) 2n－1 在 n≥1 時大於 n－1，同樣超過樹的邊數上限。\n📚 出處：Cormen 等《Introduction to Algorithms》附錄 Sets, Etc.（樹的性質）"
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
   "a": 2,
   "exp": "✅ (C) 後序的最後一個是根，再依大小分左右子樹。根 20：左邊為 3,4,6,5,8,15,19,18,16,12，右邊為 24。根 12：左邊 3,4,6,5,8，右邊 15,19,18,16。根 8 只有左子 5；5 的左子為 4（4 的左子為 3）、右子為 6。根 16 的左子為 15、右子為 18（18 的右子為 19）。沒有子節點的是 3、6、15、19、24，共 5 個。\n❌ (A) 3 個太少；光是 12 的左子樹就有 3、6，右子樹又有 15、19。\n❌ (B) 4 個通常是漏算了根 20 的右子 24，它沒有子節點，也是葉節點。\n❌ (D) 6 個是多算了，例如把 4 或 18 當成葉節點，但 4 有左子 3，18 有右子 19。\n📚 出處：Cormen 等《Introduction to Algorithms》Binary Search Trees 章"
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
   "a": 0,
   "exp": "✅ (A) 快速排序每次分割後，要分別處理左右兩段。遞迴寫法由系統的呼叫堆疊記住尚未處理的區段；改成非遞迴時，也是自己用堆疊存放各區段的左右邊界，處理完一段再彈出下一段。\n❌ (B) 集合強調元素不重複與成員查詢，沒有順序，不適合記錄遞迴的返回狀態。\n❌ (C) 串列可以存放待排序的資料，但它是資料的儲存方式，不是快速排序控制遞迴所需要的結構；而且鏈結串列不能隨機存取，常見的陣列分割法反而不方便。\n❌ (D) 佇列是先進先出，若拿來存待處理區段也能排完，但不符合遞迴後進先出的順序，待處理區段也可能累積較多，所以不如堆疊適當。\n📚 出處：Cormen 等《Introduction to Algorithms》Quicksort 章"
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
   "a": 2,
   "exp": "✅ (C) 外層每次先做 i++ 再做 j=i，所以內層的 j 都從 i 開始，只走對角線與其右上方。i＝0 時 j＝0,1,2，印 1 0 0；i＝1 時 j＝1,2，印 1 0；i＝2 時 j＝2，印 1。合起來是 1 0 0 1 0 1。\n❌ (A) 1 0 0 只是 i＝0 那一輪的輸出；j 會在外層更新時重設為 i，所以後面兩輪仍會執行。\n❌ (B) 這是 j 每次都從 0 開始、印出整個 3×3 單位矩陣的結果，但本題的 j 從 i 開始。\n❌ (D) 1 1 1 是只印對角線元素的結果；但 printf 不在 if 的範圍內，i≠j 時也會印出 0。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Control Flow 章（for 迴圈）"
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
   "a": 0,
   "exp": "✅ (A) BB 為 2/3。++BB 執行 num += den，得 num＝2＋3＝5、den＝3，回傳 5/3。接著 +2 執行 num＝2×(5＋2×3)＝22，den＝3＋3＝6，回傳後指定給 CC，印出 22/6；print() 沒有約分，所以照原樣輸出。\n❌ (B) 1/2 是 CC 的初始值，但 CC 已被 ++BB + 2 的結果覆蓋。\n❌ (C) 8/3 是 2/3＋2 的數學結果，漏掉了前面的 ++，也沒有依照題目自訂的 + 計算。\n❌ (D) 11/3 是 5/3＋2 的數學結果，數值上與 22/6 相等，但題目的 + 會把分子、分母都變成 2 倍，而且程式不會約分，螢幕顯示的是 22/6。\n📚 出處：Stroustrup《The C++ Programming Language》Operator Overloading 章"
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
   "a": 1,
   "exp": "✅ (B) x≤0 時回傳 1，由小往大推：f1(2)＝f1(0)＋f1(－2)＝1＋1＝2；f1(4)＝f1(2)＋f1(0)＝2＋1＝3；f1(6)＝f1(4)＋f1(2)＝3＋2＝5；f1(8)＝f1(6)＋f1(4)＝5＋3＝8。\n❌ (A) 6 不符合遞迴結果；f1(6)＝5、f1(4)＝3，相加應為 8。\n❌ (C) 10 偏大；各項依序為 2、3、5、8，數列中沒有 10。\n❌ (D) 12 也不符合；即使再往下算，f1(10)＝f1(8)＋f1(6)＝13，也不是 12。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Functions and Program Structure 章（遞迴）"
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
   "a": 3,
   "exp": "✅ (D) y 是 static 區域變數，只初始化一次，之後每次呼叫都保留上次的值。三次呼叫時 y 依序變成 4、5、6，回傳 1+4=5、2+5=7、3+6=9，總和 5+7+9=21。即使編譯器以不同順序呼叫三個函式，總和仍是 (1+2+3)+(4+5+6)=21。\n❌ (A) 15 只是三次 y 值的和 4+5+6，漏加了參數 x 的 1+2+3=6。\n❌ (B) 18 是把 y 當成一般區域變數，以為每次呼叫都重設為 3 再加 1，得 (1+4)+(2+4)+(3+4)=5+6+7=18，錯在忽略 static 會保留前次的值。\n❌ (C) 20 不符合任何正確的執行過程，逐次追蹤 y=4、5、6 後相加必為 21。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Functions and Program Structure 章（Static Variables）"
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
   "a": 3,
   "exp": "✅ (D) 程序的好處在於程式的組織、重用與維護，不在速度。呼叫程序時要傳遞參數、保存返回位址、建立堆疊框架並轉移控制權，反而可能多出一些執行成本，所以「加快執行速度」不是使用程序的優勢。\n❌ (A) 把不同功能分別寫成程序，正是模組化的作法，方便分工、測試與維護，是優勢。\n❌ (B) 把複雜運算的一部分抽出來命名成程序，閱讀者可先掌握整體流程再看細節，有助理解，是優勢。\n❌ (C) 重複出現的程式碼可寫成一個程序再多次呼叫，減少重複，修改時也只需改一處，是優勢。\n📚 出處：Sebesta《Concepts of Programming Languages》Subprograms 章"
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
   "a": 1,
   "exp": "✅ (B) 選擇排序每一輪都要從尚未排序的部分掃描找出最小（或最大）值，不論資料原本是否已排好，比較次數都是 (n−1)+(n−2)+…+1=n(n−1)/2，因此最佳與最糟情況都是 Θ(n²)。\n❌ (A) 最佳 Θ(n)、最糟 Θ(n²) 是插入排序（或加上提前結束判斷的氣泡排序）的特性；選擇排序無法因資料已排序而提早結束。\n❌ (C) 選擇排序的最佳情況不是 Θ(n)，最糟情況的比較次數為 n(n−1)/2，也不可能降到 Θ(n log n)。\n❌ (D) 最佳 Θ(n log n)、最糟 Θ(n²) 是典型快速排序的特性，不是選擇排序。\n📚 出處：Sedgewick & Wayne《Algorithms》Elementary Sorts 節（Selection sort）"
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
   "a": 1,
   "exp": "✅ (B) 副程式內可以再呼叫其他已定義好的程序（例如函式庫函式），並把自己的區域變數當作引數傳入，由該程序進行運算，這是很常見的用法。\n❌ (A) 物件導向語言同樣使用副程式，類別中的方法（method）就是副程式的一種，並非不被使用。\n❌ (C) 副程式的一般區域變數是在副程式被呼叫、開始執行時才配置，不是由主程式在呼叫之前先幫它建立。\n❌ (D) 主程式可以透過參數傳遞（傳值、傳址或傳參考）把自己的變數交給副程式運算，傳址或傳參考時副程式還能直接修改該變數。\n📚 出處：Sebesta《Concepts of Programming Languages》Subprograms 章"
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
   "a": 1,
   "exp": "✅ (B) 初始 a=-1、b=-2，第一個條件 a<0 && b<0 兩邊都成立，執行 a++ 與 b++，得 a=0、b=-1。if–else if–else 只會執行其中一個區塊，其餘略過，所以輸出 a=0; b=-1。\n❌ (A) a 只遞增一次，由 -1 變成 0，不會變成 1；b 也有遞增，不會停在 -2。\n❌ (C) a=-2、b=-3 是執行最後 else 區塊（a--、b--）的結果，但第一個條件已成立，不會走到 else。\n❌ (D) 沒有任何一個區塊會讓 a 維持 -1 且 b 變成 -4，與程式流程不符。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Control Flow 章（Else-If）"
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
   "a": 1,
   "exp": "✅ (B) 圖中 A 經過反相器得 A̅，B、C 進入 AND 閘得 BC，再與 D 一起送入三輸入 OR 閘，輸出 Y=A̅+BC+D，與題目相同。\n❌ (A) A̅ 與 B 進 OR 閘、C 與 D 進 OR 閘，最後用 AND 閘合併，得 Y=(A̅+B)(C+D)，不是所求。\n❌ (C) A̅ 與 B 先做 OR，再與 C 做 AND，最後與 D 做 OR，得 Y=(A̅+B)C+D=A̅C+BC+D，A̅ 多受 C 限制，與所求不同。\n❌ (D) A、B 進 NOR 閘，C、D 進 OR 閘，最後做 AND，得 Y=(A+B)̅·(C+D)，也就是 A̅·B̅·(C+D)，不是所求。\n📚 出處：Mano & Ciletti《Digital Design》Boolean Algebra and Logic Gates 章"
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
   "a": 1,
   "exp": "✅ (B) 這句敘述錯誤。巨集由前置處理器在每個使用處直接展開成程式碼，使用越多次，重複的程式碼越多，產生的程式通常比較大；函式的程式碼只有一份，各處以呼叫方式共用。\n❌ (A) 敘述正確。巨集直接展開，省去函式呼叫的參數傳遞、堆疊處理與返回，一般執行較快。\n❌ (C) 敘述正確。以有意義的名稱代替常數或常用運算式，可提高程式可讀性。\n❌ (D) 敘述正確。巨集只是編譯前的文字替換，執行時不像函式呼叫那樣要跳到別處再返回，不牽涉控制權移轉。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Functions and Program Structure 章（The C Preprocessor）"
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
   "a": 1,
   "exp": "✅ (B) Ethernet（乙太網路）是有線網路技術，使用雙絞線或光纖，訊號穩定、干擾少，標準速率已發展到每秒數十 Gb 以上，是四者中單位時間可傳資料量最大的。\n❌ (A) WiFi 是無線區域網路，頻寬由同一範圍的裝置共享，又受距離與干擾影響。新標準的 WiFi 可能快過低階的乙太網路，但就技術的最高速率比較仍不如 Ethernet。\n❌ (C) Bluetooth（藍牙）用於短距離個人裝置連線，如耳機、鍵盤，傳輸速率遠低於 Ethernet。\n❌ (D) Zigbee 為低功耗、低速率的無線感測與控制應用而設計，傳輸速率是四者中最低的一類。\n📚 出處：Tanenbaum & Wetherall《Computer Networks》The Medium Access Control Sublayer 章"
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
   "a": 0,
   "exp": "✅ (A) 防火牆負責依規則過濾進出電腦的網路連線。若關閉防火牆或任意開放連接埠、允許不明程式通過，外部攻擊或惡意程式就較容易進入，會造成安全疑慮。\n❌ (B) 佈景主題只改變桌面背景、色彩與音效等外觀，變更這項設定不影響系統的防護機制。\n❌ (C) 資源回收桶大小只決定可暫存多少已刪除的檔案，影響的是磁碟空間與檔案能否還原，與防護無關。\n❌ (D) 螢幕解析度只影響畫面顯示的精細程度，不涉及系統安全。\n📚 出處：Stallings & Brown《Computer Security: Principles and Practice》Firewalls and Intrusion Prevention Systems 章"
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
   "a": 2,
   "exp": "✅ (C) 這句敘述錯誤。標準 C 語言的迴圈敘述只有 while、do-while 和 for 三種，沒有 foreach；foreach 是 C#、PHP 等其他語言提供的語法。\n❌ (A) 敘述正確。do-while 先執行迴圈本體，再檢查條件，屬於後測試迴圈，本體至少執行一次。\n❌ (B) 敘述正確。for 在每次執行本體前先檢查條件，屬於先測試迴圈，條件一開始不成立就一次也不執行。\n❌ (D) 敘述正確。while 先判斷條件，成立才執行本體，屬於先測試迴圈。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Control Flow 章"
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
   "a": 0,
   "exp": "✅ (A) TTL 是 Time to Live，表示封包在網路上的存活時間。實作上封包每經過一個路由器就減 1，減到 0 時封包被丟棄，避免因路由迴圈而無止盡地在網路上流轉。\n❌ (B) 封包總長度記錄在 Total Length 欄位，不是 TTL。\n❌ (C) 分割後的片段相對於原封包的位移量，記錄在 Fragment Offset 欄位，供目的端重組使用。\n❌ (D) 使用的 IP 版本（如 IPv4、IPv6）記錄在 Version 欄位。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》網路層章（IPv4 Datagram Format）"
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
   "a": 0,
   "exp": "✅ (A) AP（Access Point，無線存取點）負責收發無線訊號，並把無線裝置橋接到有線網路。具無線網路功能的裝置一般要先與 AP 建立連線，才能連上網路。\n❌ (B) 分配器只是把一路訊號分成多路，例如有線電視的訊號分配，不提供無線連線。\n❌ (C) 集線器（Hub）是有線區域網路中連接多台電腦的設備，要插網路線使用，沒有無線收發功能。\n❌ (D) 分享器的主要功能是讓多台裝置共用一個對外 IP 位址上網，不一定具備無線功能。市面上的「無線分享器」能讓裝置無線上網，是因為內建了 AP，所以真正必要的是 AP。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》無線與行動網路章（WiFi: 802.11 Wireless LANs）"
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
   "a": 0,
   "exp": "✅ (A) 數位簽章由簽署者以自己的私鑰產生，他人以對應的公鑰驗證。私鑰只有本人持有，驗證通過即可確認對方身分，同時具有資料完整性與不可否認性。\n❌ (B) 資料加密技術的主要目的是機密性，讓未授權者看不懂內容；單純把資料加密，並不等於確認使用者是誰。\n❌ (C) 電腦稽核是記錄並檢查系統活動，用於事後追查與評估控制是否有效，不是用來當場驗證身分。\n❌ (D) 存取控制決定使用者可以使用哪些資源、做哪些動作，屬於授權，通常在身分認證完成之後才進行。\n📚 出處：Stallings《Cryptography and Network Security》Digital Signatures 章"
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
   "a": 2,
   "exp": "✅ (C) 版權軟體受著作權法保護，未經著作權人同意就燒錄給他人，屬於侵害重製權的行為。明確拒絕並說明違法的理由，最符合資訊倫理。\n❌ (A) 答應拷貝就已經侵權，要求對方保密只是掩飾，不會讓行為變成合法。\n❌ (B) 小明其實會燒錄，這樣回答是說謊；雖然沒有真的拷貝，但迴避了問題，也沒有讓同學知道這樣做違法，不如直接說明理由。\n❌ (D) 即使要求對方不再拷貝給別人，小明自己這一次的重製仍未取得授權，一樣是侵權。\n📚 出處：著作權法（重製權之保護）"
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
   "a": 3,
   "exp": "✅ (D) 遞送延遲（又稱傳播延遲）是訊號在實體線路上行進所需的時間，等於線路長度 d 除以訊號傳播速度 s，即 d/s。線路縮短，d 變小，遞送延遲就降低。\n❌ (A) 處理延遲是路由器檢查封包表頭、判斷錯誤與決定輸出介面的時間，取決於路由器的處理能力，與線路長度無關。\n❌ (B) 佇列延遲是封包在輸出佇列中等待的時間，取決於網路壅塞程度，與線路長度無關。\n❌ (C) 傳輸延遲是把整個封包的位元推上線路的時間，等於封包長度 L 除以傳輸速率 R，即 L/R，與線路長度無關。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》Computer Networks and the Internet 章（Delay, Loss, and Throughput in Packet-Switched Networks）"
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
   "a": 0,
   "exp": "✅ (A) 雲端計算公認的三種服務模式是 SaaS、PaaS 與 IaaS，並沒有「使用者即服務」（UaaS）這一類；使用者是服務的對象，不是被提供的服務。\n❌ (B) SaaS 是雲端服務模式之一，由業者直接提供可使用的應用軟體，例如網頁版電子郵件。\n❌ (C) PaaS 是雲端服務模式之一，提供開發與執行環境，讓使用者部署自己的應用程式。\n❌ (D) IaaS 是雲端服務模式之一，提供虛擬機、儲存空間與網路等基礎運算資源。\n📚 出處：NIST SP 800-145《The NIST Definition of Cloud Computing》Service Models"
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
   "a": 3,
   "exp": "✅ (D) fn4 的原型宣告了 4 個 int 參數，呼叫時卻傳入 a、b、c、d、e 共 5 個引數。引數個數與原型不符，編譯器會回報引數過多的錯誤。\n❌ (A) fn1 不需引數，呼叫正確；回傳的 double 指定給 int 變數時會自動轉型並捨去小數，可能有警告，但不是編譯錯誤。\n❌ (B) fn2 需要 int 與 double 各一，傳入的第二個引數 b 是 int，會自動轉成 double，個數也相符，可以編譯。\n❌ (C) fn3 依序需要 double、int、double、int，傳入 r、a、r、a 完全相符；原型可省略參數名稱，回傳值也會自動轉成 int。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Functions and Program Structure 章；Types, Operators, and Expressions 章（Type Conversions）"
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
   "a": 2,
   "exp": "✅ (C) 這句敘述錯誤。3.5G 指的是 HSDPA 等 3G 的增強技術；LTE（Long Term Evolution）是其後的新一代技術，一般歸為 4G，嚴格依早期 4G 規格區分時也稱 3.9G 或準 4G，都不是 3.5G。\n❌ (A) 敘述正確。LTE 是以基地台構成的行動通訊網路，涵蓋範圍廣，遠大於 WiFi 等區域無線技術。\n❌ (B) 以出題當時（106 年）來看敘述正確，LTE 正是電信業者推動的主要行動網路技術；其後才進入 5G 的推展。\n❌ (D) 敘述正確。LTE 由 3GPP 制定，設計時考慮與 GSM、UMTS 等既有網路互通，可在系統間換手或退回舊網路通話。這裡的相容是指網路能互通，不是使用相同的無線電介面。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》無線與行動網路章（行動通訊網路）"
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
   "a": 3,
   "exp": "✅ (D) 二元搜尋每次取中間項目與目標比較，再捨去不可能的一半。能捨去一半，前提是資料已排序；能立即取得中間項目，則需要可隨機存取的設備。兩者兼備時搜尋時間為 O(log n)。\n❌ (A) 資料未排序，比較中間項目後無法判斷目標在哪一半；循序設備又不能直接跳到中間，兩個條件都不符合。\n❌ (B) 雖可隨機存取，但資料未排序，無法據以捨去一半，只能逐項搜尋。\n❌ (C) 資料雖已排序，但循序存取設備（如磁帶）要依序經過前面的資料才能到達中間項目，失去二元搜尋的效率。\n📚 出處：Knuth《The Art of Computer Programming, Vol. 3: Sorting and Searching》Searching 章（Searching an Ordered Table）"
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
   "a": 0,
   "exp": "✅ (A) a 以位址傳入，*x=*x+2 直接把 a 改成 5。b 是傳值，函式內的 y 變成 5+10=15，但 main 的 b 仍為 10。c 傳入的是陣列首位址，*z='H' 把第 0 個字元 U 改成 H，*(z+7)='G' 把第 7 個字元 g 改成 G，所以字串為 Have a Great day!。\n❌ (B) a 是傳址，會被改成 5 而不是維持 3；而且索引 7 的 g 也已改為大寫 G。\n❌ (C) a 應為 5；b 是傳值，不會改變，仍為 10；首字元 U 也已被改成 H。\n❌ (D) 這是完全沒有修改的原始內容，忽略了透過指標會改到 main 的 a 與陣列 c。\n📚 出處：Kernighan & Ritchie《The C Programming Language》Pointers and Arrays 章（Pointers and Function Arguments）"
  }
 ]
};
