/* 108 年　四等　資訊安全與網路管理概要（25 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['dip-108-1-dipb020'] = {
 "id": "dip-108-1-dipb020",
 "cat": "civil",
 "exam": "dip",
 "stage": 2,
 "roc": 108,
 "nth": 1,
 "code": "108150",
 "subj": "dipb020",
 "title": "108 年　四等　資訊安全與網路管理概要",
 "subjName": "資訊安全與網路管理概要",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 75,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "有關密碼方法與協定的敘述，下列何者正確？",
   "o": [
    "以 SHA-1 計算雜湊，必須使用安全金鑰（secret key）",
    "為了避免相同的訊息，經由同一加密管道之後產生相同結果，我們通常會附加一組初始輸入值（Initialization Vector）",
    "TLS 可抵擋 TCP RST 攻擊",
    "MD5 是一種加密演算法"
   ],
   "a": 1
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "SMTP 是一種收發電子郵件的網路協定，下列訊息何者正確？",
   "o": [
    "不可認證發信者",
    "傳送過程可保證訊息不被修改",
    "訊息有加密",
    "具有不可否認性"
   ],
   "a": 0
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "一條通訊連線的發送端傳送一個訊息Q 給接收端時，若先以雜湊方式產生Q 之訊息摘要（Message Digest），再和 Q 一起傳送給接收端，接收端可以此訊息摘要做什麼？",
   "o": [
    "從事 Q 的完整性驗證（Integrity Checking）",
    "了解 Q 的訊息內容",
    "知悉 Q 中是否攜帶解密金鑰",
    "檢視 Q 是否是駭客（Hacker）重送的訊息"
   ],
   "a": 0
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "下列那一選項不是 Advanced Encryption Standard（AES）之加密過程中用到的函式？",
   "o": [
    "回合金鑰加密（AddRound Key）函式",
    "位元組取代轉換（SubBytes）函式",
    "反移列轉換（InvShiftRows）函式",
    "混行轉換（MixColumn）函式"
   ],
   "a": 2
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "空間域（Spatial Domain）藏入法的數位浮水印技術（Digital Watermarking），通常是將浮水印（Watermark）隱藏在創作品之數位資料的何處？",
   "o": [
    "MSB（Most Significant Bits）位置",
    "LSB（Least Significant Bits）位置",
    "隨機挑選位元的位置",
    "依安全設定範圍內所隨機挑選的位置"
   ],
   "a": 1
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "以金鑰加/解密，下列選項何者錯誤？",
   "o": [
    "非對稱式加/解密以公鑰加密，以私鑰解密",
    "數位簽章以私鑰加密，以公鑰解密",
    "ElGamal 密碼系統所產生的加/解密金鑰為非對稱式",
    "橢圓曲線加/解密所用金鑰為對稱式"
   ],
   "a": 3
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "在 UNIX 或 UNIX-like（例如，Linux）作業系統中，一個檔案的存取權限為 765，請問下列對應的顯示何者正確？",
   "o": [
    "rwxrw-r-x",
    "rw-rw-rw-",
    "rwx-w-rw-",
    "r-xrw-rwx"
   ],
   "a": 0
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "入侵偵測系統（Intrusion Detection System, IDS）的偵測方式，可以分成異常行為入侵偵測（Anomaly Intrusion Detection）和錯誤行為入侵偵測（Misuse Intrusion Detection）兩種，下列何者錯誤？",
   "o": [
    "以記錄檔（Profile）記錄正常行為可用以偵測網路異常行為",
    "錯誤行為入侵偵測須建立一個知識庫存放攻擊模式",
    "錯誤行為入侵偵測不會將合法網路行為誤判為異常行為",
    "門檻偵測是一種錯誤行為入侵偵測"
   ],
   "a": 3
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "Linux 作業系統安全機制由 Linux-PAM（Linux-Pluggable Authentication Modules）負責，使用者可事先依安全政策為應用程式 A 設定驗證（Authentication，或稱認證）條件與程序。在必要時，Linux-PAM 會取出 A 之設定檔案，對 A 進行驗證。請問下列選項何者不是 Linux-PAM 的四種驗證類別（Type）之一？",
   "o": [
    "鑑別（Authentication）",
    "帳戶（Account）",
    "通行密碼（Password）",
    "兩個處理（Processes）之間的隔絕（Isolation）方式"
   ],
   "a": 3
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "有關防火牆 DMZ 網路的規劃，下列何者正確？",
   "o": [
    "DMZ 是內部網路，重要伺服器所在的網段",
    "DMZ 是外部公開的網路",
    "DMZ 可存取內部網路",
    "DMZ 位於內部與外部網路之間"
   ],
   "a": 3
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "資訊隱碼攻擊（SQL Injection Attack）通常是利用 SQL 語言的什麼機制，來引發對資料庫系統的攻擊？",
   "o": [
    "以註解（Comments）規避安全驗證",
    "在 HAVING 子句（Having clause）中設定資料過濾條件",
    "以省略 WHERE 子句的卡氏乘積（Cartesian product）擴展資料組合",
    "以 SELECT 子句中之 DISTINCT 功能整併資料"
   ],
   "a": 0
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "假亂數產生器（Pseudo Random Number Generator, PRNG）可用在資料加/解密，下列選項何者錯誤？",
   "o": [
    "加密和解密雙方需採用相同的種子（Seed）",
    "採用 PRNG 進行加/解密，是一種對稱式加/解密方式",
    "加密和解密雙方皆須準備一個 PRNG",
    "相同的種子可能產生不同的加/解密金鑰"
   ],
   "a": 3
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "在比特幣（Bitcoin）的交易和挖礦程序中，下列選項何者錯誤？",
   "o": [
    "比特幣電子錢的樣式是一個區塊鍊（Chain of Blocks）",
    "所有經確認的交易紀錄都會依序放在區塊上",
    "新區塊產生後，則挖礦成功",
    "比特幣挖礦就是為 SHA-256 雜湊函數找出一個讓雜湊值開頭是連續幾個 0 的 Nonce"
   ],
   "a": 2
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列何者與 SQL Injection 防禦方法無關？",
   "o": [
    "預置敘述（Prepared Statement）",
    "參數化查詢（Parameterized Query）",
    "輸入驗證（Input Validation）",
    "禁用 JavaScript"
   ],
   "a": 3
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "有關網頁應用防火牆（Web Application Firewall, WAF）的使用，下列何者正確？",
   "o": [
    "老舊應用程式易有相容性問題，不適合使用",
    "使用網路層的過濾機制",
    "若要過濾 SSL 連線，必須擁有保護伺服器的私密金鑰",
    "無法排除 SQL Injection 攻擊"
   ],
   "a": 2
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "網路服務狀況，若使用傳輸層的掃描方式，下列何者正確？",
   "o": [
    "TCP connection scan 掃描負擔重，必須完成三向交握程序",
    "SYN-scan 可掃描 UDP 的服務",
    "可使用 ICMP 進行傳輸層掃描",
    "PING 是一種傳輸層網路偵錯工具"
   ],
   "a": 0
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "社交攻擊採用的技術中，有關 Phishing 的說明，何者錯誤？",
   "o": [
    "Phishing 可透過 email 發送",
    "XSS 攻擊通常需要經由 Phishing，引誘用戶點擊連結",
    "可透過 Phishing 取得用戶的 http cookie 內容，攔截重要的交易過程",
    "SQL Injection 攻擊必須配合 Phishing 才能進行"
   ],
   "a": 3
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "有關 DDoS（Distributed Denial of Service）的敘述何者正確？",
   "o": [
    "頻寬放大攻擊可透過 TCP 達成",
    "攻擊者可偽造 TCP 來源 IP",
    "NTP 是網路時鐘對時的協定，常被不當利用進行頻寬放大攻擊",
    "DNS 伺服器常被當作 SYN Flood 的攻擊目標"
   ],
   "a": 2
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "Microsoft Office CVE-2019-1111 發布的訊息摘要如下：An attacker can leverage this issue to execute arbitrary code in the context of the current user. 請問此訊息有何安全上的威脅？",
   "o": [
    "上述訊息說明為一種病毒程式，可感染 Office 軟體",
    "這是一種專門勒索 Office 的程式",
    "只要有上述 CVE 涵蓋的 Office 版本，打開 Office 文件，可能被安裝後門",
    "只要不上網，就不用擔心上述安全風險"
   ],
   "a": 2
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "在 4G/5G 網路中，使用者拿著手機 M 到國外（例如，A 國）的網路 N 漫遊，N 會請 M 的家網路（Home Network）驗證（Authenticate，又稱認證）M 所提供的資料，才允許 M 使用 N 的設備與服務，請問 M 向 N 提出服務連線時，至少需提供什麼資料，以進行驗證？",
   "o": [
    "International Mobile Subscriber Identity（IMSI）",
    "International Mobile Equipment Identity（IMEI）",
    "含行動裝置國家代碼（Mobile Country Code）之手機號碼",
    "以上三選項的陳述項目都需要"
   ],
   "a": 0
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "線上信用卡付款若採用安全電子交易 SET（Secure Electronic Transaction），其安全需求大致上有五項，下列何者不是這五項安全需求之一？",
   "o": [
    "交易資料的機密性（Confidentiality）",
    "交易資料的完整性（Integrity）",
    "身分鑑別（Authentication）",
    "交易資料的合法性（Validity）"
   ],
   "a": 3
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "頻域（Frequency Domain）藏入法的數位浮水印技術（Digital Watermarking），通常是先將被保護之創作品的影像，利用離散餘弦轉換（Discrete Cosine Transformation）或小波轉換（Wavelet Transformation）轉至頻域中，其次，再以頻域係數將浮水印（Watermark）隱藏在何處？",
   "o": [
    "低頻部分",
    "高頻部分",
    "任意挑選的頻率，但須記載，以便後續驗證",
    "間隔式地挑選的頻率"
   ],
   "a": 1
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "當使用者分別給予一個 ElGamal 加密演算法兩個明文，P1 和 P2，而 P1=P2；在使用相同 ElGamal演算法細節與相同金鑰條件下，分別產生密文 E1 和 E2。其次，使用者又將 P1 和 P2 分別輸入到RSA 加密演算法，在 RSA 相同演算法細節與金鑰條件下，分別產生密文 R1 和 R2，請問下列選項何者正確？",
   "o": [
    "E1=E2 且 R1≠R2",
    "E1≠E2 且 R1=R2",
    "E1=E2 且 R1=R2",
    "E1≠E2 且 R1≠R2"
   ],
   "a": 1
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "Alice 和 Bob 欲進行安全通訊，首先雙方各自選擇一個亂數當私鑰（Private Key），再各自依其私鑰產生一公鑰（Public Key），然後傳送該公鑰給對方，由接收方配合自己的私鑰產生一個加密金鑰，請問在此之後，Alice 和 Bob 各自傳送訊息給對方的加/解密方式是：",
   "o": [
    "非對稱式",
    "對稱式",
    "雜湊方式",
    "半對稱式"
   ],
   "a": 1
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "手機 M 和基地台 B 之間所建立的存取層（Access Stratum）無線連線會產生二金鑰，一金鑰從事M 和 B 之間所傳遞訊息 P 之加/解密，另一金鑰的任務為：",
   "o": [
    "P 的完整性驗證（Integrity Checking）",
    "偵測駭客（Hacker）重送 P 所引發之重送攻擊（Replay Attack）",
    "建立 M 和 B 之間的 IPSec 通道",
    "建立 M 和 B 之間的虛擬私有網路（Virtual Private Network, VPN）"
   ],
   "a": 0
  }
 ]
};
