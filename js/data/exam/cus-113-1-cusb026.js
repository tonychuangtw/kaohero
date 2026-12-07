/* 113 年　四等　計算機概要（身障・資訊處理組）（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['cus-113-1-cusb026'] = {
 "id": "cus-113-1-cusb026",
 "cat": "civil",
 "exam": "cus",
 "stage": 2,
 "roc": 113,
 "nth": 1,
 "code": "113040",
 "subj": "cusb026",
 "title": "113 年　四等　計算機概要（身障・資訊處理組）",
 "subjName": "計算機概要（身障・資訊處理組）",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "有關處理器執行指令之效能敘述，下列何者錯誤？",
   "o": [
    "百萬指令每秒（million instructions per second, MIPS）指的是某個處理器每秒可以處理多少特定程式之百萬個指令數",
    "百萬指令每秒（MIPS）可以被用來比較不同指令集的處理器之效能",
    "每指令時脈數（clock cycles per instruction, CPI）指的是處理器執行特定程式所有指令的平均時脈數",
    "處理器執行某程式所需的時間為（執行該程式所需時脈數）乘以（時脈週期時間）"
   ],
   "a": 1
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "針對下列不同年代計算機所使用的技術，依照其出現的時間，從遠至今排列：①積體電路 ②電晶體 ③超大型積體電路 ④真空管",
   "o": [
    "①②③④",
    "②①③④",
    "④②①③",
    "④③②①"
   ],
   "a": 2
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "相對於自然語言，下列何者不是程式語言的特性？",
   "o": [
    "嚴格遵照文法",
    "文法與前後文無關",
    "可以表現所有想法概念",
    "沒有模糊的解釋空間"
   ],
   "a": 2
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "CPU 以循環的機器週期（machine cycle）執行程式中的每一行指令，機器週期的步驟順序為何？",
   "o": [
    "解碼（decode）、執行（execute）、擷取（fetch）",
    "擷取（fetch）、解碼（decode）、執行（execute）",
    "解碼（decode）、擷取（fetch）、執行（execute）",
    "執行（execute）、擷取（fetch）、解碼（decode）"
   ],
   "a": 1
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "一個程式內含 1000 個指令，此程式在一個單核心 5-stage 管線化（pipeline）CPU 中執行，每個 stage 耗時 1 個時脈週期（clock cycle），CPU 的運作頻率為 2 GHz。若此程式有 2%的指令會發生管線危障（hazard），且每次危障將導致 1 個時脈週期的管線暫停。此程式在 CPU 內的執行時間為：",
   "o": [
    "220 ns",
    "1020 ns",
    "512 ns",
    "5020 ns"
   ],
   "a": 2
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "關於 NAND Flash 的敘述，下列何者錯誤？",
   "o": [
    "在區塊抹寫壽命方面，由長至短依序為 SLC>MLC>TLC",
    "SLC、MLC、TLC 三者間主要的命名差異在於儲存單元的堆疊架構",
    "eMMC 標準中之 eMMC 為 embedded Multi-Media Card 的簡稱",
    "傳統硬碟與固態硬碟的主要差異在於是否需要機械馬達"
   ],
   "a": 1
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "獨立磁碟冗餘陣列（RAID）可分成不同等級，在使用硬碟總數相同的情況下，於寫入資料時，理論上下列何者的速度最快？",
   "o": [
    "RAID 0",
    "RAID 1",
    "RAID 5",
    "RAID 6"
   ],
   "a": 0
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "下列何者不屬於快取記憶體錯失（Cache Miss）的型態？",
   "o": [
    "強制錯失（Compulsory Miss）",
    "映射錯失（Mapping Miss）",
    "容量錯失（Capacity Miss）",
    "衝突錯失（Conflict Miss）"
   ],
   "a": 1
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "當微處理器進行數值運算時須要檢查，以確認結果的正確性，下列何者是除法運算時須要檢查的項目？",
   "o": [
    "數值精確度",
    "數值滿溢、除以零",
    "指令長度",
    "資料表示法"
   ],
   "a": 1
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "全加器（full adder）能將 2 個位元以及進位輸入（carry in）相加。其輸出有和（sum）及進位輸出（carry out）。假設所有使用到的邏輯閘之輸入至多有兩個，則全加器至少需要用到幾個基本邏輯閘（如：AND、OR、NOT、XOR）？",
   "o": [
    "4個",
    "5個",
    "6個",
    "8個"
   ],
   "a": 1
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "一個 128K bps 的通訊元件，每分鐘可以傳送多少位元組（bytes）？",
   "o": [
    "16K bytes",
    "256K bytes",
    "960K bytes",
    "7680K bytes"
   ],
   "a": 2
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "給定八進制數字 2376.0145，令其整數部分的 MSD = x，整數部分的 LSD = y，小數部分的 MSD = w，小數部分的 LSD = z，則四元序對（x, y, w, z）為何？",
   "o": [
    "(6,2,0,5)",
    "(6,2,5,0)",
    "(2,6,5,0)",
    "(2,6,0,5)"
   ],
   "a": 3
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "十進制（decimal）的數字 X=13.75，下列何者是 X 以二進制（binary）表示之結果？",
   "o": [
    "1101.10",
    "1101.11",
    "1101.101",
    "1101.111"
   ],
   "a": 1
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "十六進制的 16 位元數字 0A0C 轉換成十進制數字後成為：",
   "o": [
    "652",
    "1292",
    "2572",
    "5132"
   ],
   "a": 2
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "(11.10)₂ × (1.01)₂＝？",
   "o": [
    "110.1101",
    "10.10011",
    "100.0110",
    "101.1010"
   ],
   "a": 2
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "無符號數 10101010 向左位移（left shift）3 位，再向右旋轉（right rotation）4 位，其結果為何？",
   "o": [
    "00000001",
    "00000101",
    "01010101",
    "10010010"
   ],
   "a": 1
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "如圖所示之邏輯電路，輸出 F 的布林函數為何？",
   "o": [
    "1",
    "A",
    "B",
    "A+B"
   ],
   "a": 0,
   "fig": "img/q/113040_414_1413_17.webp"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "一個二輸入 NAND 閘，其中A、B 為輸入，F 為輸出，下列何者不是代表F 的布林函數？",
   "o": [
    "",
    "",
    "",
    ""
   ],
   "a": 1,
   "fig": "img/q/113040_414_1413_18.webp",
   "needfig": true
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "關於半加器（half adder）與全加器（full adder）的敘述，下列何者正確？",
   "o": [
    "半加器有 2 個輸入，全加器有 2 個輸入",
    "半加器有 2 個輸入，全加器有 3 個輸入",
    "半加器有 1 個輸出，全加器有 2 個輸出",
    "半加器有 2 個輸出，全加器有 3 個輸出"
   ],
   "a": 1
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "邏輯運算式 Y=(c < b) OR (b < d)。考慮下列的輸入：b = 7；c = 4；d = 2，則輸出 Y=？",
   "o": [
    "3",
    "False",
    "True",
    "Invalid"
   ],
   "a": 2
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "若一網頁內容包含中文、日文與韓文資訊，下列何者編碼方式最為適當？",
   "o": [
    "ASCII",
    "Big-5",
    "ISO/IEC 8859-1",
    "UTF-8"
   ],
   "a": 3
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "若執行下列的 Python 程式碼，螢幕上的輸出結果依序為何？\ndef func1():\n   print(func2() + 1)\n   print(\"1\")\n   return 5\ndef func2():\n   print(\"2\")\n   return (func3() + 2)\ndef func3():\n   print(\"3\")\n   return 4\ndef func4():\n   print(func1())\nfunc4()",
   "o": [
    "23715",
    "35417",
    "57321",
    "72315"
   ],
   "a": 0
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "在已交付給客戶的軟體系統中，因作業系統或硬體環境變更所需進行的改變，稱為下列何種軟體維護（Software Maintenance）工作？",
   "o": [
    "適應性維護（Adaptive Maintenance）",
    "更正性維護（Corrective Maintenance）",
    "完美性維護（Perfective Maintenance）",
    "預防性維護（Preventive Maintenance）"
   ],
   "a": 0
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "n 個節點的完全圖（complete graph）中所有邊的數量為下列何者？",
   "o": [
    "n(n-1)/2",
    "n²/2",
    "n(n+1)/2",
    "(n+1)²/2"
   ],
   "a": 0
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "有關作業系統組成部件，何者負責處理與周邊設備相關的細節？",
   "o": [
    "檔案管理員（file manager）",
    "設備驅動程式（device drivers）",
    "行程管理員（process manager）",
    "記憶體管理員（memory manager）"
   ],
   "a": 1
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "考慮一組在就緒佇列（ready queue）中的工作，如果已知每個工作所需的執行時間，下列何種中央處理單元排程（CPU scheduling）演算法，必定將所有工作的平均等待時間最小化？",
   "o": [
    "先到先辦排程（first come first served scheduling）",
    "最短工件優先排程（shortest job first scheduling）",
    "循環排程（round robin scheduling）",
    "多層佇列排程（multilevel queue scheduling）"
   ],
   "a": 1
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "作業系統服務並管理許多工作時，需要訂定策略，下列何種策略需要優先干預（pre-emptive）的能力？",
   "o": [
    "first come first served",
    "shortest job first",
    "earliest deadline first",
    "round robin"
   ],
   "a": 2
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "電腦開機後，會先執行一個小程式以載入作業系統，下列何者為此程式儲存的地點？",
   "o": [
    "揮發性記憶體（volatile memory）",
    "非揮發性記憶體（nonvolatile memory）",
    "硬碟（hard disk）",
    "處理器的快取記憶體（cache memory）"
   ],
   "a": 1
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "下列何者是可用於圖片（picture）的失真壓縮（lossy compression）方法？何者是可用於影片（video）的失真壓縮方法？",
   "o": [
    "MPEG，JPEG",
    "DCT，MPEG",
    "JPEG，DCT",
    "JPEG，MPEG"
   ],
   "a": 3
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "關於以向量圖（vector graphic）儲存影像的敘述，下列何者錯誤？",
   "o": [
    "在放大的時候，直線與曲線都不會成比例變粗，它只會保持不變或者小於縮放比例",
    "從三維的視角來看，由於陰影可以抽象為形成它們的光線，所以向量圖形的陰影彩現更加真實",
    "是一種可以代表照片細節的圖像類型",
    "對於將在各種輸出媒體中按照不同大小使用的圖稿時，向量圖形是最佳選擇"
   ],
   "a": 2
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "網頁瀏覽器（Web browser）是屬於下列何種軟體？",
   "o": [
    "檔案軟體（file software）",
    "系統軟體（system software）",
    "應用軟體（application software）",
    "程式軟體（programming software）"
   ],
   "a": 2
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "下列何種文字編碼格式，能夠支援最多種語言與字數？",
   "o": [
    "ASCII",
    "Big-5",
    "GB",
    "Unicode"
   ],
   "a": 3
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "根據取樣定理，為不讓數位影音訊號失真，取樣頻率應該不少於原始訊號頻率的幾倍？",
   "o": [
    "1",
    "2",
    "1.5",
    "0.5"
   ],
   "a": 1
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "使用影像編輯軟體修圖後如要儲存檔案，下列何者不是常見的影像檔格式？",
   "o": [
    "RAW",
    "MPG",
    "PNG",
    "BMP"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "下列繪圖軟體，何者主要非用於向量繪圖？",
   "o": [
    "CorelDRAW",
    "GIMP",
    "Flash",
    "Illustrator"
   ],
   "a": 1
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "下列何種連接端子或介面用來傳送影像視訊時，最容易受雜訊干擾？",
   "o": [
    "複合視訊端子（composite video）",
    "分色視訊端子（component video）",
    "S 視訊端子（s-video）",
    "HDMI"
   ],
   "a": 0
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "下列何者是 OLED（organic light emitting diode）相對於 LED 的優點？",
   "o": [
    "製程良率高",
    "原料成本低",
    "壽命長",
    "對比度高"
   ],
   "a": 3
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "若 A 電腦連續傳送兩筆 8 位元的資料給 B 電腦，分別為 01101101 及10110101，此兩筆資料的漢明距離（Hamming Distance）為何？",
   "o": [
    "8",
    "3",
    "4",
    "5"
   ],
   "a": 2
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "一般桌上型電腦經常使用 LCD 螢幕作為其顯示介面，許多 LCD 號稱其為4K 螢幕，此處的 4K 意指：",
   "o": [
    "螢幕尺寸",
    "影像色階",
    "解析度",
    "面板反應時間"
   ],
   "a": 2
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "音訊服務如同視訊服務，已由傳統的類比型態全面走向數位音訊，下列何者非產生數位音訊的方法？",
   "o": [
    "PM（Phase Modulation）",
    "PCM（Pulse-Code Modulation）",
    "DPCM（Differential Pulse-Code Modulation）",
    "DM（Delta Modulation）"
   ],
   "a": 0
  }
 ]
};
