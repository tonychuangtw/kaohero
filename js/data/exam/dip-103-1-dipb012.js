/* 103 年　四等　計算機概要（40 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-103-1-dipb012'] = {
 "id": "dip-103-1-dipb012",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 103,
 "nth": 1,
 "code": "103140",
 "subj": "dipb012",
 "title": "103 年　四等　計算機概要",
 "subjName": "計算機概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "下列有關網路的敘述何者錯誤？",
   "o": [
    "SMTP 為應用層（application layer）通訊協定",
    "UDP 為傳輸層（transport layer）通訊協定",
    "PPP 為鏈結層（link layer）通訊協定",
    "TCP 與 IP 均為網路層（network layer）協定"
   ],
   "a": 3
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "Java 不具備或不支援下列那一個特性或技術？",
   "o": [
    "multiple inheritance",
    "generic programming",
    "multithread programming",
    "Unicode"
   ],
   "a": 0
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "連續性（continuous）或稱類比信號轉為離散（discrete）資料時，取樣率（sampling rate）必須是信號頻寬的幾倍以上，方能從離散資料完整還原為連續信號？",
   "o": [
    "1",
    "2",
    "3",
    "4"
   ],
   "a": 1
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "設計資料庫系統時，下列何者不屬於資料正規化（normalization）的操作？",
   "o": [
    "將資料中缺漏（missing）的資料補正",
    "將不相依（dependent）於主鍵（primary key）的欄位，儲存在其他資料表中",
    "將相依於非主鍵的欄位，儲存在其他資料表中",
    "定義外來鍵（foreign key），並將與其相依的資料儲存於其他資料表中"
   ],
   "a": 0
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "下列有關資料庫索引（index）的敘述何者錯誤？",
   "o": [
    "紀錄資料表中每個欄位的資訊是如何被存放以加速搜尋的效率",
    "可依照鍵值（key）欄位來決定資料的排序和存放位置",
    "索引（index）本身可以再被索引",
    "所有資料庫都必須要有索引（index）"
   ],
   "a": 3
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "將三進位數值 102212212211 以九進位表示，下列何者正確？",
   "o": [
    "385784",
    "18215",
    "14342",
    "15372"
   ],
   "a": 0
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "以 8 位元的二的補數法（two’s complement）表示 (-84) 這個十進位的數，其表示法為何？",
   "o": [
    "(10101011)₂",
    "(10101100)₂",
    "(11010100)₂",
    "(11010101)₂"
   ],
   "a": 1
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "CPU 的指令週期（instruction cycle）中基本上不包括那一動作？",
   "o": [
    "抓取指令",
    "編碼",
    "算出有效位址",
    "執行指令"
   ],
   "a": 1
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "冗餘廉價磁碟陣列（RAID）組合多個廉價磁碟成為一個磁碟陣列。請問下列那一個磁碟陣列版本的磁碟利用率最低？",
   "o": [
    "RAID 0",
    "RAID 1",
    "RAID 4",
    "RAID 5"
   ],
   "a": 1
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "電阻式觸控螢幕藉由下列何者得知使用者所按的位置？",
   "o": [
    "手指所施與的電流",
    "手指所施與的溫度",
    "手指所施與的磁場",
    "手指所施與的壓力"
   ],
   "a": 3
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "在作業系統中，所謂的 N 對 1 執行緒排程模型（N:1 threading model），又稱為使用者層級執行緒排程（user-level threading），將一個使用者程序（user process）中的所有執行緒全部對應到一個核心執行緒（kernel thread），因此作業系統藉由執行該核心執行緒來多工執行這個使用者程序中的所有執行緒。而所謂的 1 對 1 執行緒排程模型（1:1 threading model），則是將每個使用者執行緒分別對應到不同的核心執行緒。相較之下，N 對 1 執行緒排程模型有何特徵或優缺點？①可對於使用者程序中的執行緒做較有效率的管理 ②若是其中一個使用者執行緒在等待 I/O 時，所有使用者執行緒都必須等待 ③能讓一個使用者程序中的多個執行緒同時執行系統呼叫（system call） ④較適用於在多處理機系統上執行有多個執行緒的使用者程序",
   "o": [
    "①②",
    "③④",
    "②③④",
    "僅①"
   ],
   "a": 0
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "作業系統如何管理使用者程式（user programs）？",
   "o": [
    "以程式中的每一個函數（function）為最小管理單位",
    "以程式中的每一個基本塊（basic block）為最小管理單位",
    "以程式所產生的行程（process）為最小管理單位",
    "程式中，每 100 個指令（instruction）為最小管理單位"
   ],
   "a": 2
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "下列關於批次系統（batch system）的描述何者錯誤？",
   "o": [
    "使用者與程式之間的互動（interaction）缺乏即時性",
    "容易發生中央處理器閒置的情形",
    "會產生餓死（starvation）的情形",
    "平均程式往返時間（turnaround time）並非最佳"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列何者最直接影響執行緒（thread）的本文切換（context switch）速度？",
   "o": [
    "硬碟讀取速度",
    "圖形處理器（GPU）頻率",
    "暫存器（register）大小及個數",
    "程式碼的大小"
   ],
   "a": 2
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "在 C 或 C++語言中，某二維陣列宣告如下：\nchar A[10][10];\n假設此陣列於記憶體位址 0 開始存放，且每一記憶體位置存放一個陣列元素 A[i][j]。若使用列優先方式（row-major order）儲存，則下列那一個元素恰好儲存於位址 57₁₀？",
   "o": [
    "A[5][6]",
    "A[5][7]",
    "A[6][6]",
    "A[7][5]"
   ],
   "a": 1
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "下列有關資料結構中鏈結串列（linked list）的敘述，何者正確？",
   "o": [
    "鏈結串列必為雙向鏈結串列（doubly linked list）",
    "鏈結串列不可為空串列",
    "環狀鏈結串列的最後一個節點會連結至第一個節點",
    "環狀鏈結串列的最後一個節點會連結至空節點（null）"
   ],
   "a": 2
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "假設二元搜尋樹裏的元素值均不同，且假設從小排到大，則此樹最大值不可能位於那裡？",
   "o": [
    "樹根（root）",
    "樹的右子樹的最小值",
    "樹的左子樹的最大值",
    "樹的右子樹持續朝右尋找右子樹直到未有其他元素為止的元素"
   ],
   "a": 2
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "下列關於 n 個節點的無向圖（undirected graph）的四項敘述，那一項敘述和其他三項敘述不具有「若且唯若」的關係？",
   "o": [
    "此圖為一棵樹",
    "此圖具有 n-1 個邊，且不含有任何循環（cycle）",
    "此圖具有 n-1 個邊，且此 n-1 個邊與其所連接的節點構成一連通單元（connected component）",
    "此圖任兩節點間均只存在一個路徑"
   ],
   "a": 2
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "合倂排序法（merge sort）屬於：",
   "o": [
    "回溯法（backtracking）",
    "分而治之法（divide-and-conquer）",
    "動態規劃法（dynamic programming）",
    "貪婪演算法（greedy algorithm）"
   ],
   "a": 1
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "某雜湊表（hash table）有 13 個空格。假設雜湊函數（hash function）為 h(k) = k mod 13，且此雜湊表使用線性探測法（linear probing）來處理碰撞（collision）。依此方法，若將 28、30、41、23、47、54、17等 7 個數字依序存入後，則搜尋數字 4 時，需要與表內多少個數字作比對？",
   "o": [
    "3",
    "4",
    "5",
    "6"
   ],
   "a": 0
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "在下列 Java 程式語言有關兩種變數型態 int 與 Integer 的敘述中：①int 為基本資料型態（primitive data type） ②int 為參考資料型態（reference data type） ③Integer 為基本資料型態（primitive data type） ④Integer 為參考資料型態（reference data type）",
   "o": [
    "①③正確；②④錯誤",
    "①④正確；②③錯誤",
    "②③正確；①④錯誤",
    "②④正確；①③錯誤"
   ],
   "a": 1
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "下列何種設備可用來連接兩種不同通訊協定的網路？",
   "o": [
    "集線器（hub）",
    "路由器（router）",
    "閘道器（gateway）",
    "數據機（modem）"
   ],
   "a": 2
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "下列敘述何者錯誤？",
   "o": [
    "在點對點式檔案共享（peer-to-peer file sharing）中，每台電腦具有 client 與 server 的雙重角色",
    "FTP 檔案傳輸屬於非連結服務（connectionless service）",
    "連結服務（connection-oriented service）在傳送之前會進行三次握手（three-way handshaking）來進行連結",
    "使用非連結服務的目的之一是希望可以比較快達成連結"
   ],
   "a": 1
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "在使用網路傳輸資料時，可透過下列何種方法來防止接收緩衝區塞爆所導致的資料流失問題？",
   "o": [
    "流量管制（flow control）",
    "錯誤控制（error control）",
    "多工（multiplexing）",
    "切割與組裝（segmentation & reassembly）"
   ],
   "a": 0
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "TCP 與 UDP 協定是根據標頭（header）中的什麼欄位來區分不同的應用層服務？",
   "o": [
    "IP address",
    "Window size",
    "Port number",
    "Router number"
   ],
   "a": 2
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "設某 IP 位址為 140.120.72.31，若其網路的網路遮罩（network mask）為 255.255.192.24，則下列 IP位址中，何者與其屬於相同的子網路？",
   "o": [
    "140.120.71.17",
    "140.120.72.56",
    "140.120.96.72",
    "140.120.80.80"
   ],
   "a": 1
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "一般而言，下列那一種無線系統有效傳輸距離最長？",
   "o": [
    "WiFi",
    "Bluetooth",
    "Zigbee",
    "WiMAX"
   ],
   "a": 3
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "封包過濾防火牆（packet-filtering firewall）在檢查封包時，不會檢查下列何者？",
   "o": [
    "來源端位址",
    "目的端位址",
    "埠（port）",
    "資料內容"
   ],
   "a": 3
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "下列關於加密處理的說明，何者正確？",
   "o": [
    "加密處理會將密文轉為明文",
    "對稱式加密需要使用兩種不同的金鑰",
    "非對稱式加密在加密端及解密端使用同樣的金鑰",
    "PKI 加密處理運用公開金鑰來確保網路交易的安全性"
   ],
   "a": 3
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "下列何種語言可用來撰寫在客戶端（client）的瀏覽器上執行、與使用者互動的程式？",
   "o": [
    "Active Server Pages",
    "Java Server Page",
    "Javascript",
    "Hypertext Preprocessor"
   ],
   "a": 2
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "下列的 C++語言程式執行後輸出為何？\n#include <iostream>\nusing namespace std;\nclassA\n{\npublic:\nstatic int x;\nA() {x++;};\n~A() {x--;};\n};\nint A::x=0;\nint fun(void)\n{\nA a;\nA * b;\nb=new A();\ndelete b;\ncout<<A::x;\n}\nint main()\n{\nfun();\ncout<<\" \"<<A::x;\n}",
   "o": [
    "0 0",
    "0 1",
    "1 0",
    "1 1"
   ],
   "a": 2
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "下列 C 程式執行完畢後，會印出幾個加號？\n#include<stdio.h>\nint main(){\n   int i,j;\n   for (i=2, j=10; i<= 2*j; i++,j--){\n    printf(\"+\");\n   }\n}",
   "o": [
    "5",
    "7",
    "9",
    "10"
   ],
   "a": 1
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "有關下列 C++語言撰寫之程式，下列敘述何者正確？\n#include <stdio.h>\n#include <iostream>\nusing namespace std;\nvoid main()\n{\n    int x=7;\n    if (x=8)\n    printf(\"x equals 8! \");\n    system (\"PAUSE\");\n}",
   "o": [
    "執行後輸出 x equals 8!",
    "執行後輸出一列空白",
    "執行後沒有輸出結果",
    "編譯後出現錯誤訊息"
   ],
   "a": 0
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "下列 C 語言程式碼執行後結果為何？\nint *p,a[2]={1,2};\np=a;\n*(p+1)=3;\nprintf(\"%d %d\",a[0],a[1]);",
   "o": [
    "1 2",
    "1 3",
    "3 2",
    "2 3"
   ],
   "a": 1
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "下列 C 語言程式中，若輸入的數值為 20，則輸出為何？\n#include <stdio.h>\nvoid input(int p)\n{\n    scanf(\"%d\", &p);\n}\nint main()\n{\n    int num = 10;\n    input(num);\n    printf(\"%d\", num);\n    return 0;\n}",
   "o": [
    "10",
    "20",
    "0",
    "任意隨機值"
   ],
   "a": 0
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "下列 C++程式的輸出應為何？\n#include <stdio.h>\n#include <string>\nusing namespace std;\nint unknown(string s){\n    int count=0;\n    for (int i=0; i<s.length( ); i++){\n        if (s[i] == 'e')\n            count ++;\n    }\n    return(count);\n}\nvoid main () {\n    int output = unknown(\"abeeee\");\n    printf(\"%d\", output);\n}",
   "o": [
    "0",
    "3",
    "4",
    "6"
   ],
   "a": 2
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "令圖中邊上的數字即為邊之長度。利用 Kruskal 演算法尋找下圖之最小生成樹（minimum spanning tree）時，第 4 條被加入最小生成樹的邊，其長度為何？",
   "o": [
    "14",
    "15",
    "16",
    "17"
   ],
   "a": 1,
   "fig": "img/q/103140_614_1703_37.webp"
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "某一堆疊存有四個元素，如下圖所示，圖中右方為堆疊的頂端。下列何者不可能為此堆疊從全空的堆疊開始加入與刪除元素的過程？",
   "o": [
    "加入 1，加入 2，加入 3，加入 4，加入 5，刪除，加入 6，刪除",
    "加入 1，加入 2，加入 3，加入 4，加入 5，加入 6，刪除，刪除",
    "加入 1，加入 2，加入 6，刪除，加入 3，加入 4，加入 5，刪除",
    "加入 1，刪除，加入 1，加入 2，加入 5，加入 6，刪除，加入 3，加入 4，加入 5，刪除"
   ],
   "a": 3,
   "fig": "img/q/103140_614_1703_38.webp"
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "下列電路之布林函數 F 為：",
   "o": [
    "(A+B)(C+D)",
    "(A+B)’+ (C+D)’",
    "A+B+C+D",
    "(A+B+C+D)’"
   ],
   "a": 0,
   "fig": "img/q/103140_614_1703_39.webp"
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "三輸入訊號 A、B、C 與一輸出訊號 S 的真值表（truth table）如下圖所示。此真值表對應之布林函數（Boolean function）為何？（原卷選項 A、B、C 的反相劃線沒有印出來）",
   "o": [
    "S = AB + A(B ⊕ C)",
    "S = AB + A(B + C)",
    "S = (AB) + A(B ⊕ C)",
    "S = B′C + C′(A ⊕ B)（B、C 上加劃線，即反相）"
   ],
   "a": 0,
   "fig": "img/q/103140_614_1703_40.webp"
  }
 ]
};
