/* 106 年　四等　資訊安全與網路管理概要（25 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-106-1-dipb020'] = {
 "id": "dip-106-1-dipb020",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 106,
 "nth": 1,
 "code": "106150",
 "subj": "dipb020",
 "title": "106 年　四等　資訊安全與網路管理概要",
 "subjName": "資訊安全與網路管理概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 75,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "依網路傳輸與系統處理需求，設定各類通訊協定的優先權與頻寬百分比限制，這是 ISO 7498.4 網路管理的那一項功能？",
   "o": [
    "組態管理（Configuration Management）",
    "效能管理（Performance Management）",
    "障礙管理（Fault Management）",
    "帳務管理（Accounting Management）"
   ],
   "a": 1
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "下列那一項通訊協定可以達到網管組態管理所需的網路拓樸資訊、自動搜尋網路設備、路由資訊及設定資訊等管理功能？",
   "o": [
    "SNMPv2",
    "HTTP",
    "DHCP",
    "ICMP"
   ],
   "a": 0
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "關於 TCP 與 UDP，下列那一個是相同的？",
   "o": [
    "錯誤控制的機制",
    "建立連線的機制",
    "都是傳輸層的協定",
    "協定的主要標頭（Header）"
   ],
   "a": 2
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "有關集線器（Hub）與交換器（Switch）的不同，下列敘述何者正確？",
   "o": [
    "集線器主要是廣播，任何一部連到集線器的電腦，所傳送出來的資料，集線器會將其廣播給所有連到該集線器的電腦。交換器則會依所傳資料的目的地，經過濾（Filter）後傳給適當區段的電腦",
    "集線器就是 IP 分享器，交換器也就是路由器（Router）",
    "交換器會有資料競爭與碰撞（Contention & Collision）問題，集線器則不會",
    "集線器與交換器沒什麼不同"
   ],
   "a": 0
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "下列那一項不是虛擬區域網路（Virtual LAN）的特性？",
   "o": [
    "是一種邏輯性（Logical）分群的概念，透過交換器（Switch）與軟體的設定達成",
    "可有效管理頻寬，避免資料流量過多壅塞的問題",
    "就是俗稱的網路翻牆的技術",
    "也有保障資訊安全的效益"
   ],
   "a": 2
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "伴隨 IP 協定，提供網路錯誤偵測與回報機制的網路層協定（如 ping, traceroute）的是：",
   "o": [
    "ICMP",
    "HTTP",
    "TCP",
    "FTP"
   ],
   "a": 0
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "IPv4 的主要標頭（Header）的欄位中，那一個欄位是封包在傳送過程中，每經過一個路由器（Router）一定會改變的？",
   "o": [
    "Total Length",
    "Fragmentation Offset",
    "Protocol",
    "Time-to-live"
   ],
   "a": 3
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "某 IP 位址為 200.107.16.17/18，則其所屬的網路位址區塊的起、迄位址為何？",
   "o": [
    "200.107.16.0/18～200.107.16.255/18",
    "200.107.0.0/18～200.107.63.255/18",
    "200.107.16.17/18～200.107.16.18/18",
    "200.107.0.0/18～200.107.255.255/18"
   ],
   "a": 1
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "有關動態主機設置協定（DHCP, Dynamic Host Configuration Protocol），以及網路位址轉換（NAT, Network Address Translation）的敘述，下列何者錯誤？",
   "o": [
    "兩者皆可解決在組織內 IP 不夠用的問題",
    "DHCP 是當主機有需要上 Internet 時，動態指派一個 IP 給它，NAT 則是指派內部私有 IP 給主機來上網",
    "主機要上 Internet 一定要有 DHCP 或 NAT 才行",
    "如果某主機是在 NAT 裡面的機器，如沒特別的設定，在 NAT 外部的電腦無法從外部直接連到該主機"
   ],
   "a": 2
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "下列那種網路攻擊的方式，不是屬於誠信（Integrity）威脅這一類的樣態？",
   "o": [
    "阻斷服務（Denial of Service）",
    "修改（Modification）",
    "重放（Replaying）",
    "否認（Repudiation）"
   ],
   "a": 0
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "有關數位簽章（Digital Signature）的敘述，下列何者錯誤？",
   "o": [
    "可以提供私密（Confidential）服務",
    "可以提供忠誠、完整（Message Integrity）服務",
    "可以提供認證（Message Authentication）服務",
    "可以提供不可否認（Nonrepudiation）服務"
   ],
   "a": 0
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "封包過濾（Packet-filter）防火牆，無法過濾／阻擋下列何種封包？",
   "o": [
    "從某個特定 IP 送來的封包",
    "內部封包要連至任何機器上的某個特定 port 服務的封包",
    "要連至某個特定 IP 機器上的某個特定 port 服務的封包",
    "阻斷某個特定使用者送來的封包"
   ],
   "a": 3
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "虛擬私人網路（VPN, Virtual Private Network）是藉由那些機制，來保有它的私密性（Privacy）？",
   "o": [
    "點對點隧道協定（PPTP, Point-to-Point Tunneling Protocol），以及安全連線，如 IPSec 協定",
    "加密以及網路位址轉換（NAT）",
    "點對點隧道協定（PPTP）以及網路位址轉換（NAT）",
    "使用帳號以及密碼控制權限"
   ],
   "a": 0
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "勒索病毒使得被勒索者難以在有效時間內解開，卻又可以在收到錢後將資料還原，下列那一項技術不會用於此攻擊？",
   "o": [
    "非對稱式金鑰技術，以勒索者所擁有的公開金鑰（Public Key）加密使用者資料，再於取款之後，以勒索者所擁有的私密金鑰（Private Key）來解密",
    "對稱式金鑰技術，被勒索者不擁有解密金鑰，只有勒索者才能解密",
    "採用加強式 RSA+AES 來進行加密，而難以在有效時間內破解",
    "採用分散式阻斷式攻擊（DDoS, Distributed Denial of Service），讓使用者系統處於忙碌中，無法正常開啟資料檔案"
   ],
   "a": 3
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "解決勒索病毒最根本的作法，不包括下列何者？",
   "o": [
    "資料離線備份",
    "加強防火牆",
    "重新組態軟體設定和更新補強軟體漏洞",
    "建構大量計算設備，以縮短解密和解病毒時間"
   ],
   "a": 3
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "對於虛擬私人網路（VPN, Virtual Private Network）達成「在家上班」的目的，下列敘述何者錯誤？",
   "o": [
    "必須事先申裝專屬實體線路直接連結家中電腦和目的地的網路（如總公司網路）",
    "即使存取公司外的網際網路資料，所有傳送封包都會先送至連結目的地的網路（如總公司網路）",
    "運用諸如網際網路安全協定（IPSec）來執行加密和認證功能，以保護傳送封包避免遭到攻擊",
    "提供使用者在家直接通過防火牆認證，以存取企業內部網路的資源"
   ],
   "a": 0
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "認證中心（CA, Certificate Authority）功能不包括下列何者？",
   "o": [
    "憑證核發和註銷",
    "時戳服務",
    "數位簽章公開和私密金鑰產製及認證",
    "保護核發的個人私密金鑰不被盜取"
   ],
   "a": 3
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "某銀行遭國外分行入侵，進而遠端遙控臺灣自動提款機自動吐出錢鈔，下列何者不是達成這次盜領的技術？",
   "o": [
    "利用遠端植入可控制開啟吐鈔開關 cnginfo.exe 和吐鈔 cngdisp.exe 程式",
    "運用刪除程式 delete.exe 和指令檔 cleanup.bat，清除 cnginfo.exe 和 cngdisp.exe 程式，以避開稽核",
    "利用電話錄音伺服器，提供作案者直接以手機語音服務，在自動提款機前控制機器吐鈔",
    "仿冒派送軟體並開啟控制服務執行 cnginfo.exe 和 cngdisp.exe 程式，以達到吐鈔功能"
   ],
   "a": 2
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "為避免火災、水災及地震等自然災害影響資訊安全，應採取下列那一個方法為宜？",
   "o": [
    "資料加密",
    "異地備援",
    "離線資料處理",
    "設置於大樓地下室獨立空間"
   ],
   "a": 1
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "指紋、人臉、瞳孔等辨識是用來達到何種資訊安全功能？",
   "o": [
    "認證（Authentication）",
    "完整性（Integrity）",
    "可用性（Availability）",
    "機密性（Confidentiality）"
   ],
   "a": 0
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "利用電腦漏洞於區域網路中快速散播病毒的方式為下列那一個網路攻擊？",
   "o": [
    "阻斷式服務（DoS, Denial of Service）",
    "蠕蟲（Worm）",
    "連線截奪（Session Hijacking）",
    "邏輯炸彈（Logic Bomb）"
   ],
   "a": 1
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "下列那一類型的指令可以確認遠端的電腦或是伺服器主機是否為開啟狀態？",
   "o": [
    "syn-sent",
    "traceroute（or tracert）",
    "netstat（or netstat - r）",
    "ipconfig（or ipconfig / all）"
   ],
   "a": 1
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "下列何者不隸屬於社交工程（Social Engineering）的攻擊手法？",
   "o": [
    "網路釣魚",
    "電子郵件隱藏電腦病毒",
    "偽裝修補程式",
    "利用程式破解作業系統漏洞"
   ],
   "a": 3
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "下列那項技術無法達到不可否認性（Non-repudiation）功能？",
   "o": [
    "區塊鏈（Block Chain）",
    "RSA 加密技術",
    "AES 加密技術",
    "數位簽章（Digital Signature）"
   ],
   "a": 2
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "下列那一項是區塊鏈技術的關鍵特點，可讓大家建構信任於去中心化之後的電腦網路？",
   "o": [
    "共識演算法（Consensus Algorithm），以多數電腦共同認證來增強信任",
    "加強金鑰長度，難以解密之下以建立信任機制",
    "採用大型主機以平行處理（Parallel Process）加快資料加解密速度",
    "運用開放原始碼（Open Source）來達到信任效果"
   ],
   "a": 0
  }
 ]
};
