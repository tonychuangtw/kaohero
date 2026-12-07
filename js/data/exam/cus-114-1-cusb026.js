/* 114 年　四等　計算機概要（身障・資訊處理組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-114-1-cusb026'] = {
 "id": "cus-114-1-cusb026",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 114,
 "nth": 1,
 "code": "114040",
 "subj": "cusb026",
 "title": "114 年　四等　計算機概要（身障・資訊處理組）",
 "subjName": "計算機概要（身障・資訊處理組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "微處理器的指令集設計是利用不同的定址模式（addressing modes），來解譯不同類別的指令所包含的運算元內容，下列何種定址模式的指令，其運算元的內容已包含在指令當中？",
   "o": [
    "立即定址方法（immediate addressing）",
    "PC 相對定址法（program counter-relative addressing）",
    "虛擬直接定址法（pseudodirect addressing）",
    "基底定址法（base addressing）"
   ],
   "a": 0
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "在電腦的五大組成單元中，負責指令解碼（Instruction Decode）並產生出相對應的訊號來操作資料去向的是下列那一個單元？",
   "o": [
    "算術邏輯單元（ALU）",
    "控制單元（CU）",
    "輸入單元（INPUT）",
    "記憶單元（MEMORY）"
   ],
   "a": 1
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "以 8 位元 2 的補數（2's complement）表示數值時，a、b、c 分別為 11001100、10101010、10001000。進行 2 的補數運算時，下列何者錯誤？",
   "o": [
    "-a=00110100",
    "a-c=01000100",
    "a+b=11110110",
    "-b-c=11001110"
   ],
   "a": 2
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "有關圖形處理單元（graphics processing unit, GPU）的敘述，下列何者正確？",
   "o": [
    "GPU 具備中央處理器（central processing unit, CPU）所有的功能",
    "GPU 通常以高於 CPU 的運算時脈（clock rate）達到加速的效果",
    "一般來說 GPU 必須以較 CPU 更為高度多緒化（multithreading）的方式來獲得較好的效能",
    "GPU 記憶體設計著重在降低延遲（latency）而非提升頻寬（bandwidth）"
   ],
   "a": 2
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "C 語言中常有指標（pointer），有關指標下列何者錯誤？",
   "o": [
    "目標（target）可以是常數（constant）",
    "目標（target）可以是函式（function）",
    "指標的內容可以更改",
    "可以做為函式（function）中的參數（argument）"
   ],
   "a": 0
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "關於超長指令字（VLIW）架構的說法，下列何者正確？",
   "o": [
    "是一種位元級並行（bit-level-parallelism）技術",
    "是一種 SIMD 並行性",
    "需要比 RISC 架構編譯器更多的支持",
    "使用多個程序（processes）同時執行多條指令"
   ],
   "a": 2
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "一個計算機系統有一個 36 位元（bits）的虛擬地址空間（virtual address space），頁面大小（page size）為 8K，每個頁表（page table entry）有 4個位元組（bytes），則虛擬地址空間中有多少頁？",
   "o": [
    "2^22",
    "2^23",
    "2^24",
    "2^25"
   ],
   "a": 1
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列那個暫存器（register）用於儲存下一個執行指令所在的地址？",
   "o": [
    "指令暫存器（Instruction register）",
    "記憶體位址暫存器（Memory address register）",
    "記憶體資料暫存器（Memory data register）",
    "程式計數器（Program counter）"
   ],
   "a": 3
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "一個電腦系統發生分頁錯失（page fault）時，平均需要 5 ms 的時間來完成記憶體存取；沒有發生分頁錯失時，平均的記憶體存取時間是 100 ns。當此一電腦系統的分頁錯失機率為 0.001%時，則其記憶體的有效存取時間（effective access time）最接近下列何者？",
   "o": [
    "120 ns",
    "150 ns",
    "200 ns",
    "5100 ns"
   ],
   "a": 1
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "下列何者可以用來衡量 CPU 的效能？",
   "o": [
    "bps",
    "rpm",
    "dpi",
    "MFLOPS"
   ],
   "a": 3
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "若 9 進位數(14.m)₉ 能轉換為 3 進位數(1n1.21)₃ 表示，則 m 及 n 分別為何？",
   "o": [
    "n = 1, m = 7",
    "n = 2, m = 7",
    "n = 1, m = 6",
    "n = 2, m = 6"
   ],
   "a": 0
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "若以 6 位元表示整數，下列敘述何者錯誤？",
   "o": [
    "使用 unsigned integer 可表示的範圍為 0～63",
    "使用 sign-and-magnitude 可表示的範圍為 −31～31",
    "使用 1 的補數可表示的範圍為 −31～32",
    "使用 2 的補數可表示的範圍為 −32～31"
   ],
   "a": 2
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "GIF 中所使用的藍波-立夫-衛曲編碼法（LZW）並非標準的藍波-立夫-衛曲編碼法，而是經過改良的版本，比較改良前後的差別，下列敘述何者正確？",
   "o": [
    "改良後的藍波-立夫-衛曲編碼法以「固定長度碼」來編碼其索引值，以限制索引表的大小",
    "改良後的藍波-立夫-衛曲編碼法其字串表新增最大體積限制，在壓縮時必須挑選重要的字串儲存",
    "改良後的藍波-立夫-衛曲編碼法以「可變長度碼」來編碼其索引值，有效節省壓縮後的空間",
    "改良後的藍波-立夫-衛曲編碼法相較原本的編碼方式減低壓縮的比例，來達到更高的影像完整度"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "若位元樣式 X=11001010，則下列何者是 X 的 1 的補數（l's complement）？",
   "o": [
    "00001111",
    "00110101",
    "10100001",
    "10110011"
   ],
   "a": 1
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "兩個 16 進位數相乘，64₍₁₆₎×44₍₁₆₎結果以 8 進位數表示，答案為何？",
   "o": [
    "7000₍₈₎",
    "3016₍₈₎",
    "5400₍₈₎",
    "15220₍₈₎"
   ],
   "a": 3
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "應用於影音壓縮用的轉換編碼（transform coding）能將時間域或空間域的輸入訊號轉換成頻域係數，下列敘述何者錯誤？",
   "o": [
    "轉換編碼能讓訊號的能量平均分散在各轉換後的係數",
    "轉換編碼能將統計相關的訊號樣本分解成不具相關性的係數",
    "轉換編碼能將影像或視訊轉換成空間頻譜係數",
    "轉換編碼能將音訊轉換成音調頻譜係數"
   ],
   "a": 0
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "若布林函式 f = x'yz' + x'y'z，則 f '等於下列那一項？",
   "o": [
    "x'yz' + x'y'z",
    "xy'z + xyz'",
    "(x'+y+z')(x'+y'+z)",
    "(x+y'+z)(x+y+z')"
   ],
   "a": 3
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "由 A、B、C、D 四個變數構成之函數，若 G=A'C'D'+A'D+B'C+CD+AB'D'。則下列何者代表函數 G 經卡諾圖（Karnaugh Map）化簡後之最佳結果？",
   "o": [
    "B'D'+A'C'+A'D",
    "A'D'+B'C'+CD",
    "B'D'+A'C'+CD",
    "B'D'+A'C'+B'C"
   ],
   "a": 2
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "下列何者屬於非揮發性記憶體（nonvolatility memory）？",
   "o": [
    "動態隨機存取記憶體（DRAM）",
    "第一層快取記憶體（L1 Cache）",
    "CPU 暫存器（CPU Register File）",
    "快閃記憶體（Flash Memory）"
   ],
   "a": 3
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "下列邏輯閘中，何者為通用邏輯閘（即其可以被單獨使用產生其他邏輯閘的所有功能）？",
   "o": [
    "AND",
    "NOT",
    "OR",
    "NOR"
   ],
   "a": 3
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "若執行下列 Python 程式碼，螢幕上的輸出結果依序為何？\nnumber = 24\nvar = 1\nwhile var < number:\n   if number % var == 0:\n      print（var, end=' '）\n      var = var + 1\n   else:\n      var = var + 2\n   var = var + 1",
   "o": [
    "134",
    "136",
    "138",
    "1 3 12"
   ],
   "a": 2
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "若某一語法採用 BNF（Backus-Naur Form）定義如下：\n<NT1> ::= 1 <NT2> | 0 <NT3>\n<NT2> ::= <D1> | <NT2> <D1>\n<NT3> ::= <D2> | <NT3> <D2>\n<D1> ::= 0 | 2 | 4 | 6 | 8\n<D2> ::= 1 | 3 | 5 | 7 | 9\n則下列字串何者不符合此語法？",
   "o": [
    "122222",
    "0135",
    "1246",
    "00"
   ],
   "a": 3
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "有關連續記憶體配置（contiguous memory allocation）、分頁（paging）與外部斷裂（external fragmentation）敘述，下列何者正確？",
   "o": [
    "連續記憶體配置可能會產生外部斷裂；分頁不會",
    "分頁可能會產生外部斷裂；連續記憶體配置不會",
    "連續記憶體配置和分頁都可能會產生外部斷裂",
    "連續記憶體配置和分頁都不會產生外部斷裂"
   ],
   "a": 0
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "在作業系統中何謂需求頁處理（demand paging）？",
   "o": [
    "在一個程序起動時，作業系統核心會將其所需的所有虛擬頁（virtual pages）全部載入實體記憶體（physical memory）",
    "若需使用到的頁（page）目前不在實體記憶體中，則將該頁由大量儲存裝置（或稱次級記憶體：secondary memory）下載到實體記憶體中",
    "當使用某一頁時，檢查下一頁是否存在記憶體中，否則立刻將該下一頁由大量儲存裝置下載到實體記憶體中",
    "若需使用到的頁不在記憶體中，則立刻將該頁以及其下一頁由大量儲存裝置下載到實體記憶體中"
   ],
   "a": 1
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "資料庫系統中，下列何者不屬於在兩筆以上的交易（transactions）同時修改同一個資料庫時所會發生的問題？",
   "o": [
    "更新遺失問題（lost update problem）",
    "叢集問題（clustering）",
    "死結問題（deadlock）",
    "總合錯誤問題（incorrect summary problem）"
   ],
   "a": 1
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "對於 Round Robin 工作排程法，下列敘述何者錯誤？",
   "o": [
    "可解決低優先等級之工作可能永遠無法被執行的問題",
    "是分時系統（Time Sharing）所使用之排程法",
    "時間片段（Time Slice）愈小，系統效率愈好",
    "是一種可奪取（Preemptive）的排程法"
   ],
   "a": 2
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "在 Linux 作業系統中，若要改變一個檔案的存取權限，下列指令何者正確？",
   "o": [
    "chfile",
    "chgrp",
    "chmod",
    "chown"
   ],
   "a": 2
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "有關靜態變數（static variable），下列敘述何者正確？",
   "o": [
    "local variable 可以是 static variable",
    "程式執行時，static variable 所占空間可能可以先行收回",
    "是 global variable 的別稱",
    "所占空間屬於所隸屬的函示（function）環境一部分，由堆疊（stack）管理"
   ],
   "a": 0
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "下列那一項資料探勘（data mining）的技術，可以用來找出不同種類消費者的共同特性（例如喜歡買 3C 商品的人和喜歡喝可樂的人的共同點）？",
   "o": [
    "類別描述（class description）",
    "類別鑑別（class discrimination）",
    "集群分析（cluster analysis）",
    "關聯分析（association analysis）"
   ],
   "a": 3
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "下列 Java 語言程式的執行結果為何？public class Exam{int x = 6, y = 13;public static void main (String[] args){int sum = 0;for (int i = y; i >= x; i--) sum += i; System.out.println(sum);}}",
   "o": [
    "63",
    "70",
    "76",
    "編譯錯誤，無法執行"
   ],
   "a": 3,
   "fig": "img/q/114040_413_1214_30.webp"
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "下列那個通訊協定非用於收發電子郵件？",
   "o": [
    "HTTP",
    "IMAP",
    "POP3",
    "SMTP"
   ],
   "a": 0
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "關於文字編碼，下列敘述何者正確？",
   "o": [
    "ASCII 編碼包含繁體中文文字",
    "BIG-5 編碼為簡體中文內碼的一種，以兩個位元組表示一個中文字，共有 2¹⁶ 種組合",
    "BIG-5 編碼以 8 個位元來表示，產生範圍從 0 至 255",
    "UTF8 編碼使用 1～4 個位元組為每個字元編碼，是最常用的編碼"
   ],
   "a": 3
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "關於數位多媒體整合應用之敘述，下列何者錯誤？",
   "o": [
    "HD DVD 的容量為 15 G",
    "Blu-ray Disc（BD）為新技術，畫質較高，且容量為 25 G",
    "傳統電視（SDTV）的畫面比例為 4：3，有效掃描線 380 條",
    "高畫質電視（HDTV）的畫面比例為 16：9，含有 1080 條垂直掃描線"
   ],
   "a": 2
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "若使用遠近法拍攝相片，可拍攝出手撐著比薩斜塔等錯覺照片，其之所以可以使用這種方法是因為相片中那一種資訊遺失？",
   "o": [
    "深度",
    "廣度",
    "色相",
    "對比"
   ],
   "a": 0
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "若有一張灰階圖，其灰階值分布長條圖（histogram）如下，若要做二值化處理，閥值應設多少效果較好？",
   "o": [
    "90",
    "200",
    "170",
    "120"
   ],
   "a": 3,
   "fig": "img/q/114040_413_1214_35.webp"
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "有關串流視訊（streaming）的敘述，下列何者錯誤？",
   "o": [
    "伺服器須先將影音檔案分解成多個小封包再傳送",
    "客戶端需解壓縮後才可播放內容",
    "在影音檔案尚未完全接收前，客戶端不可播放影片",
    "WMV 為常見的串流視訊格式"
   ],
   "a": 2
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "范紐曼模型（Von Neumann model）中不包含下列那一單元？",
   "o": [
    "算術邏輯單元（ALU）",
    "控制單元（CU）",
    "散熱單元（Heat Dissipation Unit）",
    "輸出入單元（Input/Output Unit）"
   ],
   "a": 2
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列何者顯示視訊介面（video display interface）屬於類比式（analog）？",
   "o": [
    "DP（Display Port）",
    "DVI",
    "HDMI",
    "VGA"
   ],
   "a": 3
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "對於音訊而言，更高的位元率通常代表著更好的音訊品質，有一雙聲道音訊，其取樣頻率為 40 KHz，取樣位數為 8 位，此音訊位元速率（Bit rate）為多少？",
   "o": [
    "2.5 kbps",
    "10 kbps",
    "160 kbps",
    "640 kbps"
   ],
   "a": 3
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "霍夫曼編碼（Huffman coding）為常見之壓縮方式，霍夫曼編碼主要是透過何種方式進行資料壓縮？",
   "o": [
    "使用隨機亂數碼加入資料",
    "計算各個符號出現的機率",
    "對其進行順序編碼",
    "離散餘弦變換法"
   ],
   "a": 1
  }
 ]
};
