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
   "a": 1,
   "exp": "✅ (B) 效能管理負責監測並調整網路資源的使用，例如流量、使用率、回應時間，以維持服務品質。替各類通訊協定設定優先權與頻寬百分比上限，目的是控制流量、確保效能，屬於效能管理。\n❌ (A) 組態管理著重於蒐集、設定與維護網路設備的組態資料，例如設備清單、參數與版本。設定頻寬限制雖然也會動到設備參數，但題目強調依傳輸與處理需求分配頻寬，目的在效能，所以不如 (B) 適當。\n❌ (C) 障礙管理負責偵測、隔離與修復網路異常，例如告警處理與故障診斷，與頻寬分配無關。\n❌ (D) 帳務管理負責統計使用者對資源的使用量，作為計費或配額的依據，不是依協定調整優先權。\n📚 出處：ISO/IEC 7498-4 OSI 管理架構（五大管理功能 FCAPS：障礙、組態、帳務、效能、安全）"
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
   "a": 0,
   "exp": "✅ (A) SNMP（簡易網路管理協定）讓管理站向各設備的代理程式讀取或設定 MIB 中的管理物件，可取得介面、路由表、系統設定等資訊，網管軟體據此搜尋設備並繪製網路拓樸。SNMPv2 是其中一個版本，符合題目所述的組態管理需求。\n❌ (B) HTTP 是傳送網頁內容的應用層協定。有些設備提供網頁管理介面，但 HTTP 本身沒有定義拓樸、路由等管理資訊的結構。\n❌ (C) DHCP 用來自動配發 IP 位址、子網路遮罩、預設閘道等參數給主機，不負責蒐集設備與路由資訊。\n❌ (D) ICMP 用來回報錯誤與測試連通性，例如 ping。它可以協助發現主機是否存在，但無法讀取設備的路由表與設定資訊，所以不如 SNMPv2 完整。\n📚 出處：《Computer Networking: A Top-Down Approach》（Kurose、Ross）網路管理與 SNMP 相關章節"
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
   "a": 2,
   "exp": "✅ (C) TCP 與 UDP 都位於傳輸層，都以連接埠號碼區分應用程式，提供行程對行程的資料傳送，這是兩者的共同點。\n❌ (A) TCP 有序號、確認與重傳機制，能確保可靠傳輸；UDP 只有檢查和可偵測錯誤，沒有確認與重傳。\n❌ (B) TCP 是連線導向，傳送前須經三向交握建立連線；UDP 是非連線式，直接送出資料，沒有建立連線的程序。\n❌ (D) 兩者標頭不同。UDP 標頭只有來源埠、目的埠、長度、檢查和；TCP 標頭另有序號、確認號碼、旗標、視窗大小等欄位。\n📚 出處：《Computer Networking: A Top-Down Approach》（Kurose、Ross）Transport Layer 章"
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
   "a": 0,
   "exp": "✅ (A) 集線器在實體層運作，收到訊號後會重送到其他所有連接埠，連在上面的電腦都收得到。交換器在資料鏈結層運作，依 MAC 位址表查詢目的地，經過濾後只轉送到對應的連接埠，減少不必要的流量。\n❌ (B) 集線器不處理 IP 位址，不是 IP 分享器；一般交換器依 MAC 位址轉送訊框，路由器則依 IP 位址在不同網路間轉送封包，兩者不同。\n❌ (C) 正好相反。集線器的所有連接埠共用同一碰撞領域，會有競爭與碰撞；交換器每個連接埠是獨立的碰撞領域，全雙工時不會碰撞。\n❌ (D) 兩者的運作層級、轉送方式與碰撞領域都不同，不能說沒什麼不同。\n📚 出處：《Computer Networking: A Top-Down Approach》（Kurose、Ross）Link Layer 章（乙太網路與交換器）"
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
   "a": 2,
   "exp": "✅ (C) 這項不是 VLAN 的特性。俗稱的「翻牆」是繞過網路封鎖或審查，通常利用 VPN（虛擬私人網路）或代理伺服器等技術。VLAN 是在交換器上切分區域網路，名稱相近但用途不同。\n❌ (A) 是 VLAN 的特性。它透過交換器與軟體設定作邏輯分群，成員不受實體位置限制，不必重新佈線。\n❌ (B) 是 VLAN 的特性。每個 VLAN 是獨立的廣播領域，廣播流量不會擴散到其他 VLAN，可減少頻寬浪費與壅塞。\n❌ (D) 是 VLAN 的特性。不同 VLAN 之間不能直接互通，須經路由或第三層設備轉送，可在該處管制存取，有助於隔離與資訊安全。\n📚 出處：《Computer Networking: A Top-Down Approach》（Kurose、Ross）Link Layer 章（Virtual Local Area Networks）"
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
   "a": 0,
   "exp": "✅ (A) ICMP（網際網路控制訊息協定）是伴隨 IP 的網路層協定。IP 本身沒有錯誤回報機制，由 ICMP 回報「目的地無法到達」「存活時間逾時」等狀況；ping 使用其回應要求／回應答覆訊息，traceroute 則利用逾時訊息找出沿途路由器。\n❌ (B) HTTP 是應用層協定，用來傳送網頁內容，不負責回報網路層錯誤。\n❌ (C) TCP 是傳輸層協定，雖有確認與重送機制，但那是端對端的可靠傳輸，不是伴隨 IP 的網路層錯誤回報。\n❌ (D) FTP 是應用層的檔案傳輸協定，與網路錯誤偵測無關。\n📚 出處：Forouzan《Data Communications and Networking》Address Mapping, Error Reporting, and Multicasting 章（ICMP）"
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
   "a": 3,
   "exp": "✅ (D) TTL（Time-to-live）用來限制封包可經過的路由器數目，每經過一個路由器就減 1，減到 0 即丟棄，避免封包在網路中無限繞行，所以每一站必定改變。\n❌ (A) Total Length 是整個 IP 資料包的長度，只有封包被分割時才會變，一般轉送時維持不變。\n❌ (B) Fragmentation Offset 表示分段在原資料中的位置，只有路由器因 MTU 限制而進行分割時才會變，並非每站必變。\n❌ (C) Protocol 標示上層協定（如 TCP、UDP、ICMP），一般轉送過程中不會改變。\n📚 出處：Forouzan《Data Communications and Networking》Network Layer: Internet Protocol 章（IPv4 標頭）"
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
   "a": 1,
   "exp": "✅ (B) /18 的遮罩為 255.255.192.0，第三個位元組的區塊大小為 256－192＝64。16 AND 192＝0，故網路位址為 200.107.0.0；主機位元 32－18＝14 個全設為 1，得最後位址 200.107.63.255，共 2^14＝16384 個位址。\n❌ (A) 200.107.16.0～200.107.16.255 只有 256 個位址，是 /24 的範圍，不是 /18。\n❌ (C) 這只是相鄰的兩個主機位址，誤把 /18 當成位址的結尾；/18 指的是前 18 個位元為網路部分。\n❌ (D) 200.107.0.0～200.107.255.255 有 65536 個位址，是 /16 的範圍。\n📚 出處：Forouzan《Data Communications and Networking》Network Layer: Logical Addressing 章（無類別定址）"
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
   "a": 2,
   "exp": "✅ (C) 此敘述錯誤。主機只要設定了可用的公用 IP、子網路遮罩、預設閘道等，就能直接上網；用手動方式設定固定公用 IP 時，既不需要 DHCP，也不需要 NAT，所以「一定要有」不成立。\n❌ (A) 敘述可成立：DHCP 讓不同時上線的主機輪流使用有限的 IP，NAT 讓多台私有 IP 主機共用少數公用 IP，都能緩解 IP 不足。\n❌ (B) 敘述大致可成立：DHCP 動態指派 IP；NAT 環境則是內部主機使用私有 IP，出去時再轉換成公用 IP。嚴格說 NAT 負責的是「轉換」而非「指派」，用語不夠精確，但所描述的是 NAT 下以私有 IP 上網的架構，錯誤不如 (C) 的「一定要」明確。\n❌ (D) 敘述正確：外部主動連入時 NAT 沒有對應的轉換紀錄，若未設定連接埠轉送等功能，就無法直接連到內部主機。\n📚 出處：Forouzan《Data Communications and Networking》Network Layer: Logical Addressing 章（NAT）；Kurose、Ross《Computer Networking: A Top-Down Approach》網路層章（DHCP 與 NAT）"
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
   "a": 0,
   "exp": "✅ (A) 阻斷服務是以大量請求等方式耗盡系統資源，使合法使用者無法取得服務，威脅的是可用性（Availability），不是誠信（完整性）。\n❌ (B) 修改是攻擊者攔截訊息後竄改內容，直接破壞完整性。\n❌ (C) 重放是攻擊者取得訊息副本後再次送出，以圖冒用原訊息的效果，在這個分類中列為完整性威脅。\n❌ (D) 否認是傳送方或接收方事後不承認曾傳送或收到訊息，在這個分類中同樣列為完整性威脅；雖然對應的防護服務是不可否認性，但它並不屬於可用性威脅。\n📚 出處：Forouzan《Cryptography and Network Security》Introduction 章（Security Attacks 分類）"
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
   "a": 0,
   "exp": "✅ (A) 此敘述錯誤。數位簽章是用簽署者的私密金鑰對訊息（通常是摘要）簽章，任何人都能用公開金鑰驗證，訊息本身並未因此被保密；若需要私密性，必須另外加密。\n❌ (B) 敘述正確：訊息一經竄改，重新計算的摘要就與簽章不符，驗證會失敗，因此能確保完整性。\n❌ (C) 敘述正確：能以某人的公開金鑰驗證成功，表示簽章出自其私密金鑰，可確認訊息來源。\n❌ (D) 敘述正確：私密金鑰只由簽署者持有，配合可信任的第三方，簽署者事後難以否認曾簽署。\n📚 出處：Forouzan《Data Communications and Networking》Network Security 章（Digital Signature）"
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
   "a": 3,
   "exp": "✅ (D) 封包過濾防火牆依網路層與傳輸層標頭（來源／目的 IP、來源／目的埠、協定種類等）決定放行或丟棄。標頭中沒有「使用者身分」，同一人可換電腦、同一 IP 也可能多人共用，因此無法針對特定使用者阻擋，需靠應用層的代理防火牆或具身分認證功能的設備。\n❌ (A) 來源 IP 就在 IP 標頭中，可以直接設規則阻擋。\n❌ (B) 可設定「目的 IP 不限、目的埠為某號」的對外規則來阻擋。\n❌ (C) 可同時比對目的 IP 與目的埠，阻擋連往特定主機特定服務的封包。\n📚 出處：Forouzan《Data Communications and Networking》Security in the Internet: IPSec, SSL/TLS, PGP, VPN, and Firewalls 章（Packet-Filter Firewall）"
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
   "a": 0,
   "exp": "✅ (A) VPN 在公用網路上建立邏輯上的專用通道，靠的是隧道技術（如 PPTP）把原封包封裝起來，並以 IPSec 等安全協定提供加密與認證，使外人無法讀取內容，因而保有私密性。\n❌ (B) 加密確實有助於私密性，但 NAT 只是轉換 IP 位址，不是 VPN 的保密機制；此選項也缺少關鍵的隧道技術。\n❌ (C) PPTP 是隧道協定，但搭配的 NAT 並不提供加密或認證，無法構成私密性的保護。\n❌ (D) 帳號密碼只能控制誰可以連線，不能防止傳輸中的資料被竊聽。\n📚 出處：Forouzan《Data Communications and Networking》Security in the Internet: IPSec, SSL/TLS, PGP, VPN, and Firewalls 章（VPN）"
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
   "a": 3,
   "exp": "✅ (D) DDoS 是以大量流量或請求癱瘓服務，並沒有把檔案加密，攻擊停止後服務即可恢復，也沒有「付款後用金鑰還原資料」的過程，不符合題目所述勒索病毒的運作方式。\n❌ (A) 會使用：以勒索者的公開金鑰加密，只有持有對應私密金鑰的勒索者能解密，收款後再提供解密。\n❌ (B) 會使用：對稱式加密速度快，適合加密大量檔案，只要被勒索者拿不到金鑰就無法自行還原。\n❌ (C) 會使用：常見做法是用 AES 加密檔案，再用 RSA 公開金鑰加密 AES 金鑰，兼具速度與難以破解的特性。\n📚 出處：Stallings、Brown《Computer Security: Principles and Practice》Malicious Software 章、Denial-of-Service Attacks 章"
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
   "a": 3,
   "exp": "✅ (D) 勒索病毒多採用高強度的加密演算法與足夠長的金鑰，增加計算設備也無法在合理時間內暴力破解，既不能預防感染，也不能有效還原資料，因此不是根本作法。\n❌ (A) 屬於有效作法：離線備份與系統隔離，不會一併被加密，受害後可直接還原。\n❌ (B) 屬於有效作法：加強防火牆可阻擋不必要的連線與對外開放的服務，減少入侵及擴散的途徑。\n❌ (C) 屬於有效作法：正確設定軟體並修補漏洞，可消除勒索病毒利用的弱點，從源頭降低感染機會。\n📚 出處：Stallings、Brown《Computer Security: Principles and Practice》Malicious Software 章（惡意軟體防制）"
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
   "a": 0,
   "exp": "✅ (A) 此敘述錯誤。VPN 的特點就是利用既有的公用網路（如網際網路）建立虛擬的專用通道，家中只要能上網並完成 VPN 設定即可，不必申裝專屬實體線路；拉專線是傳統私人網路的做法。\n❌ (B) 敘述在全通道（full tunnel）設定下成立：所有流量都先送到公司網路再轉出。若採分割通道（split tunnel），公司外的流量可直接上網，但這只是設定上的差異，不如 (A) 直接違反 VPN 的基本概念。\n❌ (C) 敘述正確：IPSec 可提供加密與認證，保護封包在公用網路上不被竊聽或竄改。\n❌ (D) 敘述正確：遠端使用者通過 VPN 閘道或防火牆的認證後，即可存取企業內部資源。\n📚 出處：Forouzan《Data Communications and Networking》Security in the Internet: IPSec, SSL/TLS, PGP, VPN, and Firewalls 章（VPN）"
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
   "a": 3,
   "exp": "✅ (D) 私密金鑰核發後由憑證用戶自行持有，保管、防止被盜是用戶自己的責任；認證中心所能做的，是在用戶通報金鑰外洩後廢止該憑證，而不是替用戶保護私密金鑰。\n❌ (A) 是認證中心的核心功能：簽發憑證，並在憑證失效或金鑰外洩時註銷、公布廢止資訊。\n❌ (B) 認證中心可附帶提供時戳服務，證明某份電子文件在特定時間已存在；此服務也可由獨立的時戳機構提供，但仍屬認證服務的範圍。\n❌ (C) 認證中心可依其作業規定代為產製金鑰對，並以憑證證明公開金鑰與持有人的關係；金鑰對也可由用戶自行產生，但這不影響它可以是認證中心的服務項目。\n📚 出處：Stallings《Cryptography and Network Security》Key Management and Distribution 章（X.509 憑證與公開金鑰基礎建設）"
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
   "a": 2,
   "exp": "✅ (C) 本題背景為 2016 年第一銀行 ATM 盜領案。案中海外分行的電話錄音伺服器是駭客入侵銀行內部網路的跳板，並不是讓車手用手機語音服務操控提款機；吐鈔是由遠端執行植入 ATM 的惡意程式所控制，所以這不是達成盜領的技術。\n❌ (A) 是本案手法：在 ATM 植入 cnginfo.exe 與 cngdisp.exe，用來測試開啟吐鈔開關及執行吐鈔。\n❌ (B) 是本案手法：得手後以刪除程式及批次檔清除惡意程式，以湮滅跡證、躲避稽核。\n❌ (D) 是本案手法：利用軟體派送機制把偽冒的更新送到 ATM，開啟遠端控制服務後再執行吐鈔程式。\n📚 出處：2016 年第一銀行 ATM 盜領案，法務部調查局公開說明之犯案手法"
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
   "a": 1,
   "exp": "✅ (B) 火災、水災、地震會同時毀損同一地點的設備與資料。異地備援把備份資料或備援系統放在另一個地點，主機房受災時仍可還原資料、接續營運，最能降低天然災害的影響。\n❌ (A) 資料加密保護的是機密性，設備毀損時加密的資料一樣會消失。\n❌ (C) 離線處理可減少網路攻擊，但若設備和資料仍在同一地點，還是會一起受災。\n❌ (D) 地下室容易淹水，地震或火災時也與整棟大樓同受影響，不能分散風險。\n📚 出處：Stallings、Brown《Computer Security: Principles and Practice》Physical and Infrastructure Security 章（天然災害與復原）"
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
   "a": 0,
   "exp": "✅ (A) 指紋、人臉、瞳孔（虹膜）辨識屬生物特徵辨識，以「你是什麼」（something you are）來確認使用者身分，達成的是認證功能。\n❌ (B) 完整性是確保資料未遭竄改，通常靠雜湊函數、訊息鑑別碼或數位簽章達成。\n❌ (C) 可用性是確保合法使用者需要時能使用系統，靠的是備援、備份與防範阻斷服務等措施。\n❌ (D) 機密性是防止資料洩漏給未授權者，主要靠加密；生物辨識可作為存取控制的前一步，但其直接功能是確認身分。\n📚 出處：Stallings、Brown《Computer Security: Principles and Practice》User Authentication 章（生物特徵認證）"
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
   "a": 1,
   "exp": "✅ (B) 蠕蟲是能獨立執行、自我複製的惡意程式，會主動尋找網路上有漏洞的電腦入侵，再以受害電腦繼續感染其他主機，不必依附宿主檔案，因此能在區域網路中快速散播。\n❌ (A) 阻斷式服務攻擊的目的是耗盡資源使服務中斷，本身不是散播病毒的方式；蠕蟲大量散播時雖可能造成類似效果，但那是結果而非手段。\n❌ (C) 連線截奪是接管他人已建立的連線以冒用其身分，沒有自我複製與散播的特性。\n❌ (D) 邏輯炸彈是潛伏在程式中、待特定條件成立才發作的惡意程式碼，不會自行在網路上散播。\n📚 出處：Stallings、Brown《Computer Security: Principles and Practice》Malicious Software 章（Worms）"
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
   "a": 1,
   "exp": "✅ (B) traceroute（Windows 為 tracert）會送出 TTL 遞增的探測封包，列出沿途路由器，直到目的主機回應為止；收到目的主機的回應，即可確認它已開機且可連達。若對方防火牆擋掉探測封包，沒有回應並不必然代表關機，但四個選項中只有它會主動探測遠端主機。\n❌ (A) syn-sent 不是指令，而是 TCP 的一種連線狀態，表示已送出 SYN、正在等待對方回應。\n❌ (C) netstat 顯示本機的連線與連接埠狀態，netstat -r 顯示本機路由表，不會去探測遠端主機。\n❌ (D) ipconfig 顯示本機的 IP、遮罩、閘道等設定，/all 只是列出更詳細的本機資訊。\n📚 出處：Forouzan《Data Communications and Networking》Address Mapping, Error Reporting, and Multicasting 章（ICMP 除錯工具 ping 與 traceroute）"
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
   "a": 3,
   "exp": "✅ (D) 社交工程是利用人性弱點，誘騙使用者洩漏資料或執行惡意程式。以程式破解作業系統漏洞是直接攻擊軟體的技術缺陷，不必欺騙任何人，因此不屬於社交工程。\n❌ (A) 網路釣魚以假冒的郵件或網站騙取帳號密碼，是典型的社交工程。\n❌ (B) 以看似正常的電子郵件夾藏病毒，誘使收件人開啟附件或連結，利用的是人的信任與好奇心。\n❌ (C) 把惡意程式偽裝成修補程式，騙使用者自行下載安裝，也是利用使用者的信任。\n📚 出處：Stallings、Brown《Computer Security: Principles and Practice》Malicious Software 章（Social Engineering）"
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
   "a": 2,
   "exp": "✅ (C) AES 是對稱式加密，雙方共用同一把金鑰，任何一方都能產生相同的密文，第三者無法判定訊息究竟出自誰，因此無法達到不可否認性，主要用途是提供機密性。\n❌ (A) 區塊鏈的交易須以發送者的私密金鑰簽章，紀錄又以雜湊串接、難以竄改，可用來證明交易確由該金鑰持有者發出。\n❌ (B) RSA 是非對稱式技術，可用私密金鑰簽章、公開金鑰驗證，能支援不可否認性；若只用對方的公開金鑰加密則只有機密性，但 RSA 技術本身具備簽章能力，與 AES 不同。\n❌ (D) 數位簽章由簽署者獨有的私密金鑰產生，正是提供不可否認性的主要技術。\n📚 出處：Stallings《Cryptography and Network Security》Digital Signatures 章、Advanced Encryption Standard 章"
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
   "a": 0,
   "exp": "✅ (A) 區塊鏈沒有中央機構擔保帳本正確，而是由各節點依共識演算法（如工作量證明）共同驗證並接受同一份帳本；攻擊者難以單獨推翻多數節點認可的紀錄，信任因此建立在去中心化的網路上。\n❌ (B) 加長金鑰只提高破解密碼的難度，不能解決各節點對「哪一份帳本才正確」的一致性問題。\n❌ (C) 採用大型主機屬集中式運算，與去中心化的精神相反；加快加解密速度也不會產生信任。\n❌ (D) 許多區塊鏈專案確實開放原始碼，有助於檢視程式，但開源軟體不等於去中心化信任，關鍵仍在共識機制。\n📚 出處：Nakamoto《Bitcoin: A Peer-to-Peer Electronic Cash System》Proof-of-Work 節"
  }
 ]
};
