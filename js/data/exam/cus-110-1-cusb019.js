/* 110 年　四等　計算機概要（關務・資訊處理組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-110-1-cusb019'] = {
 "id": "cus-110-1-cusb019",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 110,
 "nth": 1,
 "code": "110050",
 "subj": "cusb019",
 "title": "110 年　四等　計算機概要（關務・資訊處理組）",
 "subjName": "計算機概要（關務・資訊處理組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "下列何種輸入輸出（Input/Output）機制，可藉由一個額外的控制器，協助處理器進行大量資料搬移的動作，進而提升處理速度或降低處理器的工作量？",
   "o": [
    "記憶體映射輸入輸出（Memory-mapped I/O）",
    "檔案輸入輸出（File I/O）",
    "輪詢式輸入輸出（Polling I/O）",
    "直接記憶體存取（Direct Memory Access）"
   ],
   "a": 3,
   "exp": "✅ (D) DMA 由專用的 DMA 控制器直接在 I/O 裝置與主記憶體間搬移整批資料，處理器只需設定起始位址、長度與方向，完成後再接收中斷通知，因此大幅減輕處理器負擔。\n❌ (A) 記憶體映射 I/O 是把裝置暫存器對應到記憶體位址，讓處理器用一般載入／儲存指令存取裝置，屬於定址方式，資料仍可能由處理器逐筆搬移。\n❌ (B) 檔案 I/O 是作業系統提供給程式讀寫檔案的軟體介面，不是用額外控制器搬資料的硬體機制。\n❌ (C) 輪詢是由處理器反覆檢查裝置狀態，會占用處理器時間，反而增加其工作量。\n📚 出處：Silberschatz《Operating System Concepts》I/O Systems 章（Direct Memory Access、Polling、Memory-Mapped I/O）"
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "定址模式（addressing modes）是利用特定的規則解譯指令，並決定指令所包含之運算元的內容。下列何種定址模式，可最快取得運算元之值？",
   "o": [
    "立即定址方法（immediate addressing）",
    "虛擬直接定址法（pseudodirect addressing）",
    "基底定址法（base addressing）",
    "PC 相對定址法（program counter-relative addressing）"
   ],
   "a": 0,
   "exp": "✅ (A) 立即定址的運算元就是指令中的常數欄位，指令擷取進來時即已取得，不必再讀暫存器或記憶體，所以最快。\n❌ (B) 虛擬直接定址用於跳躍指令，將指令中的 26 位元欄位左移 2 位後與 PC 高位元串接成目標位址，得到的是位址，還要再到記憶體取內容。\n❌ (C) 基底定址須先讀取基底暫存器、加上位移量算出位址，再存取記憶體才得到運算元，步驟最多。\n❌ (D) PC 相對定址須將 PC 與指令中的位移量相加求得位址，多了一次位址計算，且得到的是位址而非運算元的值。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 2 章 Instructions: Language of the Computer（MIPS 定址模式）"
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "常見用來敘述一個處理器的時脈速率規格為 GHz（Gigahertz），如：某個特定處理器最高運作時脈為1 GHz，假設一個時脈週期可以執行一個指令，則此 1 GHz 所代表的意義為何？",
   "o": [
    "一個小時最高可處理 10⁶ 個指令",
    "一分鐘最高可處理 10⁶ 個指令",
    "一分鐘最高可處理 10⁹個指令",
    "一秒鐘最高可處理 10⁹ 個指令"
   ],
   "a": 3,
   "exp": "✅ (D) Hz 是每秒的週期數，1 GHz＝10⁹ 週期/秒；若一個週期執行一個指令，則每秒最多執行 10⁹×1＝10⁹ 個指令。\n❌ (A) 頻率的時間基準是秒而非小時，而且 10⁶ 對應的字首是 M（Mega），不是 G（Giga）。\n❌ (B) 時間基準誤為分鐘，數量級也誤用成 Mega 的 10⁶。\n❌ (C) 數量級 10⁹ 正確，但時間基準應為一秒；一分鐘最多可處理 60×10⁹ 個指令。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 1 章 Computer Abstractions and Technology（時脈頻率與 CPI）"
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列何者不屬於虛擬機器管理者（virtual machine manager）所提供之功能？",
   "o": [
    "在實體機器上建立虛擬機器",
    "管理每個虛擬機器能夠使用之計算資源與記憶體資源",
    "提供虛擬實境（virtual reality）應用所必要的功能",
    "支援訪客作業系統（guest operating system）執行"
   ],
   "a": 2,
   "exp": "✅ (C) 虛擬實境是以 3D 繪圖、頭戴顯示器等營造沉浸式體驗的應用，與「虛擬機器」只是名稱相似，不是虛擬機器管理者（VMM，又稱 hypervisor）的功能，故為本題答案。\n❌ (A) 在實體機器上建立、啟動與刪除虛擬機器，是 VMM 的基本功能。\n❌ (B) VMM 負責將實體 CPU、記憶體等資源分配給各虛擬機器，並維持彼此隔離。\n❌ (D) VMM 提供與實體硬體相近的虛擬硬體介面，讓訪客作業系統能在其上執行。\n📚 出處：Silberschatz《Operating System Concepts》Virtual Machines 章（VMM 的功能與類型）"
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "下列何種應用類別以圖形處理器（graphics processing unit, GPU）運算會比中央處理器（central processing unit, CPU）執行時，更有效率？",
   "o": [
    "有大量輸入輸出（input/output operations）的資料庫應用",
    "每一筆資料都可以獨立處理的串流（stream）資料運算",
    "程式編譯（compilation）",
    "具備許多分支控制指令的程式"
   ],
   "a": 1,
   "exp": "✅ (B) GPU 具有大量運算單元，適合對許多資料同時執行相同運算。每筆資料可獨立處理時沒有相依性，能充分平行化，效率遠高於 CPU。\n❌ (A) 大量 I/O 的資料庫應用，瓶頸在磁碟或網路存取而非計算，GPU 的平行運算能力難以發揮。\n❌ (C) 程式編譯含大量不規則的資料結構走訪、條件判斷與相依關係，較適合單執行緒效能強的 CPU。\n❌ (D) GPU 讓一組執行緒共同執行相同指令，分支過多時各執行緒走向不同，須分批執行而使效率下降；CPU 有分支預測，較擅長此類程式。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 6 章 Parallel Processors from Client to Cloud（GPU 與資料階層平行）"
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "某個中央處理單元（Central Processing Unit, CPU）的時脈週期（Clock Period）是 50 皮秒（Picoseconds, ps），則其時脈速度為多少 GHz？",
   "o": [
    "20 GHz",
    "50 GHz",
    "200 GHz",
    "500 GHz"
   ],
   "a": 0,
   "exp": "✅ (A) 時脈頻率是時脈週期的倒數：1÷(50×10⁻¹² 秒)＝0.02×10¹² Hz＝20×10⁹ Hz＝20 GHz。\n❌ (B) 50 GHz 是直接把週期的數字當成頻率；50 GHz 對應的週期應為 20 ps。\n❌ (C) 200 GHz 對應的週期為 1÷(200×10⁹)＝5 ps，差了 10 倍。\n❌ (D) 500 GHz 對應的週期為 1÷(500×10⁹)＝2 ps，與題目的 50 ps 不符。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 1 章 Computer Abstractions and Technology（時脈週期與時脈頻率互為倒數）"
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "有關反及閘快閃記憶體（NAND flash memory）敘述，下列何者錯誤？",
   "o": [
    "區塊（block）是比頁面（page）小的管理單位",
    "如果重複更新某個位址的內容，則該位址的材質容易永久損壞",
    "一般隨機讀取的時間比硬碟快",
    "移除電源後，資料仍可保留"
   ],
   "a": 0,
   "exp": "✅ (A) 此敘述錯誤，大小關係顛倒。NAND 快閃記憶體中，頁面是讀取與寫入的單位（約數 KB），區塊則由數十到數百個頁面組成，是抹除的單位，所以區塊比頁面大。\n❌ (B) 敘述正確。快閃記憶體的抹寫次數有限，反覆更新同一位置會使記憶單元耗損，因此需要平均磨損（wear leveling）技術。\n❌ (C) 敘述正確。快閃記憶體沒有機械式的尋軌與旋轉延遲，隨機讀取約為微秒等級，比硬碟的毫秒等級快。\n❌ (D) 敘述正確。快閃記憶體屬於非揮發性記憶體，斷電後資料仍會保留。\n📚 出處：Silberschatz《Operating System Concepts》Mass-Storage Structure 章（Nonvolatile Memory Devices：頁面、區塊與平均磨損）"
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列有關編譯器（compiler）的敘述，何者正確？",
   "o": [
    "可將高階語言的程式轉換成組合語言的程式",
    "可將組合語言的指令轉換成二進形式的機器碼",
    "可將某個指令集架構的機器碼轉換成另一個指令集架構的機器碼",
    "可管控計算機上各種程式所使用的資源"
   ],
   "a": 0,
   "exp": "✅ (A) 編譯器將 C 等高階語言程式翻譯成組合語言程式，之後再由組譯器轉成機器碼。\n❌ (B) 將組合語言指令轉換成二進位機器碼的是組譯器（assembler）。\n❌ (C) 將一種指令集架構的機器碼轉成另一種指令集架構的機器碼，是二進位轉譯器（binary translator）的工作。\n❌ (D) 管控計算機上各程式所使用的資源，是作業系統（operating system）的功能。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 2 章 Instructions: Language of the Computer（程式的翻譯與啟動：編譯器、組譯器、連結器、載入器）"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "一部計算機中的各主要功能單元的運作時間如下：記憶體存取需 300 ps、算術邏輯單元運作需 100 ps、以及暫存器讀寫需 250 ps。在管道化處理（Pipelining）機制中，執行指令時需要有 5 個步驟：從記憶體中擷取指令、讀取暫存器的值（同時解碼指令）、算術邏輯單元運作（可能是計算位址）、存取記憶體中的資料、將結果寫回暫存器，此管道化實作計算機的一個時脈週期，應該設定成多少最合適？",
   "o": [
    "100 ps",
    "250 ps",
    "300 ps",
    "1200 ps"
   ],
   "a": 2,
   "exp": "✅ (C) 管道化的各階段同步前進，時脈週期必須容納最慢的階段。五個階段依序為 300、250、100、300、250 ps，最大值為記憶體存取的 300 ps，故週期設為 300 ps。\n❌ (A) 100 ps 只夠算術邏輯單元運作，暫存器讀寫與記憶體存取都無法在一個週期內完成。\n❌ (B) 250 ps 足夠暫存器讀寫，但仍不足以完成需 300 ps 的記憶體存取。\n❌ (D) 1200 ps 是五個階段的總和（300＋250＋100＋300＋250），為單一週期（非管道化）實作所需的時脈週期。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 4 章 The Processor（管道化概觀：時脈週期由最慢階段決定）"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "下列何種時間單位，最適合用來敘述硬式磁碟機（hard disk drive）讀取隨機資料所需花費的時間？",
   "o": [
    "奈秒（ns）",
    "微秒（µs）",
    "毫秒（ms）",
    "秒（s）"
   ],
   "a": 2,
   "exp": "✅ (C) 硬碟隨機讀取須先移動讀寫頭（尋軌時間），再等待磁區轉到讀寫頭下方（旋轉延遲），兩者都是機械動作，合計約數毫秒到十幾毫秒。例如 7200 轉硬碟的平均旋轉延遲為 0.5×60÷7200≈4.17 ms。\n❌ (A) 奈秒是快取記憶體與 DRAM 等電子式記憶體的存取時間等級。\n❌ (B) 微秒約是快閃記憶體（SSD）隨機讀取的等級，硬碟因機械動作而慢得多。\n❌ (D) 秒的單位過大，硬碟每秒可完成約百次隨機讀取，單次遠不到一秒。\n📚 出處：Silberschatz《Operating System Concepts》Mass-Storage Structure 章（Hard Disk Drives：尋軌時間與旋轉延遲）"
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "有關冗餘廉價磁碟陣列（redundant arrays of inexpensive disks, RAID）的敘述，下列何者正確？",
   "o": [
    "使用 RAID 時必須使用特殊的 RAID 硬體控制器，不能用軟體來實作",
    "RAID 可大幅提升儲存裝置的讀寫效能，但都會些微降低儲存裝置的可靠度",
    "RAID 0 將資料做條帶化（striping）來提升存取時的平行度，以達到較好的效能",
    "RAID 5 將資料做鏡像（mirroring），以達到較高的可靠度"
   ],
   "a": 2,
   "exp": "✅ (C) RAID 0 把資料切成條帶分散存放到多顆磁碟，存取時多顆磁碟可同時動作，提高平行度與傳輸效能，但沒有任何冗餘資料。\n❌ (A) RAID 可用硬體控制器實作，也可由作業系統以軟體實作（如 Linux 的 md），並非一定要特殊硬體。\n❌ (B) RAID 1、5、6 等級透過鏡像或同位資訊提高可靠度，並非都會降低；只有無冗餘的 RAID 0 會使可靠度下降。\n❌ (D) 採用鏡像的是 RAID 1；RAID 5 是以區塊條帶化搭配分散式同位元（distributed parity），可容許一顆磁碟故障。\n📚 出處：Silberschatz《Operating System Concepts》Mass-Storage Structure 章（RAID Structure：RAID Levels）"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "（本題題幹與選項都在圖上，請見下圖作答）",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "a": 2,
   "fig": "img/q/110050_144_1313_12.webp",
   "needfig": true,
   "exp": "✅ (C) 真值表中 X＝1 的四列 F 全為 1，可合併為 X；X＝0 時只有 (X,Y,Z)＝(0,0,1) 的 F 為 1，即 X'Y'Z。故 F＝X＋X'Y'Z＝X＋Y'Z。\n❌ (A) XY＋Z 在 (0,1,1) 時因 Z＝1 而得 1，但真值表該列 F＝0。\n❌ (B) XY'＋Y'Z 在 Y＝1 時必為 0，但真值表中 (1,1,0) 與 (1,1,1) 的 F 都是 1。\n❌ (D) (X＋Y)(Y＋Z) 在 (0,0,1) 時為 0×1＝0，但真值表該列 F＝1。\n📚 出處：Mano《Digital Design》第 2 章 Boolean Algebra and Logic Gates（真值表與布林函數、最小項之和）"
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "2 的補數表示法中，有號二進制數字 1111111111111100 所代表的十進制數字為何？",
   "o": [
    "-32763",
    "-32764",
    "-3",
    "-4"
   ],
   "a": 3,
   "exp": "✅ (D) 最高位元為 1，表示負數。取 2 的補數求絕對值：1111111111111100 逐位反相得 0000000000000011，再加 1 得 0000000000000100＝4，故為 -4。\n❌ (A) -32763 的 16 位元 2 的補數表示為 1000000000000101，與題目不同。\n❌ (B) -32764 是把此數當成符號大小表示法（最高位元為負號，其餘 15 位元為 32764）的結果，不是 2 的補數。\n❌ (C) -3 是只反相而沒有加 1 的結果，即 1 的補數表示法的值；2 的補數的 -3 應為 1111111111111101。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 2 章 Instructions: Language of the Computer（有號數與無號數：2 的補數）"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "在 IEEE 754 單精確度浮點數格式中，使用 8 個位元來儲存浮點數的指數部分，且指數偏移值（exponent bias）為 127，若以此表示法來儲存浮點數，則下列那一項是(59.25)₁₀ 指數部分的儲存結果？",
   "o": [
    "10000100",
    "10001000",
    "10000010",
    "10000001"
   ],
   "a": 0,
   "exp": "✅ (A) 59.25 的二進位為 111011.01，正規化後為 1.1101101×2⁵，實際指數為 5。儲存值＝5＋127＝132＝128＋4，即 10000100。\n❌ (B) 10001000 為 136，代表實際指數 136－127＝9，數值範圍為 512 以上，不符。\n❌ (C) 10000010 為 130，代表實際指數 3，數值範圍在 8 到 16 之間，不符。\n❌ (D) 10000001 為 129，代表實際指數 2，數值範圍在 4 到 8 之間，不符。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 3 章 Arithmetic for Computers（IEEE 754 浮點數表示法與偏移指數）"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "若(83)x+(1111)₂ = (3A)₁₆，請問 x 的值為何？",
   "o": [
    "5",
    "6",
    "7",
    "8"
   ],
   "void": true,
   "a": 0
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "二進制數字 10101.01 轉換為十進制表示的數字為：",
   "o": [
    "21.01",
    "21.25",
    "85.00",
    "10101.01"
   ],
   "a": 1,
   "exp": "✅ (B) 依各位數的權重展開：整數部分 10101＝16＋4＋1＝21；小數部分 .01＝0×2⁻¹＋1×2⁻²＝0.25，合計 21.25。\n❌ (A) 21.01 只轉換了整數部分，小數 .01 直接照抄；二進位的 .01 是 1/4，不是 1/100。\n❌ (C) 85 是忽略小數點，把 1010101 當整數轉換的結果（64＋16＋4＋1），還須除以 2²＝4 才是 21.25。\n❌ (D) 10101.01 是把二進位數字原樣當成十進位，沒有進行轉換。\n📚 出處：Mano《Digital Design》第 1 章 Digital Systems and Binary Numbers（數字系統的基底轉換）"
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "由 A、B、C、D 四個變數構成之函數，若由卡諾圖（Karnaugh Map）中可得到 F＝B'D'+B'C'+A'C'D、F'＝AB+CD+BD'。則下列何者代表函數 F 之和項積（product of sums）？",
   "o": [
    "B'D'+B'C'+A'C'D",
    "AB+CD+BD'",
    "(B+D)(B+C)(A+C+D')",
    "(A'+B')(C'+D')(B'+D)"
   ],
   "a": 3,
   "exp": "✅ (D) 求 F 的和項積，可對 F' 的積項和取補數並套用笛摩根定律：F＝(AB＋CD＋BD')'＝(AB)'(CD)'(BD')'＝(A'＋B')(C'＋D')(B'＋D)。\n❌ (A) B'D'＋B'C'＋A'C'D 雖等於 F，但它是積項和（sum of products）形式，不是和項積。\n❌ (B) AB＋CD＋BD' 是 F' 的積項和，函數本身就是 F 的補數。\n❌ (C) (B＋D)(B＋C)(A＋C＋D') 是對 F 的積項和取補數所得，形式雖為和項積，代表的卻是 F' 而非 F。\n📚 出處：Mano《Digital Design》第 3 章 Gate-Level Minimization（Product-of-Sums Simplification）"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "布林函數(B+C)(A+B+C)可化簡為：",
   "o": [
    "B+C",
    "A+B+C",
    "A(B+C)",
    "A+BC"
   ],
   "a": 0,
   "exp": "✅ (A) 令 X＝B＋C，原式為 X(A＋X)，依吸收律 X(X＋A)＝X，故化簡為 B＋C。\n❌ (B) A＋B＋C 在 A＝1、B＝C＝0 時為 1，但原式因 (B＋C)＝0 而為 0，兩者不等。\n❌ (C) A(B＋C) 在 A＝0、B＝1 時為 0，但原式為 1×1＝1，兩者不等。\n❌ (D) A＋BC 在 A＝1、B＝C＝0 時為 1，但原式為 0，兩者不等。\n📚 出處：Mano《Digital Design》第 2 章 Boolean Algebra and Logic Gates（布林代數基本定理：吸收律）"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "以 SR 正反器（SR flip-flops）設計移位器（Shifter）時，每一級的 SR 正反器的輸出 Q 與 Q'要連接到下一級正反器的那個輸入？",
   "o": [
    "Q 連接到下一級正反器的 S，Q'連接到下一級正反器的 R",
    "Q 連接到下一級正反器的 R，Q'連接到下一級正反器的 S",
    "Q 連接到下一級正反器的 S 與 R",
    "Q'連接到下一級正反器的 S 與 R"
   ],
   "a": 0,
   "exp": "✅ (A) 移位器要讓下一級在時脈觸發後存入前一級的值。Q 接 S、Q' 接 R 時：Q＝1 則 S＝1、R＝0，下一級設為 1；Q＝0 則 S＝0、R＝1，下一級清為 0，正好把資料往後傳。\n❌ (B) 接反後，Q＝1 時 S＝0、R＝1，下一級被清為 0，每移一級資料就反相一次，不是單純移位。\n❌ (C) Q 同時接 S 與 R 時，Q＝1 會造成 S＝R＝1 的禁止狀態，Q＝0 則 S＝R＝0 只會保持原值。\n❌ (D) Q' 同時接 S 與 R 時，Q＝0 會造成 S＝R＝1 的禁止狀態，Q＝1 則只會保持原值，無法傳遞資料。\n📚 出處：Mano《Digital Design》第 6 章 Registers and Counters（Shift Registers）與第 5 章 Synchronous Sequential Logic（SR 正反器特性表）"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "最小漢明距離（minimum Hamming distance）為 11₁₀ 的一組編碼，最多能校正幾個位元（bit）的錯誤？",
   "o": [
    "2",
    "3",
    "4",
    "5"
   ],
   "a": 3,
   "exp": "✅ (D) 要校正 t 個位元錯誤，最小漢明距離須滿足 d≥2t＋1。d＝11 時，t＝⌊(11－1)÷2⌋＝5，最多可校正 5 個位元。\n❌ (A) 校正 2 個位元只需最小距離 2×2＋1＝5，不是距離 11 的上限。\n❌ (B) 校正 3 個位元只需最小距離 2×3＋1＝7，不是上限。\n❌ (C) 校正 4 個位元只需最小距離 2×4＋1＝9，距離 11 還可再多校正 1 個位元。\n📚 出處：Forouzan《Data Communications and Networking》Error Detection and Correction 章（最小漢明距離與更正能力 d＝2t＋1）"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "在 Java 程式語言中，下列資料型態轉換何者可能造成資訊的遺失（Information Loss）？",
   "o": [
    "由 char 資料型態轉換為 float 資料型態",
    "由 double 資料型態轉換為 long 資料型態",
    "由 float 資料型態轉換為 double 資料型態",
    "由 int 資料型態轉換為 long 資料型態"
   ],
   "a": 1,
   "exp": "✅ (B) double 轉 long 是縮小轉換（narrowing conversion），小數部分會被捨去，超出 long 範圍的值也無法正確表示，例如 3.7 轉換後為 3，因此可能遺失資訊，Java 也要求明確寫出強制轉型。\n❌ (A) char 是 16 位元無號整數（0～65535），float 有 24 位元有效精度，可精確表示所有 char 的值。\n❌ (C) float 轉 double 是擴大轉換，double 的精度與範圍都涵蓋 float，不會遺失資訊。\n❌ (D) int 為 32 位元、long 為 64 位元，所有 int 值都能以 long 精確表示。\n📚 出處：《The Java Language Specification》第 5 章 Conversions and Contexts（5.1.2 Widening、5.1.3 Narrowing Primitive Conversion）"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "假設有一個空的堆疊（stack），依序執行下列動作：push(3)、push(10)、push(25)、push(5)、pop()、push(10)、pop()、pop()、pop()，堆疊最上面的一個數字為何？",
   "o": [
    "3",
    "5",
    "10",
    "25"
   ],
   "a": 0,
   "exp": "✅ (A) 堆疊為後進先出。四次 push 後由底到頂為 3、10、25、5；pop() 取出 5；push(10) 後為 3、10、25、10；再三次 pop() 依序取出 10、25、10，只剩 3，故頂端為 3。\n❌ (B) 5 在第一次 pop() 時就已取出，之後沒有再放入。\n❌ (C) 10 共放入兩次，分別在最後三次 pop() 的第一次與第三次被取出，已不在堆疊中。\n❌ (D) 25 在最後三次 pop() 的第二次被取出；若少做最後兩次 pop()，頂端才會是 25。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures》Stacks and Queues 章（堆疊的 push 與 pop 操作）"
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "關於 Dijkstra 演算法，下列敍述何者錯誤？",
   "o": [
    "可以用來尋找一個圖中由某一個節點到其他任一節點的最短路徑",
    "若圖中存在權值為負數的邊，此演算法仍可正常運作",
    "若圖中存在權值為無限大的邊，此演算法仍可正常運作",
    "若圖中存在權值為 0 的邊，此演算法仍可正常運作"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤。Dijkstra 採貪婪策略，節點一旦被選定，其最短距離就視為確定；若有負權邊，之後可能經由負權邊得到更短的路徑，已確定的結果便會出錯。有負權邊時應改用 Bellman-Ford 演算法。\n❌ (A) 敘述正確。Dijkstra 是單一來源最短路徑演算法，可求出起點到其他各節點的最短路徑。\n❌ (C) 敘述正確。權值無限大等同兩點間沒有可用的邊，不會使距離變短，演算法照常運作。\n❌ (D) 敘述正確。演算法只要求權值非負，0 符合條件，不影響貪婪選擇的正確性。\n📚 出處：Cormen 等《Introduction to Algorithms》Single-Source Shortest Paths 章（Dijkstra's algorithm）"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "給予一個加權有向圖（weighted directed graph）G = (V, E)，其中 V 代表頂點集合，E 代表邊集合。若以|V|代表頂點的數量、|E|代表邊的數量且假設邊的權值皆大於 0，在最差狀況下使用 Bellman-Ford 演算法尋找某一個頂點到其他頂點的最短路徑的時間複雜度，則下列何者正確？",
   "o": [
    "O(|E|)",
    "O(|V||E|)",
    "O(|V|²)",
    "O(|E|²)"
   ],
   "a": 1,
   "exp": "✅ (B) 最短路徑最多包含 |V|－1 條邊，因此 Bellman-Ford 要進行 |V|－1 回合，每回合對全部 |E| 條邊做一次鬆弛（relaxation），最差時間為 (|V|－1)×|E|，即 O(|V||E|)。\n❌ (A) O(|E|) 只相當於對所有邊鬆弛一回合，一般不足以求出所有最短路徑。\n❌ (C) O(|V|²) 是以陣列實作 Dijkstra 演算法的時間複雜度，不是 Bellman-Ford。\n❌ (D) 回合數由頂點數決定而非邊數，所以是 |V| 乘 |E|，不是 |E| 乘 |E|。\n📚 出處：Cormen 等《Introduction to Algorithms》Single-Source Shortest Paths 章（The Bellman-Ford algorithm）"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "若一個二元樹（binary tree）有 n 個節點，使用中序走訪（inorder traversal）的時間複雜度，下列何者正確？",
   "o": [
    "θ(log n)",
    "θ(n)",
    "θ(n log n)",
    "θ(n²)"
   ],
   "a": 1,
   "exp": "✅ (B) 中序走訪依「左子樹、根、右子樹」的順序，每個節點恰好被拜訪一次，每次拜訪的工作量為常數，因此總時間為 θ(n)，與樹的形狀無關。\n❌ (A) θ(log n) 是在平衡二元搜尋樹中搜尋單一節點的時間，只走一條路徑；走訪必須經過全部節點。\n❌ (C) θ(n log n) 是合併排序等比較排序的時間；走訪在每個節點只花常數時間，沒有額外的 log n。\n❌ (D) θ(n²) 表示每個節點要花 n 等級的時間，但走訪不會重複處理節點，即使是歪斜樹也只需 θ(n)。\n📚 出處：Cormen 等《Introduction to Algorithms》第 12 章 Binary Search Trees（Inorder tree walk 的執行時間）"
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "鍵盤側錄程式（keystroke logger 或 keylogger）會損害下列何者？",
   "o": [
    "可用性（availability）",
    "機密性（confidentiality）",
    "完整性（integrity）",
    "正確性（correctness）"
   ],
   "a": 1,
   "exp": "✅ (B) 鍵盤側錄程式暗中記錄使用者的按鍵，竊取密碼、信用卡號等資料，使資訊洩漏給未經授權的人，破壞的是機密性。\n❌ (A) 可用性是指合法使用者需要時能正常使用系統；側錄程式在背景運作，不會使服務中斷，損害可用性的典型例子是阻斷服務攻擊。\n❌ (C) 完整性是指資料未遭未授權的竄改；側錄只是讀取並記錄按鍵，並未修改內容。\n❌ (D) 正確性不是資訊安全 CIA 三要素之一，且側錄不會改變使用者輸入資料的對錯。\n📚 出處：Stallings《Computer Security: Principles and Practice》第 1 章 Overview（CIA 三要素）與 Malicious Software 章（Keyloggers）"
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "下列關於實作一個即時作業系統須考慮的條件，何者錯誤？",
   "o": [
    "將事件潛伏期（event latency，亦即事件的等待時間）最小化",
    "以優先權繼承（Priority Inheritance）解決優先權倒置（Priority Inversion）的問題",
    "對於週期性即時工作，採用頻率單調式排班法（Rate Monotonic Scheduling）是最佳的靜態優先權（Static Priority）排班演算法",
    "若無法以期限最先到達者優先（Earliest Deadline First, EDF）排班法將一組即時工作均排入其期限內完成，則使用頻率單調式排班法仍有機會來將這組即時工作排入其期限內完成"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤。在單處理器、可搶先且工作獨立的條件下，EDF 是最佳的動態優先權排班法，只要有任何方法能排成，EDF 就能排成；因此 EDF 排不進期限的工作組，頻率單調式排班法也不可能成功。\n❌ (A) 敘述正確。即時系統須快速回應事件，因此要縮短中斷潛伏期與分派潛伏期，使事件潛伏期最小化。\n❌ (B) 敘述正確。優先權繼承讓持有資源的低優先權工作暫時繼承等待者的高優先權，避免被中優先權工作插隊，可解決優先權倒置。\n❌ (C) 敘述正確。頻率單調式依週期長短指定優先權，週期越短優先權越高，是靜態優先權排班中的最佳方法。\n📚 出處：Silberschatz《Operating System Concepts》CPU Scheduling 章（Real-Time CPU Scheduling：Rate-Monotonic 與 EDF）"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "為改善 fork()效能，許多 UNIX 版本提出一種虛擬記憶體 fork（virtual memory fork, vfork），它是 fork()系統呼叫的一種變形。下列有關 fork()以及 vfork()的敘述，何者錯誤？",
   "o": [
    "由於 UNIX 使用 fork()來複製程序，可能耗費大量系統資源，因此 UNIX 的程序又被稱為重量級程序（Heavyweight Process）",
    "在 vfork()中使用了寫入時複製（Copy on Write）機制來減少無用的程序內容複製，並提高程序產生（Process Creation）的效率",
    "通常 vfork()是應用在子程序（Child Process）產生後立即執行 exec()的場合，是一種高效率的程序產生方法",
    "vfork()子程序產生之後的執行順序是子程序先執行，然後才是父程序（Parent Process）"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤。vfork() 並未使用寫入時複製，而是暫停父程序，讓子程序直接使用父程序的位址空間，完全不複製分頁；子程序若修改資料，父程序恢復後會看到更動。使用寫入時複製的是改良後的 fork()。\n❌ (A) 敘述正確。傳統 fork() 要複製整個程序的位址空間與相關資源，成本高，故程序稱為重量級程序，相對於輕量級的執行緒。\n❌ (C) 敘述正確。子程序若立即呼叫 exec()，原位址空間內容會被取代，先複製只是浪費，因此適合使用 vfork()。\n❌ (D) 敘述正確。vfork() 會暫停父程序，直到子程序呼叫 exec() 或結束，所以是子程序先執行。\n📚 出處：Silberschatz《Operating System Concepts》Virtual Memory 章（Copy-on-Write 與 vfork()）"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "UNIX 的輸出入裝置一般分為二大類：區塊裝置（Block Device）與字元裝置（Character Device）。下列何者屬於 UNIX 的區塊裝置？",
   "o": [
    "藍芽（Bluetooth）無線裝置",
    "根檔案系統（root file system）",
    "觸控螢幕（Touchscreen）",
    "音樂數位介面（Music Instrument Digital Interface, MIDI）裝置"
   ],
   "a": 1,
   "exp": "✅ (B) 區塊裝置以固定大小的區塊為單位存取，並可隨機定址，如硬碟、SSD。根檔案系統存放在這類磁碟裝置上，透過區塊裝置介面掛載與存取，故四者中屬於區塊裝置類。\n❌ (A) 藍芽無線裝置以連續的資料流收發，無法以區塊編號隨機存取，不屬於區塊裝置。\n❌ (C) 觸控螢幕和鍵盤、滑鼠一樣依序產生輸入事件，屬於字元裝置。\n❌ (D) MIDI 裝置依時間順序逐位元組傳送音樂訊息，屬於字元裝置。\n📚 出處：Silberschatz《Operating System Concepts》I/O Systems 章（Application I/O Interface：Block and Character Devices）"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "UNIX 語意（UNIX Semantics）是一種檔案共享（File Sharing）的一致性語意（Consistency Semantics）。對於 UNIX 語意，下列敘述何者錯誤？",
   "o": [
    "使用者對一個已開啟的檔案進行寫入時，可被其他也開啟該檔案的使用者立即看見內容的更動",
    "共用檔案的使用者各自擁有一份檔案映像（File Image），並由系統維持各檔案映像間的一致",
    "使用者改變一個檔案指標所指的位址時，會影響所有共用此檔案的使用者",
    "UNIX Semantics 適用於專案團隊成員間的即時檔案分享"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤。在 UNIX 語意中，一個檔案只對應單一實體映像，所有使用者共同存取這一份，以互斥方式使用；並不是每人各有一份再由系統維持一致。各自擁有映像較接近 AFS 的會期語意（session semantics）。\n❌ (A) 敘述正確。對已開啟檔案的寫入，其他同時開啟該檔案的使用者可立即看見，這是 UNIX 語意的主要特徵。\n❌ (C) 敘述正確。UNIX 語意有一種共享模式讓使用者共用檔案目前位置的指標，一人移動指標便會影響所有共用者。\n❌ (D) 敘述正確。由於更動立即可見，適合需要即時看到彼此修改的團隊合作情境。\n📚 出處：Silberschatz《Operating System Concepts》File-System 相關章（Consistency Semantics：UNIX Semantics 與 Session Semantics）"
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "針對 C++程式語言，下列敘述何者錯誤？",
   "o": [
    "是一種高階程式語言",
    "是一種物件導向語言",
    "具有可攜性，使用 C++編譯器得到的執行檔案可以直接拿到其他不同作業系統的機器上執行",
    "沒有內建垃圾收集（garbage collection）機制，程式設計者必須自行負責釋放已配置但已不再需要的記憶體空間"
   ],
   "a": 2,
   "exp": "✅ (C) 此敘述錯誤。C++ 的可攜性是指原始碼可在不同平台重新編譯；編譯後的執行檔是特定處理器與作業系統的機器碼，執行檔格式與系統呼叫都不同，不能直接拿到其他作業系統執行。\n❌ (A) 敘述正確。C++ 使用接近人類表達的語法與抽象化機制，屬於高階程式語言。\n❌ (B) 敘述正確。C++ 支援類別、封裝、繼承與多型，具備物件導向特性。\n❌ (D) 敘述正確。C++ 不像 Java 有內建垃圾收集，以 new 配置的記憶體須以 delete 釋放，或用智慧指標等方式管理。\n📚 出處：Sebesta《Concepts of Programming Languages》第 1 章 Preliminaries（編譯式實作與可攜性）與 Data Types 章（堆積記憶體管理）"
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "下列那一項技術是在多核心電腦的作業系統的排程機制中，負責平均分配工作給所有核心的方法？",
   "o": [
    "循環分時多工機制（Round-robin time-sharing）",
    "推拉轉移機制（push and pull migration）",
    "優先權排程機制（Priority-based scheduling）",
    "本文切換機制（Context switching）"
   ],
   "a": 1,
   "exp": "✅ (B) 多核心的負載平衡有兩種做法：推轉移由特定工作定期檢查各核心負載，把過載核心的工作推給較閒的核心；拉轉移則由閒置核心主動從忙碌核心拉取工作。兩者可並用，以平均分配工作。\n❌ (A) 循環分時是讓就緒佇列中的工作輪流使用固定時間配額，處理的是單一佇列內的公平性，不負責核心間的分配。\n❌ (C) 優先權排程是依優先權高低決定先執行哪個工作，與各核心負載是否平均無關。\n❌ (D) 本文切換是儲存目前程序狀態並載入另一程序狀態的動作，不是分配工作的策略。\n📚 出處：Silberschatz《Operating System Concepts》CPU Scheduling 章（Multi-Processor Scheduling：Load Balancing 的 push／pull migration）"
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "若執行下列的 Java 程式碼，則螢幕上輸出的結果依序為何？\npublic class EqualTest{\n   public static void main(String[] args){\n     Integer a = new Integer(10);\n     String b = \"Java\";\n     String c = new String(\"Language\");\n     System.out.println(a = = 10);\n     System.out.println(b = = \"Java\");\n     System.out.println(c = = \"Language\");\n   }\n}",
   "o": [
    "false，false，false",
    "false，true，false",
    "true，true，false",
    "true，true，true"
   ],
   "a": 2,
   "fig": "img/q/110050_144_1313_33.webp",
   "exp": "✅ (C) a 與基本型態 10 比較時，Integer 會自動拆箱成 int，比較數值得 true；b 與字面值「Java」都指向字串常數池的同一物件，得 true；c 以 new 建立新物件，與常數池中的「Language」參考不同，得 false。\n❌ (A) 第一、二項錯誤：a 會拆箱後比較數值，b 與字面值為同一物件，兩者都是 true。\n❌ (B) 第一項錯誤：只有兩個 Integer 物件互比才是比較參考；此處一邊是 int，故比較數值而得 true。\n❌ (D) 第三項錯誤：用 == 比較字串是比較參考而非內容，new String 產生的是另一個物件；要比較內容應使用 equals()。\n📚 出處：《The Java Language Specification》第 15 章 Expressions（15.21 Equality Operators）與第 3 章 Lexical Structure（3.10.5 String Literals）"
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "Amazon Elastic Compute Cloud（Amazon EC2）是一種服務，可在雲端提供使用者建立並控制安全、可調整大小的運算能力與容量。依照美國國家標準暨科技研究院（National Institute of Standards and Technology）定義，Amazon EC2 屬於下列何種服務提供模型？",
   "o": [
    "資料即服務（Data as a Service）",
    "基礎建設即服務（Infrastructure as a Service）",
    "平台即服務（Platform as a Service）",
    "軟體即服務（Software as a Service）"
   ],
   "a": 1,
   "exp": "✅ (B) NIST 定義的 IaaS 提供處理、儲存、網路等基礎運算資源，使用者可自行部署作業系統與應用程式。Amazon EC2 提供可調整規格的虛擬機器，正屬於 IaaS。\n❌ (A) 資料即服務是以網路提供資料集供人取用，且不在 NIST 定義的三種服務模型之內。\n❌ (C) PaaS 提供程式語言、函式庫與執行平台供部署應用程式，使用者不管理作業系統，例如 AWS Elastic Beanstalk；EC2 則可控制作業系統。\n❌ (D) SaaS 是直接使用供應商已做好的應用程式，例如 Gmail，使用者不管理底層主機與平台。\n📚 出處：NIST SP 800-145《The NIST Definition of Cloud Computing》第 2 節 The NIST Definition of Cloud Computing（Service Models）"
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "在類比與數位訊號轉換中的 Aliasing（失真）問題，與下列何者最為相關？",
   "o": [
    "取樣頻率不足",
    "過度取樣",
    "原訊號雜訊太高",
    "原訊號無雜訊"
   ],
   "a": 0,
   "exp": "✅ (A) 依奈奎斯特取樣定理，取樣頻率須大於訊號最高頻率的兩倍才能正確還原。取樣頻率不足時，高頻成分會被誤認為低頻成分，即為 Aliasing（混疊失真）。\n❌ (B) 過度取樣是取樣頻率遠高於所需，會增加資料量，但有助於避免混疊。\n❌ (C) 雜訊太高影響的是訊號雜訊比與訊號品質，不是混疊的成因；混疊取決於取樣頻率與訊號頻寬的關係。\n❌ (D) 即使原訊號完全沒有雜訊，只要取樣頻率不足仍會混疊，因此與有無雜訊無直接關係。\n📚 出處：Oppenheim & Willsky《Signals and Systems》第 7 章 Sampling（取樣定理與 Aliasing）"
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "在 3 位元灰階影像中，每個像素值僅可為 0, 1, 2, 3, 4, 5, 6, 7，其中 0 代表白色，7 代表黑色。若兩像素的灰階值分別為 x 與 y，在 64 種(x, y)灰階值組合裡，有多少組其 x 與 y 的差異小於等於 2？",
   "o": [
    "24",
    "32",
    "34",
    "40"
   ],
   "a": 2,
   "exp": "✅ (C) 依差值 |x－y| 分別計算有序數對：差 0 有 8 組；差 1 有 7×2＝14 組；差 2 有 6×2＝12 組。合計 8＋14＋12＝34 組。\n❌ (A) 24 少算了 10 組；差 0 與差 1 合計已有 22 組，再加上差 2 的 12 組應為 34。\n❌ (B) 32 只是 64 組的一半，但差值小於等於 2 的組合並非剛好占一半，實際為 34 組。\n❌ (D) 40 是假設每個 x 都有 5 個符合的 y（8×5），忽略了邊界：x＝0、7 各只有 3 個，x＝1、6 各只有 4 個，須扣掉 6 組，得 34。\n📚 出處：Gonzalez & Woods《Digital Image Processing》第 2 章 Digital Image Fundamentals（灰階量化與灰階值）；離散數學計數原理"
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "在數位影像處理中，色彩取樣（Chrominance subsampling）是指在表示圖像時使用較低的解析度來表示色彩資訊。下列何者不是常見的取樣方式？",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "needfig": true,
   "fig": "img/q/110050_144_1313_37.webp",
   "a": 3,
   "exp": "✅ (D) 圖中只有中央 2×2 的四個像素保留 Cb、Cr，外圍像素都沒有色度資訊。色度樣本集中在中間而非均勻分布於影像，不對應任何常見的取樣格式，故為本題答案。\n❌ (A) 每列四個像素只在第一個取一組 Cb、Cr，且每列都取，水平色度解析度為 1/4，是常見的 4:1:1。\n❌ (B) 水平與垂直方向都是每兩個像素取一組 Cb、Cr，即每 2×2 像素共用一組色度，是常見的 4:2:0。\n❌ (C) 每列都在第一、三個像素取 Cb、Cr，水平解析度減半而垂直不變，是常見的 4:2:2。\n📚 出處：Li & Drew《Fundamentals of Multimedia》第 5 章 Fundamental Concepts in Video（Chroma Subsampling：4:2:2、4:1:1、4:2:0）"
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "根據視訊壓縮標準 H.263，圖示裡的方格代表一個巨集區塊（Macroblock），中間方格的移動向量 MV（motion vector）是根據由鄰近三個巨集區塊的移動向量進行預測編碼。下列那一個移動向量是上述的三個之一？",
   "o": [
    "MV1",
    "MV3",
    "MV6",
    "MV8"
   ],
   "a": 1,
   "fig": "img/q/110050_144_1313_38.webp",
   "exp": "✅ (B) H.263 以左方、上方、右上方三個鄰近巨集區塊的移動向量，分別取水平與垂直分量的中位數作為預測值，再對差值編碼。對照圖中位置為 MV4、MV2、MV3，故 MV3（右上方）是其中之一。\n❌ (A) MV1 位於左上方，雖然已先編碼完成，但不在 H.263 選用的三個預測區塊之內。\n❌ (C) MV6 位於左下方，依由左至右、由上而下的順序尚未編碼，解碼端無法取得，不能用來預測。\n❌ (D) MV8 位於右下方，同樣在目前區塊之後才編碼，不能作為預測依據。\n📚 出處：Li & Drew《Fundamentals of Multimedia》第 10 章 Basic Video Compression Techniques（H.263 的 Motion Compensation：移動向量中位數預測）"
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "視訊壓縮標準 H.263 使用下列那一個轉換方式將像素資料轉換成 DC 與 AC 的係數？",
   "o": [
    "離散餘弦轉換（Discrete cosine transform）",
    "傅立葉轉換（Fourier transform）",
    "類比到數位轉換",
    "小波轉換（Wavelet transform）"
   ],
   "a": 0,
   "exp": "✅ (A) H.263 對 8×8 區塊做離散餘弦轉換，得到 1 個代表區塊平均亮度的 DC 係數與 63 個代表各頻率變化的 AC 係數，再進行量化與變動長度編碼。\n❌ (B) 傅立葉轉換會產生複數係數，能量集中效果也不如 DCT，H.263 並未採用。\n❌ (C) 類比到數位轉換是把類比訊號取樣、量化成數位資料，發生在壓縮之前，不是將像素轉為頻率係數的步驟。\n❌ (D) 小波轉換用於 JPEG 2000 等靜態影像壓縮標準，不是 H.263 採用的轉換。\n📚 出處：Li & Drew《Fundamentals of Multimedia》第 10 章 Basic Video Compression Techniques（H.261／H.263 的 DCT 轉換編碼）"
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "離散餘弦轉換（Discrete Cosine Transform, DCT）常應用於影像壓縮。若我們將一張 8×8 且像素值皆為 128的灰階影像進行二維離散餘弦轉換（2-D DCT），轉換後的 64 個係數會有下列何種結果？",
   "o": [
    "全部為零",
    "不變（全部為 128）",
    "只有一個係數有非零的值，其餘為零",
    "各係數值的平均為 128"
   ],
   "a": 2,
   "exp": "✅ (C) 像素值全部相同，表示影像沒有任何變化，只有頻率為 0 的 DC 係數非零，其餘 63 個 AC 係數皆為 0。依常用的 8×8 DCT 公式，DC＝(1/4)×(1/√2)×(1/√2)×64×128＝1024。\n❌ (A) 影像平均值為 128 而不是 0，DC 係數必不為零；只有像素值全為 0 時，係數才會全部為零。\n❌ (B) DCT 把空間域資料轉為頻率域，會將能量集中到 DC 係數，不會讓每個係數都維持 128。\n❌ (D) 64 個係數中只有 DC 為 1024，其餘為 0，平均為 1024÷64＝16，不是 128。\n📚 出處：Li & Drew《Fundamentals of Multimedia》第 8 章 Lossy Compression Algorithms（Discrete Cosine Transform：DC 與 AC 係數）"
  }
 ]
};
