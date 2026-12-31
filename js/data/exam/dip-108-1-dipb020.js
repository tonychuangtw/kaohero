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
   "a": 1,
   "exp": "✅ (B) 若以同一把金鑰、同樣方式加密相同明文，會得到相同密文，攻擊者便可看出訊息重複。加入每次不同的初始向量（IV），例如在 CBC 模式中先與第一個明文區塊做 XOR，就能讓相同訊息產生不同密文。\n❌ (A) SHA-1 是雜湊函數，只需輸入訊息即可計算，不需要金鑰；需要秘密金鑰的是 HMAC 這類訊息鑑別碼。\n❌ (C) TLS 在 TCP 之上運作，保護的是應用層資料，並不保護 TCP 標頭；攻擊者偽造 RST 封包仍可能使連線中斷。\n❌ (D) MD5 是雜湊演算法，輸出固定長度的摘要，不能解密還原，因此不是加密演算法；且其碰撞抵抗性已被攻破。\n📚 出處：Stallings《Cryptography and Network Security》Block Cipher Operation 章、Cryptographic Hash Functions 章"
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
   "a": 0,
   "exp": "✅ (A) 基本的 SMTP 只負責傳遞郵件，不會驗證寄件者身分，信封與標頭中的寄件地址都可以偽造，所以收件者無法靠 SMTP 確認發信者是誰。SMTP AUTH 是後來的擴充，只驗證使用者能否登入寄信伺服器，並非向收件者證明寄件人身分。\n❌ (B) SMTP 本身沒有訊息鑑別碼或數位簽章等完整性保護，郵件在途中或轉送主機上被竄改，協定無法察覺。\n❌ (C) 基本的 SMTP 以明文傳送；要加密須另外使用 STARTTLS 保護傳輸，或以 S/MIME、PGP 保護內容。\n❌ (D) 不可否認性需要寄件者以私鑰做數位簽章，SMTP 沒有這項機制，寄件者可以否認曾寄出郵件。\n📚 出處：RFC 5321《Simple Mail Transfer Protocol》Security Considerations 章；Stallings《Cryptography and Network Security》Electronic Mail Security 章"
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
   "a": 0,
   "exp": "✅ (A) 接收端可對收到的 Q 用同一雜湊函數重新計算摘要，再與附上的摘要比對：相同表示 Q 在傳送中未變動，不同表示內容已改變，這就是完整性驗證。要注意，若攻擊者能同時替換 Q 與摘要，單純雜湊便無法察覺，實務上要搭配 HMAC 或數位簽章。\n❌ (B) 雜湊是單向運算，無法從摘要反推出 Q 的內容；接收端得知內容是因為直接收到 Q，並不是靠摘要。\n❌ (C) 摘要只是固定長度的數值，不會顯示 Q 裡面含有什麼資料，因此無從判斷是否攜帶解密金鑰。\n❌ (D) 重送的舊訊息與其摘要仍然相符，比對摘要看不出異狀；防止重送攻擊要靠時戳、序號或隨機數（nonce）。\n📚 出處：Stallings《Cryptography and Network Security》Cryptographic Hash Functions 章、Message Authentication Codes 章"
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
   "a": 2,
   "exp": "✅ (C) InvShiftRows（反移列轉換）是 AES「解密」時用來還原移列的反函式；加密過程使用的是 ShiftRows，因此它不屬於加密過程的函式。\n❌ (A) AddRoundKey 是加密會用到的函式，將狀態矩陣與回合金鑰做 XOR；它的反運算就是自己，所以加密與解密都會使用。\n❌ (B) SubBytes 是加密會用到的函式，利用 S-box 逐一替換位元組，提供非線性的混淆效果；解密時對應的是 InvSubBytes。\n❌ (D) MixColumns（題目寫作 MixColumn）是加密會用到的函式，對每一行（column）做混合運算以產生擴散效果；只有最後一回合省略此步驟，解密時對應的是 InvMixColumns。\n📚 出處：NIST FIPS 197《Advanced Encryption Standard》Cipher 與 Inverse Cipher 節；Stallings《Cryptography and Network Security》Advanced Encryption Standard 章"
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
   "a": 1,
   "exp": "✅ (B) 空間域藏入法直接修改像素值，典型作法是把浮水印位元放進最低有效位元（LSB）。以 8 位元灰階像素為例，改變 LSB 只會使像素值最多相差 1，肉眼幾乎看不出來，可兼顧隱蔽性；缺點是容易因壓縮、加雜訊等處理而遭破壞。\n❌ (A) MSB 對像素值影響最大，在 8 位元灰階像素中改變它會使數值相差 128，畫面會明顯失真，不適合隱藏資訊。\n❌ (C) 若隨機挑選位元，可能選到較高位元而造成明顯失真。有些方法會隨機挑選「像素」以提高安全性，但實際藏入的通常仍是該像素的 LSB。\n❌ (D) 用金鑰或安全設定決定藏入位置，是可以附加的強化作法，並不是空間域藏入法通常的藏入處；基本位置仍是 LSB。\n📚 出處：Gonzalez & Woods《Digital Image Processing》影像壓縮章之數位影像浮水印（Digital Image Watermarking）節"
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
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤。橢圓曲線密碼（ECC）屬於公開金鑰密碼系統：私鑰是一個整數 d，公鑰是曲線上的點 Q＝dG，兩者不同，因此是非對稱式金鑰。其安全性建立在難以由 Q 與 G 反推 d 的橢圓曲線離散對數問題。\n❌ (A) 敘述正確。用非對稱式密碼保護機密性時，傳送者以接收者的公鑰加密，只有持有對應私鑰的接收者能解密。\n❌ (B) 敘述正確。教科書常以「私鑰加密、公鑰解密」描述數位簽章，也就是簽署者用私鑰對訊息摘要運算，任何人都能以其公鑰驗證；這最貼近 RSA 的情形，其他簽章演算法較精確的說法是「簽署與驗證」。\n❌ (C) 敘述正確。ElGamal 建立在離散對數問題上，使用公鑰加密、私鑰解密，屬於非對稱式密碼系統。\n📚 出處：Stallings《Cryptography and Network Security》Other Public-Key Cryptosystems 章、Digital Signatures 章"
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
   "a": 0,
   "exp": "✅ (A) 三個數字依序代表擁有者、群組、其他人，其中 r＝4、w＝2、x＝1。7＝4+2+1 → rwx；6＝4+2 → rw-；5＝4+1 → r-x，合起來就是 rwxrw-r-x。\n❌ (B) rw-rw-rw- 三組都是 4+2＝6，對應的權限是 666。\n❌ (C) rwx-w-rw- 依序為 4+2+1＝7、2、4+2＝6，對應的權限是 726。\n❌ (D) r-xrw-rwx 依序為 4+1＝5、4+2＝6、4+2+1＝7，對應的權限是 567，剛好把擁有者與其他人的權限顛倒了。\n📚 出處：GNU《Coreutils》手冊 File permissions 章（Numeric Modes）"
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
   "a": 3,
   "exp": "✅ (D) 此敘述錯誤。門檻偵測是統計某類事件在一段時間內發生的次數，超過合理的門檻值就視為可能入侵，例如短時間內大量登入失敗。它判斷的是「是否偏離正常的量」，不需比對已知攻擊特徵，因此屬於異常行為入侵偵測。\n❌ (A) 敘述正確。異常偵測會先建立使用者或系統正常行為的記錄檔（Profile），再把目前行為與它比較，偏離過大就發出警報。\n❌ (B) 敘述正確。錯誤行為偵測又稱特徵式偵測，必須有知識庫存放已知的攻擊模式，再比對事件是否相符；缺點是難以發現未知攻擊。\n❌ (C) 就原理而言敘述正確。錯誤行為偵測只在符合已知攻擊模式時示警，不會因合法行為少見就判為異常；實務上特徵寫得太寬仍可能誤報，但這不是「偏離正常」造成的誤判，錯誤最明確的仍是 (D)。\n📚 出處：Stallings《Cryptography and Network Security》Intruders 章（Intrusion Detection）"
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
   "a": 3,
   "exp": "✅ (D) Linux-PAM 的四種類別是 auth、account、password、session，並沒有「處理（行程）之間的隔絕」。行程隔離是由作業系統核心透過記憶體保護、命名空間等機制負責，不是 PAM 的工作。題目未列出的第四類是 session（會談），負責登入前後的準備與收尾，例如掛載目錄、記錄登入。\n❌ (A) auth 是四種類別之一，負責確認使用者身分，例如要求輸入密碼，也可授予群組等憑證。\n❌ (B) account 是四種類別之一，負責與身分驗證無關的帳戶管理，例如檢查帳戶是否過期、是否允許在此時段登入。\n❌ (C) password 是四種類別之一，負責更新使用者的鑑別資料，例如變更密碼與檢查新密碼的強度。\n📚 出處：《The Linux-PAM System Administrators' Guide》設定檔語法（Configuration file syntax）節"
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
   "a": 3,
   "exp": "✅ (D) DMZ（非軍事區）是介於外部網路與內部網路之間的緩衝網段，用來放置必須對外服務的主機，例如網頁、郵件、DNS 伺服器。外部使用者只能連到 DMZ 的特定服務；即使該主機被入侵，仍有防火牆阻隔它通往內部網路。\n❌ (A) DMZ 不是內部網路。存放機密資料的重要伺服器，例如內部資料庫，應放在受保護的內部網段，不應放在 DMZ。\n❌ (B) DMZ 雖提供對外服務，但仍由組織管理並受防火牆管制，不等於不受控管的外部公開網路。\n❌ (C) 規劃原則是限制由 DMZ 主動連往內部網路，以免被入侵的 DMZ 主機成為跳板。實務上可針對特定主機與連接埠開放少數例外，但不能概括說 DMZ 可存取內部網路。\n📚 出處：Stallings《Cryptography and Network Security》Firewalls 章（DMZ Networks）"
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
   "a": 0,
   "exp": "✅ (A) SQL Injection 是把惡意字串塞進輸入欄位，改變原本 SQL 敘述的語意。常見手法是輸入 ' OR 1=1 -- 之類的字串：單引號先結束原本的字串，OR 1=1 讓條件恆真，再用註解符號 -- 把後面的密碼比對條件變成註解而不執行，於是繞過身分驗證。\n❌ (B) HAVING 子句是對 GROUP BY 分組後的結果設定篩選條件，屬於正常查詢功能，不是這種攻擊賴以繞過驗證的典型機制。\n❌ (C) 省略 WHERE 的卡氏乘積只會把多個資料表的列全部兩兩組合，造成結果暴增，本身不會規避安全驗證。\n❌ (D) DISTINCT 只是去除查詢結果中的重複列，與注入惡意指令無關。\n📚 出處：OWASP〈SQL Injection〉攻擊說明；《Database System Concepts》（Silberschatz 等著）Application Development 章，應用程式安全之 SQL Injection"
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
   "a": 3,
   "exp": "✅ (D) 本題問錯誤者。PRNG 是確定性演算法：演算法相同、種子相同，輸出的位元序列就一定相同，所以相同的種子只會產生相同的金鑰串流，不會產生不同的加/解密金鑰。\n❌ (A) 敘述正確。解密方必須重現與加密方完全相同的金鑰串流，才能還原明文，因此雙方要用相同的種子。\n❌ (B) 敘述正確。雙方共用同一個祕密種子，加密為 C＝P⊕K，解密為 P＝C⊕K，用的是同一串金鑰，屬於對稱式加密（串流加密）。\n❌ (C) 敘述正確。加密方與解密方各自要在本地端產生金鑰串流，所以雙方都要備有相同的 PRNG。\n📚 出處：《Cryptography and Network Security》（William Stallings 著）虛擬亂數產生與串流加密（Stream Ciphers）相關章節"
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
   "a": 3,
   "exp": "✅ (D) 本題問無關者。SQL Injection 發生在伺服器端把使用者輸入拼接成 SQL 敘述的時候；JavaScript 是在瀏覽器執行的腳本，禁用它並不影響攻擊者直接送出惡意的 HTTP 請求，因此防不了 SQL Injection。禁用 JavaScript 比較相關的是降低 XSS 的影響。\n❌ (A) 屬於防禦方法。預置敘述先把 SQL 結構編譯固定，之後才帶入資料，輸入內容不會被當成指令解析。\n❌ (B) 屬於防禦方法。參數化查詢把輸入值以參數傳遞，讓程式碼與資料分離，單引號、註解符號都只會被視為一般資料。\n❌ (C) 屬於防禦方法。輸入驗證以白名單、型別與長度檢查擋下不合規的輸入，可作為輔助防線。\n📚 出處：OWASP〈SQL Injection Prevention Cheat Sheet〉"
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
   "a": 2,
   "exp": "✅ (C) SSL/TLS 連線的內容經過加密，WAF 若看不到明文就無法比對 HTTP 內容。要過濾這類連線，WAF 必須能解密，傳統做法就是把受保護伺服器的憑證與私密金鑰匯入 WAF，由它解密檢查後再轉送。\n❌ (A) WAF 部署在應用程式前方，不必修改程式碼，反而常用來保護難以修補的老舊應用程式（虛擬修補）。\n❌ (B) WAF 檢查的是應用層的 HTTP/HTTPS 內容，例如網址參數、標頭、表單欄位；只看 IP 等網路層資訊的是傳統封包過濾防火牆。\n❌ (D) 偵測並阻擋 SQL Injection、XSS 等網頁攻擊正是 WAF 的主要用途。它不保證百分之百攔截，但說它「無法排除」並不正確。\n📚 出處：OWASP〈Web Application Firewall〉說明"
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
   "a": 0,
   "exp": "✅ (A) TCP connect scan 透過作業系統的 connect() 與目標埠建立連線，對開放的埠要走完 SYN → SYN/ACK → ACK 三向交握，之後還要結束連線。封包較多、較耗資源，也較容易留下連線紀錄，所以負擔較重。\n❌ (B) SYN 是 TCP 標頭中的旗標，SYN scan（半開放掃描）只能掃描 TCP 埠；UDP 沒有連線交握，要用 UDP scan。\n❌ (C) ICMP 屬於網路層的協定，沒有埠號，只能用來探測主機是否存活。UDP 掃描雖會參考目標回覆的 ICMP 埠無法到達訊息，但送出的探測封包是 UDP，並不是用 ICMP 做傳輸層掃描。\n❌ (D) PING 使用 ICMP Echo Request／Echo Reply，是網路層的連通性測試工具，不是傳輸層工具。\n📚 出處：《Nmap Network Scanning》（Gordon Lyon 著）Port Scanning Techniques and Algorithms 章"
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
   "a": 3,
   "exp": "✅ (D) 本題問錯誤者。SQL Injection 是攻擊者直接對網站的輸入欄位或參數送出惡意字串，利用的是伺服器端程式未妥善處理輸入的漏洞，不需要誘騙任何使用者，所以不必配合 Phishing。\n❌ (A) 敘述正確。冒充銀行、公司等可信來源寄發電子郵件，誘使收件人點連結或開附件，是 Phishing 最典型的管道。\n❌ (B) 敘述大致正確。反射型 XSS 的惡意腳本藏在連結中，通常要靠釣魚訊息引誘用戶點擊；儲存型 XSS 則是使用者瀏覽網頁就會觸發，不一定要釣魚，但題目說的是「通常」，仍不如 (D) 的「必須」明顯錯誤。\n❌ (C) 敘述正確。釣魚連結若搭配 XSS 或假冒網站，可竊得用戶的 cookie 或登入狀態，進而冒用身分、介入交易。\n📚 出處：OWASP〈Cross Site Scripting (XSS)〉與〈SQL Injection〉攻擊說明"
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
   "a": 2,
   "note": "⚠ 官方公布答案是 (C)，NTP 常被利用進行放大攻擊，這個敘述正確；但 (B)「攻擊者可偽造 TCP 來源 IP」同樣成立。\nTCP SYN Flood 的常見手法，就是送出大量來源 IP 為偽造的 SYN 封包，讓伺服器對假位址回覆 SYN/ACK 並一直等待，耗盡半開連線的資源。偽造來源後雖難以完成三向交握，但選項只說「可偽造」，並沒有說能建立連線。\n考生作答時仍選 (C)，因為 NTP 放大攻擊是最典型的考點；但不要因此記成 TCP 來源 IP 不能偽造。",
   "ref": [],
   "checked": "2027-01-01",
   "basis": "指引",
   "src": "https://www.rfc-editor.org/rfc/rfc4987"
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
   "a": 2,
   "exp": "✅ (C) 訊息的意思是：攻擊者可利用此漏洞，以目前使用者的權限執行任意程式碼。這類 Office 漏洞的典型利用方式，是誘使受害者用受影響的版本開啟特製文件；一旦開啟，攻擊者的程式碼就能執行，可能被植入後門或其他惡意程式。\n❌ (A) CVE 是公開漏洞的編號，描述的是軟體本身的弱點，不是一種病毒程式。\n❌ (B) 訊息只說可執行任意程式碼，並未提到加密檔案或勒贖；勒索軟體可能利用這種漏洞散布，但漏洞本身不是勒索程式。\n❌ (D) 惡意文件也可能經由隨身碟、內部網路分享等方式取得，離線開啟仍會觸發漏洞，不上網不等於沒有風險，根本做法是安裝安全性更新。\n📚 出處：Microsoft 安全性更新導覽 CVE-2019-1111；CVE Program 對 CVE 編號之說明"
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
   "a": 0,
   "exp": "✅ (A) IMSI 是存放在 SIM/USIM 中的國際行動用戶識別碼，由 MCC（國家碼）＋MNC（網路碼）＋MSIN（用戶識別號）組成。漫遊網路 N 從 MCC 與 MNC 就知道該用戶的家網路是誰，再向家網路取得認證資料來驗證用戶，所以至少要提供 IMSI。5G 將用戶永久識別碼稱為 SUPI，可採 IMSI 格式，並可加密成 SUCI 再傳送，概念相同。\n❌ (B) IMEI 是手機設備的識別碼，用來辨識「哪一支手機」，例如查核失竊設備；它不代表用戶身分，也看不出家網路。\n❌ (C) 手機號碼（MSISDN）是供撥號與路由使用的號碼，網路驗證用戶時不是以它作為識別依據。\n❌ (D) 認證時的必要識別資料是用戶識別碼，不需要三項同時提供。\n📚 出處：3GPP TS 23.003（Numbering, addressing and identification）；3GPP TS 33.401（EPS 安全架構）之用戶認證程序"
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
   "a": 3,
   "exp": "✅ (D) 本題問何者不是。SET 是保護線上信用卡付款訊息的安全協定，處理的是資料有沒有外洩、有沒有被竄改、交易各方是不是本人；「交易資料的合法性」指交易內容本身是否合法或有效，不是 SET 所列的安全需求，加密、簽章與憑證也無法判斷這件事。\n❌ (A) 屬於安全需求。付款資訊必須加密傳送，SET 並以雙重簽章搭配分開加密，讓商家看不到卡號、銀行看不到訂單內容。\n❌ (B) 屬於安全需求。SET 以訊息摘要與數位簽章，讓收方能查出訂單與付款資料在傳輸中是否被竄改。\n❌ (C) 屬於安全需求。SET 以數位憑證與數位簽章鑑別持卡人與商家的身分，防止冒用。\n📚 出處：《Cryptography and Network Security》（William Stallings 著）較早版次 Web Security 章之 Secure Electronic Transaction 一節"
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
   "a": 1,
   "exp": "✅ (B) ElGamal 每次加密都要另選一個隨機數 k，密文為 (C1, C2)＝(g^k mod p, M·y^k mod p)。即使明文與金鑰相同，k 不同，密文就不同，故 E1≠E2。教科書式 RSA 的密文為 C＝M^e mod n，沒有隨機成分，明文與金鑰相同則密文必相同，故 R1＝R2。\n❌ (A) 剛好相反：會隨機變化的是 ElGamal，固定不變的是基本 RSA。\n❌ (C) 忽略了 ElGamal 每次加密使用不同的隨機數 k，E1 與 E2 不會相同。\n❌ (D) 實務上 RSA 若搭配 OAEP 等隨機填補，相同明文也會得到不同密文；但題目比較的是 RSA 演算法本身，未提到隨機填補，因此仍應判斷 R1＝R2。\n📚 出處：《Cryptography and Network Security》（William Stallings 著）Public-Key Cryptography and RSA 章、Other Public-Key Cryptosystems 章之 ElGamal 一節"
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
   "a": 1,
   "exp": "✅ (B) 題目描述的是 Diffie-Hellman 金鑰交換：Alice 選私鑰 a、送出 g^a mod p，Bob 選私鑰 b、送出 g^b mod p。雙方分別計算 (g^b)^a mod p 與 (g^a)^b mod p，得到相同的 g^(ab) mod p。之後兩人用這把共同金鑰加密與解密，加解密同一把鑰匙，就是對稱式。\n❌ (A) 公鑰與私鑰只用在協商金鑰的階段；後續傳送訊息並不是用對方公鑰加密、再用私鑰解密，所以不是非對稱式。\n❌ (C) 雜湊是單向函數，無法還原明文，用於完整性檢查，不能當作加/解密方式。\n❌ (D) 密碼學上沒有「半對稱式」這種標準分類；先用公開金鑰技術協商、再用對稱金鑰加密的整體架構稱為混合式，但題目問的是協商之後的加解密方式。\n📚 出處：《Cryptography and Network Security》（William Stallings 著）Other Public-Key Cryptosystems 章之 Diffie-Hellman Key Exchange 一節"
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
   "a": 0,
   "exp": "✅ (A) 手機與基地台之間的存取層（AS）安全機制分成兩類金鑰：一類用於加密（ciphering），保護訊息的機密性；另一類用於完整性保護（integrity protection），由發送端以金鑰算出訊息鑑別碼附在訊息後，接收端重算比對，確認訊息未被竄改。題目已說一把金鑰負責加/解密，另一把就是完整性驗證。\n❌ (B) 防重送主要靠遞增的計數值（COUNT）納入安全運算，讓舊訊息重送時檢查不通過；這是完整性保護附帶的效果，不是另外為偵測重送而產生的金鑰。\n❌ (C) IPSec 是網路層的安全協定，在行動網路中多用於基地台與核心網路之間的傳輸，不是手機與基地台無線連線這把金鑰的任務。\n❌ (D) VPN 是在公眾網路上建立的私有通道，與存取層的無線連線安全無關。\n📚 出處：3GPP TS 33.401（EPS 安全架構）之存取層（AS）加密與完整性保護、金鑰階層相關章節"
  }
 ]
};
