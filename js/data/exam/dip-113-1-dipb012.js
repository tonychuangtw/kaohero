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
   "a": 2,
   "exp": "✅ (C) 8-bit 二補數可表示的範圍是 －128～＋127。70＋80＝150，超過 127，發生溢位，V＝1。以位元看：01000110＋01010000＝10010110，兩個正數相加，結果的符號位元卻變成 1（被解讀成 －106），正是溢位的特徵。\n❌ (A) 70＋(－80)＝－10，在範圍內；而且一正一負相加，結果必介於兩數之間，不可能溢位。\n❌ (B) 25＋45＝70，沒有超過 127，V＝0。\n❌ (D) (－70)＋(－25)＝－95，仍大於 －128，V＝0；此時最高位元雖有進位輸出，但進位不等於有號數溢位。\n📚 出處：《計算機組織與結構》計算機算術章（二補數加法與溢位偵測）"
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
   "a": 1,
   "exp": "✅ (B) program counter 存放下一個要執行的指令位址，寬度要足以定址整個程式記憶體。以位元組定址時，16 KByte＝16×1024＝2⁴×2¹⁰＝2¹⁴ 個位址，至少需要 14 位元。\n❌ (A) 13 位元只能表示 2¹³＝8K 個位址，以位元組定址時只涵蓋一半的程式記憶體。只有在指令固定以 2 個位元組為單位定址的設計下 13 位元才夠，但題目沒有給這個條件，應以一般的位元組定址計算。\n❌ (C) 15 位元可定址 32K 個位置，夠用但超過需求，不是「至少」。\n❌ (D) 16 位元可定址 64K 個位置，同樣超過最低需求。\n📚 出處：《計算機組織與結構》記憶體定址與處理器暫存器章（程式計數器）"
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
   "a": 1,
   "exp": "✅ (B) 小數點右邊第 1、2、3、4 位的權值依序是 1/2、1/4、1/8、1/16。0.0101₂ ＝ 0×1/2＋1×1/4＋0×1/8＋1×1/16 ＝ 0.25＋0.0625 ＝ 0.3125。\n❌ (A) 0.1250 ＝ 1/8，對應的二進位是 0.001，不是 0.0101。\n❌ (C) 0.3750 ＝ 1/4＋1/8，對應的二進位是 0.011；第 4 位的 1 權值是 1/16，不是 1/8。\n❌ (D) 0.4275 無法由 1/4 與 1/16 相加得到；四位二進位小數換成十進位必為 1/16 的整數倍，而 0.4275×16 ＝ 6.84 不是整數。\n📚 出處：Mano《Digital Design》Digital Systems and Binary Numbers 章（數字進位轉換）"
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
   "a": 0,
   "exp": "✅ (A) 分頁表大小 ＝ 項目數 × 每項位元數。虛擬頁數 ＝ 2³² ÷ 2¹² ＝ 2²⁰，所以有 2²⁰ 個項目；實體頁框數 ＝ 2²⁴ ÷ 2¹² ＝ 2¹²，頁框編號需要 12 bits。因此至少需要 2²⁰ × 12 bits（不計 valid、dirty 等控制位元）。\n❌ (B) 24 bits 是完整實體位址的長度。頁內位移 12 bits 在轉換前後不變，不必存進分頁表，每項只需存 24－12 ＝ 12 bits 的頁框編號。\n❌ (C) 把兩個數字對調了：2¹² 是實體頁框數，20 bits 是虛擬頁號長度。一般分頁表是以虛擬頁號為索引，項目數應為 2²⁰。\n❌ (D) 2¹⁰ 個項目不足以對應 2²⁰ 個虛擬頁，15 bits 也不是頁框編號所需的位元數。\n📚 出處：Silberschatz《Operating System Concepts》Main Memory 章（Paging）"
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
   "a": 2,
   "exp": "✅ (C) 二進位轉十六進位時，由右往左每 4 位一組，左邊不足補 0：1111010 → 0111 1010。0111 ＝ 7，1010 ＝ 10 ＝ A，所以是 7AH。\n❌ (A) 59H ＝ 0101 1001，去掉前導 0 是 1011001，與題目不同。\n❌ (B) 69H ＝ 0110 1001，去掉前導 0 是 1101001，與題目不同。\n❌ (D) 8AH ＝ 1000 1010，需要 8 個有效位元；題目只有 7 位，最大也只到 7FH。\n📚 出處：Mano《Digital Design》Digital Systems and Binary Numbers 章（八進位與十六進位）"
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
   "a": 3,
   "exp": "✅ (D) 用笛摩根定律（De Morgan's laws）展開兩次：not(A or (B and C)) ＝ (not A) and not(B and C) ＝ (not A) and ((not B) or (not C))。取 not 時，or 變 and、and 變 or，每個變數也要取反。\n❌ (A) and 與 or 剛好放反。代入 A＝0、B＝1、C＝1：F ＝ not(0 or 1) ＝ 0，此式卻是 1 or 0 ＝ 1，不等效。\n❌ (B) B、C 沒有取反。代入 A＝0、B＝1、C＝1：F ＝ 0，此式卻是 1 and 1 ＝ 1，不等效。\n❌ (C) 外層 or 沒有變成 and，B、C 也沒有取反。代入 A＝0、B＝1、C＝1：F ＝ 0，此式卻是 1，不等效。\n📚 出處：Mano《Digital Design》Boolean Algebra and Logic Gates 章（De Morgan 定理）"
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
   "a": 1,
   "exp": "✅ (B) 同一個 process 內的各個 thread 有各自的執行進度，所以各自擁有暫存器內容（含程式計數器）與堆疊，也就是 ①register values 與 ③stack memory 不共享；程式碼、全域變數、堆積與開啟的檔案則由所有 thread 共用。\n❌ (A) ①不共享是對的，但 ②global variables 放在資料區段，由所有 thread 共享。\n❌ (C) ③不共享是對的，但 ④heap memory 是整個 process 共用的動態配置區，由所有 thread 共享。\n❌ (D) ②全域變數與 ④堆積兩者正好都是共享的，也因此多執行緒存取它們時需要同步機制。\n📚 出處：Silberschatz《Operating System Concepts》Threads & Concurrency 章（Overview）"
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
   "a": 1,
   "exp": "✅ (B) 1 英吋 ＝ 2.54 公分，約以 2.5 公分估算：寬 10÷2.5 ＝ 4 英吋，高 5÷2.5 ＝ 2 英吋。像素數 ＝ (4×300)×(2×300) ＝ 1200×600 ＝ 720,000 ＝ 72 萬。若用 2.54 精算約為 1181×591 ≒ 70 萬，最接近的選項仍是 72 萬。\n❌ (A) 1萬5千 ＝ 10×5×300，只乘了一次 300，又沒有把公分換成英吋；dpi 是每英吋的點數，寬與高都要各乘一次。\n❌ (C) 200 萬遠多於所需的約 72 萬，題目問的是至少需要多少。\n❌ (D) 450 萬 ＝ (10×300)×(5×300)，是把公分直接當成英吋計算，漏了單位換算。\n📚 出處：Gonzalez & Woods《Digital Image Processing》Digital Image Fundamentals 章（影像取樣與空間解析度）"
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
   "a": 0,
   "exp": "✅ (A) 程序等待的 I/O 完成後，已具備執行條件，只差 CPU，因此作業系統把它由 waiting 移到 ready，放進就緒佇列，等 CPU 排班程式選中。\n❌ (B) Running 是正在使用 CPU。I/O 完成後要先進入 ready，經排班程式分派（dispatch）才會變成 running，不會直接由 waiting 跳到 running。\n❌ (C) Waiting 是等待 I/O 或事件發生時的狀態；題目說 I/O 剛剛完成，正是要離開這個狀態。\n❌ (D) Finished（terminated）是程序執行結束；P1 還要再使用 CPU，並未結束。\n📚 出處：Silberschatz《Operating System Concepts》Processes 章（Process State）"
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
   "a": 1,
   "exp": "✅ (B) SJF 先做最短的工作，假設三個行程同時到達，執行順序為 15 → 18 → 30。等待時間依序為 0、15、15＋18 ＝ 33，平均 ＝ (0＋15＋33)÷3 ＝ 48÷3 ＝ 16。\n❌ (A) 11 ＝ (0＋15＋18)÷3，第三個行程的等待時間漏加了第一個行程的 15。\n❌ (C) 21 ＝ (30＋15＋18)÷3，這是平均執行時間，不是平均等待時間。\n❌ (D) 25 ＝ (0＋30＋45)÷3，這是依題目所列順序 30 → 15 → 18 執行的先到先服務（FCFS）結果。\n📚 出處：Silberschatz《Operating System Concepts》CPU Scheduling 章（Shortest-Job-First Scheduling）"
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
   "a": 2,
   "exp": "✅ (C) 本題選錯誤的敘述。MOOCs 的「開放」是指大多不限資格即可註冊，不代表一律免費；許多平台可免費觀看部分內容，但取得證書、認列學分或修讀某些課程需要付費，「不管國內外都是免費」說得太絕對。\n❌ (A) 敘述正確：MOOCs 名稱中的 Online 就是線上，透過網路進行教學。\n❌ (B) 敘述正確：課程教材以教學影片、投影片、線上測驗等數位多媒體形式提供。\n❌ (D) 敘述正確：有些大學與平台合作，學員完成課程並符合規定後可取得或抵免學分，但並非每門課都有。\n📚 出處：計算機概論教科書網際網路應用章（數位學習與 MOOCs）"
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
   "a": 0,
   "exp": "✅ (A) difference（差集，R－S）找出在 R 中但不在 S 中的資料列，必須有兩個關聯才能運算，是二元運算子；兩個關聯的屬性數目與定義域也要相容。\n❌ (B) select（σ）從一個關聯中挑出符合條件的資料列，只需一個關聯，是一元運算子。\n❌ (C) update 是修改資料表內容的資料異動操作，對象是單一資料表，不是需要兩個關聯的二元運算子。\n❌ (D) project（π）從一個關聯中取出指定的欄位，只需一個關聯，是一元運算子。\n📚 出處：Silberschatz《Database System Concepts》關聯式模型相關章節（Relational Algebra）"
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
   "a": 1,
   "exp": "✅ (B) DBMS 是 Database Management System 的縮寫，即資料庫管理系統，是用來建立、存取、維護與保護資料庫的軟體，例如 MySQL、Oracle、SQL Server。\n❌ (A) 資料庫是 Database（DB），指彼此相關的資料集合本身；DBMS 是管理它的軟體。\n❌ (C) 資料庫管理師是 Database Administrator（DBA），指負責管理資料庫的人員。\n❌ (D) 管理資訊系統是 Management Information System（MIS），是提供管理者資訊以支援營運與決策的系統。\n📚 出處：Silberschatz《Database System Concepts》Introduction 章"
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
   "a": 3,
   "exp": "✅ (D) 雜湊表預先配置一塊較大的表格空間，用雜湊函數把鍵值直接換算成儲存位置，並保留空位以減少碰撞，是典型的以空間換取時間。在碰撞不多時，搜尋、新增、刪除平均都可達 O(1)；最壞情況仍為 O(n)。\n❌ (A) 二元搜尋樹靠鍵值大小關係逐層往下找，節點數等於資料筆數，沒有多留空間換速度；平均 O(log n)，樹歪斜時退化為 O(n)。\n❌ (B) 紅黑樹每個節點雖多存一個顏色資訊，但提升效率的關鍵是旋轉與變色以維持平衡，三種操作為 O(log n)，不是以大量空間換時間。\n❌ (C) 有序鏈結串列無法直接跳到中間位置，搜尋要從頭逐一走訪，為 O(n)；新增、刪除也要先找到位置。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Hashing 章"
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
   "a": 1,
   "exp": "✅ (B) 佇列是先進先出（FIFO），從後端加入、從前端刪除。插入後由前到後為 1, 9, 7, 2, 5, 10；刪除三次依序移出 1、9、7，剩下 2, 5, 10；再插入 15 到後端成為 2, 5, 10, 15，所以前端是 2。\n❌ (A) 1 最先進入，也在第一次刪除時就被移出。\n❌ (C) 7 是第三個進入的元素，在第三次刪除時被移出；只刪除兩次時前端才會是 7。\n❌ (D) 15 是最後插入的，位在佇列的後端（Rear），不是前端。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Stacks and Queues 章"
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
   "a": 3,
   "exp": "✅ (D) 先處理括號：B*C → BC*。減號與加號優先順序相同，由左往右結合，所以先算 A–(B*C) → ABC*–，再加 D → ABC*–D+。\n❌ (A) ABCD*–+ 還原後是 A+(B–(C*D))，相乘的變成 C 與 D，與原式不同。\n❌ (B) BC*A–D+ 還原後是 (B*C)–A+D，減數與被減數顛倒；後序式中運算元的左右順序必須與中序式相同。\n❌ (C) D+A–BC* 不是合法的後序式：第一個運算子 + 前面只有一個運算元 D，無法運算。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Stacks and Queues 章（運算式的計算與轉換）"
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
   "fig": "img/q/113140_514_1904_17.webp",
   "exp": "✅ (B) 廣度優先是由上到下一層一層拜訪，同一層由左到右。圖中第 1 層為 b，第 2 層為 a、c，第 3 層為 d、e，第 4 層為 i、k、h、f，所以順序是 b a c d e i k h f。\n❌ (A) abidkchef 是中序走訪（左子樹 → 根 → 右子樹）的結果，屬於深度優先。\n❌ (C) bacdikehf 是前序走訪（根 → 左子樹 → 右子樹）的結果；它拜訪 d 之後先往下走 i、k，才回到同層的 e。\n❌ (D) aikdhfecb 是後序走訪（左子樹 → 右子樹 → 根）的結果，根節點 b 最後才拜訪。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Trees 章（二元樹走訪與 Level-order traversal）"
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
   "a": 1,
   "exp": "✅ (B) 本題採 Horowitz 等資料結構教科書的定義：完滿二元樹（Full）是每一層都填滿，高度 k 時有 2^k－1 個節點；完整二元樹（Complete）是節點編號與同高度完滿二元樹的前 n 個一一對應，也就是只有最後一層可以不滿，且要靠左排列。每層全滿當然符合完整的條件，所以完滿必為完整。\n❌ (A) 方向相反。例如只有根節點與左子節點的樹是完整二元樹，但第 2 層沒填滿，不是完滿二元樹。\n❌ (C) 完滿二元樹同時也是完整二元樹，例如 3 個節點的根加左右子節點，兩者皆是。\n❌ (D) 有些二元樹兩者都不是，例如根節點只有右子節點的樹。另外，有些書把 Full 定義為「每個節點有 0 或 2 個子節點」，在那個定義下 (B) 不一定成立，但 (A)(C)(D) 同樣都不成立，所以本題應以每層全滿的定義作答。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Trees 章（Binary Trees 的性質）"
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
   "fig": "img/q/113140_514_1904_19.webp",
   "exp": "✅ (B) 用 Dijkstra 演算法由 a 逐步求最短距離：e＝3；d＝3＋2＝5（比直達的 6 短）；h＝5＋3＝8；c＝8＋1＝9（比直達的 10 短）；f＝9＋2＝11；i＝8＋3＝11；g＝min(9＋4, 8＋5)＝13。到 z：經 g 為 13＋2＝15，經 f 為 11＋5＝16，經 h 為 8＋8＝16，經 i 為 11＋6＝17，最短是 15，路線之一為 a→e→d→h→c→g→z。\n❌ (A) 進入 z 只能經 f、g、h、i，四者的最短結果是 16、15、16、17，沒有任何路線可以短到 14。\n❌ (C) 16 是 a→e→d→h→z（3＋2＋3＋8）或最後改經 f 到 z 的長度，比經 g 的 15 長。\n❌ (D) 17 是經 i 到 z 的最短長度（3＋2＋3＋3＋6），不是全部路線中最短的。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Graphs 章（Shortest Paths）"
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
   "a": 0,
   "exp": "✅ (A) 快速排序若每次選到的基準值都是最大或最小，分割極不平均，比較次數為 (n－1)＋(n－2)＋…＋1 ＝ n(n－1)/2，最壞為 O(n²)。堆積排序建堆需 O(n)，之後取出 n 次極值、每次調整 O(log n)，最壞仍為 O(n log n)。\n❌ (B) 兩者寫反了：會退化到 O(n²) 的是快速排序，堆積排序不會。\n❌ (C) O(n log n) 是快速排序的平均情況，不是最壞情況。\n❌ (D) 堆積樹的高度固定約為 log n，每次調整不超過樹高，所以堆積排序最壞也不會到 O(n²)。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Sorting 章（Quick Sort、Heap Sort）"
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
   "a": 3,
   "exp": "✅ (D) 插入排序把每筆資料往前插到已排序部分的正確位置。資料已排好時，每筆只需與前一筆比較一次就停止；只有 1、2 筆次序不對時，也只多出少量搬移，總時間接近 O(n)，是四者中最適合的。\n❌ (A) 快速排序若以第一個或最後一個元素為基準值，遇到已排序資料會分割得極不平均，退化到 O(n²)；即使改用較好的基準值，也仍需 O(n log n)。\n❌ (B) 堆積排序不會利用資料原有的順序，仍要建堆並反覆調整，約需 O(n log n)。\n❌ (C) 一般的合併排序不論資料是否已排序，都要逐層分割與合併，需 O(n log n)，還要額外的暫存空間。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Sorting 章（Insertion Sort）"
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
   "a": 2,
   "exp": "✅ (C) 本題選錯誤的敘述。二元搜尋每次與中間元素比較後，就捨棄不可能的那一半，前提是資料已依鍵值排序；資料未排序時，無法判斷目標在哪一半，可能會漏掉實際存在的資料，所以不能直接用於未排序的資料。\n❌ (A) 敘述正確：資料已排序正是二元搜尋的使用條件，時間複雜度為 O(log n)。\n❌ (B) 敘述正確：循序搜尋從頭逐一比對，對資料順序沒有要求，已排序的資料也能用，只是通常比二元搜尋慢。\n❌ (D) 敘述正確：循序搜尋不需要事先排序，未排序的資料也能找，時間複雜度為 O(n)。\n📚 出處：Horowitz、Sahni《Fundamentals of Data Structures》Sorting 章（搜尋與循序搜尋、二元搜尋）"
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
   "a": 2,
   "exp": "✅ (C) 依規則 <statement> → <id> := <integer>，<id> 只能換成 x 或 y，<integer> 只能換成 0、1 或 2。取 <id>→y、<integer>→1，就推導出 y := 1，每一步都合乎文法。\n❌ (A) x=2 用的是「=」，但文法規定中間的終端符號是「:=」，所以推導不出來。\n❌ (B) x := 3 的符號正確，但 3 不在 <integer> 的 0、1、2 之中。\n❌ (D) 「→」是 BNF 用來表示「定義為」的描述符號，不是這個語言的終端符號，不會出現在產生的語句裡。\n📚 出處：Sebesta《Concepts of Programming Languages》第 3 章 Describing Syntax and Semantics（BNF 與推導）"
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
   "a": 1,
   "exp": "✅ (B) 陣列把多個相同型態的元素放在連續的記憶體空間，用同一個名稱加上索引存取，所以最貼切的描述是「儲存相似（同）型態物件的容器」。\n❌ (A) 顯示階層關係的是樹（tree）這類非線性結構；陣列是線性結構。\n❌ (C) 多數語言的陣列初始化後，元素內容仍可修改，例如 C 的 a[0]=5。固定的通常是陣列長度，不是內容。\n❌ (D) 陣列不必存指標，某些情況比鏈結串列省空間；但靜態陣列要預先配置，沒用到的位置會浪費，因此省空間不是它的定義特性。\n📚 出處：《資料結構》教科書「陣列」章（陣列的定義與特性）"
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
   "a": 2,
   "exp": "✅ (C) 終止條件是 f(1)=f(2)=10，其餘 f(n)=f(n-1)×f(n-2)。f(3)=10×10=100；f(4)=f(3)×f(2)=100×10=1000；f(5)=f(4)×f(3)=1000×100=100000。\n❌ (A) 1000 是 f(4) 的值，少算了最後一層。\n❌ (B) 10 只是 f(1)、f(2) 的回傳值；n=5 不符合終止條件，會繼續遞迴。\n❌ (D) 50000 不可能出現：每個終止值都是 10，相乘的結果一定是 10 的次方。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 4 章 Functions and Program Structure（Recursion）"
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
   "a": 3,
   "exp": "✅ (D) 這個函式用「平方求冪」計算 a 的 b 次方。fn(10,5)=10×fn(10,4)；fn(10,4)=fn(10,2)²；fn(10,2)=fn(10,1)²；fn(10,1)=10×fn(10,0)=10×1=10。往回代：fn(10,2)=100，fn(10,4)=10000，fn(10,5)=10×10000=100000。\n❌ (A) 2 是 10÷5 的結果，程式只對次方 b 做除以 2，沒有拿 a 除以 b。\n❌ (B) 15 是 10+5，程式裡沒有把 a 和 b 相加。\n❌ (C) 50 是 10×5；若終止時回傳 0、每層改成加 a 才會是乘法，本題終止回傳 1、每層相乘，得到的是次方。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 4 章 Functions and Program Structure（Recursion）"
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
   "a": 1,
   "exp": "✅ (B) 傳統標準 C（C89、C99、C11、C17）的整數常數只有十進位、八進位（0 開頭）和十六進位（0x 開頭），沒有 0b 開頭的二進位寫法，所以 i=0b10000001; 不合標準語法。部分編譯器以擴充功能接受它，C23 才正式納入；但其他三項在各版標準都合法，本題仍應選這一項。\n❌ (A) 'A' 是字元常數，在 C 裡本身就是 int 型態，值為該字元的編碼（ASCII 為 65），可以指定給 int。\n❌ (C) 0101 以 0 開頭，是八進位常數，值為 1×64+0×8+1=65，合法。\n❌ (D) 0x41 是十六進位常數，值為 4×16+1=65，合法。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 2 章 Types, Operators, and Expressions（Constants）"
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
   "a": 2,
   "exp": "✅ (C) 存取結構成員要用「.」運算子，取位址則把 & 放在最前面，正確寫法是 &John.age。John&age 會被解讀成 John 與 age 做位元 AND，結構不能做這種運算，也沒有名為 age 的獨立變數，因此取不到欄位位址。\n❌ (A) 「.」的優先順序高於 &，所以 &John.number 等於 &(John.number)，就是 number 欄位的位址。\n❌ (B) name 是字元陣列，陣列名稱在運算式中會轉成首元素的位址，所以 John.name 不加 & 就是位址。\n❌ (D) &John.sex 等於 &(John.sex)，是 sex 欄位的位址，寫法正確。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 6 章 Structures（Basics of Structures）"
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
   "a": 1,
   "exp": "✅ (B) enum{A, B} 沒有指定數值時從 0 起算，A=0、B=1，所以 a.kind 印出 0。union 的 i 和 s 共用同一塊記憶體，a.u.i=2 之後，在常見的小端序（little-endian，如 x86）電腦上，最低位的位元組放在最前面，s 讀到的正是 i 的低位部分，值為 2。輸出為 0 2。\n❌ (A) 第二個值要是 0，須在大端序電腦上，s 讀到 i 的高位部分才會發生；一般個人電腦採小端序，所以不如 (B)。\n❌ (C) 第一個值錯：A 是第一個列舉常數，值為 0，不是 1；第二個值在小端序下也不是 0。\n❌ (D) 第二個值對，但 a.kind 設為 A，應印出 0；設為 B 才會印出 1。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 2 章（Constants，列舉常數）與第 6 章 Structures（Unions）"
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
   "a": 2,
   "exp": "✅ (C) feof 要在「讀取時碰到檔尾」之後才會是非 0。SEEK_SET 從檔頭起算，fseek 移到位移 3200，檔案有 3600 個字元，後面還有資料，fgetc 成功讀到一個字元，檔尾旗標沒有設定，feof(fptr) 為 0。\n❌ (A) 從位移 400 起只剩 3600-400=3200 個字元，卻要求讀 3600 個，讀取途中碰到檔尾，feof 為非 0。\n❌ (B) SEEK_CUR 從目前位置起算，400+3200=3600，剛好在檔尾，再 fgetc 就讀不到資料，feof 為非 0。這裡把題目的「第 400 個字元的位置」當成位移 400；若硬解為位移 399，才會讀到最後一個字元，但 (C) 不論哪種解讀都成立。\n❌ (D) 這段的用意是一直讀到檔尾才停，停下時 feof 為非 0。若照印出的分號逐字解讀，while 的迴圈本體是空的，檔案位置不會前進，會變成無窮迴圈，根本不會執行完，也不符題意。\n📚 出處：Kernighan & Ritchie《The C Programming Language》附錄 B Standard Library（Input and Output：fseek、fgetc、feof）"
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
   "a": 3,
   "exp": "✅ (D) main 先印全域變數 a=0, b=4。進入 subA 後，區域變數 a 遮蔽了全域的 a，a=2 只改到區域變數；b 沒有區域宣告，b=b+1 改的是全域的 b，變成 5，所以印 a=2, b=5。回到 main，區域的 a 已消失，全域 a 仍是 0，b 是 5，印 a=0, b=5。\n❌ (A) 第一次輸出在呼叫 subA 之前，全域 a 的初值是 0，不是 4。\n❌ (B) 最後的 a 應為 0；只有 subA 裡沒有宣告 int a、直接改到全域 a 時，才會印出 2。\n❌ (C) 最後的 b 應為 5；subA 改的是全域的 b，返回後仍然保留。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 4 章 Functions and Program Structure（External Variables、Scope Rules）"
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
   "a": 1,
   "exp": "✅ (B) Test2 繼承 Test，並以相同的方法名稱、相同的參數列 method(int a) 重新定義父類別的方法，這就是 Overriding。中文常譯為「覆寫」，本題譯作「重載」，作答時以英文為準。\n❌ (A) Overloading 是同名但參數列不同（個數、型態或順序不同）的多個方法；本題兩個方法的參數列完全相同，所以不是。\n❌ (C) 抽象化是只留必要特徵、隱藏實作細節，Java 常用 abstract class 或 interface 表達，本題沒有用到。\n❌ (D) 封裝是把資料和操作包在類別中，並用 private 等存取權限保護資料；本題的重點是子類別重新定義父類別的方法。\n📚 出處：Liang《Introduction to Java Programming》「Inheritance and Polymorphism」章（Overriding Methods、Overriding vs. Overloading）"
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
   "a": 2,
   "exp": "✅ (C) UDP 和 TCP 一樣，用埠號（port）把資料送到正確的應用程式行程，提供端點行程之間的傳輸服務，對應 OSI 的傳輸層（第 4 層）。差別在 UDP 不建立連線，也不保證送達。\n❌ (A) 資料鏈結層負責同一段鏈路上相鄰節點間的訊框傳送，例如乙太網路。\n❌ (B) 網路層負責主機之間的定址與路由，代表協定是 IP；UDP 資料段是裝在 IP 封包裡傳送的。\n❌ (D) 會議層負責建立、管理與結束通訊會談；UDP 是無連線協定，不提供這種功能。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》「Transport Layer」章（Connectionless Transport: UDP）"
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
   "a": 3,
   "exp": "✅ (D) 乙太網路名稱的格式是「速率＋BASE＋介質」：1000 表示傳輸速率 1000 Mbps（即 1 Gbps），Base 表示基頻傳輸，T 表示使用雙絞線。\n❌ (A) 開頭的數字代表速率，不是佈線長度；雙絞線乙太網路的單段長度一般以 100 公尺為限，遠不到 1000 公尺。\n❌ (B) Tx 是介質與訊號規格的代號，不是長度單位，「1000 Tm」沒有這種用法。\n❌ (C) 單位錯了：1000 Kbps 只有 1 Mbps，比早期的 10BASE-T（10 Mbps）還慢。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》「The Link Layer and LANs」章（Ethernet）"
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
   "a": 1,
   "exp": "✅ (B) NAT 在封包由內部網路送往外部時，會把來源的私有 IP 位址（通常連同埠號）換成對外的公用 IP，所以接收端看到的是 NAT 設備的位址，看不到傳送端原本的 IP。\n❌ (A) 單純的路由器依目的 IP 轉送封包，會更換訊框的 MAC 位址、遞減 TTL，但不改來源 IP。家用路由器會改 IP，是因為內建了 NAT 功能。\n❌ (C) 集線器在實體層運作，只把訊號送到其他連接埠，不看也不改 IP。\n❌ (D) 中繼器在實體層運作，只負責把訊號再生以延長距離，不會更動封包內容。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》「The Network Layer: Data Plane」章（Network Address Translation）"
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
   "a": 1,
   "exp": "✅ (B) 剛開機時 ARP 快取通常是空的。瀏覽網頁要先用 DNS 查網域名稱，但 DNS 查詢封包要裝進乙太網路訊框才能送出，必須先知道預設閘道（或同網段 DNS 伺服器）的 MAC 位址，所以要先廣播 ARP 詢問。順序是 ARP → DNS → HTTP。\n❌ (A) HTTP 要等 DNS 查到網站 IP、並建立 TCP 連線之後才會送出，是這幾個步驟中最後的。\n❌ (C) DNS 確實早於 HTTP，但若還不知道下一站的 MAC 位址，DNS 封包送不出去；只有 ARP 快取已有資料時，才會先看到 DNS。\n❌ (D) ICMP 用於錯誤回報與診斷（如 ping），不是瀏覽網頁的必要步驟。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》「The Link Layer and LANs」章（ARP；A Day in the Life of a Web Page Request）"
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
   "a": 0,
   "exp": "✅ (A) NFC（近場通訊）靠近距離的電磁感應傳輸，有效距離只有數公分，須把兩個裝置靠在一起，常用於感應支付與門禁卡，是四者中最短的。\n❌ (B) 藍牙屬於個人區域網路，常見裝置的距離約為公尺到十公尺等級，比 NFC 遠。\n❌ (C) Wi-Fi 屬於無線區域網路，可涵蓋一般住家或辦公室的範圍，達數十公尺。\n❌ (D) 4G 是行動通訊的廣域網路，由基地台提供服務，涵蓋範圍可達公里等級，是四者中最遠的。\n📚 出處：《計算機概論》教科書「無線網路與行動通訊」章（NFC、藍牙、Wi-Fi 與行動通訊的比較）"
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
   "a": 1,
   "exp": "✅ (B) Proxy（代理）伺服器位在用戶與網站之間，會把最近請求過的網頁物件存成副本。下次有人要同一個物件時，直接由快取回應，縮短回應時間，也減少對外流量，所以又稱網頁快取（Web cache）。\n❌ (A) FTP 伺服器提供檔案的上傳與下載，不負責替用戶暫存網頁物件。\n❌ (C) DHCP 伺服器負責自動分配 IP 位址、子網路遮罩、預設閘道等網路設定。\n❌ (D) C&C 伺服器是攻擊者用來對受感染電腦（殭屍網路）下指令的主機，和加速瀏覽無關。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》「Application Layer」章（Web Caching）"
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
   "a": 3,
   "exp": "✅ (D) IPv6 位址長度為 128 位元，通常寫成 8 組、每組 4 個十六進位數字：8 組×16 位元=128 位元，可用位址數為 2 的 128 次方。\n❌ (A) 32 位元是 IPv4 的位址長度，寫成 4 組十進位數字（4×8=32）。\n❌ (B) 48 位元是乙太網路 MAC 位址的長度，不是 IP 位址。\n❌ (C) 64 位元只是 IPv6 位址的一半，常見的配置是前 64 位元為網路前綴、後 64 位元為介面識別碼，不是整個位址。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》「The Network Layer: Data Plane」章（IPv6）"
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
   "a": 2,
   "exp": "✅ (C) 負責任的披露是先私下通知廠商，給對方合理的時間修補，修補完成前不公開可被利用的細節，以免使用者在沒有修補程式可用時遭到攻擊。\n❌ (A) 把漏洞賣給出價最高的人，等於不管買方是否拿去攻擊，廠商與使用者也無從防範。\n❌ (B) 先公開再通知，攻擊者會比廠商早一步拿到資訊，形成沒有修補可用的空窗期；這屬於直接完全公開，不是負責任的披露。\n❌ (D) 利用漏洞取得機密文件已是未經授權的入侵，可能觸法，不能用「訓練資安意識」合理化。\n📚 出處：ISO/IEC 29147《Information technology — Security techniques — Vulnerability disclosure》（漏洞揭露的通報與公開原則）"
  }
 ]
};
