/* 103 年　四等　資訊安全與網路管理概要（25 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-103-1-dipb020'] = {
 "id": "dip-103-1-dipb020",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 103,
 "nth": 1,
 "code": "103140",
 "subj": "dipb020",
 "title": "103 年　四等　資訊安全與網路管理概要",
 "subjName": "資訊安全與網路管理概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 75,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "使用加密演算法對某資料進行加密，在於確保該資料可滿足何種安全需求？",
   "o": [
    "機密性（confidentiality）",
    "完整性（integrity）",
    "鑑別性（authenticity）",
    "不可否認性（non-repudiation）"
   ],
   "a": 0
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "密碼式雜湊函數（cryptographic hash function）可將任意長度的訊息轉換成固定長度的輸出值，此輸出值稱為該訊息的雜湊值。下列敘述何者錯誤？",
   "o": [
    "密碼式雜湊函數具有訊息壓縮的特性，實務使用上應注意不同的輸入訊息可能會產生相同的輸出雜湊值",
    "密碼式雜湊函數具有單向不可逆的特性，無法從某訊息的雜湊值來反推訊息原文",
    "比對某傳輸訊息及其雜湊值，可藉以判定該訊息在傳輸過程中是否被更改",
    "為了增加密碼式雜湊函數的安全強度，實務使用上通常都不能公開該雜湊函數的運算演算法"
   ],
   "a": 3
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "有關數位簽章（digital signature）的運作原理及應用特性，下列敘述何者錯誤？",
   "o": [
    "簽署者使用所持有的私鑰對欲簽署訊息進行簽署",
    "驗證者必須獲得簽署者的公鑰後才能進行簽章驗證",
    "簽署者可重複使用某一訊息的合法簽章作為另一不同訊息的合法簽章",
    "簽署者、欲簽署訊息、簽章三者之間存在唯一的繫連關係，可用以達成簽署者對簽署訊息的不可否認性"
   ],
   "a": 2
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "攻擊者透過網路通訊協定的漏洞，鎖定某目標主機，大量重複傳送封包（packets），試圖讓該主機的系統工作超過其負荷，造成系統癱瘓。此攻擊方式屬於何種類型？",
   "o": [
    "溢位（overflow）攻擊",
    "拒絕服務（denial of services）攻擊",
    "釣魚（phishing）攻擊",
    "中間人（man in the middle）攻擊"
   ],
   "a": 1
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "下列何種軟體工具可協助電腦系統管理員用來隱藏不讓一般使用者看到的檔案，但也經常被攻擊者利用這種工具來取得系統管理員的權限，並對受害的電腦系統植入惡意程式？",
   "o": [
    "根目錄工具包（rootkits）",
    "系統補丁更新（patch update）",
    "鍵盤側錄（keylogger）",
    "封包過濾（packet filter）"
   ],
   "a": 0
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "網站資料庫系統遭受資料隱碼入侵（SQL injection）攻擊的主要原因為何？",
   "o": [
    "網站管理者採用 8 字元長度的通行密碼",
    "網站管理者未定期更換通行密碼",
    "網站設計者未對系統輸入欄位進行資料屬性查驗",
    "網站設計者未對系統輸出欄位進行資料屬性查驗"
   ],
   "a": 2
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "某企業的員工薪資資料庫系統提供平均值（AVERAGE）、總和（SUM）、變異數（VARIANCE）等統計查詢指令。假設該資料庫系統允許統計查詢某部門的平均月薪或總和月薪，但不允許查詢單一員工的個人月薪。欲使經由統計查詢某部門的平均月薪後仍不會意外洩漏某位員工的個人月薪，該資料庫系統應對統計查詢指令另提供何項安全控管功能？",
   "o": [
    "查詢次數限制",
    "推論控制",
    "身分識別",
    "資料加密"
   ],
   "a": 1
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "為了防止天然災害對儲存資料造成毀損或遺失，應採用下列何種安全措施最為適當？",
   "o": [
    "資料加密",
    "存取控制",
    "人力備援",
    "資料備份"
   ],
   "a": 3
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "若欲隱藏內部網路伺服器的 IP 位址（IP address）及連接埠（port），應採用下列何種類型的防火牆技術？",
   "o": [
    "篩子路由器（Screening Router）",
    "動態封包過濾器（Dynamic Packet Filter）",
    "應用層閘道（Application Level Gateway）",
    "網路位址轉譯（Network Address Translation）"
   ],
   "a": 3
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "依循開放系統互連（Open System Interconnection, OSI）的七層模式下，為了兼顧處理速度及使用彈性，通常會將封包過濾防火牆裝設在何處？",
   "o": [
    "應用層（application layer）",
    "會談層（session layer）",
    "網路層（network layer）",
    "資料連結層（data link layer）"
   ],
   "a": 2
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "經由下列何項國際標準的驗證，可用於評估市售資安產品的安全等級？",
   "o": [
    "全面品質管理（Total Quality Management, TQM）",
    "資訊技術服務管理（Information Technology Service Management, ITSM）",
    "能力成熟度模型整合（Capability Maturity Model Integration, CMMI）",
    "共通準則（Common Criteria, CC）"
   ],
   "a": 3
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "企業組織欲導入 ISO 27001 資訊安全管理系統標準的執行步驟中，第一步驟為何？",
   "o": [
    "制訂資訊安全政策",
    "制訂適用性聲明",
    "定義資訊安全管理系統的適用範圍",
    "制訂營運持續計畫"
   ],
   "a": 2
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "企業組織欲符合 ISO 27001 資訊安全管理系統標準的稽核要求，必須建立完整的四階文件。企業組織內相關資訊安全的管理程序文件是屬於第幾階文件？",
   "o": [
    "第一階文件",
    "第二階文件",
    "第三階文件",
    "第四階文件"
   ],
   "a": 1
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "Internet 的網路協定之核心為：",
   "o": [
    "APP",
    "WWW",
    "TCP/IP",
    "Ethernet"
   ],
   "a": 2
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "在 Internet 上傳及下載檔案的協定為：",
   "o": [
    "TCP/IP",
    "FTP",
    "WWW",
    "APP"
   ],
   "a": 1
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "在 4 個位元組的 IP 位址中，第一個位元組用來區分 IP 等級。下列的第一個位元組，那一個是 B 級的 IP位址？",
   "o": [
    "101",
    "127",
    "191",
    "199"
   ],
   "a": 2
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "建置網路時的網路拓樸（Topology），不包括下列那一項？",
   "o": [
    "APP",
    "Star",
    "Ring",
    "Bus"
   ],
   "a": 0
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "在網路建設中，將有線網路轉成無線網路的設備，稱為：",
   "o": [
    "Repeater",
    "AP",
    "Bridge",
    "WAP"
   ],
   "a": 1
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "網路設備中，負責路徑選擇之功能的設備為：",
   "o": [
    "Router",
    "Bridge",
    "Repeater",
    "Ethernet"
   ],
   "a": 0
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "在正式 IP 與非正式 IP 之間，做 IP 位址轉換的稱作：",
   "o": [
    "Server",
    "HTTP",
    "NAT",
    "Web"
   ],
   "a": 2
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "在企業內部的私有網路，稱作：",
   "o": [
    "ISP",
    "Internet",
    "Extranet",
    "Intranet"
   ],
   "a": 3
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "個人電腦上網最主要的有線網路，是下列那一項？",
   "o": [
    "USB",
    "Ethernet",
    "HDMI",
    "VGA"
   ],
   "a": 1
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "居家上網時，自動為上網電腦分派 IP 位址的協定，是：",
   "o": [
    "Ethernet",
    "WAP",
    "WiFi",
    "DHCP"
   ],
   "a": 3
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "為個人、家庭、企業連接到 Internet 的服務提供者，稱作：",
   "o": [
    "Router",
    "Bridge",
    "ISP",
    "Modem"
   ],
   "a": 2
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "下列那一項不屬於 WiFi 的安全協定？",
   "o": [
    "WAP",
    "WEP",
    "WPA",
    "TKIA"
   ],
   "a": 0
  }
 ]
};
