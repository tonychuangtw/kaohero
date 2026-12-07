/* 109 年　四等　計算機概要（關務・資訊處理組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-109-1-cusb019'] = {
 "id": "cus-109-1-cusb019",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 109,
 "nth": 1,
 "code": "109050",
 "subj": "cusb019",
 "title": "109 年　四等　計算機概要（關務・資訊處理組）",
 "subjName": "計算機概要（關務・資訊處理組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "下列有關處理器運作之時脈週期（clock period）敘述，何者錯誤？",
   "o": [
    "時脈週期之長度可用時脈週期的時間或時脈速度（clock rate）來表示",
    "時脈週期的時間與時脈速度，兩者互為倒數",
    "處理器的時脈週期時間越大，代表處理器的處理速度越快",
    "時脈速度通常使用赫茲（hertz）為單位來表示"
   ],
   "a": 2,
   "exp": "✅ (C) 此敘述錯誤：時脈週期時間越大，代表每個週期花的時間越長、時脈速度越低；在指令數與 CPI 相同時，處理速度反而越慢。\n❌ (A) 敘述正確：時脈週期可用週期時間（如 250 ps）描述，也可用時脈速度（如 4 GHz）描述。\n❌ (B) 敘述正確：時脈速度＝1÷時脈週期時間，例如 1÷250 ps＝4 GHz，兩者互為倒數。\n❌ (D) 敘述正確：時脈速度是每秒的週期數，單位為赫茲（Hz），常見為 MHz、GHz。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 1 章 Computer Abstractions and Technology（時脈週期與時脈速度）"
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "下列有關處理器之指令流與資料流分類的敘述，何者錯誤？",
   "o": [
    "SIMD（Single Instruction stream,Multiple Data streams）處理器可在一個時脈週期中，利用單一指令來處理多筆不同的資料，因此相對於 SISD（Single Instruction stream,Single Data stream）處理器，在處理結構性資料時較有效率",
    "SIMD（Single Instruction stream,Multiple Data streams）處理器可充分利用資料層級平行性（data-level parallelism），因此當程式中有很多 case 或是 switch 敘述時，此類型處理器表現最好",
    "單一程式多資料（Single Program Multiple Data,SPMD）的程式結構為 MIMD（Multiple Instruction streams,Multiple Data streams）處理器上編程的一種方法",
    "MIMD（Multiple Instruction streams,Multiple Data streams）處理器可在一個時脈週期中處理屬於多個程式之多筆資料，多核心處理器（如 Intel Core i7 系列處理器）即為此類別的處理器"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述後半錯誤：SIMD 確實利用資料層級平行性，但要求多筆資料同時做相同運算；遇到 case 或 switch 敘述時，各筆資料要走不同分支，部分運算單元只能閒置，這正是 SIMD 表現最差的情況。\n❌ (A) 敘述正確：SIMD 以一個指令同時處理多筆資料，對陣列、矩陣等結構性資料比 SISD 逐筆處理更有效率。\n❌ (C) 敘述正確：SPMD 是在 MIMD 的各處理器上執行同一支程式，再以條件判斷讓各處理器處理不同部分，是 MIMD 常見的編程方式。\n❌ (D) 敘述正確：MIMD 有多個指令流與多個資料流，多核心處理器的各核心可同時執行不同程式，即屬此類。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 6 章 Parallel Processors from Client to Cloud（SISD、MIMD、SIMD、SPMD 與 Vector）"
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "硬體多緒處理（hardware multithreading）允許多個執行緒（threads）有效率地共用一個處理器。要允許上述的共用，處理器必須要支援可以迅速切換執行緒的能力。下列何者為處理器在進行執行緒切換時，所需要保存的個別執行緒的狀態？",
   "o": [
    "快取記憶體的資料",
    "記憶體的資料",
    "暫存器與程式計數器（program counter）的資料",
    "算數運算器的資料"
   ],
   "a": 2,
   "exp": "✅ (C) 每個執行緒都有自己的執行進度與運算中間值，分別記錄在程式計數器與暫存器中；硬體多緒處理會為各執行緒各備一份暫存器與程式計數器，才能迅速切換並從中斷處繼續執行。\n❌ (A) 快取記憶體由各執行緒共用，內容是主記憶體資料的副本，切換時不必逐一保存。\n❌ (B) 記憶體可透過虛擬記憶體機制共用，同一程序的執行緒更共用位址空間，切換時不需複製保存。\n❌ (D) 算術運算器是共用的功能單元，只負責運算，結果會寫入暫存器，本身不是執行緒須保存的狀態。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 6 章 Parallel Processors from Client to Cloud（Hardware Multithreading）"
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "有關嵌入式系統（embedded system）的敘述，下列何者正確？",
   "o": [
    "嵌入式系統通常不具有記憶體",
    "嵌入式系統通常具有即時（real-time）效能的需求",
    "嵌入式系統一定需要安裝作業系統（operating system）",
    "嵌入式系統一定不具有使用者介面（user interface）"
   ],
   "a": 1,
   "exp": "✅ (B) 嵌入式系統是內嵌於設備中、執行特定功能的電腦，例如汽車防鎖死煞車與工業控制，必須在限定時間內回應外界事件，因此通常有即時效能需求。\n❌ (A) 嵌入式系統仍需記憶體存放程式與資料，通常配有 ROM／快閃記憶體與 RAM，只是容量較小。\n❌ (C) 並非一定需要作業系統；簡單的微控制器可直接執行韌體程式（bare-metal），不必安裝作業系統。\n❌ (D) 許多嵌入式系統具有使用者介面，例如微波爐的按鍵與顯示器、車用觸控螢幕。\n📚 出處：Silberschatz《Operating System Concepts》第 1 章 Introduction（Real-Time Embedded Systems）"
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "假設單一磁碟的故障前平均時間（Mean Time to Failure, MTTF）為 120,000 小時，若系統中有 12 顆這樣的硬碟，且這些硬碟發生故障的機率是彼此獨立的，則此系統中有某顆硬碟發生故障的故障前平均時間為多少小時？",
   "o": [
    "10,000",
    "120,000",
    "132,000",
    "1,440,000"
   ],
   "a": 0,
   "exp": "✅ (A) 各硬碟故障彼此獨立時，系統故障率為各硬碟故障率之和＝12×(1÷120,000)＝1÷10,000，因此任一顆硬碟發生故障的 MTTF＝120,000÷12＝10,000 小時。\n❌ (B) 120,000 小時是單一硬碟的 MTTF，沒有考慮硬碟越多、越快遇到其中一顆故障。\n❌ (C) 132,000 是 120,000×1.1 的數值，沒有對應的可靠度公式，且比單顆還長，不合理。\n❌ (D) 1,440,000 是把 120,000 乘以 12，方向相反；硬碟數增加會縮短首次故障的平均時間，應相除。\n📚 出處：Silberschatz《Operating System Concepts》RAID Structure 一節（Improvement of Reliability via Redundancy，多顆磁碟的平均故障時間）"
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "當程式被載入記憶體執行時，該程式的全域變數（global variables）會被存放在那個記憶體區塊？",
   "o": [
    "文字部分（text segment）",
    "靜態數據（static data）",
    "檔案表頭（file header）",
    "堆疊部分（stack segment）"
   ],
   "a": 1,
   "exp": "✅ (B) 全域變數在程式整個執行期間都存在，位址於載入時即固定，因此放在靜態數據區（static data segment）；C 語言的 static 變數也放在這裡。\n❌ (A) 文字部分存放程式的機器指令，通常設為唯讀，不放可修改的全域變數。\n❌ (C) 檔案表頭是目的檔或執行檔中描述各區段大小與位置的資訊，供載入器使用，不是執行時存放變數的區塊。\n❌ (D) 堆疊部分存放函式呼叫的區域變數、參數與返回位址，函式結束即釋放，不適合全域變數。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 2 章 Instructions: Language of the Computer（記憶體配置：text、static data、heap、stack）"
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "有一個管道化（Pipelining）處理器，執行一個指令時需要 5 個步驟：從記憶體中擷取指令、指令解碼並讀取暫存器的值、算術邏輯單元運作、存取記憶體中的資料與將結果寫回暫存器，而每個步驟所需之執行時間分別為 200 ps、100 ps、200 ps、200 ps 與 100 ps，此處理器的工作時脈最接近下列何者？",
   "o": [
    "1 GHz",
    "5 GHz",
    "10 GHz",
    "50 GHz"
   ],
   "a": 1,
   "exp": "✅ (B) 管道化處理器的時脈週期必須容納最慢的步驟，即 max(200, 100, 200, 200, 100)＝200 ps；時脈頻率＝1÷(200×10⁻¹² 秒)＝5×10⁹ Hz＝5 GHz。\n❌ (A) 1 GHz 對應週期 1,000 ps，比五個步驟的總和 800 ps 還長；即使不做管道化也有 1.25 GHz。\n❌ (C) 10 GHz 對應週期 100 ps，只夠最快的步驟使用，需要 200 ps 的步驟無法完成。\n❌ (D) 50 GHz 對應週期 20 ps，遠短於任何一個步驟所需的時間。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 4 章 The Processor（An Overview of Pipelining，週期由最慢階段決定）"
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列計算機儲存容量的數值中，何者與其它三者不同？",
   "o": [
    "2 TB",
    "2⁴¹ B",
    "2,048 GB",
    "2,048×1,024×1,024 MB"
   ],
   "a": 3,
   "exp": "✅ (D) 2,048×1,024×1,024 MB＝2¹¹×2¹⁰×2¹⁰ MB＝2³¹ MB，再乘 2²⁰ B 得 2⁵¹ B，相當於 2 PB，與其他三者的 2 TB 不同。\n❌ (A) 以二進位換算，1 TB＝2⁴⁰ B，故 2 TB＝2⁴¹ B，與 (B)(C) 相同。\n❌ (B) 2⁴¹ B＝2×2⁴⁰ B＝2 TB，與 (A)(C) 相同。\n❌ (C) 2,048 GB＝2¹¹×2³⁰ B＝2⁴¹ B＝2 TB，與 (A)(B) 相同。\n📚 出處：計算機概論「資料儲存單位換算」（1 KB＝2¹⁰ B、1 MB＝2²⁰ B、1 GB＝2³⁰ B、1 TB＝2⁴⁰ B）"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "多數的電腦具有硬體的時鐘（clock）與計時器（timer），而電腦中的時鐘與計時器所提供的三項基本功能，不包含下列何者？",
   "o": [
    "提供現在的時間（current time）",
    "提供經過的時間（elapsed time）",
    "透過網路與其他電腦的時間同步（synchronization）",
    "設定計時器讓一個操作（operation）在特定時間點被觸發"
   ],
   "a": 2,
   "exp": "✅ (C) 透過網路與其他電腦同步時間，是由 NTP 等網路協定及軟體達成，不是硬體時鐘與計時器本身提供的基本功能。\n❌ (A) 提供現在的時間是三項基本功能之一，讓系統得知目前日期與時刻。\n❌ (B) 提供經過的時間是三項基本功能之一，可用來量測程式執行多久。\n❌ (D) 設定計時器在特定時間觸發操作是三項基本功能之一，作業系統的 CPU 排程時間片即靠計時器中斷實現。\n📚 出處：Silberschatz《Operating System Concepts》I/O Systems 章 Clocks and Timers 一節（硬體時鐘與計時器的三項基本功能）"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "若將計算機中的主記憶體（main memory）、快閃記憶體（flash memory）、快取記憶體（cache memory）的存取速度由快到慢依序排列，下列何者的順序正確？",
   "o": [
    "主記憶體、快閃記憶體、快取記憶體",
    "快閃記憶體、快取記憶體、主記憶體",
    "快取記憶體、主記憶體、快閃記憶體",
    "快取記憶體、快閃記憶體、主記憶體"
   ],
   "a": 2,
   "exp": "✅ (C) 快取記憶體採 SRAM，存取約數奈秒以內；主記憶體採 DRAM，約數十奈秒；快閃記憶體約需數微秒至數十微秒以上，因此由快到慢為快取、主記憶體、快閃記憶體。\n❌ (A) 把最快的快取記憶體排在最後，順序錯誤；快取的目的就是彌補主記憶體較慢的問題。\n❌ (B) 把快閃記憶體排在最前面，但它屬非揮發性儲存，在三者中最慢。\n❌ (D) 快取排第一正確，但快閃記憶體比 DRAM 主記憶體慢，後兩者順序顛倒。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 5 章 Large and Fast: Exploiting Memory Hierarchy（SRAM、DRAM、Flash 存取時間比較）"
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "有關轉譯側查緩衝器（translation-lookaside buffer, TLB）的定義，下列何者正確？",
   "o": [
    "用來檢驗欲存取的資料是否快取命中（cache hit）的硬體機制",
    "用來檢驗是否發生分頁錯失（page fault）的硬體機制",
    "當快取命中（cache hit）發生時，用來記錄資料的緩衝器",
    "處理器中用來記錄最近用過的一些位址轉換資料的特殊緩衝器"
   ],
   "a": 3,
   "exp": "✅ (D) TLB 是處理器中專門記錄最近用過的虛擬頁到實體頁轉換資料的快取，命中時不必再到記憶體查分頁表，可加快位址轉換。\n❌ (A) 判斷快取是否命中，靠的是快取中的標籤（tag）比對與有效位元，不是 TLB 的用途。\n❌ (B) 分頁錯失是由分頁表項目的有效位元判定該頁不在主記憶體；TLB 錯失只代表轉換資料不在 TLB，不等於分頁錯失。\n❌ (C) 快取命中時資料直接由快取提供；TLB 存的是位址轉換資料，不是程式資料。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 5 章 Large and Fast: Exploiting Memory Hierarchy（Making Address Translation Fast: the TLB）"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "下列數字系統轉換時，何者無法精確地以有限位數表示？",
   "o": [
    "轉換十進制數 0.4 成八進制數",
    "轉換十進制數 0.375 成二進制數",
    "轉換十進制數 0.375 成十六進制數",
    "轉換十進制數 0.4 成五進制數"
   ],
   "a": 0,
   "exp": "✅ (A) 0.4＝2/5，分母含質因數 5，而八進制的基底 8＝2³ 只含質因數 2，無法除盡；連續乘 8 取整數得 0.31463146…₈，為無限循環小數。\n❌ (B) 0.375＝3/8＝3/2³，可精確表示為 0.011₂（1/4＋1/8）。\n❌ (C) 0.375×16＝6，剛好為整數，可精確表示為 0.6₁₆。\n❌ (D) 0.4×5＝2，剛好為整數，可精確表示為 0.2₅。\n📚 出處：計算機概論「數字系統」（小數的基底轉換：連續乘基底取整數法與有限小數的條件）"
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "IEEE 754 的單精確度浮點數表示法（single precision floating-point format）共使用幾個位元？",
   "o": [
    "8",
    "16",
    "32",
    "64"
   ],
   "a": 2,
   "exp": "✅ (C) IEEE 754 單精確度共 32 位元：符號 1 位元、指數 8 位元（偏差值 127）、尾數 23 位元，1＋8＋23＝32。\n❌ (A) 8 位元只是單精確度格式中指數欄位的長度，不是總長度。\n❌ (B) 16 位元是半精確度（half precision）格式的總長度。\n❌ (D) 64 位元是倍精確度（double precision）格式，由符號 1、指數 11、尾數 52 位元組成。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 3 章 Arithmetic for Computers（Floating Point，IEEE 754 格式）"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列敘述何者錯誤？",
   "o": [
    "任何有限位數的十進位整數都可用有限位數的十六進位形式正確表示",
    "任何有限位數的十進位小數都可用有限位數的十六進位形式正確表示",
    "任何有限位數的十六進位整數都可用有限位數的十進位形式正確表示",
    "任何有限位數的十六進位小數都可用有限位數的十進位形式正確表示"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤：十進位小數的分母可能含質因數 5，而 16＝2⁴ 只含質因數 2，不一定能除盡；例如 0.1₁₀＝0.1999…₁₆ 為無限循環小數。\n❌ (A) 敘述正確：整數轉換用連續除以 16 取餘數，商必在有限次內變成 0，因此可用有限位數精確表示。\n❌ (C) 敘述正確：十六進位整數是各位數乘 16 的次方之和，結果仍是有限大的整數，可用有限位十進位表示。\n❌ (D) 敘述正確：十六進位 n 位小數的分母為 16ⁿ＝2⁴ⁿ，而 10 含有質因數 2，必可化為有限位十進位小數，例如 0.1₁₆＝0.0625。\n📚 出處：計算機概論「數字系統」（十進位與十六進位轉換、有限小數的條件）"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "在計算機常用的二的補數加法中，下列何種情況代表一定發生了滿溢（overflow）？",
   "o": [
    "一個正數加上一個負數，最左邊的位元相加有進位",
    "兩個負數相加，最左邊的位元相加有進位",
    "兩個負數相加，最左邊的符號位元相加結果變成 1",
    "兩個正數相加，最左邊的符號位元相加結果變成 1"
   ],
   "a": 3,
   "exp": "✅ (D) 兩個正數相加的結果應為正數，符號位元應為 0；若變成 1，表示結果超出可表示的最大正數而被解讀成負數，一定發生滿溢。以 4 位元為例，0111＋0001＝1000，即 7＋1 變成 −8。\n❌ (A) 一正一負相加，結果大小必介於兩數之間，不可能滿溢；最左位元的進位直接捨去即可。\n❌ (B) 兩個負數的符號位元都是 1，相加必有進位，這是正常現象；例如 1111＋1111＝1110，即 (−1)＋(−1)＝−2，並未滿溢。\n❌ (C) 兩個負數相加，符號位元為 1 代表結果仍為負數，是正確結果；變成 0 才是滿溢。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 3 章 Arithmetic for Computers（Addition and Subtraction，滿溢判斷條件）"
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "布林函數 A+BC 等於：",
   "o": [
    "(A+B)C",
    "AB+ AC",
    "AB+ AB+BC",
    "(A+B)(A+C)"
   ],
   "a": 3,
   "exp": "✅ (D) 依布林代數的分配律，(A+B)(A+C)＝A＋AC＋AB＋BC＝A(1＋C＋B)＋BC＝A＋BC，與原式相等。\n❌ (A) (A+B)C＝AC＋BC；當 A=1、B=0、C=0 時其值為 0，但 A＋BC＝1，兩者不等。\n❌ (B) AB＋AC＝A(B＋C)；當 A=1、B=0、C=0 時其值為 0，但 A＋BC＝1，兩者不等。\n❌ (C) AB＋AB＋BC＝AB＋BC＝B(A＋C)；當 A=1、B=0、C=0 時其值為 0，但 A＋BC＝1，兩者不等。\n📚 出處：Mano《Digital Design》第 2 章 Boolean Algebra and Logic Gates（分配律 x＋yz＝(x＋y)(x＋z)）"
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "若僅允許使用 2 對 1 多工器（multiplexer）這種邏輯元件，來實現一個 4 對 1 多工器，則至少需要使用幾個 2 對 1 多工器？",
   "o": [
    "2",
    "3",
    "4",
    "5"
   ],
   "a": 1,
   "exp": "✅ (B) 第一層用 2 個 2 對 1 多工器，由選擇線 S₀ 從四個輸入中各選出一個；第二層再用 1 個，由 S₁ 從兩個結果中選出最後輸出，共需 2＋1＝3 個。每個 2 對 1 多工器只能減少一條候選線，由 4 條減為 1 條至少需 3 個。\n❌ (A) 只用 2 個最多只能從 3 個輸入中選出 1 個，不足以處理 4 個輸入。\n❌ (C) 4 個可以實現，但比最少所需多 1 個，不符合「至少」。\n❌ (D) 5 個同樣超過最少需求；一般而言 N 對 1 多工器需 N−1 個 2 對 1 多工器。\n📚 出處：Mano《Digital Design》第 4 章 Combinational Logic（Multiplexers，多工器的樹狀擴充）"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "一個 1 位元比較器輸入為布林變數 X 與 Y，輸出有 FX<Y（X 小於 Y，表示 X = 0 且 Y = 1）、FX>Y（X大於 Y，表示 X = 1 且 Y = 0）與 FX=Y（X 等於 Y），下列敘述何者錯誤？",
   "o": [
    "FX<Y = X'Y",
    "FX>Y = XY'",
    "FX=Y + FX>Y = X+Y'",
    "FX=Y + FX<Y = X'+Y'"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤：相等時 FX=Y＝X'Y'＋XY，加上 FX<Y＝X'Y 得 X'(Y'＋Y)＋Y(X＋X')＝X'＋Y，即 X≤Y，不是 X'＋Y'；例如 X=Y=1 時應為 1，但 X'＋Y'＝0。\n❌ (A) 敘述正確：X 小於 Y 只發生在 X=0 且 Y=1，對應乘積項 X'Y。\n❌ (B) 敘述正確：X 大於 Y 只發生在 X=1 且 Y=0，對應乘積項 XY'。\n❌ (C) 敘述正確：X'Y'＋XY＋XY'＝X(Y＋Y')＋Y'(X＋X')＝X＋Y'，即 X≥Y，只有 X=0、Y=1 時為 0。\n📚 出處：Mano《Digital Design》第 4 章 Combinational Logic（Magnitude Comparator，大小比較器）"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "如圖所示之邏輯電路，其功能相當於：",
   "o": [
    "NAND 閘",
    "NOR 閘",
    "XOR 閘",
    "XNOR 閘"
   ],
   "a": 3,
   "fig": "img/q/109050_143_1213_19.webp",
   "exp": "✅ (D) 圖中上方 AND 閘的輸入為反相後的 A 與 B，輸出 A'B'；下方 AND 閘直接輸入 A 與 B，輸出 AB；再經 OR 閘得 X＝A'B'＋AB，A、B 相同時輸出 1，即 XNOR 閘。\n❌ (A) NAND 為 (AB)'，A=B=1 時輸出 0；本電路此時因 AB=1 而輸出 1。\n❌ (B) NOR 為 (A+B)'＝A'B'，只相當於上方 AND 閘的輸出，A=B=1 時為 0，與本電路不同。\n❌ (C) XOR 為 A'B＋AB'，兩輸入不同時輸出 1，恰與本電路相反。\n📚 出處：Mano《Digital Design》第 3 章 Gate-Level Minimization（Exclusive-OR Function，XNOR＝xy＋x'y'）"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "數字 185₁₀ 用 BCD（Binary-Coded Decimal）碼表示共需幾個位元？",
   "o": [
    "7",
    "8",
    "12",
    "16"
   ],
   "a": 2,
   "exp": "✅ (C) BCD 碼以 4 個位元表示一個十進位數字，185 有三位數，需 3×4＝12 位元，即 0001 1000 0101。\n❌ (A) 7 位元最多只能表示 0～127 的二進位數，且不符合 BCD 每位數 4 位元的規則。\n❌ (B) 8 位元是 185 直接轉成純二進位 10111001 的長度，不是 BCD 碼。\n❌ (D) 16 位元可放 4 個 BCD 數字，對三位數的 185 多出 4 位元。\n📚 出處：Mano《Digital Design》第 1 章 Digital Systems and Binary Numbers（Binary Codes，BCD 碼）"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "那一種軟體測試（software testing）方式中，測試者需要知道軟體的內部架構，藉以設計測試內容？",
   "o": [
    "Alpha testing",
    "Beta testing",
    "Black-box testing（黑盒測試）",
    "Glass-box testing（透明盒測試）"
   ],
   "a": 3,
   "exp": "✅ (D) 透明盒測試又稱白盒測試（white-box testing），測試者須了解程式的內部結構與邏輯，據以設計涵蓋各敘述、分支與路徑的測試案例。\n❌ (A) Alpha testing 是在開發端環境中，由使用者或內部人員試用軟體的驗收測試，不以了解內部架構為前提。\n❌ (B) Beta testing 是把軟體交給外部使用者在實際環境試用並回報問題，使用者不需知道內部架構。\n❌ (C) 黑盒測試只依規格檢查輸入與輸出是否相符，把程式內部視為看不見的黑盒。\n📚 出處：Brookshear《Computer Science: An Overview》第 7 章 Software Engineering（軟體測試：glass-box testing 與 black-box testing）"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "下列 C 程式執行後的輸出為何？\n#include<stdio.h>\nint main(void)\n{\n  int n=0;\n  for(int i=0; i<100; i++)\n     for(int j=0; j<=i; j++)\n       n++;\n  printf(\"%d\",n);\n  return 0;\n}",
   "o": [
    "4851",
    "4950",
    "5050",
    "5151"
   ],
   "a": 2,
   "fig": "img/q/109050_143_1213_22.webp",
   "exp": "✅ (C) 外層 i 由 0 到 99，內層 j 由 0 到 i，每輪執行 i＋1 次；n 的總值＝1＋2＋…＋100＝100×101÷2＝5050。\n❌ (A) 4851＝98×99÷2，是 1 加到 98 的和，少算了最後兩輪的 99 次與 100 次。\n❌ (B) 4950＝99×100÷2，是內層條件為 j<i 時的結果；本題為 j<=i，每輪多執行一次，共多 100 次。\n❌ (D) 5151＝101×102÷2，是外層條件為 i<=100 時的結果；本題 i<100，只執行 100 輪。\n📚 出處：Deitel《C How to Program》第 4 章 C Program Control（for 迴圈與巢狀迴圈執行次數）"
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "若執行以下的 Java 程式碼，則螢幕上的輸出數字依序為何？\npublic class Array3D{\n  public static void main(String[] args){\n    int[][][] array={\n          {{11,12,13},{14,15,16},{17,18,19}},\n          {{21,22,23},{24,25,26},{27,28,29}},\n          {{31,32,33},{34,35,36},{37,38,39}},\n          };\n    for(int i=0; i<array.length; i++){\n      System.out.println(array[i][1][2]);\n    }\n  }\n}",
   "o": [
    "16，26，36",
    "18，28，38",
    "23，26，29",
    "32，35，38"
   ],
   "a": 0,
   "fig": "img/q/109050_143_1213_23.webp",
   "exp": "✅ (A) Java 陣列索引從 0 開始，array[i][1][2] 是第 i 個二維陣列中第 2 列的第 3 個元素；i＝0、1、2 時分別取 {14,15,16}、{24,25,26}、{34,35,36} 的最後一個，輸出 16、26、36。\n❌ (B) 18、28、38 是 array[i][2][1] 的結果，把後兩個索引對調了。\n❌ (C) 23、26、29 是 array[1][i][2] 的結果，變成固定第一維、變動第二維。\n❌ (D) 32、35、38 是 array[2][i][1] 的結果，同樣弄錯迴圈變數 i 所在的維度。\n📚 出處：Deitel《Java How to Program》第 7 章 Arrays and ArrayLists（Multidimensional Arrays，多維陣列索引）"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "若一個二元樹（Binary Tree）中序走訪（Inorder Traversal）結果為 BCAEDGHF，前序走訪（Preorder Traversal）結果為 ABCDEFGH，則節點 F 的父節點（Parent）為何？",
   "o": [
    "D",
    "E",
    "G",
    "H"
   ],
   "a": 0,
   "exp": "✅ (A) 前序首位 A 為根，中序中 A 左側為 BC、右側為 EDGHF。右子樹前序為 DEFGH，故 D 為其根；中序以 D 分成左側 E、右側 GHF。D 的右子樹前序為 FGH，根為 F，因此 F 是 D 的右子節點，父節點為 D。\n❌ (B) E 是 D 的左子節點，在中序中單獨位於 D 左側，為葉節點，沒有子節點。\n❌ (C) G 位於 F 的左子樹，前序 GH 中 G 為首，所以 G 是 F 的子節點，關係相反。\n❌ (D) H 在中序中位於 G 之後，是 G 的右子節點，屬於 F 的後代，不是父節點。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures》第 5 章 Trees（二元樹走訪，由前序與中序重建二元樹）"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "將中序運算式（Infix Expression）1 + (2 − 3 / 4)*5 轉換為後序運算式（Postfix Expression）的結果為何？",
   "o": [
    "12 + 34/5* −",
    "12 + 345*/ −",
    "123 − 4/5*+",
    "1234/ − 5*+"
   ],
   "a": 3,
   "exp": "✅ (D) 依優先順序轉換：括號內先做 3/4 得 34/，再由 2 減去得 234/−；接著乘以 5 得 234/−5*；最後與 1 相加，得 1234/−5*+。\n❌ (A) 12+34/5*− 還原為 (1+2)−(3/4)*5，忽略了括號，先做了 1+2。\n❌ (B) 12+345*/− 還原為 (1+2)−3/(4*5)，除了忽略括號，也把除與乘的結合次序弄錯。\n❌ (C) 123−4/5*+ 還原為 1+((2−3)/4)*5，先做減法再做除法，違反先乘除後加減。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures》第 3 章 Stacks and Queues（Evaluation of Expressions，中序轉後序）"
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "關於一個圖的最小生成樹（minimum spanning tree），下列敍述何者錯誤？",
   "o": [
    "具有唯一的最小生成樹",
    "最小生成樹的邊個數是節點個數減 1",
    "最小生成樹是一個連通圖（connected graph）",
    "在最小生成樹中的任兩點之間加入一個邊之後會產生一個迴路（cycle）"
   ],
   "a": 0,
   "exp": "✅ (A) 此敘述錯誤：最小生成樹不一定唯一；圖中有權重相同的邊時，可能有多棵總權重相同的最小生成樹，例如三邊權重皆相等的三角形就有三棵。各邊權重皆相異時才保證唯一。\n❌ (B) 敘述正確：生成樹是包含全部 n 個節點的樹，邊數必為 n−1。\n❌ (C) 敘述正確：樹的定義就是連通且無迴路的圖，任兩節點間都有路徑相通。\n❌ (D) 敘述正確：樹中任兩點間已有唯一路徑，再加一條邊便與該路徑形成一個迴路。\n📚 出處：Cormen 等《Introduction to Algorithms》Minimum Spanning Trees 章（最小生成樹的性質與唯一性條件）"
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "有適當保護機制的作業系統核心所管理的程序，通常可以分成核心空間（kernel space）下的程序，和使用者空間（user space）下的程序兩大類。下列敘述何者錯誤？",
   "o": [
    "核心空間的程序比使用者空間的程序具有較高的權限",
    "驅動程式（device driver）一定是要從頭到尾在核心空間下執行",
    "應用程式一般是在使用者空間下執行，只有在使用到作業系統核心提供的服務時，才可能切換到核心空間執行",
    "中斷處理必須在核心空間下進行"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤：驅動程式不一定要從頭到尾在核心空間執行；微核心架構或 Linux 的 UIO、FUSE 一類機制，可讓驅動程式全部或部分在使用者空間執行，只在需要特權操作時才由核心代勞。\n❌ (A) 敘述正確：核心空間可執行特權指令並直接存取硬體與全部記憶體，權限高於使用者空間。\n❌ (C) 敘述正確：應用程式平時在使用者模式執行，透過系統呼叫要求核心服務時才切換到核心模式。\n❌ (D) 敘述正確：中斷發生時硬體會切換到核心模式，由核心的中斷處理常式接手處理。\n📚 出處：Tanenbaum《Modern Operating Systems》第 5 章 Input/Output（Device Drivers，使用者空間驅動程式）"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "作業系統核心會用分頁（paging）的技術來使用硬碟做為實體記憶體空間的延伸。不過，當所有執行中的程序所需要的工作空間（active working set）遠大於實體記憶體的容量時，作業系統會不斷產生頁錯失（page faults）把暫存在硬碟中的虛擬記憶體中的內容搬進搬出實體記憶體中，這現象是稱做什麼？",
   "o": [
    "換進（swap-in）",
    "猛移（thrashing）",
    "乒乓緩衝（ping-pong buffering）",
    "遞迴（recursion）"
   ],
   "a": 1,
   "exp": "✅ (B) 猛移（thrashing）指各程序工作集總和遠超過實體記憶體時，系統不斷發生頁錯失，大部分時間花在換頁而非執行程式，使 CPU 使用率急遽下降。\n❌ (A) 換進只是把內容由硬碟搬入實體記憶體的單一動作，不是指反覆換頁導致效能崩落的現象。\n❌ (C) 乒乓緩衝是用兩個緩衝區輪流寫入與讀出的資料傳輸技術，與虛擬記憶體換頁無關。\n❌ (D) 遞迴是函式直接或間接呼叫自己的程式設計技巧，與頁錯失無關。\n📚 出處：Silberschatz《Operating System Concepts》Virtual Memory 章 Thrashing 一節（工作集模型）"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "在可移植性作業系統介面（Portable Operating System Interface），也就是 POSIX 的國際標準規範下，關於程序（process）和執行緒（thread）的特性，下列何者錯誤？",
   "o": [
    "每個程序有自己獨立的位址空間（address space）",
    "由同一個程序所產生的不同執行緒之間共享記憶體內的資料（shared memory）會比由同一個程序所產生的不同子程序之間共享記憶體內的資料容易",
    "一個程序可以產生多個執行緒，但是一個執行緒不能產生多個程序",
    "要產生一個新的程序可以使用 fork( )和 exec( )函式"
   ],
   "a": 2,
   "exp": "✅ (C) 此敘述錯誤：程序可以產生多個執行緒，執行緒同樣可以呼叫 fork() 產生新程序，且可多次呼叫；POSIX 規定多執行緒程序中呼叫 fork() 時，子程序只包含呼叫者那一個執行緒。\n❌ (A) 敘述正確：每個程序有獨立的位址空間，一般情況下不能直接存取其他程序的記憶體。\n❌ (B) 敘述正確：同一程序的執行緒本就共用全域變數與堆積，子程序之間則須另外建立共享記憶體等機制，較為麻煩。\n❌ (D) 敘述正確：fork() 複製出子程序，再由 exec() 載入新程式，是 POSIX 產生並執行新程序的標準作法。\n📚 出處：Silberschatz《Operating System Concepts》第 4 章 Threads & Concurrency（Threading Issues：fork() 與 exec() 系統呼叫）"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "在 UNIX 或 Linux 作業系統中，若有一檔案的權限為-rwxr-xr-x，下列敘述何者錯誤？",
   "o": [
    "檔案擁有者可以刪除此檔案",
    "檔案擁有者所在的群組的其他使用者可以讀取此檔案",
    "所有帳號都可以執行此檔案",
    "所有帳號都可以刪除此檔案"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤：權限 rwxr-xr-x 中，群組與其他人只有讀取和執行權、沒有寫入權；且能否刪除檔案取決於所在目錄的寫入與執行權限，並非所有帳號都能刪除。\n❌ (A) 敘述正確：擁有者權限為 rwx，一般情況下檔案位於擁有者可寫入的目錄中，擁有者可以刪除它。\n❌ (B) 敘述正確：第二組權限 r-x 屬於群組，含有 r，群組內其他使用者可以讀取。\n❌ (C) 敘述正確：擁有者、群組、其他人三組權限都有 x，所有帳號都可執行此檔案。\n📚 出處：Silberschatz《Operating System Concepts》File-System Interface 章 Protection 一節（UNIX 的 owner／group／other 存取權限）"
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "磁碟陣列（redundant array of inexpensive disks, RAID）中若有一個硬碟故障，下列何種 RAID 在更換故障硬碟後，能以最簡單且最快的速度重建？",
   "o": [
    "RAID 0",
    "RAID 1",
    "RAID 5",
    "RAID 6"
   ],
   "a": 1,
   "exp": "✅ (B) RAID 1 採鏡像，每份資料在另一顆硬碟都有完整副本；更換故障硬碟後，只要從正常的那顆直接複製即可，不必計算同位元，重建最簡單也最快。\n❌ (A) RAID 0 只做資料分割而沒有任何備援，一顆硬碟故障資料即遺失，無法重建。\n❌ (C) RAID 5 須讀取其餘所有硬碟的資料與同位元，再以 XOR 算回遺失內容，比直接複製慢且複雜。\n❌ (D) RAID 6 使用雙重同位元，可容忍兩顆硬碟故障，但重建同樣要讀取多顆硬碟並計算，較 RAID 1 複雜。\n📚 出處：Silberschatz《Operating System Concepts》RAID Structure 一節（Selecting a RAID Level，重建效能比較）"
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "臺灣目前的電視廣播是使用下列何種訊號格式？",
   "o": [
    "NTSC（National Television Systems Committee）",
    "SECAM（SequentialCouleuravec Memoire）",
    "PAL（PhaseAlternationLine）",
    "HDTV（High Definition Television）"
   ],
   "a": 0
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "在多工作業系統中，有些輸出裝置（例如印表機）一次只能處理一個輸出的工作，為了讓多個程序（processes）能同時使用這個裝置，不用等待其它先佔有這個裝置的程序使用完畢，應該使用下列那一個技術？",
   "o": [
    "記憶體映射的輸入輸出（memory mapped I/O）",
    "分時多工（time sharing）",
    "排存（spooling）",
    "佔先式多工處理（preemptive multitasking）"
   ],
   "a": 2,
   "exp": "✅ (C) 排存（spooling）把各程序的輸出先存到磁碟上的佇列，再由系統依序送給印表機；程序寫完檔案即可繼續執行，不必等待前一個程序用完裝置。\n❌ (A) 記憶體映射 I/O 是把裝置暫存器對應到記憶體位址，以便用一般指令存取，不處理多個程序爭用裝置的問題。\n❌ (B) 分時多工是讓多個程序輪流使用 CPU；若直接用於印表機，各文件的內容會交錯印在一起。\n❌ (D) 佔先式多工處理是由作業系統強制收回 CPU 分給其他程序，而印表機這類裝置不宜在列印中途被搶走。\n📚 出處：Silberschatz《Operating System Concepts》I/O Systems 章 Kernel I/O Subsystem 一節（Spooling and Device Reservation）"
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "區塊鏈（block chain）是加密虛擬貨幣的關鍵技術之一。關於區塊鏈（block chain）技術的敘述，下列何者錯誤？",
   "o": [
    "它相當於一個大家都可以參與修改的分散式資料庫",
    "要製造一筆虛擬貨幣交易，必須使用大量的電腦運算來解微分方程式",
    "區塊鏈用來保護資料不被竄改的方法是基於修改已經驗證過的交易紀錄所需要的數學計算複雜度極高，目前在實務上不容易辦到",
    "區塊鏈核心技術是要解一個很難求解，但很容易驗證答案的數學問題"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤：區塊鏈的工作量證明是反覆嘗試不同的隨機數（nonce），使區塊的雜湊值符合難度條件，並不是解微分方程式；而且大量運算用於產生區塊，建立一筆交易只需數位簽章。\n❌ (A) 敘述大致正確：區塊鏈是由眾多節點共同維護的分散式帳本，參與者可依共識規則新增紀錄。\n❌ (C) 敘述正確：每個區塊含有前一區塊的雜湊值，竄改舊紀錄須重算其後所有區塊並追過全網算力，實務上極難辦到。\n❌ (D) 敘述正確：符合條件的雜湊值須大量嘗試才能找到，但驗證只要計算一次雜湊，即難解易驗。\n📚 出處：Nakamoto〈Bitcoin: A Peer-to-Peer Electronic Cash System〉第 4 節 Proof-of-Work（工作量證明）"
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "一張長 3 英吋、寬 2 英吋的圖片，若其解析度為 200dpi（dots per inch），則此圖片內含多少像素（pixel）？",
   "o": [
    "1,200",
    "2,400",
    "120,000",
    "240,000"
   ],
   "a": 3,
   "exp": "✅ (D) dpi 是每英吋的點數，長邊有 3×200＝600 點，寬邊有 2×200＝400 點，總像素＝600×400＝240,000。\n❌ (A) 1,200 是 3×2×200，只乘了一次解析度；長、寬兩個方向都要各乘 200。\n❌ (B) 2,400 比正確值少了 100 倍，是 600×400 計算時位數出錯的結果。\n❌ (C) 120,000 是 600×200，漏乘寬度的 2 英吋，只有正確值的一半。\n📚 出處：計算機概論「數位影像」（影像解析度 dpi 與像素總數的計算）"
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "對於下圖的單位元（1-bit）像素排列而言，虛線顯示的是那種像素鄰接（adjacency）方式？",
   "o": [
    "2-adjacency（2-鄰接）",
    "4-adjacency（4-鄰接）",
    "8-adjacency（8-鄰接）",
    "m-adjacency（m-鄰接）"
   ],
   "a": 3,
   "fig": "img/q/109050_143_1213_36.webp",
   "exp": "✅ (D) 圖中中心的 1 與右下的 1 以對角線相連，而右上的 1 只經由正上方的 1 與中心相連，沒有直接畫對角線。m-鄰接規定：兩像素有共同的 4-鄰接且值為 1 的像素時，不採對角相連，以避免產生多重路徑，與圖相符。\n❌ (A) 標準的像素鄰接分為 4-鄰接、8-鄰接與 m-鄰接，二維影像並沒有 2-鄰接這一類。\n❌ (B) 4-鄰接只允許上下左右相連，圖中中心到右下的對角虛線不符合。\n❌ (C) 8-鄰接允許所有對角相連，中心與右上的 1 之間也應有一條虛線，但圖中沒有。\n📚 出處：Gonzalez & Woods《Digital Image Processing》第 2 章 Digital Image Fundamentals（Adjacency, Connectivity, Regions, and Boundaries，混合鄰接）"
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "一段錄音長度為 20 秒鐘，取樣頻率是 44.1 KHz，取樣大小為 16 bits，其資料量總共為：",
   "o": [
    "14112 Kbytes",
    "1764 Kbytes",
    "14112 bytes",
    "1764 Kbits"
   ],
   "a": 1,
   "exp": "✅ (B) 題目未提聲道數，以單聲道計算：資料量＝取樣頻率×取樣大小×時間＝44.1 K×16 bits×20＝14,112 Kbits，再除以 8 得 1,764 Kbytes。\n❌ (A) 14112 的單位應為 Kbits，寫成 Kbytes 是忘了除以 8，多了 8 倍。\n❌ (C) 14112 bytes 既漏了取樣頻率的 K（千），也沒有把位元換算為位元組。\n❌ (D) 1764 是換算成 Kbytes 後的數值，寫成 Kbits 會少 8 倍。\n📚 出處：計算機概論「數位音訊」（未壓縮音訊資料量＝取樣頻率×取樣大小×聲道數×時間）"
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列關於 JPEG 壓縮的敘述，何者錯誤？",
   "o": [
    "是一種針對影像的壓縮標準",
    "壓縮過程中影像的品質不變",
    "在壓縮前會透過色彩轉換將 RGB 轉為 YUV 的色彩空間",
    "壓縮過程會經過縮減取樣（Downsampling）來降低檔案大小"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤：一般使用的 JPEG 為失真壓縮，色度縮減取樣與 DCT 係數量化都會捨棄部分資訊，影像品質會下降，壓縮率越高失真越明顯。\n❌ (A) 敘述正確：JPEG 是由 Joint Photographic Experts Group 制定的靜態影像壓縮標準。\n❌ (C) 敘述正確：壓縮前通常先把 RGB 轉為亮度與色度分離的色彩空間（YUV／YCbCr），以便分別處理。\n❌ (D) 敘述正確：人眼對色度較不敏感，因此可對色度成分縮減取樣（如 4:2:0）以減少資料量。\n📚 出處：Gonzalez & Woods《Digital Image Processing》Image Compression 章（Block Transform Coding，JPEG 壓縮流程）"
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "下列那一個標準或格式不包含對音訊處理的規範？",
   "o": [
    "H.264",
    "MP3",
    "MPEG-4",
    "μ-law (mu-law) PCM"
   ],
   "a": 0,
   "exp": "✅ (A) H.264 即 MPEG-4 第 10 部分 AVC，是純粹的視訊壓縮編碼標準，不含音訊編碼；影片中的聲音須另用 AAC、MP3 等格式處理。\n❌ (B) MP3 全名為 MPEG Audio Layer III，本身就是音訊壓縮格式。\n❌ (C) MPEG-4 是包含多個部分的多媒體標準，第 3 部分即規範音訊編碼，例如 AAC。\n❌ (D) μ-law PCM 是以對數壓擴方式量化語音訊號的編碼，用於 G.711 電話語音，屬音訊規範。\n📚 出處：Li & Drew《Fundamentals of Multimedia》視訊壓縮標準章節（H.264／AVC）與 MPEG 音訊壓縮章節"
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "使用霍夫曼編碼法壓縮資料，若已知只有 100 種可能出現的符號，意即字典（alphabet）大小為 100，最長的碼（codeword）長度為何？",
   "o": [
    "10",
    "99",
    "100",
    "101"
   ],
   "a": 1,
   "exp": "✅ (B) 霍夫曼樹有 n 個符號（葉節點）時，需合併 n−1 次；最極端的情況是每次都把新符號併入同一棵子樹，形成完全偏斜的樹，深度為 n−1，故最長碼長＝100−1＝99 位元。\n❌ (A) 10 沒有對應的上限；100 個符號若用固定長度編碼也只需 7 位元，而霍夫曼碼在機率懸殊時可遠長於 10。\n❌ (C) 100 是符號個數；樹最深處必有兩個符號共用同一層，所以最大深度比符號數少 1。\n❌ (D) 101 超過 100 個葉節點的霍夫曼樹可能達到的深度，只有 99 次合併，不可能出現。\n📚 出處：Cormen 等《Introduction to Algorithms》Greedy Algorithms 章 Huffman Codes 一節（霍夫曼樹的最大深度為 n−1）"
  }
 ]
};
