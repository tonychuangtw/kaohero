/* 103 年第二次　獸醫藥理學（80 題）
   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */
window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};
window.APP_EXAM_PAPERS['vet-103-2-vet2'] = {
 "id": "vet-103-2-vet2",
 "cat": "medical",
 "exam": "vet",
 "stage": 1,
 "roc": 103,
 "nth": 2,
 "code": "103090",
 "subj": "vet2",
 "title": "103 年第二次　獸醫藥理學",
 "subjName": "獸醫藥理學",
 "src": "考選部考畢試題查詢平臺公開之試題與標準答案",
 "mins": 60,
 "qs": [
  {
   "n": 1,
   "pt": 1,
   "type": "single",
   "q": "一個pKa值為3.4之弱酸性藥物經口給予由胃（pH值1.4）吸收進入血液（pH值7.4）後，則於吸收達到穩定平衡時，胃內與血漿中藥物總濃度之比為：",
   "o": [
    "1比1",
    "1比0.01",
    "1比1000",
    "1.01比10001"
   ],
   "a": 3,
   "exp": "✅ (D) 弱酸的離子型／非離子型＝10^(pH−pKa)。平衡時兩側游離的非離子型濃度相等，若設為 1，胃內總濃度為 1＋0.01，血漿為 1＋10000，故比值為 1.01 比 10001。\n❌ (A) 只有能自由跨膜的非離子型濃度相等。\n❌ (B) 0.01 是胃內離子型與非離子型的比值。\n❌ (C) 血漿的 pH 比 pKa 高 4，離子型為非離子型的 10⁴ 倍。\n📚 出處：Henderson–Hasselbalch 方程式與弱酸的 pH 分配假說"
  },
  {
   "n": 2,
   "pt": 1,
   "type": "single",
   "q": "小腸為多數pKa＞3之弱酸性藥物及pKa＜7.8之弱鹼性藥物的主要吸收位置的原因為：",
   "o": [
    "具有廣大之黏膜面積",
    "腸道蠕動的速度快",
    "藥物不受腸道酵素之影響",
    "腸道上皮細胞孔隙較大"
   ],
   "a": 0,
   "exp": "✅ (A) 小腸的絨毛與微絨毛大幅增加吸收面積，即使藥物只有部分呈非離子型，整體吸收量仍可很大。\n❌ (B) 內容物通過太快會縮短藥物與黏膜接觸的時間。\n❌ (C) 某些藥物會受消化酵素或腸壁代謝酵素影響。\n❌ (D) 多數脂溶性藥物經上皮細胞膜擴散，吸收優勢來自表面積。\n📚 出處：口服藥物吸收與小腸黏膜表面積"
  },
  {
   "n": 3,
   "pt": 1,
   "type": "single",
   "q": "給予藥物後血漿濃度-時間曲線中所出現之二次性高峰（secondary peak），其最可能係由以下那一因素所造成？",
   "o": [
    "藥物濃度之重分布",
    "藥物之腸肝循環再吸收",
    "肝臟藥物代謝之飽和現象",
    "腎臟排除之再吸收現象"
   ],
   "a": 1,
   "exp": "✅ (B) 藥物經膽汁進入腸道後可再次被吸收。這一批藥物回到血液時，原已下降的血漿濃度可形成第二個高峰。\n❌ (A) 重分布是藥物在血液與組織間移動，通常改變濃度下降的斜率。\n❌ (C) 肝代謝飽和會使藥物清除變慢。\n❌ (D) 腎小管再吸收會降低腎排泄量，通常不形成獨立的第二峰。\n📚 出處：腸肝循環與血漿藥物濃度二次高峰"
  },
  {
   "n": 4,
   "pt": 1,
   "type": "single",
   "q": "以下那一公式可以使用以計算藥物之半衰期（t1/2）？",
   "o": [
    "CL*Cp",
    "0.693*Vd／CL",
    "Vmax／Km",
    "AUCoral／AUCiv"
   ],
   "a": 1,
   "exp": "✅ (B) 一階排除時，排除速率常數 k＝CL／Vd，因此 t½＝ln 2／k＝0.693×Vd／CL，單位為時間。\n❌ (A) CL×Cp 是單位時間內排除的藥量。\n❌ (C) Vmax／Km 是低濃度下酵素代謝的內在廓清率。\n❌ (D) 口服與靜脈給藥的 AUC 比值在劑量相同時代表絕對生體可用率。\n📚 出處：一階排除的半衰期、分布容積與廓清率"
  },
  {
   "n": 5,
   "pt": 1,
   "type": "single",
   "q": "單一次靜脈注射給藥後，由時間零至無限大時之曲線下面積，主由以下何者所決定？",
   "o": [
    "藥物分布容積",
    "藥物之半衰期",
    "給予藥物之劑量",
    "達高峰濃度所需時間"
   ],
   "a": 2,
   "exp": "✅ (C) 線性藥動學下，單次靜脈給藥的 AUC₀–∞＝劑量／廓清率。對同一藥物及固定廓清率而言，劑量加倍，總暴露量也加倍。\n❌ (A) 分布容積影響初始血漿濃度，無法單獨決定 AUC。\n❌ (B) 半衰期同時受分布容積及廓清率影響，單憑半衰期無法求出總暴露量。\n❌ (D) 達峰時間只表示何時出現最高濃度。\n📚 出處：靜脈給藥的濃度曲線下面積與全身廓清率"
  },
  {
   "n": 6,
   "pt": 1,
   "type": "single",
   "q": "以公式：藥物廓清率*穩定態血漿藥物濃度，所得到之結果為以下何種藥物參數？",
   "o": [
    "藥物之投藥速率",
    "藥物生體可利用率",
    "藥物之半衰期",
    "腎臟濾過速率"
   ],
   "a": 0,
   "exp": "✅ (A) 穩定態時，進入全身循環與排除的藥量速率相等。持續靜脈輸注時，投藥速率＝CL×Css，單位為藥量／時間。\n❌ (B) 生體可用率是給藥劑量進入全身循環的比例。\n❌ (C) 半衰期的單位是時間，計算時還需要分布容積。\n❌ (D) 腎絲球濾過速率的單位是體積／時間。\n📚 出處：穩定態藥物輸入與排除的質量平衡"
  },
  {
   "n": 7,
   "pt": 1,
   "type": "single",
   "q": "當心衰竭之狗投予強心劑之後，其評估標準定在心跳次數下降為每分鐘140次以下之動物數量，則其評估屬於下列那一型式之反應？",
   "o": [
    "biphasic dose-response",
    "graded dose-response",
    "quantal dose-response",
    "step dose-response"
   ],
   "a": 2,
   "exp": "✅ (C) 以每分鐘 140 次為門檻，每隻犬只記為「達標」或「未達標」，再統計達標隻數，屬全有全無反應。\n❌ (A) 雙相反應指不同劑量範圍可出現方向相反的效應。\n❌ (B) 分級反應會保留每隻犬心率下降多少的連續數值。\n❌ (D) 逐步提高劑量描述的是給藥方式，與按門檻統計隻數不同。\n📚 出處：分級與全有全無劑量反應"
  },
  {
   "n": 8,
   "pt": 1,
   "type": "single",
   "q": "肝臟對藥物的第二期生物轉換（phase II biotransformation）反應又稱為下列何種反應？",
   "o": [
    "氧化反應（oxidation）",
    "還原反應（reduction）",
    "接合反應（conjugation）",
    "水解反應（hydrolysis）"
   ],
   "a": 2,
   "exp": "✅ (C) 第二期反應把藥物或其代謝物與內生性分子接合，例如接上葡萄糖醛酸，通常會提高水溶性，利於排泄。\n❌ (A) 氧化屬第一期反應，例如羥基化。\n❌ (B) 還原屬第一期反應，例如硝基還原。\n❌ (D) 水解屬第一期反應，例如以水解酯鍵來暴露官能基。\n📚 出處：藥物生物轉換的第一期與第二期反應"
  },
  {
   "n": 9,
   "pt": 1,
   "type": "single",
   "q": "下列何者是動物體內最多數的受體類型？",
   "o": [
    "配位體驅動式離子通道型（ligand-gated ion channels）的受體",
    "改變GTP-接合蛋白（GTP-binding proteins）活性的受體",
    "激酶所連接的受體（kinase-linked receptors）",
    "細胞內的受體（intracellular receptors）"
   ],
   "a": 1,
   "exp": "✅ (B) 以受體家族的成員種類計，G 蛋白偶聯受體最多。配體結合後可促使 G 蛋白交換 GDP 與 GTP，啟動細胞訊息傳遞。\n❌ (A) 配體驅動式離子通道直接改變離子通透性，家族種類較少。\n❌ (C) 激酶連接受體以蛋白質磷酸化傳遞訊號，家族種類較少。\n❌ (D) 細胞內受體包括類固醇受體，種類少於 G 蛋白偶聯受體。\n📚 出處：藥物受體家族與 G 蛋白偶聯受體"
  },
  {
   "n": 10,
   "pt": 1,
   "type": "single",
   "q": "已知作用機制相同的藥物，藥物甲的半有效劑量（ED₅₀）是藥物乙的二倍，則甲、乙的效價（potency）何者較高？",
   "o": [
    "甲",
    "乙",
    "二者相同",
    "效價與ED₅₀無關"
   ],
   "a": 1,
   "exp": "✅ (B) 比較相同效應時，需要的劑量越小，效價越高。ED₅₀甲＝2×ED₅₀乙，因此乙達到比較基準只需甲的一半劑量。\n❌ (A) 甲需用較大的劑量，效價較低。\n❌ (C) 作用機制相同仍可有不同效價。\n❌ (D) ED₅₀ 正是比較效價的指標之一；最大效應則用來比較效能。\n📚 出處：劑量反應曲線、效價與最大效能"
  },
  {
   "n": 11,
   "pt": 1,
   "type": "single",
   "q": "下列何者是藥物治療指數（therapeutic index）的正確表示方法？",
   "o": [
    "ED₉₉／LD₁",
    "LD₁／ED₉₉",
    "ED₅₀／LD₅₀",
    "LD₅₀／ED₅₀"
   ],
   "a": 3,
   "exp": "✅ (D) 以動物致死性試驗表示時，治療指數＝半數致死劑量／半數有效劑量＝LD₅₀／ED₅₀。\n❌ (A) ED₉₉／LD₁ 把有效劑量放在分子，且使用兩端百分位。\n❌ (B) LD₁／ED₉₉ 是較嚴格的安全係數，考量少數個體已致死時能否使大多數個體有效。\n❌ (C) ED₅₀／LD₅₀ 是傳統治療指數的倒數。\n📚 出處：治療指數與安全係數的定義"
  },
  {
   "n": 12,
   "pt": 1,
   "type": "single",
   "q": "下列藥物，何者單獨使用時通常無法達成手術之麻醉效果？",
   "o": [
    "halothane",
    "isoflurane",
    "sevoflurane",
    "nitrous oxide"
   ],
   "a": 3,
   "exp": "✅ (D) 笑氣的麻醉效價低，在常壓下還需保留足夠的吸入氧氣，單用通常無法達到手術麻醉深度，因此多作為輔助藥。\n❌ (A) Halothane 的效價足以維持手術麻醉。\n❌ (B) Isoflurane 是可維持手術麻醉的揮發性麻醉劑。\n❌ (C) Sevoflurane 亦可達到手術麻醉深度，且麻醉深度調整較快。\n📚 出處：吸入麻醉劑的最低肺泡濃度與麻醉效價"
  },
  {
   "n": 13,
   "pt": 1,
   "type": "single",
   "q": "高劑量之atropine對心臟血管系統之主要影響為：",
   "o": [
    "心輸出量減少",
    "血壓下降",
    "抑制心肌收縮力",
    "心跳加快"
   ],
   "a": 3,
   "exp": "✅ (D) Atropine 阻斷竇房結的 M₂ 受體，減弱迷走神經對節律的抑制，足量時主要表現為心跳加快。\n❌ (A) 解除心搏過慢後心輸出量可上升，減少並非典型主效應。\n❌ (B) 多數血管缺乏明顯的副交感張力，血壓下降並非主要反應。\n❌ (C) 主要作用在心率與房室傳導，並無典型的直接心室收縮抑制作用。\n📚 出處：抗毒蕈鹼藥對竇房結及房室結的作用"
  },
  {
   "n": 14,
   "pt": 1,
   "type": "single",
   "q": "下列有關巴比妥酸鹽類之敘述，何者正確？",
   "o": [
    "酸化尿液可有效的促進巴比妥酸鹽類及其代謝產物的排出",
    "pentobarbital常用於小動物之剖腹產手術",
    "低劑量長效巴比妥酸鹽類即可鬆弛胸及腹部肌肉",
    "超短效巴比妥酸鹽類作用期短主要是因重分布"
   ],
   "a": 3,
   "exp": "✅ (D) 單次注射超短效巴比妥酸鹽後，藥物先進入腦，再重分布至肌肉等組織；腦中濃度迅速下降，動物便可甦醒。\n❌ (A) 巴比妥酸鹽為弱酸，鹼化尿液才有利於如 phenobarbital 等藥物以離子型排出。\n❌ (B) Pentobarbital 可通過胎盤並抑制新生動物呼吸，不宜列為剖腹產常用藥。\n❌ (C) 低劑量長效藥主要產生鎮靜，肌肉鬆弛不足。\n📚 出處：巴比妥酸鹽的重分布、胎盤轉移與尿液離子捕捉"
  },
  {
   "n": 15,
   "pt": 1,
   "type": "single",
   "q": "下列何者屬於植物鹼（alkaloids）？",
   "o": [
    "methadone",
    "morphine",
    "xylazine",
    "naloxone"
   ],
   "a": 1,
   "exp": "✅ (B) Morphine（嗎啡）是罌粟生成的天然含氮鹼性成分，屬鴉片生物鹼。\n❌ (A) Methadone 是合成的類鴉片受體致效劑。\n❌ (C) Xylazine 是合成的 α₂ 腎上腺素受體致效劑，用於鎮靜。\n❌ (D) Naloxone 是半合成的類鴉片受體拮抗劑，與天然嗎啡來源有別。\n📚 出處：天然鴉片生物鹼與合成、半合成類鴉片藥的分類"
  },
  {
   "n": 16,
   "pt": 1,
   "type": "single",
   "q": "鋼瓶的顏色（美規）常為辨識瓶內氣體的重要依據之一，請問於下列配對中，何者錯誤？",
   "o": [
    "oxygen－綠色",
    "nitrous oxide－白色",
    "carbon dioxide－灰色",
    "helium－棕色"
   ],
   "a": 1,
   "exp": "✅ (B) 依美國醫療氣體瓶肩色碼，氧化亞氮（笑氣）為藍色，配成白色有誤。\n❌ (A) 美國以綠色標示氧氣，配對正確。\n❌ (C) 美國以灰色標示二氧化碳，配對正確。\n❌ (D) 美國以棕色標示氦氣，配對正確。實際辨認瓶內氣體仍應核對標籤。\n📚 出處：美國 21 CFR § 201.328(c) 醫療氣體色碼。[FDA 色碼表](https://www.fda.gov/media/102638/download)"
  },
  {
   "n": 17,
   "pt": 1,
   "type": "single",
   "q": "下列何藥品因麻醉劑量與半致死劑量接近，而非良好的注射性麻醉劑？",
   "o": [
    "pentobarbital",
    "propofol",
    "etomidate",
    "chloral hydrate"
   ],
   "a": 3,
   "exp": "✅ (D) Chloral hydrate（水合氯醛）的麻醉劑量接近致死劑量，從足夠麻醉到嚴重呼吸循環抑制的安全範圍很窄。\n❌ (A) Pentobarbital 雖可抑制呼吸，仍曾用作注射麻醉劑。\n❌ (B) Propofol 起效快，可依反應調整，是常用的注射誘導藥。\n❌ (C) Etomidate 對循環的抑制較輕，可用於麻醉誘導。\n📚 出處：注射麻醉劑的安全範圍與水合氯醛藥理"
  },
  {
   "n": 18,
   "pt": 1,
   "type": "single",
   "q": "下列抗心律不整藥，何者對心臟傳導性變化不大，能減少動作電位的時程 ，但 QRS 波和QT 間隔卻不變？",
   "o": [
    "quinidine",
    "atenolol",
    "lidocaine",
    "amiodarone"
   ],
   "a": 2,
   "exp": "✅ (C) Lidocaine 屬第 IB 類鈉通道阻斷劑，可縮短心室或浦肯野纖維的動作電位；治療濃度下對正常傳導影響小，QRS、QT 通常無明顯改變。\n❌ (A) Quinidine 屬第 IA 類，可使 QRS 增寬、QT 延長。\n❌ (B) Atenolol 主要減慢房室結傳導，可延長 PR 間隔。\n❌ (D) Amiodarone 的典型作用包括延長再極化及 QT 間隔。\n📚 出處：Vaughan Williams 抗心律不整藥分類與心電圖效應"
  },
  {
   "n": 19,
   "pt": 1,
   "type": "single",
   "q": "Aspirin能抑制血小板凝集的作用機制是：",
   "o": [
    "抑制platelet activating factor的合成",
    "抑制prostacyclin的釋出",
    "抑制thromboxane A₂的合成",
    "抑制leukotriene的產生"
   ],
   "a": 2,
   "exp": "✅ (C) Aspirin 不可逆地乙醯化血小板 COX-1，使血栓素 A₂ 合成減少，因而減弱血小板的活化與聚集。\n❌ (A) 血小板活化因子有不同的合成途徑。\n❌ (B) 前列環素本身抑制血小板聚集，減少它無法解釋此抗凝集效果。\n❌ (D) 白三烯由脂氧合酶途徑生成，並非此效應的主要標的。\n📚 出處：血小板 COX-1、血栓素 A₂ 與 aspirin 的抗血小板作用"
  },
  {
   "n": 20,
   "pt": 1,
   "type": "single",
   "q": "下列有關recombinant tissue plasminogen activator的敘述中，何者錯誤？",
   "o": [
    "可用於治療心肌梗塞",
    "對於循環血液中的plasminogen親和性特別高",
    "能使已與fibrin結合之plasminogen活化",
    "能分解fibrin使thrombus溶解"
   ],
   "a": 1,
   "exp": "✅ (B) 重組組織型纖溶酶原活化劑（rt-PA）的作用受纖維蛋白增強；血栓上結合的纖溶酶原較易被活化，游離型並無題述的優勢。\n❌ (A) 在符合條件的急性心肌梗塞，可利用其溶栓作用恢復血流。\n❌ (C) rt-PA 可將與纖維蛋白結合的纖溶酶原轉為纖溶酶。\n❌ (D) 纖維蛋白最終會被分解，使血栓溶解；直接執行分解的是纖溶酶。\n📚 出處：組織型纖溶酶原活化劑與纖維蛋白選擇性溶栓"
  },
  {
   "n": 21,
   "pt": 1,
   "type": "single",
   "q": "可用於減輕犬隻草酸鈣性膀胱結石症狀的利尿劑是：",
   "o": [
    "triamterene",
    "furosemide",
    "hydrochlorothiazide",
    "spironolactone"
   ],
   "a": 2,
   "exp": "✅ (C) Hydrochlorothiazide 可降低尿鈣排出，減少尿中草酸鈣過飽和，適用於部分高尿鈣、反覆結石的犬；作用重點是降低再形成的風險。\n❌ (A) Triamterene 阻斷集尿管鈉通道，主要作用為保鉀。\n❌ (B) Furosemide 增加尿鈣排出，方向與治療目標相反。\n❌ (D) Spironolactone 拮抗醛固酮，主要用途並非降低尿鈣。\n📚 出處：噻嗪類利尿劑與犬草酸鈣尿石的復發預防"
  },
  {
   "n": 22,
   "pt": 1,
   "type": "single",
   "q": "下列何者的作用機制為抑制血小板thromboxane A₂合成？",
   "o": [
    "sulfinpyrazone",
    "aspirin",
    "clopidogrel",
    "dipyrimadole"
   ],
   "a": 1,
   "exp": "✅ (B) Aspirin 以不可逆的乙醯化作用抑制血小板環氧合酶（COX-1），使 arachidonic acid 無法轉成 thromboxane A₂；血小板沒有細胞核、不能再合成新酵素，因此單次低劑量即可壓制該批血小板終其壽命的 TXA₂ 生成，這正是其抗血小板機轉。\n❌ (A) Sulfinpyrazone 主要是促尿酸排泄藥，劑量足夠時雖也能可逆地競爭抑制血小板環氧合酶而減少 TXA₂，但作用短暫、並非其代表性機轉；題目問的是以抑制 TXA₂ 合成為作用機制的藥，仍以 aspirin 最適當。\n❌ (C) Clopidogrel 是阻斷血小板上的 ADP（P2Y₁₂）受體，與 TXA₂ 的合成無關。\n❌ (D) Dipyridamole 抑制磷酸二酯酶並阻斷腺苷再攝取，使血小板內 cAMP 上升，作用點不在環氧合酶。\n📚 出處：《Goodman & Gilman 治療學的藥理學基礎》〈血液凝固、抗血栓與抗血小板藥物〉"
  },
  {
   "n": 23,
   "pt": 1,
   "type": "single",
   "q": "下列何者能與aldosterone拮抗？",
   "o": [
    "furosemide",
    "mannitol",
    "spironolactone",
    "chlorothiazide"
   ],
   "a": 2,
   "exp": "✅ (C) Spironolactone 競爭性阻斷醛固酮受體，使遠端腎元減少鈉再吸收與鉀排泄，產生保鉀利尿作用。\n❌ (A) Furosemide 抑制亨利氏環粗上行支的鈉鉀氯共同運輸。\n❌ (B) Mannitol 藉腎小管液的滲透作用保留水分。\n❌ (D) Chlorothiazide 抑制遠曲小管的鈉氯共同運輸。\n📚 出處：利尿劑的腎元作用部位與醛固酮受體拮抗"
  },
  {
   "n": 24,
   "pt": 1,
   "type": "single",
   "q": "Digitalis中毒時，下列敘述何者錯誤？",
   "o": [
    "心肌細胞內鉀含量減少",
    "有心室心律不整的症狀發生",
    "房室節（AV node）傳導減慢",
    "給予thiazide利尿劑可減少毒性"
   ],
   "a": 3,
   "exp": "✅ (D) Thiazide 可增加尿鉀流失。低血鉀會增強毛地黃對鈉鉀幫浦的抑制，反而提高心律不整風險。\n❌ (A) 鈉鉀幫浦受抑制後，進入心肌細胞的鉀減少，細胞內鉀含量可下降。\n❌ (B) 細胞內鈣過多可引發延遲後去極化及心室心律不整。\n❌ (C) 毛地黃可增強迷走神經作用，使房室節傳導減慢。\n📚 出處：毛地黃中毒的離子變化、房室傳導與低血鉀交互作用"
  },
  {
   "n": 25,
   "pt": 1,
   "type": "single",
   "q": "下列何者是胃腸促動劑cisapride引起藥理作用的受體？",
   "o": [
    "H₁",
    "H₂",
    "5-HT₄",
    "M₂"
   ],
   "a": 2,
   "exp": "✅ (C) Cisapride 活化腸神經叢的 5-HT₄ 受體，促進乙醯膽鹼釋放，增強協調性的胃腸推進運動。\n❌ (A) H₁ 受體主要參與過敏反應及前庭訊息傳遞。\n❌ (B) 胃壁細胞的 H₂ 受體主要調節胃酸分泌。\n❌ (D) M₂ 是毒蕈鹼受體；cisapride 促進乙醯膽鹼釋放的直接標的是 5-HT₄。\n📚 出處：腸神經叢 5-HT₄ 受體與促胃腸蠕動藥"
  },
  {
   "n": 26,
   "pt": 1,
   "type": "single",
   "q": "下列何者對多巴胺（dopamine）和血清素（serotonin）受體皆有作用？",
   "o": [
    "cisapride",
    "droperidol",
    "metoclopramide",
    "ondansetron"
   ],
   "a": 2,
   "exp": "✅ (C) Metoclopramide 同時具有多巴胺 D₂ 受體拮抗（作用於化學接受器觸發區而止吐）與血清素受體作用（促進上消化道蠕動的 5-HT₄ 激動，高劑量並拮抗 5-HT₃），是本題唯一對多巴胺與血清素受體皆有作用的藥。\n❌ (A) Cisapride 屬促動藥，作用在 5-HT₄ 受體以促進腸神經叢釋放乙醯膽鹼，沒有臨床意義的多巴胺受體作用。\n❌ (B) Droperidol 是 butyrophenone 類，以阻斷 D₂ 受體產生鎮靜與止吐；雖有文獻報告它在高濃度可影響其他受體，但教科書所列機轉不含血清素受體，不如 C 明確。\n❌ (D) Ondansetron 是選擇性 5-HT₃ 受體拮抗劑，正因為不阻斷 D₂，才沒有錐體外症狀的副作用。\n📚 出處：《Plumb's 獸醫藥物手冊》metoclopramide 藥品專論（藥理作用一節）"
  },
  {
   "n": 27,
   "pt": 1,
   "type": "single",
   "q": "蘆薈所含anthraquinone成分的作用屬於下列那一類？",
   "o": [
    "潤滑性（emollient）瀉藥",
    "刺激性（irritant）瀉藥",
    "容積性（bulk）排便劑",
    "高滲透壓性（hyperosmotic）瀉藥"
   ],
   "a": 1,
   "exp": "✅ (B) 蘆薈乳汁中的蒽醌類衍生物經腸菌轉化後，可刺激結腸蠕動並增加腸腔液體，屬刺激性瀉藥。\n❌ (A) 潤滑性瀉藥以油性物質降低糞便通過時的摩擦。\n❌ (C) 容積性排便劑靠纖維吸水膨脹，增加糞便體積。\n❌ (D) 高滲透壓性瀉藥靠難吸收的溶質把水留在腸腔。\n📚 出處：瀉藥作用機制與蒽醌配糖體"
  },
  {
   "n": 28,
   "pt": 1,
   "type": "single",
   "q": "下列何者必須在酸性（如胃液）的環境下才能發揮作用？",
   "o": [
    "cimetidine",
    "cisapride",
    "misoprostol",
    "sucralfate"
   ],
   "a": 3,
   "exp": "✅ (D) Sucralfate 在胃酸中形成黏稠的保護物，與潰瘍表面暴露的蛋白質結合，使受損組織少受胃酸與胃蛋白酶侵蝕。\n❌ (A) Cimetidine 阻斷壁細胞 H₂ 受體以抑制胃酸分泌。\n❌ (B) Cisapride 藉腸神經的 5-HT₄ 受體促進蠕動。\n❌ (C) Misoprostol 是前列腺素類似物，經受體產生黏膜保護作用。\n📚 出處：胃黏膜保護劑 sucralfate 的酸性環境活化"
  },
  {
   "n": 29,
   "pt": 1,
   "type": "single",
   "q": "下列何者常和kaolin合併使用，以治療下痢？",
   "o": [
    "pectin",
    "penicillin G",
    "prednisolone",
    "promethazine"
   ],
   "a": 0,
   "exp": "✅ (A) 果膠（pectin）吸水形成凝膠，是傳統高嶺土（kaolin）止瀉製劑的搭配成分，可改善稀便的形態。\n❌ (B) Penicillin G 是抗菌藥，用途取決於是否有感受性細菌感染。\n❌ (C) Prednisolone 是糖皮質素，用於特定發炎或免疫性疾病。\n❌ (D) Promethazine 是 H₁ 抗組織胺藥，非此傳統製劑的搭配成分。\n📚 出處：傳統高嶺土－果膠止瀉製劑"
  },
  {
   "n": 30,
   "pt": 1,
   "type": "single",
   "q": "下列何者是動物體合成DNA所必須的維他命？",
   "o": [
    "維他命B₁和C",
    "維他命B₆和D",
    "維他命D和葉酸",
    "維他命B₁₂和葉酸"
   ],
   "a": 3,
   "exp": "✅ (D) 葉酸提供合成嘌呤與胸苷酸所需的一碳單位；維他命 B₁₂ 協助再生可利用的四氫葉酸，缺乏任一者都會妨礙 DNA 合成。\n❌ (A) B₁ 參與能量代謝，C 參與膠原蛋白羥化。\n❌ (B) B₆ 參與胺基酸代謝，D 主要調節鈣磷。\n❌ (C) 葉酸符合，但維他命 D 無法取代 B₁₂ 在葉酸循環中的作用。\n📚 出處：葉酸、維他命 B₁₂ 與核苷酸的一碳代謝"
  },
  {
   "n": 31,
   "pt": 1,
   "type": "single",
   "q": "患犬長期經口投予抗生素，最有可能導致缺乏下列何種維他命？",
   "o": [
    "維他命A",
    "維他命D",
    "維他命E",
    "維他命K"
   ],
   "a": 3,
   "exp": "✅ (D) 腸道細菌可合成維他命 K₂。長期口服廣效抗生素可能減少其供應，飲食攝取不足時尤其容易出現缺乏。\n❌ (A) 維他命 A 主要來自飲食，並可儲存於肝臟。\n❌ (B) 犬主要從飲食取得維他命 D，腸菌並非主要來源。\n❌ (C) 維他命 E 是由食物提供的脂溶性抗氧化物。\n📚 出處：腸道菌合成維他命 K₂ 與抗生素相關缺乏"
  },
  {
   "n": 32,
   "pt": 1,
   "type": "single",
   "q": "在肝臟中被代謝為3-methylxanthine與caffeine的氣管擴張藥是：",
   "o": [
    "albuterol",
    "theophylline",
    "terbutaline",
    "ipratropium"
   ],
   "a": 1,
   "exp": "✅ (B) Theophylline（茶鹼）是二甲基黃嘌呤。肝臟去甲基化可形成 3-methylxanthine，另一路徑加上甲基可形成 caffeine；各路徑比例隨物種與年齡而異。\n❌ (A) Albuterol 是短效 β₂ 受體致效劑。\n❌ (C) Terbutaline 也藉 β₂ 受體舒張支氣管，結構不屬黃嘌呤類。\n❌ (D) Ipratropium 是抗毒蕈鹼藥，無此黃嘌呤代謝途徑。\n📚 出處：茶鹼的肝臟代謝與活性代謝物。[茶鹼仿單](https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=32b9780f-c46f-4e0f-9641-2cab60600e6e&type=display)"
  },
  {
   "n": 33,
   "pt": 1,
   "type": "single",
   "q": "下列何者具有血管擴張作用，可用於降低犬肺因性高血壓所引起的呼吸道疾病？",
   "o": [
    "sildenafil",
    "sucralfate",
    "cromolyn",
    "diphenhydramine"
   ],
   "a": 0,
   "exp": "✅ (A) Sildenafil 抑制磷酸二酯酶第 5 型（PDE5），減少 cGMP 分解，使肺血管平滑肌鬆弛，可降低部分肺高血壓犬的肺血管阻力。\n❌ (B) Sucralfate 在胃腸潰瘍表面形成保護層。\n❌ (C) Cromolyn 穩定肥大細胞，減少發炎介質釋放。\n❌ (D) Diphenhydramine 阻斷 H₁ 受體，主要用於過敏反應。\n📚 出處：犬肺高血壓與 PDE5 抑制劑"
  },
  {
   "n": 34,
   "pt": 1,
   "type": "single",
   "q": "Zafirlukast主要拮抗下列何者，用於治療炎症呼吸道疾病？",
   "o": [
    "leukotrienes",
    "N-acetylcysteine",
    "cyclooxygenase",
    "serotonin"
   ],
   "a": 0,
   "exp": "✅ (A) Zafirlukast 阻斷半胱胺醯白三烯受體 CysLT₁，可減少白三烯引起的支氣管收縮、黏液分泌及水腫。\n❌ (B) N-acetylcysteine 是可降低痰液黏稠度的藥物。\n❌ (C) Cyclooxygenase 是合成前列腺素的酵素，為多種非類固醇抗發炎藥的標的。\n❌ (D) Serotonin 經 5-HT 受體作用，與白三烯受體不同。\n📚 出處：呼吸道發炎介質與白三烯受體拮抗劑"
  },
  {
   "n": 35,
   "pt": 1,
   "type": "single",
   "q": "下列何者是類鴉片的衍生物，雖沒有類鴉片受體的致效活性，但可以作為止咳劑？",
   "o": [
    "dextromethorphan",
    "hydromorphone",
    "ipratropium",
    "codeine"
   ],
   "a": 0,
   "exp": "✅ (A) Dextromethorphan（右美沙芬）是嗎啡喃衍生物，可抑制中樞咳嗽反射，通常劑量下缺乏典型 μ 類鴉片受體致效與鎮痛作用。\n❌ (B) Hydromorphone 是具有明顯鎮痛作用的 μ 受體致效劑。\n❌ (C) Ipratropium 藉阻斷毒蕈鹼受體舒張支氣管。\n❌ (D) Codeine 可鎮咳，但具有類鴉片受體致效作用。\n📚 出處：中樞性鎮咳藥與傳統類鴉片受體活性"
  },
  {
   "n": 36,
   "pt": 1,
   "type": "single",
   "q": "下列何種藥物是由乳薊草（milk thistle）所萃取的一種活性物質，能清除自由基而有益於肝病的治療？",
   "o": [
    "colchicine",
    "silymarin",
    "metronidazole",
    "ursodiol"
   ],
   "a": 1,
   "exp": "✅ (B) Silymarin（水飛薊素）是乳薊果實萃取的黃酮木脂素混合物，含 silybin 等成分，具清除自由基及抗氧化作用。\n❌ (A) Colchicine 是秋水仙鹼，可干擾微管聚合。\n❌ (C) Metronidazole 是抗厭氧菌及部分原蟲的藥物。\n❌ (D) Ursodiol 是熊去氧膽酸，屬膽汁酸類藥物。\n📚 出處：肝臟保護藥與乳薊黃酮木脂素"
  },
  {
   "n": 37,
   "pt": 1,
   "type": "single",
   "q": "當羊缺乏下列何種物質時，會引起運動失調或搖擺病，有脊髓脫鞘作用及小腦壞死的症狀？",
   "o": [
    "copper",
    "zinc",
    "selenium",
    "glutamine"
   ],
   "a": 0,
   "exp": "✅ (A) 母羊缺銅可使羔羊中樞神經髓鞘形成不良或受損，出現後肢無力、步態搖擺及運動失調，稱為搖擺病。\n❌ (B) 缺鋅常見皮膚角化異常與生長遲緩。\n❌ (C) 缺硒常與營養性肌病（白肌病）相關，主要損害骨骼肌或心肌。\n❌ (D) 麩醯胺酸是胺基酸，與羔羊缺銅性神經病變無此典型關聯。\n📚 出處：羔羊缺銅性搖擺病與地方性運動失調"
  },
  {
   "n": 38,
   "pt": 1,
   "type": "single",
   "q": "下列何種藥物無法用以治療組織胺所引起之鼻炎？",
   "o": [
    "terbutaline",
    "hydroxyzine",
    "chlorpheniramine",
    "dimenhydrinate"
   ],
   "a": 0,
   "exp": "✅ (A) Terbutaline 活化 β₂ 受體，主要舒張支氣管平滑肌，無法阻斷造成過敏性鼻炎症狀的 H₁ 受體。\n❌ (B) Hydroxyzine 為第一代 H₁ 抗組織胺藥，可減輕組織胺效應。\n❌ (C) Chlorpheniramine 阻斷 H₁ 受體，可減輕噴嚏及鼻分泌。\n❌ (D) Dimenhydrinate 雖常用於暈動症，其成分仍具有 H₁ 阻斷作用。\n📚 出處：H₁ 抗組織胺藥與 β₂ 支氣管擴張劑的作用差別"
  },
  {
   "n": 39,
   "pt": 1,
   "type": "single",
   "q": "下列何種藥物較少有便秘的副作用？",
   "o": [
    "aluminum hydroxide",
    "calcium carbonate",
    "magnesium hydroxide",
    "bismuth subcarbonate"
   ],
   "a": 2,
   "exp": "✅ (C) Magnesium hydroxide 的鎂鹽吸收有限，會使水分留在腸腔，常見軟便或下痢，因此較少造成便秘。\n❌ (A) Aluminum hydroxide 等鋁鹽制酸劑常使排便減少。\n❌ (B) Calcium carbonate 可使糞便變硬，造成便秘。\n❌ (D) Bismuth subcarbonate 具收斂作用，也可能造成便秘。\n📚 出處：鋁鹽、鈣鹽、鎂鹽與鉍鹽的腸道副作用"
  },
  {
   "n": 40,
   "pt": 1,
   "type": "single",
   "q": "下列何種維他命為抗壞血病因子？",
   "o": [
    "thiamine",
    "riboflavin",
    "ascorbic acid",
    "pyridoxine"
   ],
   "a": 2,
   "exp": "✅ (C) Ascorbic acid 即維他命 C（抗壞血酸），參與膠原蛋白的羥化。缺乏會使微血管脆弱、傷口癒合不良，引起壞血病。\n❌ (A) Thiamine 是維他命 B₁，參與醣類能量代謝。\n❌ (B) Riboflavin 是維他命 B₂，為輔酶 FAD 與 FMN 的成分。\n❌ (D) Pyridoxine 是維他命 B₆ 的一種形式，參與胺基酸代謝。\n📚 出處：維他命 C、膠原蛋白合成與壞血病"
  },
  {
   "n": 41,
   "pt": 1,
   "type": "single",
   "q": "下列何者的抗雄性激素作用最強？",
   "o": [
    "cimetidine",
    "ranitidine",
    "nizatidine",
    "famotidine"
   ],
   "a": 0,
   "exp": "✅ (A) 四者同為 H₂ 受體拮抗劑，以 cimetidine 的抗雄性激素作用最明顯，可干擾雄性激素與其受體結合。\n❌ (B) Ranitidine 的抗雄性激素作用遠弱於 cimetidine。\n❌ (C) Nizatidine 的主要效果是抑制胃酸，沒有同程度的抗雄性激素作用。\n❌ (D) Famotidine 雖有強效抑酸作用，抑酸強度不能用來推算抗雄性激素強度。\n📚 出處：H₂ 受體拮抗劑的內分泌副作用"
  },
  {
   "n": 42,
   "pt": 1,
   "type": "single",
   "q": "關於altrenogest之藥理作用，下列何者正確？",
   "o": [
    "增加經estrogens作用後之腺體的生長",
    "縮短發情週期之黃體期",
    "增加子宮肌層對oxytocin之敏感性，促進懷孕時子宮之收縮",
    "減少食慾及增加身體的活性"
   ],
   "a": 0,
   "exp": "✅ (A) Altrenogest 為合成黃體素。在雌激素已使子宮內膜增生後，黃體素可促進內膜腺體進一步發育與分泌。\n❌ (B) 給藥期間維持黃體素樣作用，可抑制發情，並無直接縮短黃體期的作用。\n❌ (C) 黃體素使懷孕子宮維持安定，降低子宮肌層對催產素的反應。\n❌ (D) 減少食慾及提高活動量並非其典型生殖藥理作用。\n📚 出處：合成黃體素對子宮內膜、子宮肌與發情的作用"
  },
  {
   "n": 43,
   "pt": 1,
   "type": "single",
   "q": "下列何者為作用最強之維他命D₃代謝產物，具有較快速之開始作用時間及較短之血漿半衰期？",
   "o": [
    "calcitriol",
    "dihydrotachysterol",
    "calcium gluconate",
    "calcium borogluconate"
   ],
   "a": 0,
   "exp": "✅ (A) Calcitriol 即 1,25-二羥維他命 D₃，是具高度活性的荷爾蒙型態，可直接活化維他命 D 受體，起效較快，血漿半衰期較短。\n❌ (B) Dihydrotachysterol 是合成維他命 D 類似物。\n❌ (C) Calcium gluconate 是葡萄糖酸鈣，作用是補充鈣離子。\n❌ (D) Calcium borogluconate 是補鈣製劑，並非維他命 D₃ 的代謝物。\n📚 出處：維他命 D₃ 的活化與 calcitriol 的鈣磷調節作用"
  },
  {
   "n": 44,
   "pt": 1,
   "type": "single",
   "q": "下列何者是H₁-抗組織胺最常見的副作用？",
   "o": [
    "咳嗽",
    "鎮靜作用",
    "抑制氧化酵素",
    "下痢"
   ],
   "a": 1,
   "exp": "✅ (B) 第一代 H₁ 抗組織胺藥容易通過血腦障壁，阻斷參與維持清醒的中樞 H₁ 受體，常引起嗜睡或鎮靜。\n❌ (A) 咳嗽並非 H₁ 阻斷的典型副作用。\n❌ (C) 抑制氧化酵素並非此類藥共同的主要不良作用。\n❌ (D) 部分第一代藥兼具抗膽鹼作用，較可能使腸蠕動減慢。\n📚 出處：第一代 H₁ 抗組織胺藥的中樞鎮靜作用"
  },
  {
   "n": 45,
   "pt": 1,
   "type": "single",
   "q": "關於ketanserin的敘述，下列何者錯誤？",
   "o": [
    "處理ergovaline引起的嚴重血管收縮",
    "具有β-腎上腺素性阻斷活性",
    "降低血壓",
    "降低青光眼的眼內壓"
   ],
   "a": 1,
   "exp": "✅ (B) Ketanserin 主要阻斷 5-HT₂A 受體，另具 α₁ 腎上腺素受體阻斷作用。選項把作用的受體寫成 β。\n❌ (A) Ergovaline 可透過血清素受體引起血管收縮，ketanserin 能拮抗這項作用。\n❌ (C) 降低周邊血管阻力可使血壓下降。\n❌ (D) 臨床研究曾觀察到眼壓降低，並伴隨房水流出能力增加。\n📚 出處：Ketanserin 的血管與眼壓效應。[血管研究](https://pubmed.ncbi.nlm.nih.gov/8371626/)；[眼壓研究](https://pubmed.ncbi.nlm.nih.gov/2065721/)"
  },
  {
   "n": 46,
   "pt": 1,
   "type": "single",
   "q": "下列何者可用於犬隻良性前列腺肥大（benign prostatic hypertrophy）的治療？",
   "o": [
    "finasteride",
    "stanozolol",
    "altrenogest",
    "amitraz"
   ],
   "a": 0,
   "exp": "✅ (A) Finasteride 抑制 5α 還原酶，減少睪固酮轉成二氫睪固酮（DHT），可減輕雄性激素對前列腺的刺激，使肥大的腺體縮小。\n❌ (B) Stanozolol 是合成代謝類固醇，無此降低 DHT 的作用。\n❌ (C) Altrenogest 是主要用於調控發情的合成黃體素。\n❌ (D) Amitraz 是用於防治蟎、蜱等外寄生蟲的藥物。\n📚 出處：犬良性前列腺肥大、二氫睪固酮與 5α 還原酶抑制劑"
  },
  {
   "n": 47,
   "pt": 1,
   "type": "single",
   "q": "下列對自泌素（autacoids）的敘述，何者正確？",
   "o": [
    "組織胺（histamine）屬多胜肽類（polypeptides）",
    "血清素（serotonin）屬於脂質衍生類（lipid-derivatives）",
    "高血壓素（angiotensin）屬生物胺類（biogenic amines）",
    "前列腺素（prostaglandins）屬於脂質衍生類（lipid-derivatives）"
   ],
   "a": 3,
   "exp": "✅ (D) 前列腺素由細胞膜磷脂釋出的花生四烯酸經環氧合酶途徑生成，屬脂質衍生的類二十烷酸。\n❌ (A) 組織胺由組胺酸脫羧而成，屬生物胺。\n❌ (B) 血清素由色胺酸衍生，也屬生物胺。\n❌ (C) 血管張力素是胜肽，例如血管張力素 II 由八個胺基酸組成。\n📚 出處：自泌素的化學分類與前列腺素生合成"
  },
  {
   "n": 48,
   "pt": 1,
   "type": "single",
   "q": "下列何者常被用於治療牛卵巢囊腫併發之慕雄狂？",
   "o": [
    "STH",
    "TSH",
    "LH",
    "ADH"
   ],
   "a": 2,
   "exp": "✅ (C) 濾泡囊腫可使母牛持續表現發情。LH 樣作用可促使濾泡組織黃體化；臨床也可用 GnRH 誘發內源性 LH 釋放。\n❌ (A) STH 是生長激素，主要調節生長及代謝。\n❌ (B) TSH 刺激甲狀腺製造與分泌甲狀腺素。\n❌ (D) ADH 是抗利尿激素，主要調節腎臟對水的再吸收。\n📚 出處：牛濾泡囊腫、慕雄狂與促黃體素作用"
  },
  {
   "n": 49,
   "pt": 1,
   "type": "single",
   "q": "Glucocorticoids的臨床應用中，何者的建議劑量最大？",
   "o": [
    "抗炎症反應",
    "免疫抑制",
    "抗過敏",
    "荷爾蒙補充療法"
   ],
   "a": 1,
   "exp": "✅ (B) 比較同一種糖皮質素的典型用途，免疫抑制需要較高劑量，才能充分降低淋巴球活性及免疫介質生成。\n❌ (A) 控制一般炎症常使用低於免疫抑制的劑量。\n❌ (C) 一般抗過敏用途以降低炎症介質與組織反應為目標，通常採抗炎劑量。\n❌ (D) 荷爾蒙補充旨在取代生理分泌量，通常所需劑量最低。\n📚 出處：糖皮質素的生理替代、抗炎與免疫抑制劑量"
  },
  {
   "n": 50,
   "pt": 1,
   "type": "single",
   "q": "下列何者具有抑制細菌生合成葉酸的作用？",
   "o": [
    "salicylic acid",
    "sulbactam",
    "sulfadiazine",
    "sucralfate"
   ],
   "a": 2,
   "exp": "✅ (C) Sulfadiazine 是磺胺類，與對胺基苯甲酸（PABA）競爭二氫蝶酸合成酶，阻斷細菌合成葉酸的途徑。\n❌ (A) Salicylic acid 是水楊酸，沒有磺胺類的葉酸拮抗機制。\n❌ (B) Sulbactam 主要抑制 β-內醯胺酶，保護合用的抗菌藥。\n❌ (D) Sucralfate 是胃腸黏膜保護劑。\n📚 出處：磺胺類對細菌葉酸生合成的競爭性抑制"
  },
  {
   "n": 51,
   "pt": 1,
   "type": "single",
   "q": "下列何者具有殺病毒的效力？",
   "o": [
    "0.4%鹽酸",
    "5%四級銨鹽",
    "10%氫氧化鈉",
    "75%乙醇"
   ],
   "void": true,
   "a": 0
  },
  {
   "n": 52,
   "pt": 1,
   "type": "single",
   "q": "下列何者不適合用於治療厭氧菌感染？",
   "o": [
    "lincomycin",
    "metronidazole",
    "florfenicol",
    "ketoconazole"
   ],
   "a": 3,
   "exp": "✅ (D) Ketoconazole 抑制真菌合成麥角固醇，缺乏治療厭氧性細菌感染所需的抗菌活性。\n❌ (A) Lincomycin 抑制細菌蛋白質合成，對部分厭氧菌有效。\n❌ (B) Metronidazole 在感受性厭氧菌內經還原活化，可損傷其 DNA。\n❌ (C) Florfenicol 作用於細菌 50S 核糖體，抗菌範圍包括部分厭氧菌。\n📚 出處：厭氧菌抗菌譜與唑類抗真菌藥的標的"
  },
  {
   "n": 53,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是imipenem常見不良反應？",
   "o": [
    "下痢",
    "痙攣",
    "搔癢症",
    "聽力喪失"
   ],
   "a": 3,
   "exp": "✅ (D) Imipenem 的代表性不良反應包括腸胃道症狀、過敏與中樞神經毒性；聽力喪失較典型地見於具耳毒性的胺基糖苷類。\n❌ (A) 干擾腸道菌相後可出現下痢。\n❌ (B) 中樞神經毒性可表現為痙攣，腎功能不佳而藥物累積時風險增加。\n❌ (C) 搔癢、皮疹或蕁麻疹均是已報告的反應。\n📚 出處：Imipenem/cilastatin 的不良反應。[仿單第 6 節](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=46f54df9-5afe-430c-aa19-0d84c2044b0b)"
  },
  {
   "n": 54,
   "pt": 1,
   "type": "single",
   "q": "下列何者不是gentamicin常見之不良反應？",
   "o": [
    "神經肌肉阻斷（neuromuscular blockade）",
    "耳毒性（ototoxicity）",
    "蛋白尿（proteinuria）",
    "貧血（anemia）"
   ],
   "a": 3,
   "exp": "✅ (D) Gentamicin 的典型毒性集中於腎臟、內耳及神經肌肉接合處，貧血並非其特徵性不良反應。\n❌ (A) 血中濃度高或併用肌肉鬆弛劑時，神經肌肉阻斷風險會增加。\n❌ (B) 內耳感覺細胞受損可引起聽覺或前庭功能異常。\n❌ (C) 藥物累積於近端腎小管，可妨礙小分子蛋白再吸收而出現蛋白尿。\n📚 出處：胺基糖苷類的腎毒性、耳毒性與神經肌肉阻斷"
  },
  {
   "n": 55,
   "pt": 1,
   "type": "single",
   "q": "下列何者常添加於豬飼料中用於治療梭菌腸炎（clostridial enteritis）？",
   "o": [
    "bacitracin",
    "tiamulin",
    "vancomycin",
    "amprolium"
   ],
   "a": 0,
   "alt": [
    1
   ]
  },
  {
   "n": 56,
   "pt": 1,
   "type": "single",
   "q": "下列何者可用於治療立克次體的感染？",
   "o": [
    "cefazolin",
    "doxycycline",
    "gentamicin",
    "methicillin"
   ],
   "a": 1,
   "exp": "✅ (B) Doxycycline 可進入宿主細胞，作用於立克次體的 30S 核糖體，抑制蛋白質合成，適合治療這類細胞內病原感染。\n❌ (A) Cefazolin 是第一代頭孢子素，對立克次體缺乏可靠療效。\n❌ (C) Gentamicin 雖也作用於 30S，但不易在宿主細胞內達到有效濃度。\n❌ (D) Methicillin 是針對感受性葡萄球菌的青黴素類藥物。\n📚 出處：立克次體感染的四環黴素類治療與細胞內藥物分布"
  },
  {
   "n": 57,
   "pt": 1,
   "type": "single",
   "q": "Sulfasalazine在結腸處會受酵素分解生成5-aminosalicylic acid和：",
   "o": [
    "sulfathiazole",
    "sulfapyridine",
    "sulfamerazine",
    "sulfamethazine"
   ],
   "a": 1,
   "exp": "✅ (B) 結腸細菌的偶氮還原酶會切開 sulfasalazine 的偶氮鍵，釋出在腸黏膜局部抗炎的 5-aminosalicylic acid 及 sulfapyridine。\n❌ (A) Sulfathiazole 含噻唑環，並非此偶氮鍵連接的磺胺成分。\n❌ (C) Sulfamerazine 是另一種磺胺藥，不是此藥的裂解產物。\n❌ (D) Sulfamethazine 含二甲基嘧啶結構，與 sulfapyridine 不同。\n📚 出處：Sulfasalazine 在結腸的偶氮鍵還原與活化"
  },
  {
   "n": 58,
   "pt": 1,
   "type": "single",
   "q": "注射tilmicosin可能造成豬、羊致死的原因，主要為：",
   "o": [
    "抑制心肌收縮",
    "麻痺呼吸肌肉",
    "腎衰竭",
    "抑制中樞神經系統"
   ],
   "a": 0,
   "exp": "✅ (A) Tilmicosin 的主要毒性標的是心臟。負性肌力作用會削弱心肌收縮，即使代償性心跳加快，循環仍可能衰竭。\n❌ (B) 直接阻斷神經肌肉傳導而使呼吸肌麻痺，並非其主要致死機制。\n❌ (C) 急性腎衰竭無法解釋此藥特徵性的急性心血管毒性。\n❌ (D) 主要毒性來自心肌功能受損，非中樞鎮靜作用。\n📚 出處：Tilmicosin 的心血管毒性與負性肌力作用。[獸藥產品特性摘要](https://www.vmd.defra.gov.uk/productinformationdatabase/files/SPC_Documents/SPC_293509.PDF)"
  },
  {
   "n": 59,
   "pt": 1,
   "type": "single",
   "q": "下列有關amphotericin B的敘述，何者錯誤？",
   "o": [
    "是一種殺肝蛭藥",
    "胃腸道不吸收",
    "常以5%葡萄糖液稀釋使用",
    "是一種polyene macrolide"
   ],
   "a": 0,
   "exp": "✅ (A) Amphotericin B 與真菌細胞膜的麥角固醇結合，破壞膜的通透性；將它歸為殺肝蛭藥有誤。\n❌ (B) 一般口服時幾乎不經胃腸吸收，因此無法靠口服達到全身治療濃度。\n❌ (C) 傳統去氧膽酸鹽注射製劑重配後，常以 5% 葡萄糖液稀釋。\n❌ (D) 它的結構確實屬多烯大環內酯類。\n📚 出處：多烯類抗真菌藥的作用標的、吸收與製劑"
  },
  {
   "n": 60,
   "pt": 1,
   "type": "single",
   "q": "下列關於唑類（azoles）藥物的敘述，何者錯誤？",
   "o": [
    "可治療犬和貓之腎上腺皮質機能亢進症",
    "抑制麥角固醇在黴菌細胞膜上的合成",
    "在食物促進膽汁分泌情況下，經口投予吸收良好",
    "分布窄，存在脂肪組織中，故高量分布於腦組織"
   ],
   "a": 3,
   "exp": "✅ (D) 這項敘述錯誤。唑類（如 ketoconazole、itraconazole）屬親脂性藥物，組織分布其實相當廣泛，會蓄積於皮膚、脂肪等處；但因與血漿蛋白高度結合、不易通過血腦障壁，進入腦脊髓液與腦組織的量反而很低，中樞黴菌感染通常改用穿透性好的 fluconazole。「分布窄」又「高量分布於腦」本身即前後矛盾。\n❌ (A) Ketoconazole 會抑制腎上腺類固醇合成酵素，臨床上確實用於犬的腎上腺皮質機能亢進症，敘述沒錯。\n❌ (B) 唑類的共同機轉就是抑制 14α-去甲基酶，阻斷麥角固醇（ergosterol）合成而破壞黴菌細胞膜，敘述正確。\n❌ (C) Ketoconazole、itraconazole 膠囊需要胃酸與食物（含脂食物並促進膽汁分泌）才吸收良好，隨餐投予是標準建議，敘述正確。\n📚 出處：《Plumb's 獸醫藥物手冊》ketoconazole、itraconazole 藥品專論（藥動學與適應症）"
  },
  {
   "n": 61,
   "pt": 1,
   "type": "single",
   "q": "下列何者不屬於水產動物用藥品使用規範中之藥品？",
   "o": [
    "doxycycline",
    "enrofloxacin",
    "flumequine",
    "oxolinic acid"
   ],
   "a": 1,
   "exp": "✅ (B) 《動物用藥品使用準則》第 3 條以附件一規範水產動物用藥品。Enrofloxacin 未列於附件一指定品目。\n❌ (A) Doxycycline 以「脫氧羥四環黴素」列入品目。\n❌ (C) Flumequine 以「氟滅菌」列入品目。\n❌ (D) Oxolinic acid 以「歐索林酸」列入品目。\n📚 出處：[《動物用藥品使用準則》第 3 條及附件一〈水產動物用藥品使用規範〉](https://law.moa.gov.tw/LawContent.aspx?id=FL035443)"
  },
  {
   "n": 62,
   "pt": 1,
   "type": "single",
   "q": "下列何者在動物投予amoxicillin後，無法達到臨床有效的治療濃度？",
   "o": [
    "肺臟",
    "腎臟",
    "肝臟",
    "骨頭"
   ],
   "a": 3,
   "exp": "✅ (D) Amoxicillin 是親水性、脂溶性低的 β-內醯胺類，主要分布於細胞外液；骨骼血流少、基質緻密，藥物穿透不佳，骨中濃度通常只有血中的一小部分，不易達到有效治療濃度，因此骨髓炎多改用骨穿透較好的藥物並配合外科清創。\n❌ (A) 肺臟血流豐富，amoxicillin 在支氣管與肺組織可達有效濃度，是犬貓呼吸道感染常用藥。\n❌ (B) 腎臟是 amoxicillin 主要排除途徑，腎組織與尿中濃度都很高，常用於泌尿道感染。\n❌ (C) 肝膽系統亦可達相當濃度（部分經膽汁排泄），可用於感受性細菌引起的肝膽感染。\n📚 出處：《Veterinary Pharmacology and Therapeutics》（Riviere & Papich）〈β-內醯胺類抗生素〉之組織分布"
  },
  {
   "n": 63,
   "pt": 1,
   "type": "single",
   "q": "下列何者以肌肉注射方式給予犬貓，一天只要投藥一次即可？",
   "o": [
    "cephapirin",
    "cephalothin",
    "cefoxitin",
    "ceftiofur"
   ],
   "a": 3,
   "exp": "✅ (D) Ceftiofur 注射後會轉為活性代謝物 desfuroylceftiofur，並與血漿蛋白結合形成藥物儲庫而緩慢釋出，有效濃度可維持約 24 小時，所以犬貓的給藥間隔是每 24 小時一次。\n❌ (A) Cephapirin 為第一代頭孢菌素，半衰期短，注射需每 6～8 小時給藥一次。\n❌ (B) Cephalothin 半衰期更短，臨床上常需每 6～8 小時甚至更密集給藥，無法一天一次。\n❌ (C) Cefoxitin 屬 cephamycin（第二代），對厭氧菌好用，但半衰期短，一般每 6～8 小時給藥一次。\n📚 出處：《Plumb's 獸醫藥物手冊》ceftiofur、cefoxitin、cephapirin 藥品專論（劑量與藥動學）"
  },
  {
   "n": 64,
   "pt": 1,
   "type": "single",
   "q": "下列何者用於治療犬貓histoplasmosis的效果最好？",
   "o": [
    "oxacillin",
    "cephapirin",
    "rifampin",
    "aztreonam"
   ],
   "a": 2,
   "exp": "✅ (C) 四個選項中只有 rifampin 不是 β-內醯胺類：它脂溶性高、能進入細胞內與肉芽腫病灶，對部分深層黴菌感染曾被用作輔助用藥，因此在這四者中相對最可能有效。要提醒的是，犬貓組織胞漿菌症的臨床首選其實是 itraconazole（重症併用 amphotericin B），本題選項並未列出。\n❌ (A) Oxacillin 是抗葡萄球菌的青黴素類，作用在細菌細胞壁，對真菌完全無效。\n❌ (B) Cephapirin 為第一代頭孢菌素，抗菌譜限於細菌，對黴菌無作用。\n❌ (D) Aztreonam 是單環 β-內醯胺，只對革蘭氏陰性需氧菌有效，對真菌更無作用。\n📚 出處：《MSD 獸醫手冊》〈動物的組織胞漿菌症（Histoplasmosis in Animals）〉"
  },
  {
   "n": 65,
   "pt": 1,
   "type": "single",
   "q": "可能會產生光過敏症的抗生素是：",
   "o": [
    "lincosamides",
    "cephalosporins",
    "tetracyclines",
    "penicillins"
   ],
   "a": 2,
   "exp": "✅ (C) 部分四環黴素類藥物可在皮膚吸收紫外光後引起光毒性反應，使日照部位出現紅斑或皮膚炎。\n❌ (A) Lincosamides 常見的問題是腸胃道反應及菌相失衡。\n❌ (B) Cephalosporins 可引發藥物過敏，光毒性並非其代表性反應。\n❌ (D) Penicillins 的典型過敏反應可有蕁麻疹或過敏性休克，無須日照誘發。\n📚 出處：四環黴素類的藥物性光敏感與光毒性"
  },
  {
   "n": 66,
   "pt": 1,
   "type": "single",
   "q": "Erythromycin為何不宜肌肉注射投藥？",
   "o": [
    "脂溶性不佳不利吸收",
    "刺激注射部位造成疼痛",
    "容易造成過敏性反應",
    "造成再生不良性貧血"
   ],
   "a": 1,
   "exp": "✅ (B) Erythromycin 的注射製劑可強烈刺激局部組織，肌肉注射容易造成疼痛與發炎，是此途徑的主要缺點。\n❌ (A) Erythromycin 可進入多種組織，局部刺激才是題目所問的限制。\n❌ (C) 過敏反應可見於不同給藥途徑，無法解釋肌肉注射特有的疼痛。\n❌ (D) 再生不良性貧血較典型地與 chloramphenicol 的特殊毒性相關。\n📚 出處：巨環內酯類抗菌藥的注射部位耐受性"
  },
  {
   "n": 67,
   "pt": 1,
   "type": "single",
   "q": "下列何者是抗病毒藥物zidovudine的作用標的？",
   "o": [
    "thymidine kinase",
    "reverse transcriptase",
    "DNA polymerase",
    "neuraminidase"
   ],
   "a": 1,
   "exp": "✅ (B) Zidovudine 是胸苷類似物，經宿主細胞磷酸化後，由反轉錄酶納入病毒 DNA，因缺少 3′-OH 而使 DNA 鏈停止延長。\n❌ (A) 胸苷激酶參與藥物活化，並非主要抑制標的。\n❌ (C) 本題所指的特定標的是反轉錄酶，能以病毒 RNA 為模板合成 DNA。\n❌ (D) 神經胺酸酶抑制劑的代表是 oseltamivir。\n📚 出處：核苷類反轉錄酶抑制劑的活化與 DNA 鏈終止"
  },
  {
   "n": 68,
   "pt": 1,
   "type": "single",
   "q": "兔子皮膚檢出鬚毛癬菌，下列何者為最佳治療用藥？",
   "o": [
    "itraconazole",
    "ivermectin",
    "indomethacin",
    "isopropamide"
   ],
   "a": 0,
   "exp": "✅ (A) 鬚毛癬菌是侵犯角質組織的皮癬菌。Itraconazole 抑制真菌合成麥角固醇，是選項中針對病原的治療藥。\n❌ (B) Ivermectin 可治療部分蟎蟲及線蟲感染，對皮癬菌無相應療效。\n❌ (C) Indomethacin 是非類固醇抗發炎藥，無抗真菌作用。\n❌ (D) Isopropamide 是抗膽鹼藥，主要影響平滑肌與分泌。\n📚 出處：兔皮癬菌感染與唑類抗真菌藥"
  },
  {
   "n": 69,
   "pt": 1,
   "type": "single",
   "q": "下列何者為眼科抗黴菌局部用藥？",
   "o": [
    "nystatin",
    "deracoxib",
    "phenylbutazone",
    "diclofenac"
   ],
   "a": 0,
   "exp": "✅ (A) Nystatin 是多烯類抗真菌藥，可與麥角固醇結合；含此成分的眼用製劑可局部治療感受性念珠菌感染。\n❌ (B) Deracoxib 是非類固醇抗發炎藥，主要用於止痛。\n❌ (C) Phenylbutazone 具抗炎止痛作用，無抗真菌活性。\n❌ (D) Diclofenac 雖有眼用製劑，其作用是抑制發炎。\n📚 出處：[美國 21 CFR § 524.1600b 含 nystatin 眼用軟膏的抗真菌用途](https://www.govinfo.gov/content/pkg/CFR-2021-title21-vol6/pdf/CFR-2021-title21-vol6-sec524-1600.pdf)"
  },
  {
   "n": 70,
   "pt": 1,
   "type": "single",
   "q": "Levamisole若與下列何者合併使用會增加其毒性？",
   "o": [
    "pyrantel",
    "atropine",
    "novobiocin",
    "meloxicam"
   ],
   "a": 0,
   "exp": "✅ (A) Pyrantel 與 levamisole 都能刺激線蟲肌肉的菸鹼型乙醯膽鹼受體。兩者併用會增加膽鹼性及神經肌肉毒性的風險。\n❌ (B) Atropine 阻斷毒蕈鹼型受體，作用受體不同。\n❌ (C) Novobiocin 是抑制細菌 DNA 旋轉酶的抗菌藥。\n❌ (D) Meloxicam 為非類固醇抗發炎藥，主要抑制前列腺素合成。\n📚 出處：Levamisole 與 pyrantel 的菸鹼型受體作用及交互作用"
  },
  {
   "n": 71,
   "pt": 1,
   "type": "single",
   "q": "下列何者可以驅除羊雙口吸蟲？",
   "o": [
    "resorantel",
    "phenothiazine",
    "piperazine",
    "diethylenediamine"
   ],
   "a": 0,
   "exp": "✅ (A) Resorantel 對羊的雙口吸蟲具有驅除作用。雙口吸蟲屬吸蟲，選藥時須與治療腸道線蟲區分。\n❌ (B) Phenothiazine 是早期用於反芻動物胃腸線蟲的驅蟲藥。\n❌ (C) Piperazine 主要使蛔蟲肌肉鬆弛麻痺，驅蟲範圍不同。\n❌ (D) Diethylenediamine 是 piperazine 的別名，同樣不適用於雙口吸蟲。\n📚 出處：Resorantel 的抗吸蟲範圍。[自然感染羊雙口吸蟲的療效研究](https://pubmed.ncbi.nlm.nih.gov/7256870/)"
  },
  {
   "n": 72,
   "pt": 1,
   "type": "single",
   "q": "下列何者不具有抗線蟲作用？",
   "o": [
    "halofuginone",
    "netobimin",
    "albendazole",
    "dichlorvos"
   ],
   "a": 0,
   "exp": "✅ (A) Halofuginone 用於對抗球蟲、隱孢子蟲等原蟲，並非用來驅除線蟲的藥物。\n❌ (B) Netobimin 是前驅藥，可代謝成具有抗線蟲活性的苯並咪唑類成分。\n❌ (C) Albendazole 干擾寄生蟲微管形成，對多種線蟲有效。\n❌ (D) Dichlorvos 是有機磷類，具有使感受性線蟲神經肌肉功能失調的作用。\n📚 出處：抗原蟲藥與抗線蟲藥的作用範圍"
  },
  {
   "n": 73,
   "pt": 1,
   "type": "single",
   "q": "下列何者為piperazine之最主要藥理特性？",
   "o": [
    "致活蛔蟲肌肉γ-胺基丁酸閘門鈉離子通道",
    "可使蛔蟲肌肉過極化的γ-胺基丁酸受體致效劑",
    "致活心絲蟲肌肉麩胺酸閘門氯離子通道",
    "致活心絲蟲肌肉麩胺酸閘門鈉離子通道"
   ],
   "a": 1,
   "exp": "✅ (B) Piperazine 在蛔蟲肌肉上產生 GABA 樣作用，增加氯離子通透性，使細胞膜過極化，造成鬆弛性麻痺。\n❌ (A) 此處 GABA 閘控的是氯離子通道，選項誤寫為鈉離子通道。\n❌ (C) 麩胺酸閘控氯離子通道是大環內酯類驅蟲藥的典型標的。\n❌ (D) 蟲種、配體及離子通道均與 piperazine 的主要作用不符。\n📚 出處：Piperazine 的 GABA 樣作用與蛔蟲鬆弛性麻痺"
  },
  {
   "n": 74,
   "pt": 1,
   "type": "single",
   "q": "下列何者為decoquinate的藥理作用機制？",
   "o": [
    "麻痺蟲體的肌肉，使其飢餓而死",
    "破壞蟲體的角皮層",
    "藉由抑制蟲體粒線體的電子傳遞系統終止球蟲滋養體之發育",
    "結合至具感受性寄生蟲的電壓依賴性鈣離子通道"
   ],
   "a": 2,
   "exp": "✅ (C) Decoquinate 抑制球蟲粒線體的電子傳遞，使早期細胞內階段缺乏發育所需的能量，阻止感染繼續發展。\n❌ (A) 球蟲是單細胞原蟲，沒有可被麻痺的肌肉。\n❌ (B) 球蟲沒有線蟲式角皮，破壞角皮並非本藥標的。\n❌ (D) 本藥干擾粒線體呼吸，並非藉結合電壓依賴性鈣通道作用。\n📚 出處：Quinolone 類抗球蟲藥對粒線體電子傳遞的抑制"
  },
  {
   "n": 75,
   "pt": 1,
   "type": "single",
   "q": "下列何者最適合用於已感染球蟲之動物？",
   "o": [
    "zoalene",
    "diclazuril",
    "clopidol",
    "decoquinate"
   ],
   "a": 1,
   "exp": "✅ (B) Diclazuril 對多種球蟲的細胞內發育階段有活性，可用於已受感染的動物；有效階段依球蟲種類而異。\n❌ (A) Zoalene 主要用於家禽飼料中的預防與控制。\n❌ (C) Clopidol 主要抑制球蟲早期發育，通常作預防用藥。\n❌ (D) Decoquinate 主要作用於感染初期，較適合在暴露前後預防性使用。\n📚 出處：抗球蟲藥的生活史作用階段、預防與治療"
  },
  {
   "n": 76,
   "pt": 1,
   "type": "single",
   "q": "下列何者對牛之恙蟲病有效？",
   "o": [
    "nitroxinil",
    "oxibendazole",
    "clioxanide",
    "parvaquone"
   ],
   "a": 3,
   "note": "⚠ 官方公布答案是 (D) parvaquone。但 parvaquone 屬 naphthoquinone 類抗原蟲藥，有效對象是牛的泰勒原蟲病（Theileria 屬，蜱媒血液原蟲病）；而「恙蟲病」一般指恙蟲東方體（Orientia tsutsugamushi）感染，治療用四環黴素類。照題目字面讀，四個選項都不對（nitroxinil、clioxanide 為驅吸蟲藥，oxibendazole 為驅線蟲藥），應是病名使用或翻譯上的落差。考生只要記住「parvaquone／buparvaquone → 牛泰勒原蟲病」這組配對即可，不必把它記成恙蟲病用藥。",
   "ref": [],
   "checked": "2026-12-23",
   "basis": "教科書",
   "src": "《MSD 獸醫手冊》〈動物的泰勒原蟲病（Theileriosis in Animals）〉"
  },
  {
   "n": 77,
   "pt": 1,
   "type": "single",
   "q": "α-Naphthyl thiourea造成動物中毒，主要是引起下列何種病變？",
   "o": [
    "肝病變",
    "大葉性肺水腫",
    "心臟肥大",
    "靜脈回流受阻"
   ],
   "a": 1,
   "exp": "✅ (B) α-Naphthyl thiourea（ANTU）主要損傷肺微血管內皮，使通透性升高，液體滲入肺間質與肺泡，造成明顯肺水腫。\n❌ (A) 急性中毒的代表性病變集中在肺，肝病變並非主要表現。\n❌ (C) 心臟肥大通常是慢性負荷的結果，無法解釋此急性肺損傷。\n❌ (D) 肺水腫源於微血管滲漏，並非靜脈回流受阻。\n📚 出處：ANTU 的肺微血管通透性損傷與非心因性肺水腫"
  },
  {
   "n": 78,
   "pt": 1,
   "type": "single",
   "q": "犬貓warfarin中毒時，下列何者是最好的解毒劑？",
   "o": [
    "vitamin K",
    "heparin",
    "sodium oxalate",
    "coumarin"
   ],
   "a": 0,
   "exp": "✅ (A) 特定解毒劑是維他命 K₁。Warfarin 干擾維他命 K 再生，補充 K₁ 可使肝臟恢復製造具有凝血活性的因子 II、VII、IX、X。\n❌ (B) Heparin 增強抗凝血酶的作用，會加重出血傾向。\n❌ (C) Sodium oxalate 可結合鈣離子，妨礙凝血。\n❌ (D) Coumarin 無法補充維他命 K₁ 或恢復凝血因子活性。\n📚 出處：維他命 K 拮抗劑中毒與維他命 K₁ 解毒原理"
  },
  {
   "n": 79,
   "pt": 1,
   "type": "single",
   "q": "有關菸鹼中毒的敘述，下列何者錯誤？",
   "o": [
    "起初會刺激骨骼肌運動終板的乙醯膽鹼接受體",
    "臨床症狀和有機磷中毒的症狀相似",
    "胃內容物有刺鼻的菸草味",
    "用硫酸阿托平治療有效"
   ],
   "a": 3,
   "exp": "✅ (D) Atropine 阻斷毒蕈鹼型受體，無法逆轉菸鹼型受體受刺激後的神經肌肉阻斷。它可緩解部分心搏過慢等症狀，但不能作為菸鹼的特效解毒劑。\n❌ (A) 菸鹼最初會刺激運動終板的菸鹼型乙醯膽鹼受體。\n❌ (B) 流涎、肌肉顫動等表現可與有機磷中毒重疊。\n❌ (C) 若暴露來源是菸草，胃內容物可有明顯菸草味。\n📚 出處：菸鹼中毒的受體機制與 atropine 的對症作用"
  },
  {
   "n": 80,
   "pt": 1,
   "type": "single",
   "q": "動物被響尾蛇咬傷後，有關其治療的敘述，下列何者錯誤？",
   "o": [
    "給予多力價抗毒蛇血清",
    "發生高體溫或低血壓時應繼續注射多價血清",
    "被咬處可用EDTA加以浸潤，以防止腫脹與組織壞死",
    "用冰袋以減輕腫脹"
   ],
   "a": 1,
   "exp": "✅ (B) 這項敘述錯誤：輸注抗蛇毒血清過程中出現發燒（高體溫）、低血壓、蕁麻疹等，是急性過敏／類過敏反應的警訊，應立即暫停輸注並處置過敏反應（必要時給腎上腺素、抗組織胺），穩定後再以更慢的速度續用，而不是「繼續注射」。\n❌ (A) 響尾蛇咬傷的核心治療就是及早給予多價抗蛇毒血清以中和循環中的毒素，敘述方向正確。\n❌ (C) 咬傷處以 EDTA 局部浸潤是舊文獻提過的輔助作法（著眼於螯合蛇毒金屬蛋白酶所需的金屬離子以減輕腫脹壞死），臨床效益有限，但不是本題最明顯的錯誤。\n❌ (D) 冰敷在部分舊教材仍列為減輕腫脹的方法，現今多已不建議（可能加重局部組織缺血壞死）；但相較之下，B 在已出現輸注反應時仍繼續給血清會直接危及生命，錯得更明確。\n📚 出處：《MSD 獸醫手冊》〈動物的蛇咬傷（Snakebite in Animals）〉"
  }
 ]
};
