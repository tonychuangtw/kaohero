/* 103 年　四等　計算機概要（關務・資訊處理組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-103-1-cusb019'] = {
 "id": "cus-103-1-cusb019",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 103,
 "nth": 1,
 "code": "103050",
 "subj": "cusb019",
 "title": "103 年　四等　計算機概要（關務・資訊處理組）",
 "subjName": "計算機概要（關務・資訊處理組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "下列儲存裝置類型何者最不耐震動？",
   "o": [
    "磁帶機",
    "磁碟機",
    "固態硬碟",
    "以快閃記憶體為基礎的記憶卡"
   ],
   "a": 1,
   "exp": "✅ (B) 磁碟機（硬碟）運作時碟片高速旋轉，讀寫頭以極小間隙懸浮在碟面上方，一受震動就可能碰撞碟面（head crash），造成刮傷與資料毀損，因此最不耐震。\n❌ (A) 磁帶機雖有機械構造，但磁帶是柔軟的帶狀媒體，循序捲動讀寫，沒有高速旋轉硬碟片與懸浮讀寫頭相撞的問題，對震動的敏感度低於磁碟機。\n❌ (C) 固態硬碟以快閃記憶體晶片儲存資料，沒有馬達、碟片等活動零件，耐震性佳。\n❌ (D) 記憶卡同樣以快閃記憶體儲存，全為電子元件，常用於相機、手機等行動裝置，耐震性佳。\n📚 出處：Silberschatz《Operating System Concepts》大量儲存結構（Mass-Storage Structure）章（硬碟構造與讀寫頭碰撞 head crash）"
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "一般的計算機系統架構中，CPU 通常到那裡取得指令來執行？",
   "o": [
    "主記憶體（main memory）",
    "程式計數暫存器（program counter）",
    "通用暫存器（general-purpose registers）",
    "次級記憶體（secondary memory）"
   ],
   "a": 0,
   "exp": "✅ (A) 依范紐曼（von Neumann）的儲存程式概念，程式執行前須先載入主記憶體，CPU 再依程式計數器所指的位址，從主記憶體擷取（fetch）指令來解碼、執行。\n❌ (B) 程式計數暫存器存放的是下一個要擷取之指令的「位址」，不是指令本身。\n❌ (C) 通用暫存器用來暫存運算元、位址與運算結果，一般不是存放待執行程式指令的地方。\n❌ (D) 次級記憶體（如硬碟）用於長期保存程式，CPU 無法直接從中擷取指令，須先載入主記憶體。\n📚 出處：Stallings《Computer Organization and Architecture》計算機功能與互連章（儲存程式概念、指令擷取週期）"
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "某低成本的嵌入式處理器中，僅具備加法器（adder）與移位器（shifter），而不具備乘法器（multiplier）。在該處理器中，所有運算皆需轉換為加法、減法與移位（shift；以<<表示）運算來進行。若在此處理器上執行乘法運算 B=A*47，則下列作法何者正確？",
   "o": [
    "B=(A<<4)+(A<<3)",
    "B=(A<<4)+(A<<3)+(A<<2)+A",
    "B=(A<<5)-(A<<4)",
    "B=(A<<5)+(A<<4)-A"
   ],
   "a": 3,
   "exp": "✅ (D) 左移 k 位等於乘以 2ᵏ，A<<5＝32A、A<<4＝16A，故 (A<<5)+(A<<4)-A＝32A＋16A－A＝47A，符合 B=A*47。\n❌ (A) (A<<4)+(A<<3)＝16A＋8A＝24A，不是 47A。\n❌ (B) (A<<4)+(A<<3)+(A<<2)+A＝16A＋8A＋4A＋A＝29A，不是 47A。\n❌ (C) (A<<5)-(A<<4)＝32A－16A＝16A，不是 47A。\n📚 出處：Patterson & Hennessy《Computer Organization and Design》第 3 章 Arithmetic for Computers（以移位與加減法取代常數乘法）"
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列何者是以一的補數表示法將二進制數字 10011011 取其負值後的結果？",
   "o": [
    "01100010",
    "01100100",
    "01100101",
    "10011100"
   ],
   "a": 1,
   "exp": "✅ (B) 一的補數（1's complement）取負值的方法是把每個位元反相（0 變 1、1 變 0），10011011 逐位反相後得 01100100。\n❌ (A) 01100010 與正確的反相結果 01100100 相比，右邊數來第 2、3 位元不同，並非逐位反相的結果。\n❌ (C) 01100101 是反相後再加 1（01100100＋1），這是「二的補數」取負值的結果。\n❌ (D) 10011100 是原數 10011011 直接加 1，並沒有做反相。\n📚 出處：Mano《Digital Design》第 1 章 Digital Systems and Binary Numbers（補數與有號二進位數）"
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "下列作業系統何者不支援多人多工？",
   "o": [
    "Windows 3.1",
    "Linux",
    "Sun Solaris",
    "HP-UX"
   ],
   "a": 0,
   "exp": "✅ (A) Windows 3.1 是在 MS-DOS 上執行的圖形操作環境，採合作式多工，可同時開啟多個程式，但只供單一使用者使用，屬單人多工，不支援多人多工。\n❌ (B) Linux 是類 UNIX 作業系統，具備多使用者帳號、權限管理與搶占式多工，支援多人多工。\n❌ (C) Sun Solaris 是昇陽公司的 UNIX 系統，常用於伺服器與工作站，支援多人多工。\n❌ (D) HP-UX 是惠普公司的 UNIX 系統，同樣可供多位使用者同時登入並執行多個程式。\n📚 出處：Silberschatz《Operating System Concepts》第 1 章 Introduction（多工與多使用者作業系統的分類）"
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "資料庫關聯性資料表需透過以下的那一個步驟，以使得關聯性的資料表具有良好的結構關係？",
   "o": [
    "關聯性設計",
    "模組化",
    "正規化",
    "需求分析"
   ],
   "a": 2,
   "exp": "✅ (C) 正規化（normalization）依據功能相依等規則，把資料表分解成第一、第二、第三正規化等形式，以減少資料重複並避免新增、刪除、修改異常，使資料表具有良好的結構。\n❌ (A) 關聯性設計泛指規劃資料表與彼此關聯的整體工作，並非專門檢驗及改善資料表結構的步驟。\n❌ (B) 模組化是程式設計中把系統切分為獨立模組的方法，不是處理資料表結構的步驟。\n❌ (D) 需求分析是開發初期蒐集使用者需求的階段，此時尚未處理資料表的結構。\n📚 出處：Elmasri & Navathe《Fundamentals of Database Systems》關聯式資料庫之功能相依與正規化章（Normal Forms）"
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "在虛擬記憶體（virtual memory）系統中，將程式所存取到的記憶體載入 RAM 中，一般是由作業系統的那一部分負責？",
   "o": [
    "分頁錯誤處理函式（page fault handler）",
    "中央處理器排程器（CPU scheduler）",
    "系統呼叫處理函式（system call handler）",
    "磁碟排程器（disk scheduler）"
   ],
   "a": 0,
   "exp": "✅ (A) 在需求分頁的虛擬記憶體中，程式存取的頁面若不在 RAM，硬體會觸發分頁錯誤，由作業系統的分頁錯誤處理函式找出該頁在磁碟的位置、配置頁框、載入頁面並更新分頁表，再重新執行該指令。\n❌ (B) CPU 排程器負責從就緒佇列挑選下一個取得 CPU 的程序，不負責載入頁面。\n❌ (C) 系統呼叫處理函式處理程式主動提出的服務請求（如開檔、建立程序），而分頁錯誤是存取記憶體時由硬體引發的例外。\n❌ (D) 磁碟排程器只決定磁碟 I/O 請求的服務順序，不判斷哪一個頁面需要載入。\n📚 出處：Silberschatz《Operating System Concepts》虛擬記憶體（Virtual Memory）章（需求分頁與分頁錯誤處理步驟）"
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是即時作業系統（real-time operating system）的特性？",
   "o": [
    "分成硬性即時系統（hard real-time system）及軟性即時系統（soft real-time system）",
    "在軟性即時系統中，高優先權的程序（process）比低優先權的程序早執行",
    "一般不使用虛擬記憶體（virtual memory）",
    "硬性即時系統常與分時系統（time-sharing system）緊密結合"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤。硬性即時系統要求工作必須在期限內完成，而分時系統著重多位使用者輪流共用 CPU，切換與等待時間難以保證，兩者的需求互相衝突，因此不會緊密結合。\n❌ (A) 這是即時系統的特性：依是否絕對不容許錯過期限，分為硬性與軟性即時系統。\n❌ (B) 這是即時系統的特性：軟性即時系統不保證期限，但讓關鍵的高優先權程序優先於低優先權程序執行。\n❌ (C) 這是即時系統的特性：虛擬記憶體的分頁錯誤會造成難以預測的延遲，所以即時系統一般不使用。\n📚 出處：Silberschatz《Operating System Concepts》CPU 排程章（即時 CPU 排程：硬性與軟性即時系統）"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "若一作業系統之 CPU 排程採用先到先執行排程方法，今有某一排程，共有三個程序 P1、P2 及 P3，其中程序一（P1）到達時間為 3 毫秒（ms）、執行時間為 11 毫秒（ms），程序二（P2）到達時間為 10 毫秒（ms）、執行時間為 19 毫秒（ms），程序三（P3）到達時間為 0 毫秒（ms）、執行時間為 5 毫秒（ms）。請問在上述狀況中，三個程序的平均等候時間為何？",
   "o": [
    "2.67 毫秒（ms）",
    "3.33 毫秒（ms）",
    "7 毫秒（ms）",
    "14.33 毫秒（ms）"
   ],
   "a": 0,
   "exp": "✅ (A) 依到達順序為 P3（0）→P1（3）→P2（10）。P3 在 0～5 執行，等候 0；P1 在 5～16 執行，等候 5－3＝2；P2 在 16～35 執行，等候 16－10＝6。平均等候時間＝(0＋2＋6)÷3≈2.67 ms。\n❌ (B) 3.33 ms 相當於總等候時間為 10 ms，但實際總等候時間為 0＋2＋6＝8 ms。\n❌ (C) 7 ms 是把三個程序的開始時間 0、5、16 直接平均，(0＋5＋16)÷3＝7，漏減各自的到達時間。\n❌ (D) 14.33 ms 是平均回復時間（完成時間－到達時間），即 (5＋13＋25)÷3≈14.33，其中包含執行時間，不是等候時間。\n📚 出處：Silberschatz《Operating System Concepts》CPU 排程（CPU Scheduling）章（先到先服務排程 FCFS 與平均等候時間）"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "在分時（time-sharing）的計算系統中，每一個程序（process）在被執行固定的一小段時間後，即使未完成也必須退出以便切換到另一個程序；在此情況下程序控制區塊（process control block）不需要記錄該正在退出中程序的那一項內容？",
   "o": [
    "程序識別碼（process identifier）",
    "程序狀態（process state）",
    "程序計數器（program counter）",
    "程序等待時間（process waiting time）"
   ],
   "a": 3,
   "exp": "✅ (D) 內容切換時，程序控制區塊（PCB）要保存的是日後能正確恢復執行的資訊。程序等待時間是評估排程效能的統計量，恢復執行並不需要它，因此不必記錄。\n❌ (A) 程序識別碼用來辨認此 PCB 屬於哪一個程序，是必要內容。\n❌ (B) 程序狀態須記錄，時間配額用完時要由執行（running）改為就緒（ready），排程器才知道它可再被選取。\n❌ (C) 程序計數器記錄下一個要執行的指令位址，沒有保存就無法從中斷處繼續執行。\n📚 出處：Silberschatz《Operating System Concepts》程序（Processes）章（程序控制區塊 PCB 與內容切換）"
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "以下關於灰階（grayscale）與彩色（color）圖片的敘述，何者錯誤？",
   "o": [
    "在未壓縮的情況下，儲存一張 256 個層次的灰階圖，一個像素需要一個位元",
    "灰階圖片中每一個像素通常用來代表該位置的亮度",
    "將彩色圖片轉換成灰階圖片是一件容易的事",
    "將灰階圖片轉換成彩色圖片是一件容易的事"
   ],
   "a": 0,
   "alt": [
    3
   ]
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "以下何者為避免資料庫中資料不一致所採用的技術？",
   "o": [
    "備份（backup）",
    "錯誤回復（failure recovery）",
    "索引（index）",
    "鎖定（lock）"
   ],
   "a": 3,
   "exp": "✅ (D) 多個交易同時存取同一筆資料時，可能發生更新遺失、讀到未確認資料等問題。鎖定讓交易先取得資料的鎖才能存取，限制互相衝突的讀寫，從而避免資料不一致。\n❌ (A) 備份是保留資料副本，供資料毀損或遺失時還原，無法防止同時存取造成的不一致。\n❌ (B) 錯誤回復是在故障發生「之後」，利用日誌等資訊把資料庫恢復到正確狀態，屬事後補救，不是事前避免並行存取衝突的技術。\n❌ (C) 索引的目的在加快資料查詢速度，與維持資料一致無關。\n📚 出處：Silberschatz《Database System Concepts》並行控制（Concurrency Control）章（鎖定協定 Lock-Based Protocols）"
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "在關聯式資料庫（relational database）中有一個表格叫做 students，其中定義兩個屬性 id 和 name 記錄學生的學號和姓名，且 id 是主鍵（primary key），請問下列那個 SQL 指令可輸出這個表格所記錄的學生個數？",
   "o": [
    "SELECT count(*) FROM students GROUP BY name;",
    "SELECT id FROM students WHERE name IS NULL;",
    "SELECT count(id) FROM students;",
    "SELECT count(distinct name) FROM students;"
   ],
   "a": 2,
   "exp": "✅ (C) count(id) 計算 id 不是 NULL 的列數。id 是主鍵，不可為 NULL 也不可重複，每位學生恰好一列，因此結果就是學生總數。\n❌ (A) 加上 GROUP BY name 後會依姓名分組，輸出的是每個姓名各有幾人，可能有多列，不是總人數。\n❌ (B) 此指令列出姓名為 NULL 的學生學號，沒有做計數。\n❌ (D) count(distinct name) 計算不重複的姓名數，同名同姓的學生只算一次，姓名為 NULL 者也不計，可能少於實際人數。\n📚 出處：Silberschatz《Database System Concepts》第 3 章 Introduction to SQL（聚合函數 count 與 GROUP BY）"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "對一個佇列（queue）依序作 enqueue(A), enqueue(B), enqueue(C), dequeue(), dequeue(), enqueue(D), dequeue(),dequeue()，則上述四次 dequeue()的結果依序為何？",
   "o": [
    "ABCD",
    "CBDA",
    "CBAD",
    "ABDC"
   ],
   "a": 0,
   "exp": "✅ (A) 佇列為先進先出（FIFO）。加入 A、B、C 後，前兩次 dequeue 依序取出 A、B，剩下 C；再加入 D，佇列為 C、D，後兩次依序取出 C、D，結果為 ABCD。\n❌ (B) CBDA 是把同一串操作用在堆疊（後進先出）的結果：先取出 C、B，加入 D 後再取出 D、A。\n❌ (C) CBAD 第一個就取出最後加入的 C，違反先進先出。\n❌ (D) ABDC 的後兩個順序錯誤，C 比 D 早加入，必須先被取出。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures in C》第 3 章 Stacks and Queues（佇列的先進先出性質）"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "小明寫了堆疊（stack）及佇列（queue）的程式後，希望藉由一串嚴格遞增的數字分別輸入到他的堆疊及佇列中，並由堆疊及佇列中讀出的數字排列順序加以判斷他所寫的堆疊及佇列的程式是否正確。以下推論何者較為合適？假設堆疊及佇列的加入與讀出的動作均可能彼此參雜。",
   "o": [
    "堆疊與佇列都輸出嚴格遞增數字，所以堆疊程式一定是寫錯了",
    "堆疊與佇列都輸出嚴格遞減數字，所以佇列程式一定是寫錯了",
    "堆疊輸出嚴格遞增數字，佇列輸出嚴格遞減數字，所以堆疊與佇列兩個程式都寫錯了",
    "堆疊輸出嚴格遞減數字，佇列輸出嚴格遞增數字，所以堆疊與佇列兩個程式都寫錯了"
   ],
   "a": 1,
   "exp": "✅ (B) 佇列為先進先出，不論加入與讀出如何交錯，輸出順序必與輸入順序相同；輸入嚴格遞增，輸出也必定嚴格遞增。佇列若輸出嚴格遞減數字，程式一定寫錯了。\n❌ (A) 堆疊若每放入一個就立刻取出，輸出同樣是嚴格遞增，所以不能斷定堆疊程式寫錯。\n❌ (C) 佇列輸出遞減確實有錯，但堆疊輸出遞增可由放入與取出交錯產生，不能推論兩個程式都錯。\n❌ (D) 堆疊全部放入後再全部取出會得到遞減，佇列輸出遞增也是正常結果，兩者都符合預期，不能說寫錯。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures in C》第 3 章 Stacks and Queues（堆疊後進先出與佇列先進先出的輸出順序）"
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "考慮有關堆疊（stack）之敘述：\n①堆疊是由任意個資料所組成的單一串列，且資料僅能由此串列之一端存入並由同一端取出 ②存入堆疊中的資料其資料類型（data type）不必相同，但這些資料使用之記憶體儲存空間大小必須相同 ③堆疊是具有先進後出（first-in-last-out）性質的資料結構\n④堆疊儲存於記憶體中的配置方式必須將各資料依據其存入之先後順序且存放於連續之記憶體位址（Address）\n⑤實現堆疊的方式可使用陣列（array）、鏈結串列（linked list）等資料結構則下列各選項何者正確？",
   "o": [
    "①②正確；④錯誤",
    "②③正確；⑤錯誤",
    "③⑤正確",
    "③④錯誤"
   ],
   "a": 2,
   "exp": "✅ (C) ③正確，堆疊的存取都在同一端，最先放入者最後才取出，即先進後出；⑤正確，堆疊是抽象資料型態，可用陣列或鏈結串列實現。\n❌ (A) ①正確、④錯誤的判斷沒有問題，但②並不正確：堆疊的定義只規範存取順序，並未要求各資料占用相同大小的記憶體空間。\n❌ (B) ②是錯誤敘述，而⑤是正確敘述，此選項對兩者的判斷都相反。\n❌ (D) ④確實錯誤，因為以鏈結串列實現時各節點不必位於連續位址；但③是堆疊的基本性質，並沒有錯。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures in C》第 3 章 Stacks and Queues（堆疊的定義）與第 4 章 Linked Lists（鏈結堆疊）"
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "下列那一種資料結構（data structure）最適合採用廣度優先搜尋（breadth first search）走訪一個圖形（graph）？",
   "o": [
    "集合（set）",
    "串列（list）",
    "堆疊（stack）",
    "佇列（queue）"
   ],
   "a": 3,
   "exp": "✅ (D) 廣度優先搜尋由起點開始一層一層向外走訪，先發現的頂點要先展開其鄰居，正好符合佇列先進先出的特性，所以用佇列存放待走訪的頂點。\n❌ (A) 集合只記錄元素是否存在，適合用來標記已走訪的頂點，但沒有先後順序，無法控制逐層走訪。\n❌ (B) 一般串列可在任意位置存取，本身並不規定先進先出，常用於儲存相鄰頂點（鄰接串列），不如佇列直接合用。\n❌ (C) 堆疊為後進先出，會一直沿最新發現的頂點深入，適合的是深度優先搜尋（DFS）。\n📚 出處：Cormen 等《Introduction to Algorithms》基本圖形演算法（Elementary Graph Algorithms）章（廣度優先搜尋 BFS）"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "在一棵二元樹（binary tree）中，令其中一個節點為根節點（root node），定義根節點到任一節點 x 的路徑長為該節點 x 的深度；定義此樹中所有節點的最大深度為該樹之高度。請問一棵由 225 個節點構成的二元樹，其高度至少為何？",
   "o": [
    "7",
    "8",
    "15",
    "225"
   ],
   "a": 0,
   "exp": "✅ (A) 根節點深度為 0，高度 h 的二元樹最多有 2ʰ⁺¹－1 個節點。h＝6 時最多 127 個，不足 225；h＝7 時最多 255 個，足以容納 225 個節點，故高度至少為 7。\n❌ (B) 8 是把根節點算作第 1 層時的最少層數；題目以路徑長定義深度，根的深度為 0，高度應為 7。\n❌ (C) 15 是 225 的平方根，二元樹每層節點數以 2 倍成長，最小高度與對數有關，而非平方根。\n❌ (D) 225 是節點總數，即使每層只有一個節點的歪斜樹，高度最大也只有 224，更不會是最小高度。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures in C》第 5 章 Trees（二元樹的最大節點數與高度）"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "尋找最短路徑（shortest path）是基於圖形（graph）結構的常見應用之一。以下為有關尋找最短路徑之敘述：①若圖形結構 G 中，頂點 vA 至 vB 之最短路徑是由 vA 至 vC 之路徑與 vC 至 vB 之路徑所組成，則此 vA 至 vC 之路徑與 vC 至 vB 之路徑亦皆分別為最短路徑\n②若於圖形結構 G 中尋找最短路徑，則 G 之各組成邊線（edge）其長度必須皆不為 0 ③若圖形結構 G 中，存在一邊線 eAB 連接頂點 vA 與 vB，則 eAB 為頂點 vA 至 vB 之最短路徑 ④若 G 為無向圖形（undirected graph）結構，則 G 中頂點 vA 至 vB 之最短路徑亦為 vB 至 vA 之最短路徑 ⑤若 vA 與 vB 為圖形結構 G 之頂點，則基於 G 之生成樹（spanning tree）中，必包含 vA 至 vB 之最短路徑請選出最適合之選項：",
   "o": [
    "①②正確；③⑤錯誤",
    "①④正確；②⑤錯誤",
    "①④錯誤",
    "②③正確"
   ],
   "a": 1,
   "exp": "✅ (B) ①正確，最短路徑的子路徑也必為最短路徑，否則換成更短的子路徑就能縮短全程；④正確，無向圖的邊可雙向通行且長度相同，反向走即為 vB 至 vA 的最短路徑。②錯誤，邊長可以為 0；⑤錯誤，任一生成樹不保證包含兩點間的最短路徑。\n❌ (A) ③⑤確實錯誤，但②並不正確，邊長為 0 仍可計算最短路徑，例如 Dijkstra 演算法只要求邊長非負。\n❌ (C) ①是最短路徑的最佳子結構性質，④是無向圖的對稱性，兩者都正確。\n❌ (D) ②錯誤如前述；③也錯誤，直接相連的邊可能很長，經由其他頂點繞行反而較短。\n📚 出處：Cormen 等《Introduction to Algorithms》單源最短路徑（Single-Source Shortest Paths）章（最短路徑的最佳子結構）"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "於具有四個強連通單元（strongly connected components）的圖中加入一個新的邊後，其強連通單元數量的改變何者不可能發生？",
   "o": [
    "不會改變，維持四個強連通單元",
    "強連通單元個數減少一個",
    "強連通單元個數增加一個",
    "變成只有一個強連通單元"
   ],
   "a": 2,
   "exp": "✅ (C) 強連通單元是頂點兩兩可互相到達的最大集合。加入新邊只會增加可到達的關係，原本互相可達的頂點仍然互相可達，單元不會被拆開，所以個數不可能增加。\n❌ (A) 可能發生：新邊若加在同一單元內部，或沒有形成跨單元的迴路，個數就維持四個。\n❌ (B) 可能發生：新邊若使其中兩個單元互相可達，兩者合併為一，個數減少一個。\n❌ (D) 可能發生：若四個單元原本串成 C1→C2→C3→C4，加入由 C4 到 C1 的邊即形成大迴路，全部合併成一個。\n📚 出處：Cormen 等《Introduction to Algorithms》基本圖形演算法（Elementary Graph Algorithms）章（強連通單元 Strongly Connected Components）"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "以下那一種排序演算法在平均狀況（average case）的時間複雜度最高？",
   "o": [
    "快速排序（quick sort）",
    "合併排序（merge sort）",
    "氣泡排序（bubble sort）",
    "堆積排序（heap sort）"
   ],
   "a": 2,
   "exp": "✅ (C) 氣泡排序反覆比較並交換相鄰元素，平均約需 n²/2 次比較，平均時間複雜度為 O(n²)，是四者中最高的。\n❌ (A) 快速排序平均每次可將資料分成大小相近的兩部分，平均為 O(n log n)；只有在最差情況才是 O(n²)。\n❌ (B) 合併排序固定對半分割再合併，共約 log n 層，每層花費 O(n)，平均與最差都是 O(n log n)。\n❌ (D) 堆積排序每次取出堆積頂端後調整需 O(log n)，共 n 次，平均為 O(n log n)。\n📚 出處：Horowitz & Sahni《Fundamentals of Data Structures in C》第 7 章 Sorting（各種排序法的時間複雜度比較）"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "資料庫系統中經常使用雜湊（hashing）的方式來建構資料索引（index），將每筆資料的識別字對應到一個桶（bucket）。每個桶可以存放若干筆資料。然而若是雜湊過程將識別字對應到一個已經滿的桶中，將產生滿溢（overflow）。滿溢時，可以利用鏈結串（chain）的方式存放資料。當各桶中資料分布不均時，為了避免鏈結串過長（long overflow chains）降低效能，應該使用：",
   "o": [
    "靜態雜湊（static hashing）",
    "線性探測（linear probing）",
    "可延伸雜湊（extendible hashing）",
    "封閉式雜湊（closed hashing）"
   ],
   "a": 1,
   "note": "⚠ 官方公布答案是 (B)，但與資料庫教科書的說法衝突，較合理的答案是 (C) 可延伸雜湊。\n教科書指出，靜態雜湊的桶數固定，資料增加或分布不均時會形成過長的溢位鏈結串而降低效能；解決方法是改用可延伸雜湊等動態雜湊，桶滿時分裂，讓桶數隨資料成長。\n線性探測只是在桶滿時往後找有空位的桶存放，桶的總數沒有增加，資料也容易聚集，並不是資料庫索引用來解決溢位鏈結過長的方法。\n考生看到「避免 long overflow chains」，請聯想到可延伸雜湊這類動態雜湊；練習本題時知道公布答案是 (B) 即可。",
   "ref": [],
   "checked": "2026-12-23",
   "basis": "教科書",
   "src": "《Database System Concepts》（Silberschatz、Korth、Sudarshan）Indexing and Hashing 章的 Static Hashing、Dynamic Hashing 節"
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "在 C++或 Java 程式語言中，何謂「函式覆蓋（function overriding）」？",
   "o": [
    "多個相同名稱的函式，但參數（parameter）個數不同，或是參數型別（type）不同",
    "多個不同名稱的函式，但參數個數相同，且參數型別相同",
    "多個相同名稱的函式，且參數個數與型別皆相同，但分屬於基礎類別（base class）及其衍生類別（derived class）",
    "多個不同名稱的函式，且參數個數與型別皆不同，但分屬於基礎類別及其衍生類別"
   ],
   "a": 2,
   "exp": "✅ (C) 函式覆蓋是衍生類別重新定義基礎類別中名稱、參數個數與型別皆相同的函式，使衍生類別物件呼叫時執行自己的版本，是實現多型的重要機制。\n❌ (A) 名稱相同但參數個數或型別不同，是「函式多載（function overloading）」，由編譯器依引數決定呼叫哪一個。\n❌ (B) 函式名稱不同就是各自獨立的函式，即使參數相同也沒有覆蓋關係。\n❌ (D) 名稱與參數都不同，即使分屬基礎類別與衍生類別，也只是衍生類別另外新增的函式。\n📚 出處：Deitel《C++ How to Program》物件導向程式設計：多型（Polymorphism）章（虛擬函式與函式覆蓋）"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列何者是 C 或 C++程式語言中，if 條件指令的正確寫法？",
   "o": [
    "if x<0 then x=x+1 else x=x-1;",
    "if x<0 then x=x+1; else x=x-1;",
    "if (x<0) x=x+1 else x=x-1;",
    "if (x<0) x=x+1; else x=x-1;"
   ],
   "a": 3,
   "exp": "✅ (D) C/C++ 的語法為「if (條件) 敘述; else 敘述;」。條件須以小括號括住，沒有 then 關鍵字，且 else 之前的運算敘述須以分號結尾，此選項全部符合。\n❌ (A) 條件沒有加小括號，又使用 C/C++ 沒有的 then，else 前的敘述也缺少分號，較接近 Pascal 的寫法。\n❌ (B) else 前雖有分號，但條件缺少小括號，且使用了不存在的 then 關鍵字。\n❌ (C) 條件已加小括號，但 x=x+1 後面缺少分號，敘述沒有結束，編譯會產生語法錯誤。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 3 章 Control Flow（if-else 敘述語法）"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "執行以下 C 語言程式，下列敘述何者正確？\n#include <stdio.h>\n#include <iostream>\nmain()\n{\n  int a, b;\n  scanf(\"%d, %d\", &a, &b);\n  printf(\"%d, %d\\n\", a, b);\n  system(\"PAUSE\");\n}",
   "o": [
    "若輸入兩個整數 13 25，則輸出為 13 25",
    "若輸入兩個整數 13 25，則輸出為 13, 25",
    "若輸入兩個整數 13, 25，則輸出為 13, 25",
    "若輸入兩個整數 13, 25，則輸出為 13 25"
   ],
   "a": 2,
   "fig": "img/q/103050_142_1112_25.webp",
   "exp": "✅ (C) scanf 的格式字串 \"%d, %d\" 要求第一個整數後面緊接逗號。輸入 13, 25 可正確讀入 a＝13、b＝25；printf 的格式也含逗號與空白，因此輸出 13, 25。\n❌ (A) 輸入 13 25 沒有逗號，scanf 讀完 13 後比對逗號失敗就停止，b 沒有讀到 25；而且 printf 的輸出一定帶有逗號，不會是 13 25。\n❌ (B) 輸入缺少逗號，只有 a 讀到 13，b 仍是未初始化的不確定值，不能得到 13, 25。\n❌ (D) 輸入格式正確，但 printf 格式字串中的逗號會原樣印出，輸出應為 13, 25。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 7 章 Input and Output（scanf 與 printf 的格式字串）"
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "一般來說，在 C 語言中資料型態為 short 的變數其值的範圍為-32768 至 32767。執行下列 C 語言程式碼片段後的輸出為何？\nshort aInt = 32767;\nprintf(\"%d \", aInt);\naInt = aInt + 1;\nprintf(\"%d \", aInt);\naInt = aInt + 1;\nprintf(\"%d\", aInt);",
   "o": [
    "32767 32768 32769",
    "32767 0 1",
    "32767 -32768 -32767",
    "32767 -32767 -32766"
   ],
   "a": 2,
   "fig": "img/q/103050_142_1112_26.webp",
   "exp": "✅ (C) short 為 16 位元，以二的補數表示。32767 的位元為 0111…1，加 1 後成為 1000…0，存回 short 即 -32768；再加 1 得 -32767，故輸出 32767 -32768 -32767。\n❌ (A) 32768 與 32769 超過 short 的上限 32767，存回 aInt 時無法保留這兩個值。\n❌ (B) 溢位後是繞回最小值 -32768，不是歸零；無號的 16 位元整數由 65535 加 1 才會變成 0。\n❌ (D) 二的補數的最小值是 -32768，加 1 後應先到 -32768，不會跳過它直接變成 -32767。\n📚 出處：Bryant & O'Hallaron《Computer Systems: A Programmer's Perspective》第 2 章 Representing and Manipulating Information（二的補數與整數溢位）"
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "執行下列 C 語言程式後產生的輸出為何？\n#include <stdio.h>\nmain()\n{\n     int a= 2, b = 5;\n     a *= a-- * --b;\n     printf(\"%d\\n\", a);\n}",
   "o": [
    "4",
    "8",
    "15",
    "19"
   ],
   "a": 2,
   "fig": "img/q/103050_142_1112_27.webp",
   "note": "⚠ 官方公布答案是 (C) 15，但這段程式在 C 語言標準中屬於未定義行為，沒有唯一正確的輸出。\n問題在 a *= a-- * --b：同一個運算式裡，a-- 和 *= 都會修改 a，標準沒有規定兩個修改的先後。\n若編譯器把 a 減 1 留到最後，是 2 × (2 × 4) = 16，再減 1 得 15；若先完成 a 減 1 再乘，是 1 × (2 × 4) = 8，也就是 (B)。兩種結果都可能出現。\n考生知道 15 的算法即可，實際寫程式時不要在同一個運算式中重複修改同一個變數。",
   "ref": [],
   "checked": "2026-12-23",
   "basis": "指引",
   "src": "《ISO/IEC 9899:2011》6.5 Expressions"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "考慮下列 C 或 C++函式：\nint f(int n) {return n==0? 1: n%10*f(n/10); }\n則 f(2345)的值為何？",
   "o": [
    "12",
    "120",
    "185",
    "2345"
   ],
   "a": 1,
   "fig": "img/q/103050_142_1112_28.webp",
   "exp": "✅ (B) n%10 取出個位數，n/10 去掉個位數，函式會把各位數字相乘，直到 n 為 0 時回傳 1。f(2345)＝5×f(234)＝5×4×f(23)＝5×4×3×f(2)＝5×4×3×2×f(0)＝120×1＝120。\n❌ (A) 12 只相當於 3×4，漏乘了 5 與 2 兩個位數。\n❌ (C) 185 無法由 2、3、4、5 相乘得到，四個位數的乘積是 120。\n❌ (D) 2345 是原本的引數；函式是把各位數字相乘，並沒有乘上位權還原成原數。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 4 章 Functions and Program Structure（遞迴函式）"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "對於以下的 C 語言程式碼，下列敘述何者正確？\nvoid p(short a,long *b);\nvoid main(void)\n{\n   short x=10;\n   long y=999;\n   p(x+20,&y);\n}",
   "o": [
    "p 函式可以將 y 的值改變",
    "呼叫 p 函式將傳入 y 的值",
    "p 函式可以將 x 的值改變",
    "呼叫 p 函式將傳入 x 的位址"
   ],
   "a": 0,
   "fig": "img/q/103050_142_1112_29.webp",
   "exp": "✅ (A) 第二個參數 b 是 long 指標，呼叫時傳入 &y，也就是 y 的位址。p 函式可透過 *b 存取並修改 main 中的 y，例如 *b=100 就會使 y 變成 100。\n❌ (B) 呼叫時寫的是 &y，傳入的是 y 的位址，不是 y 的值 999。\n❌ (C) 第一個參數是傳值，a 只得到 x+20 的計算結果 30，修改 a 不會影響 main 中的 x。\n❌ (D) 傳入的是運算式 x+20 的值，並沒有使用 &x，因此不會傳入 x 的位址。\n📚 出處：Kernighan & Ritchie《The C Programming Language》第 5 章 Pointers and Arrays（指標與函式引數）"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "在網際網路設備中，具有識別節點 IP 位址能力，而能將收到的封包轉送到目的節點者為何？",
   "o": [
    "集中器（concentrator）",
    "集線器（hub）",
    "交換器（switch）",
    "路由器（router）"
   ],
   "a": 3,
   "exp": "✅ (D) 路由器在網路層（第三層）運作，會讀取封包的目的 IP 位址，查詢路由表後選擇路徑，將封包轉送往目的節點所在的網路。\n❌ (A) 集中器用來匯集多條線路或終端設備的資料，共用較少的傳輸線路，不依 IP 位址選擇路徑。\n❌ (B) 集線器在實體層運作，只把收到的訊號再生後送往所有其他連接埠，不會辨識任何位址。\n❌ (C) 一般交換器在資料連結層運作，依訊框的 MAC 位址轉送，不是依 IP 位址。\n📚 出處：Forouzan《Data Communications and Networking》連接裝置（Connecting Devices）章節（集線器、交換器與路由器的運作層級）"
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "下列有關載波感測多重存取 / 碰撞偵測（Carrier Sense Multiple Access/Collision Detection）的敘述，何者錯誤？",
   "o": [
    "是乙太網路（Ethernet）使用的一種技術",
    "當需要傳送資料時，網路節點不管網路的狀況，就直接送出資料",
    "無法保證先被傳送出去的資料會先到達目的地",
    "當偵測到通道（channel）發生碰撞時，使用二元指數退讓演算法（binary exponential backoff algorithm）加長重送資料的等待時間"
   ],
   "a": 1,
   "exp": "✅ (B) 此敘述錯誤。CSMA 的「載波感測」就是傳送前先聆聽通道，確認閒置才送出資料；不管網路狀況就直接傳送的是純 ALOHA 的做法。\n❌ (A) 敘述正確，傳統共享式（半雙工）乙太網路即採用 CSMA/CD 控制媒體存取，規範於 IEEE 802.3。\n❌ (C) 敘述正確，先送出的資料可能發生碰撞而須隨機等待後重送，其他節點較晚送出的資料反而可能先到達。\n❌ (D) 敘述正確，偵測到碰撞後會停止傳送，並依二元指數退讓演算法隨碰撞次數擴大隨機等待的範圍，以降低再次碰撞的機率。\n📚 出處：Tanenbaum《Computer Networks》第 4 章 The Medium Access Control Sublayer（CSMA/CD 與二元指數退讓）"
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "下列有關資料庫 join 動作的種類，那一種不屬於條件式：",
   "o": [
    "Cartesian product",
    "Equi-join",
    "Natural join",
    "Condition join"
   ],
   "a": 0,
   "exp": "✅ (A) 笛卡兒乘積（Cartesian product）把兩個資料表的每一列兩兩配對，不設任何篩選條件，m 列與 n 列會產生 m×n 列，因此不屬於條件式合併。\n❌ (B) 相等合併（Equi-join）以欄位值「相等」作為合併條件，屬條件式。\n❌ (C) 自然合併（Natural join）以兩表同名欄位的值相等為隱含條件，並去除重複欄位，仍屬條件式。\n❌ (D) 條件合併（Condition join，又稱 theta join）可使用 =、<、> 等比較運算作為合併條件，屬條件式。\n📚 出處：Ramakrishnan & Gehrke《Database Management Systems》第 4 章 Relational Algebra and Calculus（Cross-Product 與各種 Join）"
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "有關 TCP/IP 網路架構的網路層（network layer），下列敘述何者錯誤？",
   "o": [
    "網路層負責將封包（packet）從來源端電腦送至目的端電腦",
    "網路層用到的位址，稱為 IP 位址",
    "網際網路協定（Internet Protocol；IP）是網路層使用的一個協定",
    "網際網路協定保證同一訊息的封包能依原寄送的順序抵達目的地"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤。IP 是非連線導向、盡力而為的協定，各封包可能走不同路徑，不保證送達，也不保證依序抵達；重新排序與可靠傳輸由傳輸層的 TCP 負責。\n❌ (A) 敘述正確，網路層負責主機到主機的傳送，透過路由選擇將封包由來源端送至目的端。\n❌ (B) 敘述正確，網路層以 IP 位址識別主機的網路介面；資料連結層用的是 MAC 位址，傳輸層用的是埠號。\n❌ (C) 敘述正確，IP 是網路層的核心協定，同層另有 ICMP 等協定輔助。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》網路層（The Network Layer）章（IP 的盡力而為服務模型）"
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "指令「traceroute 200.100.2.3」可以列出由該主機連線到 IP 位址為 200.100.2.3 所經過的各路由器，請問traceroute 指令應是利用什麼協定實現出來的？",
   "o": [
    "ARP",
    "ICMP",
    "RIP",
    "EGP"
   ],
   "a": 1,
   "exp": "✅ (B) traceroute 依序送出 TTL 為 1、2、3…的封包，每經一台路由器 TTL 減 1，減至 0 時該路由器會丟棄封包並回傳 ICMP「逾時（Time Exceeded）」訊息，來源端便能由此得知沿途各路由器的位址。\n❌ (A) ARP 用來在區域網路內由 IP 位址查詢對應的 MAC 位址，無法得知遠端路徑上的路由器。\n❌ (C) RIP 是自治系統內部的路由協定，供路由器交換距離向量資訊，不是供主機追蹤路徑之用。\n❌ (D) EGP 是早期自治系統之間交換可達性資訊的外部閘道協定，同樣不具回報沿途路由器的功能。\n📚 出處：Kurose & Ross《Computer Networking: A Top-Down Approach》網路層（The Network Layer）章（ICMP 與 Traceroute 的運作）"
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "下列有關網際網路的 RTP/RTCP 通訊協定之敘述，何者錯誤？",
   "o": [
    "RTCP 是 TCP 的一種延伸協定，讓 TCP 更適合在無線網路上使用",
    "RTP 封包的 sequence number 欄位可以用來偵測遺失的封包",
    "RTCP 可用來傳輸 QoS（quality of service）相關的統計數據",
    "RTP 經常被用來傳輸 audio/video 資料"
   ],
   "a": 0,
   "exp": "✅ (A) 此敘述錯誤。RTCP 是 RTP Control Protocol，為 RTP 的配套控制協定，用來監控傳輸品質與識別參與者，通常在 UDP 上運作，並不是 TCP 的延伸，也不是為無線網路改良 TCP 而設計。\n❌ (B) 敘述正確，RTP 每送出一個封包序號就加 1，接收端發現序號不連續即可偵測遺失，也能據以恢復順序。\n❌ (C) 敘述正確，RTCP 的傳送端與接收端報告包含封包遺失率、抖動等服務品質統計數據。\n❌ (D) 敘述正確，RTP 為即時傳輸協定，提供時間戳記與序號，常用於網路電話、視訊會議等影音資料。\n📚 出處：RFC 3550《RTP: A Transport Protocol for Real-Time Applications》第 5 節 RTP Data Transfer Protocol 與第 6 節 RTP Control Protocol"
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "關於 ADSL 特性，下列敘述何者錯誤？",
   "o": [
    "上傳與下載速率不同",
    "可使用電話線傳送",
    "以頻率區分，因此數據信號不會與電話語音訊號互相干擾",
    "基於乙太網路的點對點協議採用 PPPoA"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤。基於乙太網路的點對點協議是 PPPoE（PPP over Ethernet）；PPPoA 是 PPP over ATM，是架構在 ATM 網路上的點對點協議。\n❌ (A) 敘述正確，ADSL 的 A 即 Asymmetric（非對稱），下載速率高於上傳速率。\n❌ (B) 敘述正確，ADSL 利用既有的電話銅質雙絞線傳送數據，不必另外鋪設線路。\n❌ (C) 敘述正確，ADSL 採分頻方式，語音使用約 4 kHz 以下的低頻，數據使用較高頻段，再以分離器分開，因此可同時通話與上網。\n📚 出處：Forouzan《Data Communications and Networking》電話網路與 DSL 章節（ADSL 頻帶配置）；RFC 2516 PPP over Ethernet（PPPoE）"
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "下列有關資訊安全的敘述，何者錯誤？",
   "o": [
    "公開金鑰（public key）加密法進行加密與解密時使用不同的金鑰",
    "對稱性金鑰（symmetric key）加密法使用同一把金鑰進行加密與解密",
    "公開金鑰加密法執行速度較對稱性金鑰加密法慢",
    "為了在安全性與加密時間上取得平衡，一般在網路上傳輸大量資料時，發送端常使用對稱性金鑰加密法將一把金鑰加密並送往接收端，之後發送端使用該金鑰配合公開金鑰加密法加密要傳送的資料並將加密過的資料傳送給接收端"
   ],
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤，把兩種加密法的角色說反了。實務上的混合式加密是先用公開金鑰加密法安全地傳送一把對稱金鑰（會議金鑰），之後再用這把對稱金鑰以速度快的對稱性加密法加密大量資料。\n❌ (A) 敘述正確，公開金鑰加密法以成對的公鑰與私鑰運作，用其中一把加密，須以另一把解密。\n❌ (B) 敘述正確，對稱性金鑰加密法（如 AES）的加密與解密使用同一把共享金鑰。\n❌ (C) 敘述正確，公開金鑰加密法（如 RSA）需進行大數的模指數等運算，速度遠慢於對稱性加密法。\n📚 出處：Stallings《Cryptography and Network Security》金鑰管理與分配（Key Management and Distribution）章（以公開金鑰加密分配會議金鑰）"
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列那種惡意程式主要的危害方式是在你的電腦開啟後門？",
   "o": [
    "蠕蟲（worm）",
    "特洛伊木馬程式（Trojan horse）",
    "巨集病毒（macro virus）",
    "描述語言病毒（script virus）"
   ],
   "a": 1,
   "exp": "✅ (B) 特洛伊木馬程式偽裝成正常或有用的軟體，誘使使用者執行後在電腦中開啟後門，讓攻擊者能遠端控制電腦或竊取資料，一般不會自我複製。\n❌ (A) 蠕蟲的主要特徵是透過網路自我複製與散播，消耗系統資源與頻寬，不以開啟後門為主要危害方式。\n❌ (C) 巨集病毒寄生在 Word、Excel 等文件的巨集中，開啟文件時執行並感染其他文件。\n❌ (D) 描述語言病毒以 VBScript、JavaScript 等腳本撰寫，常藉網頁或電子郵件執行與散播，主要特徵在於撰寫語言與傳播途徑。\n📚 出處：Stallings & Brown《Computer Security: Principles and Practice》惡意軟體（Malicious Software）章（特洛伊木馬與後門）"
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "以下何者不能用來提供網路交易的安全性？",
   "o": [
    "ASCII（American Standard Code for Information Interchange）",
    "HTTPS（secure hypertext transfer protocol）",
    "RSA（Rivest, Shamir and Adleman）",
    "SSL（secure sockets layer）"
   ],
   "a": 0,
   "exp": "✅ (A) ASCII 是美國資訊交換標準碼，只規定英文字母、數字與符號對應的數字編碼，對照表完全公開，沒有加密或驗證功能，不能提供交易安全性。\n❌ (B) HTTPS 是在 HTTP 之下加上 SSL/TLS 保護，可加密瀏覽器與網站間的通訊並驗證網站身分，常用於網路交易。\n❌ (C) RSA 是公開金鑰密碼演算法，可用於加密、金鑰交換與數位簽章，是網路交易安全的基礎技術。\n❌ (D) SSL 是為網路連線提供加密、完整性與身分驗證的安全協定，其後繼者為 TLS。\n📚 出處：Stallings《Cryptography and Network Security》傳輸層安全（Transport-Level Security）章（SSL/TLS 與 HTTPS）"
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "在全球資訊網（World Wide Web）的架構中，瀏覽器執行的使用者端腳本語言（client-side scripting language）不具有下列那種功能？",
   "o": [
    "產生動畫",
    "檢查使用者的輸入是否正確",
    "直接連接到伺服器端資料庫伺服器取出資料",
    "跳出訊息視窗"
   ],
   "a": 2,
   "exp": "✅ (C) 使用者端腳本（如 JavaScript）在瀏覽器的受限環境中執行，不能直接連線到伺服器端的資料庫。要取得資料須先向網站伺服器發出請求，由伺服器端程式（如 PHP、JSP）查詢資料庫後再回傳。\n❌ (A) 腳本可定時改變網頁元素的位置、大小與樣式，因此能產生動畫。\n❌ (B) 腳本可在表單送出前檢查欄位是否空白、格式是否正確，減少不必要的伺服器往返。\n❌ (D) 腳本可用 alert()、confirm() 等函式跳出訊息視窗。\n📚 出處：Deitel《Internet & World Wide Web: How to Program》JavaScript 腳本入門（Introduction to Scripting）章（使用者端腳本與伺服器端腳本的區別）"
  }
 ]
};
