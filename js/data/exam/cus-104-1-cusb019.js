/* 104 年　四等　計算機概要（關務・資訊處理組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-104-1-cusb019'] = {
 "id": "cus-104-1-cusb019",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 104,
 "nth": 1,
 "code": "104050",
 "subj": "cusb019",
 "title": "104 年　四等　計算機概要（關務・資訊處理組）",
 "subjName": "計算機概要（關務・資訊處理組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "目前國內電信業者最新成功營運的第四代無線通訊系統（簡稱 4G），其所使用的通訊技術標準稱為：",
   "o": [
    "ADSL（Asymmetric Digital Subscriber Line）",
    "LTE（Long Term Evolution）",
    "WiMAX（Worldwide Interoperability for Microwave Access）",
    "CDMA（Code Division Multiple Access）"
   ],
   "a": 1
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "一般使用者利用 UNIX setuid()函式來設定一個執行檔，下列敘述何者正確？",
   "o": [
    "暫時性地把執行檔呼叫行程的 effective uid 換成執行檔擁有者的 uid",
    "永久性地把執行檔呼叫行程的 effective uid 換成執行檔擁有者的 uid",
    "暫時性地把執行檔呼叫行程的 real uid 換成執行檔擁有者的 uid",
    "永久性地把執行檔呼叫行程的 real uid 換成執行檔擁有者的 uid"
   ],
   "a": 0
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "若欲儲存 800dpi 解析度 5×7 英吋 256 色的掃描彩色照片 1 張，請問最少需要多少整數 MB 儲存空間？",
   "o": [
    "30",
    "22",
    "18",
    "21875"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "現在有許多遊戲公司提供雲端遊戲來服務玩家，請問此類雲端遊戲服務應歸於雲端運算技術那一類服務？",
   "o": [
    "資料服務（DaaS）",
    "基礎設施服務（IaaS）",
    "平台服務（PaaS）",
    "軟體服務（SaaS）"
   ],
   "a": 3
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "假設有一部電腦，其 CPU 暫存器長度均為 16 位元，資料匯流排（Data Bus）為 8 位元，外部位址匯流排（Address Bus）為 20 位元，請問此 CPU 的實體記憶體定址空間應為多少？",
   "o": [
    "1MB",
    "640KB",
    "256KB",
    "64KB"
   ],
   "a": 0
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "承上題，假設此 CPU 可支援 2 個 16 位元的記憶體資料相加並將結果回存到記憶體的整數加法指令，請問CPU 執行一次此整數加法指令需要幾次的記憶體存取？",
   "o": [
    "6 次",
    "5 次",
    "4 次",
    "3 次"
   ],
   "a": 0
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "試問計算式(10001. 10001)₂ -(13.74)₈ 的結果應是多少？",
   "o": [
    "(5.65625)₁₀",
    "(101.100111)₂",
    "(5.43)₈",
    "(5.98)₁₆"
   ],
   "a": 3
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "點陣圖（bitmap graphics）與向量圖（vector graphics）是常用的兩種計算機繪圖系統圖像類型，關於二者的比較，下列敘述何者正確？",
   "o": [
    "用點陣圖儲存簡單圖形所需的空間比較少",
    "向量圖放大後通常比較容易產生鋸齒邊",
    "以向量圖呈現複雜相片時的感覺會比較真實",
    "向量圖比較容易達成圖形中個別物件的編輯、刪除或移動"
   ],
   "a": 3
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "費氏數列（Fibonacci number）之定義如下：假設 n₀=0，n₁=1，則 n₂ = n₁+n₀=1+0=1，n₃ = n₂+n₁=1+1=2，…，n_i = n_(i-1)+n_(i-2)。若以遞迴法撰寫程式計算費氏數列，給定一個 n 值，求解費氏數列第 n 項的值，請問時間複雜度為何？",
   "o": [
    "O(n)",
    "O(n²)",
    "O(n log n)",
    "O(2ⁿ)"
   ],
   "a": 3
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "假設有以下程式片段，在副程式呼叫中，若以位址傳遞（Call by Address）的方法來傳遞參數，請問 print(C)指令執行結果 C 值為多少？\nsub(W, X, Y, Z)；\nbegin\n  X=W+W；\n  Z=Y-W；\nend；\n…\nA=6； B=7； C=8；\ncall sub(A, A, A+B, C)；\nprint(C)；",
   "o": [
    "7",
    "1",
    "12",
    "8"
   ],
   "a": 1
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "若想清除表格中的所有資料，但仍然繼續保留表格，應使用那一個 SQL 指令？",
   "o": [
    "DROP TABLE",
    "DELETE TABLE",
    "ALTER TABLE",
    "TRUNCATE TABLE"
   ],
   "a": 3
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "下列那一種卡片目前不能作為購物付款使用？",
   "o": [
    "金融 VISA 卡",
    "信用卡",
    "健保卡",
    "悠遊卡"
   ],
   "a": 2
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "現在有許多免費的網頁郵件服務（Web Mail）可供使用，例如 google mail，yahoo mail，Hotmail 等，如果使用者有多個電子郵件帳號，為了能在 Web Mail 中收取這些不同電子郵件帳號下的信件，我們必須在 Web Mail中，將這些電子郵件帳號資料填入下列那一種伺服器的設定中？",
   "o": [
    "POP3 伺服器",
    "FTP 伺服器",
    "SMTP 伺服器",
    "BBS 伺服器"
   ],
   "a": 0
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列何者是一種在網際網路環境中，透過電子郵件訊息或網站誘騙電腦使用者提供個人或財務資訊的手段？",
   "o": [
    "網路釣魚（phishing）",
    "電腦病毒（virus）",
    "惡意軟體（malware）",
    "間諜軟體（spyware）"
   ],
   "a": 0
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "在結構化程式設計的概念中，下列何者不是其所提供的結構方式？",
   "o": [
    "重複結構",
    "遞迴結構",
    "選擇結構",
    "循序結構"
   ],
   "a": 1
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是在程式設計時使用巨集（Macro）指令能夠達到的優點？",
   "o": [
    "程式較易維護",
    "減少目的程式的長度",
    "程式的執行較具彈性",
    "程式較易除錯"
   ],
   "a": 1
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "某甲發現其先前所設計的一套電腦程式，疑似未經同意即被他人擅自拷貝販售，請問某甲應該循下列何項法律，來爭取自身利益？",
   "o": [
    "專利法",
    "個人資料保護法",
    "著作權法",
    "商標法"
   ],
   "a": 2
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "布林函數 F(A,B,C,D)=Σ(2,4,5,6,10,12,13,15)，請問化簡後可得函數 F 為何？",
   "o": [
    "BC’+CD’",
    "BC’+B’D’",
    "BC+C’D’",
    "B’C+BD"
   ],
   "a": 0
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "在 UNIX 環境執行以下 C 程式片段，請問 printf(j)的輸出結果為何？\ni=1; j=1;k=1;\nif((i=fork())==0) {\n   j+=1; exit(j);\n} else {\n  j+=1; wait(&k); j+=k;\n} printf(j); exit();",
   "o": [
    "3",
    "4",
    "5",
    "6"
   ],
   "a": 1,
   "fig": "img/q/104050_143_1316_19.webp"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "若有二位元資料 10110010，利用 CRC（Cyclic Redundancy Code）技術傳送資料，若使用生成多項式P(X)＝x⁵+x⁴+x²+1，則加上檢查碼後的完整訊息為何？",
   "o": [
    "1011001011101",
    "1011001001011",
    "1011001011011",
    "1011001001101"
   ],
   "a": 0
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "http 使用的內定 port 是：",
   "o": [
    "22",
    "80",
    "88",
    "1024"
   ],
   "a": 1
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "Single instruction, multiple data（SIMD）及 Multiple instruction, multiple data（MIMD）架構通常用來指下列何者？",
   "o": [
    "平行處理（parallel processing）",
    "分散式計算（distributed computing）",
    "批次處理（batch processing）",
    "大型主機（mainframe）"
   ],
   "a": 0
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "下列何者最適合描述「快取記憶體（cache）」的功能？",
   "o": [
    "增加系統容錯能力",
    "減少系統儲存空間",
    "增加系統效能",
    "增加系統可擴展性（scalability）"
   ],
   "a": 2
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "1 Peta Byte 等於多少位元組（byte）？",
   "o": [
    "10¹²",
    "10¹⁴",
    "2⁴⁰",
    "2⁵⁰"
   ],
   "a": 3
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "理論上，下列何種邏輯閘的組合可以用來組成所有的邏輯電路？",
   "o": [
    "僅用 AND Gates",
    "僅用 OR Gates",
    "僅用 NAND Gates",
    "僅用 AND Gates 與 OR Gates"
   ],
   "a": 2
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "已知字母 'D' 的 ASCII 編碼為 0100 0100。字母 'T' 的 ASCII 編碼為何？",
   "o": [
    "0111 0100",
    "0100 1111",
    "0101 1101",
    "0101 0100"
   ],
   "a": 3
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "n 位元的二補數系統（2’s complement）中，所能表示的最大正數為下列何者？",
   "o": [
    "2ⁿ−1",
    "2ⁿ⁻¹−1",
    "2ⁿ⁻¹",
    "2ⁿ"
   ],
   "a": 1
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "下列邏輯運算式何者錯誤（註：⊕表示 XOR，⊗表示 XNOR，+表示 OR，•表示 AND）？",
   "o": [
    "X⊕(Y⊕Z) = (X⊕Y)⊕Z",
    "X⊗(Y⊗Z) = (X⊗Y)⊗Z",
    "X+(Y+Z) = (X+Y)+Z",
    "X•(Y⊗Z) = (X•Y)⊗Z"
   ],
   "a": 3
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "8 位元的二補數系統（2’s complement）中，0001 1010 與 1111 0011，其相加之和為下列何者？",
   "o": [
    "0000 1110",
    "0000 1101",
    "1111 0010",
    "溢位（overflow）"
   ],
   "a": 1
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "下列何種編碼標準試圖讓世界上大部分的文字系統可以在不同的語言系統中交換、處理？",
   "o": [
    "EBCDIC",
    "Unicode",
    "ASCII",
    "UTF-8"
   ],
   "a": 1
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "下列關於作業系統排程（CPU job scheduling）敘述，何者正確（假設系統是動態的，新的程序（process）會不斷的產生，每個程序所需的執行時間是有限的（finite），且新程序產生的速度不會造成等待中的程序數目無限增加）？",
   "o": [
    "利用 CPU 時間切割（time-slicing），Round-Robin Scheduling 仍無法確保沒有程序會無限的等待 CPU",
    "First-Come, First-Served Scheduling 仍可能會造成有些程序會無限的等待",
    "利用 CPU 時間切割（time-slicing）可以有效避免程序在 High-Priority-First Scheduling 的排程策略下造成無限的等待",
    "在 High-Priority-First Scheduling 的排程策略下，如果程序的優先權（priority）會隨著等待時間而提高，那麼系統不會有程序會無限的等待"
   ],
   "a": 3
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是正確的 IPv4 位址？",
   "o": [
    "0.0.0.0",
    "255.255.255.255",
    "0.1.2.3",
    "0.0.0.256"
   ],
   "a": 3
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "在 Unix 作業系統中，當一個檔案的權限顯示出來為 rwxr-x---，下列何者錯誤？",
   "o": [
    "群組內的人不能更改此檔案",
    "群組內的人不能執行此檔案",
    "群組以外的人不能讀取此檔案",
    "群組以外的人不能執行此檔案"
   ],
   "a": 1
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "下列那一個名詞最適合描述將所有物品通過無線通訊、感測技術及互聯網（Internet）連接起來，實現智慧化的生活環境？",
   "o": [
    "大數據（Big Data）",
    "行動運算（Mobile Computing）",
    "物聯網（Internet of Things）",
    "雲端運算（Cloud Computing）"
   ],
   "a": 2
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "作業系統對於應用程式的記憶體配置大致可分為四大區域：Heap, Stack, Static/Global, Code。下列何者是用來儲存 function calls 的變數？",
   "o": [
    "Heap",
    "Stack",
    "Static/Global",
    "Code"
   ],
   "a": 1
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "在計算機執行程式的過程中，主程式呼叫副程式時，才將副程式由輔助記憶體載入主記憶體中，這個機制為下列何者？",
   "o": [
    "動態載入（dynamic loading）",
    "動態編譯（dynamic compiling）",
    "隨插即用（plug and play）",
    "虛擬記憶體 （virtual memory）"
   ],
   "a": 0
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "一般而言，下列何種媒體每單位撥放時間所需的儲存資訊最大？",
   "o": [
    "音訊（voice）檔",
    "動畫（animation）檔",
    "視訊（video）檔",
    "音樂樂器數位介面（Musical Instrument Digital Interface, MIDI）檔"
   ],
   "a": 2
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列何種壓縮技術不是針對視訊資料而設計？",
   "o": [
    "MP3",
    "MPEG",
    "WMV",
    "H.264"
   ],
   "a": 0
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "關於資料壓縮，下列敘述何者錯誤？",
   "o": [
    "使用破壞性壓縮（lossy compression，或稱失真壓縮）可以比非破壞性壓縮（lossless compression）大幅提升資料壓縮比",
    "MPEG 是破壞性壓縮",
    "JPEG 是破壞性壓縮",
    "MP3 是非破壞性壓縮"
   ],
   "a": 3
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "在典型的視訊壓縮設計中，那種畫面的使用比率增加最有助提升資料壓縮比？",
   "o": [
    "I-frames 與 P-frames",
    "I-frames 與 B-frames",
    "僅有 I-frames",
    "B-frames 與 P-frames"
   ],
   "a": 3
  }
 ]
};
