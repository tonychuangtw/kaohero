# -*- coding: utf-8 -*-
"""公職考試（高普考、地方特考）題庫轉檔。

跟醫事類（gen_bank.py）分開寫，因為高普考多了三件事：
  ① 一年 800~1,200 個「類科×科目」，但同一份卷掛在幾十個類科底下 → 以科目代碼 s 去重，
     同時把「這份卷屬於哪些類科」記下來，之後拿來長出「等別 → 類群 → 類科 → 科目」的分類樹。
  ② 科目名稱跨年份會變（國文（作文、公文與測驗）→ 國文（作文與測驗）），
     所以用「去掉括號說明後的名字」當同一科，變體名字收進 note。
  ③ 只有選擇題卷做得起來：申論卷沒有標準答案（平臺 t=S 回非 PDF），直接跳過。

用法（在工作目錄裡跑，需有 rows-<roc>.json 與 pdf/）：
  python3 ~/TelegramClaude/kaoguhero/tools/gen_civil.py [gao|local] [--limit N]
產出：out/<pid>.js、outimg/*.webp、<spec>-index.json、<spec>-skipped.json、figs.json
"""
import os, re, sys, json, glob, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse as P
from clean_compat import fix as fix_compat
import parse_gao as G
import cloze

LAB = 'ABCDE'      # 少數卷是五選一
HERE = os.path.dirname(os.path.abspath(__file__))

# 每一種考試：等別怎麼判、科目 key 的前綴、卷 id 的前綴（必須是三個小寫字母，test.js 有守門）
SPECS = {
    'plt': {'cat': 'pro', 'exam': 'plt', 'prefix': 'plt',
            'levels': [(1, '植物診療師', ('高考', '高等考試'))],
            'lvlkey': {1: 'plt'}, 'trackreq': '植物診療師',
            'note': {1: '專技高考，僅收有標準答案的測驗題'}},
    'pat': {'cat': 'pro', 'exam': 'pat', 'prefix': 'pat',
            'levels': [(1, '專利師', ('高考', '高等考試'))],
            'lvlkey': {1: 'pat'}, 'trackreq': '專利師',
            'tfix': [(r'^專利師[（(].*', '專利師')],
            'cloze': True, 'note': {1: '專技高考，僅收有標準答案的測驗題'}},
    'geo': {'cat': 'pro', 'exam': 'geo', 'prefix': 'geo',
            'require': ('大地工程技師',),
            'levels': [(1, '大地工程技師（第一階段）', ('高考', '高等考試'))],
            'lvlkey': {1: 'geo'}, 'trackreq': '第一階段',
            'tfix': [(r'考試分階段考試[（(]第一階段考試[）)]', '第一階段考試')],
            'sfix': [
                (r'^大地工程基礎學科[（(]一[）)][（(]材料力學[）)]$', '材料力學'),
                (r'^大地工程基礎學科[（(]二[）)][（(]工程材料、土壤力學[）)]$', '工程材料與土壤力學'),
                (r'^大地工程基礎學科[（(]三[）)][（(]鋼筋混凝土[）)]$', '鋼筋混凝土'),
                (r'^大地工程基礎學科[（(]四[）)][（(]平面測量、營建管理[）)]$', '平面測量與營建管理'),
            ],
            'note': {1: '專技高考分階段考試第一階段，全測驗題'}},
    'cpa': {'cat': 'pro', 'exam': 'cpa', 'prefix': 'cpa',
            'levels': [(1, '會計師', ('高考', '高等考試'))],
            'lvlkey': {1: 'cpa'}, 'trackreq': '會計師',
            'note': {1: '專技高考，僅收有標準答案的測驗題'}},
    'arc': {'cat': 'pro', 'exam': 'arc', 'prefix': 'arc',
            'levels': [(1, '建築師', ('高考', '高等考試'))],
            'lvlkey': {1: 'arc'}, 'trackreq': '建築師',
            'note': {1: '專技高考，僅收有標準答案的測驗題'}},
    'cbr': {'cat': 'pro', 'exam': 'cbr', 'prefix': 'cbr',
            'levels': [(1, '專責報關人員', ('普考', '普通考試', '專責報關'))],
            'lvlkey': {1: 'cbr'}, 'trackreq': '專責報關人員',
            'note': {1: '專技普考，僅收有標準答案的測驗題'}},
    'ins': {'cat': 'pro', 'exam': 'ins', 'prefix': 'ins',
            'levels': [(1, '保險代理人、經紀人、公證人', ('普考', '普通考試', '保險代理'))],
            'lvlkey': {1: 'ins'}, 'require': ('保險',),
            'dupmark': [
                ('財產保險代理人', '財產保險代理人'),
                ('人身保險代理人', '人身保險代理人'),
                ('財產保險經紀人', '財產保險經紀人'),
                ('人身保險經紀人', '人身保險經紀人'),
                ('一般保險公證人', '一般保險公證人'),
                ('海事保險公證人', '海事保險公證人'),
                ('財產保險', '財產保險'),
                ('人身保險', '人身保險'),
            ],
            'note': {1: '專技普考，僅收有標準答案的測驗題'}},
    'gao': {'cat': 'civil', 'exam': 'gao', 'prefix': 'gao',
            'levels': [(1, '高考三級', ('高考三級',)), (2, '普通考試', ('普通考試',))],
            'lvlkey': {1: 'g', 2: 'p'},
            'note': {1: '大學（含）以上程度，多數類科需專業科目申論',
                     2: '高中職（含）以上程度，專業科目多為測驗題'}},
    # 地方特考：等別寫法歷年不同（三等考試／三等／地方政府公務人員考試三等…），用「包含三等」判定；
    # 同一次考試還掛著離島地區公務人員考試，類科名前面加「離島・」區分。
    # 初等考試：一年一次、只有一個等別（初等），全部是測驗題；類科名稱格式「初等考試_一般行政」
    'chu': {'cat': 'civil', 'exam': 'chu', 'prefix': 'chu',
            'levels': [(1, '初等考試', ('初等',))],
            'lvlkey': {1: 'e'},
            'note': {1: '不限學歷，各類科皆為四科測驗題'}},
    # 警察特考：同一個考試代碼底下綁了警察人員、一般警察人員、鐵路人員、退除役、國安情報、移民行政
    # 六種考試，只收前兩種（警察人員＝警大警專畢業生的內軌，一般警察人員＝一般生的外軌）。
    # require 就是拿來把其餘四種擋在門外的；兩軌同名類科（行政警察人員）靠 tmark 加前綴分開。
    'rail': {'cat': 'civil', 'exam': 'rail', 'prefix': 'rai',
        'require': ('鐵路', '高員三級', '員級考試', '佐級考試'),
        'levels': [(1, '高員三級', ('高員三級',)), (2, '員級', ('員級',)), (3, '佐級', ('佐級',))],
        'lvlkey': {1: 'raia', 2: 'raib', 3: 'raic'},
        'note': {1: '鐵路特考・高員三級', 2: '鐵路特考・員級', 3: '鐵路特考・佐級'}},
    'imm': {'cat': 'civil', 'exam': 'imm', 'prefix': 'imm',
        'require': ('移民行政',),
        'levels': [(1, '二等', ('二等',)), (2, '三等', ('三等',)), (3, '四等', ('四等',))],
        'lvlkey': {1: 'imma', 2: 'immb', 3: 'immc'},
        'note': {1: '移民行政特考・二等', 2: '移民行政特考・三等', 3: '移民行政特考・四等'}},
    'vtr': {'cat': 'civil', 'exam': 'vtr', 'prefix': 'vtr',
        'require': ('退除役',),
        'levels': [(1, '三等', ('三等',)), (2, '四等', ('四等',))],
        'lvlkey': {1: 'vtra', 2: 'vtrb'},
        'note': {1: '退除役軍人轉任公務人員考試・三等', 2: '退除役軍人轉任公務人員考試・四等'}},
    'nsi': {'cat': 'civil', 'exam': 'nsi', 'prefix': 'nsi',
        'require': ('國家安全情報',),
        'levels': [(1, '三等', ('三等',)), (2, '五等', ('五等',))],
        'lvlkey': {1: 'nsia', 2: 'nsib'},
        'note': {1: '國家安全情報人員特考・三等', 2: '國家安全情報人員特考・五等'}},
    'pol': {'cat': 'civil', 'exam': 'pol', 'prefix': 'pol',
            # 登記表與卷 id 的 key（a001…）跟地方特考撞名；進索引的科目 key 一律加 pol，卷網址不變（2026-12-08）
            'subjpre': 'pol',
            'levels': [(1, '二等考試', ('二等',)), (2, '三等考試', ('三等',)), (3, '四等考試', ('四等',))],
            'lvlkey': {1: 'a', 2: 'b', 3: 'c'},
            'require': ('警察',),
            'tmark': [('一般警察', '一般警察・'), ('', '警察人員・')],
            'note': {1: '碩士（含）以上程度，名額極少',
                     2: '大學（含）以上程度',
                     3: '高中職（含）以上程度，全測驗題'}},
    # 導遊領隊（專技普考）：102~112 年每年一次，113 年起停辦（改由觀光署訓練發證）。
    # 沒有「等別」這一層，改拿「導遊／領隊」當等別；類科＝華語與各語別的外語。
    # 外國語（英語）、外國語（日語）…括號裡的語別就是科目本身，canon 不能把它當括號說明拿掉，
    # 所以用 keepparen 指定這個科目家族保留括號。
    'tour': {'cat': 'tourism', 'exam': 'tour', 'prefix': 'tou',
             'levels': [(1, '導遊人員', ('導遊',)), (2, '領隊人員', ('領隊',))],
             'lvlkey': {1: 'd', 2: 'l'},
             'keepparen': ('外國語',),
             'dupmark': [('外語', '外語'), ('華語', '華語')],
             'note': {1: '高中職（含）以上程度，全測驗題；分華語導遊與外語導遊（各語別）',
                      2: '高中職（含）以上程度，全測驗題；分華語領隊與外語領隊（各語別）'}},
    # 專技普考不動產經紀人、記帳士（2026-11-05 每日小更新補收）：同一個考試代碼（每年一次、與建築師技師同場），
    # 各收成一種考試；兩者都只有一個類科，等別就寫類科名。專業科目是「申論＋25 題測驗」混合卷，只收測驗那段。
    'rea': {'cat': 'pro', 'exam': 'rea', 'prefix': 'rea',
            'levels': [(1, '不動產經紀人', ('普考', '普通考試'))],
            'lvlkey': {1: 'r'},
            'require': ('普考', '普通考試'), 'trackreq': '不動產經紀人',
            'note': {1: '高中職（含）以上程度；專業科目為申論加 25 題測驗'}},
    'acc': {'cat': 'pro', 'exam': 'acc', 'prefix': 'acc',
            'levels': [(1, '記帳士', ('普考', '普通考試'))],
            'lvlkey': {1: 'k'},
            'require': ('普考', '普通考試'), 'trackreq': '記帳士',
            'note': {1: '高中職（含）以上程度；專業科目為申論加 25 題測驗'}},
    # 專技高考社會工作師（2026-11-06 每日小更新補收）：跟護理師、營養師同場，一年兩次（第一次／第二次），
    # 所以 rows 檔一個考試代碼一個（rows-<roc>-<code>.json，帶 nth）。類科名歷年寫「高考_／專技高考_社會工作師」。
    # 專業科目是「申論 2 題＋測驗 40 題」混合卷，只收測驗；102～108 年第一次的國文（作文與測驗）也收測驗段。
    # 106111（第二次花東考區補辦，只考三科）不收。
    'sw': {'cat': 'social', 'exam': 'sw', 'prefix': 'soc',
           'levels': [(1, '社會工作師', ('高考', '高等'))],
           'lvlkey': {1: 's'},
           'require': ('高考', '高等'), 'trackreq': '社會工作師', 'multi': True,
           'note': {1: '大學相關科系畢業；專業科目為申論 2 題加 40 題測驗'}},
    # 心理師（2026-12-07 補收）：臨床、諮商兩種類科當兩個等別；專業科目是「申論 2 題＋測驗」混合卷，只收測驗。
    # rows 的類科名前綴歷年不同（高考／高等／專技高考），盤點時已統一改成「臨床心理師_臨床心理師」這種寫法，等別看底線前面。
    # 102～109 年一年兩次，110 年起一年一次（rows 帶 once，標題不寫第幾次）。工作目錄 ~/exam-pdfs/psy
    'psy': {'cat': 'medical', 'exam': 'psy', 'prefix': 'psy', 'multi': True, 'fullparen': True,
            'levels': [(1, '臨床心理師', ('臨床心理師',)), (2, '諮商心理師', ('諮商心理師',))],
            'lvlkey': {1: 'psya', 2: 'psyb'},
            'note': {1: '臨床心理所碩士以上；各科為申論加測驗，本站收測驗題',
                     2: '諮商心理所碩士以上；各科為申論加測驗，本站收測驗題'}},
    # 公共衛生師（2026-12-07 補收）：110 年首辦、一年一次，也是申論＋測驗混合卷。工作目錄 ~/exam-pdfs/phs
    'phs': {'cat': 'medical', 'exam': 'phs', 'prefix': 'phs', 'multi': True, 'fullparen': True,
            'levels': [(1, '公共衛生師', ('高考', '高等'))], 'trackreq': '公共衛生師',
            'lvlkey': {1: 'phs'},
            'note': {1: '公共衛生相關系所畢業；各科為申論加測驗，本站收測驗題'}},
    # 專技消防設備人員（2026-11-06 每日小更新補收；與地政士、驗船師同場，每年一次）：高考消防設備師、普考消防設備士
    # 收成同一種考試、兩個等別。專業科目是「申論＋測驗」混合卷，只收測驗；地政士專業科目全是申論，沒收。
    # 科目 key 前綴 f／h：index-spec 的 subjects 是全站共用命名空間，其他字母已被占用。
    'fire': {'cat': 'fire', 'exam': 'fire', 'prefix': 'fir',
             'levels': [(1, '消防設備師', ('高等', '高考')), (2, '消防設備士', ('普通', '普考'))],   # 115 年起類科前綴改寫「消防設備人員高等考試」
             'lvlkey': {1: 'f', 2: 'h'},
             'require': ('消防',),
             'note': {1: '專技高考，相關科系畢業；專業科目為申論加測驗混合卷',
                      2: '專技普考，相關科系畢業；專業科目為申論加測驗混合卷'}},
    # 司法特考（2026-12-02 每日小更新補收）：同一個考試代碼綁司法人員、調查局、海巡、移民行政（、國安、法官遴選），
    # 收司法／調查／海巡三種，移民另有 imm（別場）不併。等別前綴歷年寫法很亂（司法三等三等考試、司法人員特考三等考試…），
    # 用「包含三等」判；三種考試同名類科靠 tmark 加前綴分開。102 年調查、海巡在別場考試代碼，沒收。
    'jud': {'cat': 'civil', 'exam': 'jud', 'prefix': 'jud',
        'require': ('司法', '調查', '海巡'),
        'levels': [(1, '三等', ('三等',)), (2, '四等', ('四等',)), (3, '五等', ('五等',))],
        'lvlkey': {1: 'juda', 2: 'judb', 3: 'judc'},
        'tmark': [('司法', '司法・'), ('調查', '調查・'), ('海巡', '海巡・')], 'cutopen': True,
        'tfix': [(r'類科(?=.)', ''), (r'科$', '')],   # 司法事務官類科法律事務組／海巡行政科 → 跟其他年份同名
        'note': {1: '司法／調查／海巡特考・三等，大學（含）以上程度', 2: '司法／調查／海巡特考・四等，高中職（含）以上程度',
                 3: '司法／調查／海巡特考・五等，不限學歷'}},
    # 關務特考＋身障特考（2026-12-07 補收）：103 年起同一個考試代碼、國文與法學知識共用同一份卷，所以收成一種考試，
    # 兩邊同名類科靠 tmark 加前綴分開；102 年關務（102050，含稅務）與身障（102060，rows 帶 nth 2）是兩場，
    # 同名科目不同卷，標題靠 nthmark 分。工作目錄 ~/exam-pdfs/cus
    'cus': {'cat': 'civil', 'exam': 'cus', 'prefix': 'cus',
        'require': ('關務', '身障', '身心障礙', '稅務'),
        'levels': [(1, '三等', ('三等',)), (2, '四等', ('四等',)), (3, '五等', ('五等',))],
        'lvlkey': {1: 'cusa', 2: 'cusb', 3: 'cusc'},
        'tmark': [('關務', '關務・'), ('稅務', '稅務・'), ('', '身障・')], 'cutopen': True, 'cloze': True, 'keepparen': ('外國文',),
        'tfix': [(r'科別$', ''), (r'[（(](?:臺北市|高雄市|臺灣省.區)[）)]$', ''), (r'[（(]選試[^）)]*[）)]', '')],
        'nthmark': {2: '身障'},
        'note': {1: '關務／身障特考・三等，大學（含）以上程度', 2: '關務／身障特考・四等，高中職（含）以上程度',
                 3: '關務／身障特考・五等，不限學歷'}},
    # 外交領事／外交行政、國際經濟商務、民航、原住民族特考（2026-12-30 補收）：同一個考試代碼、國文等大量共用卷，收成一種考試。
    # 102 年原住民族單獨一場（102160，rows 帶 nth 2）。清單由 ~/exam-pdfs/fsn/prep.py 整理：
    # 外國文語別、以英文命題的卷要留括號；內容相同但科目代號不同的卷已併成一份。
    'dip': {'cat': 'civil', 'exam': 'dip', 'prefix': 'dip',
        'require': ('外交', '經濟商務', '民航', '原住民'),
        'levels': [(1, '三等', ('三等',)), (2, '四等', ('四等',)), (3, '五等', ('五等',))],
        'lvlkey': {1: 'dipa', 2: 'dipb', 3: 'dipc'},
        'tmark': [('原住民', '原住民族・'), ('民航', '民航・')], 'cutopen': True, 'cloze': True, 'keepparen': ('外國文', '英文', '國際'),
        'dupmark': [('原住民族・', '原住民族特考'), ('民航・', '民航特考'), ('外交', '外交特考'), ('國際經', '經貿特考')],
        'tfix': [(r'類科(?=.)', ''), (r'科別$', ''), (r'[（(][^）)]*分發區[）)]$', ''), (r'^國際經貿法律組$', '國際經濟商務人員國際經貿法律組')],
        'nthmark': {2: '原住民族'},
        'note': {1: '外交／經貿／民航／原住民族特考・三等，大學（含）以上程度', 2: '外交行政／原住民族特考・四等，高中職（含）以上程度',
                 3: '原住民族特考・五等，不限學歷'}},
    # 升官等與升資考試（2026-12-30 補收）：公務／關務升官等、警察升官等、交通事業（鐵路、公路、港務、郵政）升資。
    # 單雙年輪流辦、國文與法學知識多半共用同一卷，收成一種考試。
    # 清單由 ~/exam-pdfs/ups/prep.py 整理：類科前綴統一；沒有專業測驗的類科併成「其他類科」；
    # 同一年兩份民法／行政法、佐級國文，升資那份另立科目。
    'ups': {'cat': 'civil', 'exam': 'ups', 'prefix': 'ups',
        'levels': [(1, '簡任升官等', ('簡任',)), (4, '士級晉佐級', ('士級',)), (3, '佐級晉員級', ('佐級',)),
                   (2, '薦任、警正升官等／員級晉高員級', ('薦任', '警正', '員級'))],
        'lvlkey': {1: 'upsa', 2: 'upsb', 3: 'upsc', 4: 'upsd'}, 'cutopen': True, 'cloze': True,
        'keepparen': ('民法（', '行政法（', '國文（鐵路', '法學知識與英文（鐵路'),
        'tmark': [(k, k + '・') for k in ('公務', '關務', '警察', '鐵路', '公路', '港務', '郵政')],
        'note': {1: '公務／關務人員簡任升官等，考中華民國憲法與英文', 2: '公務、關務薦任與警正升官等；交通事業員級晉高員級升資',
                 3: '鐵路、公路、港務、郵政佐級晉員級升資', 4: '鐵路、公路、港務、郵政士級晉佐級升資'}},
    'local': {'cat': 'civil', 'exam': 'local', 'prefix': 'loc',
              'levels': [(1, '三等', ('三等',)), (2, '四等', ('四等',)), (3, '五等', ('五等',))],
              'lvlkey': {1: 'a', 2: 'b', 3: 'c'},
              'note': {1: '大學（含）以上程度', 2: '高中職（含）以上程度', 3: '不限學歷，全測驗題'}},
}
SPEC = SPECS['gao']
REG = os.path.join(HERE, 'gao-subjects.json')


def lvl_of(cn):
    """從類科名稱前綴判斷等別；判不出來回 None（那一列就跳過）。
       SPEC['require'] 有值時，前綴不含其中任一關鍵字的類科一律不收
       （警察特考的考試代碼綁了鐵路、退除役、國安、移民行政，用這個擋掉）。"""
    head = (cn or '').split('_')[0]
    req = SPEC.get('require')
    if req and not any(k in head for k in req): return None
    if SPEC.get('trackreq') and SPEC['trackreq'] not in (cn or ''): return None
    for no, _name, keys in SPEC['levels']:
        if any(k in head for k in keys): return no
    return None


def track_name(cn, lvl):
    head = (cn or '').split('_')[0]
    tn = cn.split('_', 1)[1] if '_' in cn else cn
    tn = re.sub(r'[（(]選試[^）)]*[）)]', '', tn).strip()
    tn = re.sub(r'類科$', '', tn)     # 地方特考寫「一般行政類科」，高普考寫「一般行政」，統一
    # 警察特考寫「行政警察人員類別」，分組類科更寫成「交通警察人員類別交通組」（「類別」夾在中間），
    # 所以整串出現的「類別」都拿掉，否則同一個類科會變成兩個節點
    tn = tn.replace('類別', '')
    for pat, rep in SPEC.get('tfix', ()): tn = re.sub(pat, rep, tn)   # 該考試自己的類科名寫法不一致
    # 平臺同一個類科跨年份半形／全形括號混用（外語導遊人員(英語) vs （英語）），
    # 不統一的話分類樹上同一個類科會裂成兩個節點
    tn = tn.replace('(', '（').replace(')', '）')
    if '離島' in head: tn = '離島・' + tn
    # 同一次考試裡兩種不同考試共用類科名（警察人員／一般警察人員都有「行政警察人員」）時，
    # 依類科名前綴加註，否則分類樹上會被併成同一個節點
    for kw, mark in SPEC.get('tmark', ()):
        if not kw or kw in head: return mark + tn
    return tn


PUA = re.compile('[\ue000-\uf8ff]')


def sane(qs):
    """卷級健康檢查：題數對得上不代表內容是對的。
       實際踩過的三種爛掉的樣子——題幹空掉只剩單一字母選項、選項裡混進別的選項代號
       （「在 A、B 兩人…」被當成 A. 選項）、選項空白（黏到下一題）。有一題爛就整卷不收。"""
    bad = []
    for q in qs:
        if q.get('needfig'): continue
        st = (q['q'] or '').strip()
        if len(st) < 8 and not q.get('psg'): bad.append((q['n'], '題幹過短'))
        # 私用區字元＝Symbol 字型的矩陣括號那類，pdftotext 還原不了（畫面上會是豆腐），改用原卷的圖
        if PUA.search(st) or any(PUA.search(o or '') for o in q['o']):
            bad.append((q['n'], '有還原不了的符號'))
        for o in q['o']:
            o = (o or '').strip()
            if not o: bad.append((q['n'], '空選項'))
            elif re.search(r'(?:^|\s)[A-D]\s*[.．、]\s*\S', o): bad.append((q['n'], '選項裡混到別的選項代號'))
        # 單字母選項（K／N／M 這種）＝版面被拆爛了；真的很短的選項（「縣」「0」「50/3」）是正常的，不能一起擋
        if sum(1 for o in q['o'] if len((o or '').strip()) == 1 and (o or '').strip().isascii()
               and (o or '').strip().isalpha()) >= 3:
            bad.append((q['n'], '選項只剩單一字母'))
    return bad


def mins_of(pdf, nq):
    """卷首的「考試時間」。國文（作文與測驗）的 2 小時大半是寫作文，本站只收「乙、測驗部分」，
       所以那種卷改用 3 分鐘/題（取整到 5 分）估，不要標成 120 分鐘誤導人。"""
    t = P.text(pdf)
    if G.TESTPART.search(t):
        return max(15, int(round(nq * 3 / 5.0)) * 5)
    m = re.search(r'考試時間[：:]\s*(\d+)\s*小時\s*(\d+)?\s*分?', t)
    if not m: return 60
    return int(m.group(1)) * 60 + (int(m.group(2)) if m.group(2) else 0)


def canon(sn):
    """科目名稱正規化：去掉括號裡的說明，(一)(二) 這種序號要保留。
       SPEC['keepparen'] 列的科目家族（導遊領隊的「外國語（英語）」）括號裡是語別、不是說明，
       整串保留，只把半形括號統一成全形（平臺同一個科目兩種寫法都有）。"""
    s = sn.replace(' ', '').replace('　', '')
    for pat, rep in SPEC.get('sfix', ()):
        s = re.sub(pat, rep, s)
    if any(s.startswith(k) for k in SPEC.get('keepparen', ())):
        return s.replace('(', '（').replace(')', '）').strip() or sn.strip()
    s = re.sub(r'[（(](?![一二三四五六七八九十]\s*[）)])[^（()）]*[）)]', '', s)
    if SPEC.get('cutopen'): s = re.sub(r'[（(][^（()）]*$', '', s)     # 只對新收的考試開（舊考試重跑不換 key）；平臺把長說明截斷、沒有右括號（司法特考 海巡法規(包括…大陸礁層）
    if SPEC.get('fullparen'): s = s.replace('(', '（').replace(')', '）')     # 總論(一) 與 特論（一）統一成全形
    return s.strip() or sn.strip()


def load_reg():
    return json.load(open(REG, encoding='utf-8')) if os.path.exists(REG) else {}


def save_reg(reg):
    json.dump(reg, open(REG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)


def key_of(reg, lvl, name):
    k = '%d|%s' % (lvl, name)
    if k not in reg:
        n = 1 + sum(1 for v in reg.values() if v['lvl'] == lvl)
        reg[k] = {'key': '%s%03d' % (SPEC['lvlkey'][lvl], n), 'name': name, 'lvl': lvl}
    return reg[k]['key']


CODE_ONCE = set()     # 那年只辦一次的考試代碼（rows 檔帶 once），multi 的標題不寫「第幾次」
CODE_NTH = {}     # 考試代碼 → 次別（一年兩次的考試，rows 檔裡寫 nth；沒寫就是 1）


def papers_of(work):
    """[(roc, code, c, cn(第一個類科), s, sn, [所有類科名])]，每份卷一筆"""
    out = []
    for fn in sorted(glob.glob(os.path.join(work, 'rows-*.json'))):
        d = json.load(open(fn))
        CODE_NTH[d['code']] = int(d.get('nth') or 1)
        if d.get('once'): CODE_ONCE.add(d['code'])
        roc = int(os.path.basename(fn)[5:8])
        seen = collections.OrderedDict()
        for c, cn, s, sn in d['rows']:
            # 兩位數科目代碼各類科會重複（111 年臨床／諮商心理師都是 11～66），只認代碼會整個類科消失
            e = seen.setdefault((s, re.sub(r'包括|[\s（）()、，,「」]', '', sn)), {'c': c, 'cn': cn, 'sn': sn, 'tracks': []})
            if cn and cn not in e['tracks']: e['tracks'].append(cn)
        for (s, _), e in seen.items():
            cn = e['cn']
            # SPEC['require'] 會把同一次考試裡別種考試的類科擋掉，而平臺列出來的第一個類科
            # 剛好是被擋掉那種的話（例：國文一卷同時掛在鐵路高員三級與警察三等底下，鐵路排前面），
            # 整份卷會被誤判成「無法判斷等別」而丟掉。所以改挑第一個判得出等別的類科。
            # 下載用的 c 不變（moex-sweep 的檔名也是取第一個類科），只換判等別用的名字。
            if SPEC.get('require') and not lvl_of(cn):
                cn = next((t for t in e['tracks'] if lvl_of(t)), cn)
            out.append((roc, d['code'], e['c'], cn, s, e['sn'], e['tracks']))
    return out


def collisions(rows):
    """同一年、同一等別、同名卻是兩份不同的卷（例：行政法有「一般行政組」與「法制組」兩份）。
       回傳會撞號的 (等別, 正規化科目名) 集合——這些科目一律用「主類科」加註區分，
       而且是整個科目家族都加註（不要有的年份加、有的年份不加，那會變成兩個不相干的科目）。"""
    seen, dup = {}, set()
    for roc, code, c, cn, s_, sn, trs in rows:
        lvl = lvl_of(cn)
        if not lvl: continue
        k = (roc, code, lvl, canon(sn))      # 一年兩次的考試：兩次各自比，不要互撞
        if k in seen and seen[k] != s_: dup.add((lvl, canon(sn)))
        seen[k] = s_
    return dup


def with_group(name, grp):
    """科目名後面加註組別；類科名本身就以「組」結尾時不再補一個（2026-12-25：站上出現「輪機組組」）。"""
    return '%s（%s）' % (name, grp if grp.endswith(('組', '特考')) else grp + '組')


def primary(trs, lvl):
    """這份卷的「主類科」＝平臺列出來的第一個類科（順序穩定，跨年份不會亂跳）。"""
    for t in trs:
        if lvl_of(t) == lvl: return track_name(t, lvl)
    return ''


def main():
    global SPEC, REG
    # ⚠ 這個變數不要叫 name：底下迴圈裡的 name 是「科目名稱」，會把它蓋掉
    #   （踩過一次：索引檔被寫成「基礎能力測驗-index.json」）
    spec_name = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else 'gao'
    if spec_name not in SPECS: sys.exit(__doc__ + '\n可用的：' + '、'.join(SPECS))
    SPEC = SPECS[spec_name]
    REG = os.path.join(HERE, '%s-subjects.json' % spec_name)
    work = os.getcwd()
    want_figs = '--figs' in sys.argv
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 0
    reg = load_reg()
    os.makedirs('out', exist_ok=True); os.makedirs('outimg', exist_ok=True)
    rows = [r for r in papers_of(work)
            if os.path.exists('pdf/%s_%s_%s_a.pdf' % (r[1], r[2], r[4]))]
    dup = collisions(rows)
    done, skipped, figs = [], [], []
    pdfmap = {}                  # pid → PDF／圖檔前綴，補圖、回頭查原卷用
    made = set()      # 真的成卷的科目 key；只登記過但整個家族都沒收進來的（例：導遊阿拉伯語整批解析失敗）
                      # 不寫進索引，否則站上會多一個點進去沒有卷的科目
    tracks = collections.defaultdict(lambda: collections.defaultdict(set))   # lvl → 類科 → {key}
    notes = collections.defaultdict(set)
    for roc, code, c, cn, s, sn, trs in papers_of(work):
        ap = 'pdf/%s_%s_%s_a.pdf' % (code, c, s)
        qp = 'pdf/%s_%s_%s_q.pdf' % (code, c, s)
        mp = 'pdf/%s_%s_%s_m.pdf' % (code, c, s)
        if not os.path.exists(ap): continue          # 申論卷
        if not os.path.exists(qp):
            skipped.append([roc, code, s, sn, '沒有試題 PDF']); continue
        lvl = lvl_of(cn)
        if not lvl:
            skipped.append([roc, code, s, sn, '無法判斷等別：' + cn]); continue
        name = canon(sn)
        if (lvl, name) in dup:
            # SPEC['dupmark']（導遊領隊）：同一科在 102~106 年華語與外語各考一份、107 年起合併成一份。
            # 拿「主類科」加註會變成合併後那份掛著（外語組），華語考生看了會以為不是自己的卷；
            # 改看這份卷掛的類科集合——全是外語才標外語組、全是華語才標華語組、兩邊都掛就不加註。
            marks = SPEC.get('dupmark')
            if marks:
                ts = [track_name(t, lvl) for t in trs if lvl_of(t) == lvl]
                lab = next((label for kw, label in marks
                            if ts and all(t.startswith(kw) for t in ts)), '')
                if lab: name = with_group(name, lab)
            else:
                pr = primary(trs, lvl)
                if pr: name = with_group(name, pr)
        key = key_of(reg, lvl, name)
        notes[key].add(sn)
        for t in trs:
            if lvl_of(t) == lvl: tracks[lvl][track_name(t, lvl)].add(key)
        # 複選題卷（地方特考五等國文：35 單選＋10 複選）本站的作答介面還不支援，先不收；
        # 硬收會因為「BD」這種答案被拆成兩個字母而算錯題數、對錯也判不了
        atext = P.text(ap)
        mm = re.search(r'複選題數：\s*(\d+)\s*題', atext)
        if mm and mm.group(1) != '0':
            skipped.append([roc, code, s, sn, '含複選題 %s 題，介面尚未支援' % mm.group(1)]); continue
        ans = P.parse_answers(ap)
        if not ans:
            skipped.append([roc, code, s, sn, '答案讀不出來']); continue
        try:
            qs_raw = G.parse_questions(qp, expect=len(ans))
        except Exception as ex:
            skipped.append([roc, code, s, sn, '解析失敗：%s' % ex]); continue
        if len(qs_raw) != len(ans) and (SPEC.get('cloze') or (spec_name == 'arc' and code == '103170' and s == '0103')):  # 建築構造與施工第 50 題題號獨占一行
            qs_raw = cloze.bymark(qp, len(ans)) or qs_raw
        if len(qs_raw) != len(ans):
            skipped.append([roc, code, s, sn, '題數 %d≠答案 %d' % (len(qs_raw), len(ans))]); continue
        for q in qs_raw:             # 國文卷題號在文字層多一個造字（題號 1～10）
            q['q'] = re.sub(r'^[\ue0c6-\ue0cf]\s*', '', q['q'] or '')
        if SPEC.get('cloze'): cloze.apply(qp, qs_raw); cloze.tidy(qp, qs_raw)
        corr = P.parse_corrections(mp) if os.path.exists(mp) else {}
        nth = CODE_NTH.get(code, 1)
        pid = '%s-%d-%d-%s' % (SPEC['prefix'], roc, nth, key)   # 第三段＝次別（一年一次的固定 1），等別在 key 的前綴
        qs = []
        for q in qs_raw:
            n = q['n']
            item = {'n': n, 'pt': 1, 'type': 'single', 'q': q['q'], 'o': q['o']}
            if q.get('psg'):
                item['psg'] = q['psg']
                if not item['q']: item['q'] = '（依上面的短文，選出最適當的答案）'
            if q.get('needfig'):
                fn = 'img/q/%s_%s_%s_%d.webp' % (code, c, s, n)
                item['needfig'] = True; item['fig'] = fn
                # 題幹本身有還原不了的符號時就不要留下豆腐，直接請人看圖
                item['q'] = ('' if PUA.search(q['q'] or '') else q['q']) or '（本題題幹與選項都在圖上，請見下圖作答）'
                # 圖是整題裁切，「？」後面黏到的圖中標示與 A. B. C. D. 不留
                item['q'] = re.sub(r'([？?])[^一-鿿？?｜]*A\.\s*B\.[^一-鿿？?]*$', r'\1', item['q'])
                item['o'] = [''] * len(item['o'] or [1, 2, 3, 4])
                figs.append([qp, n, os.path.join('outimg', os.path.basename(fn)), fn])
            acc, a0 = corr.get(n), ans.get(n, '#')
            if acc:
                if len(acc) >= len(item['o']): item['void'] = True; item['a'] = 0
                else:
                    idx = sorted(LAB.index(x) for x in acc if x in LAB)
                    item['a'] = idx[0]
                    if len(idx) > 1: item['alt'] = idx[1:]
            elif a0 == '#':
                item['void'] = True; item['a'] = 0
            else:
                if a0 not in LAB:
                    skipped.append([roc, code, s, sn, '答案異常 %r' % a0]); qs = None; break
                item['a'] = LAB.index(a0)
            qs.append(item)
        if qs is None: continue
        # 少數幾題解析爛掉（版面拆錯）時不要整卷丟掉：那幾題改成裁原卷的圖來作答；
        # 爛超過四成才判定這一卷不能收。
        probs = sane(qs)
        prob = sorted({n for n, _ in probs})
        # 「有還原不了的符號」不算爛卷：數學／統計整卷都是公式很正常，整卷改用原卷的圖就好
        hard = sorted({n for n, why in probs if why != '有還原不了的符號'})
        if hard and len(hard) > max(3, len(qs) * 0.4):
            skipped.append([roc, code, s, sn, '內容檢查不過（%d/%d 題）：%s' % (
                len(prob), len(qs), '、'.join('#%d %s' % x for x in sane(qs)[:3]))])
            continue
        for n in prob:
            item = [q for q in qs if q['n'] == n][0]
            fn = 'img/q/%s_%s_%s_%d.webp' % (code, c, s, n)
            item['needfig'] = True; item['fig'] = fn
            item['q'] = '（本題題幹與選項都在圖上，請見下圖作答）'
            item['o'] = [''] * len(item['o'] or [1, 2, 3, 4])
            item.pop('psg', None)
            figs.append([qp, n, os.path.join('outimg', os.path.basename(fn)), fn])
        lvname = [x[1] for x in SPEC['levels'] if x[0] == lvl][0]
        paper = {'id': pid, 'cat': SPEC['cat'], 'exam': SPEC['exam'], 'stage': lvl,
                 'roc': roc, 'nth': nth, 'code': code, 'subj': SPEC.get('subjpre', '') + key,
                 'title': ('%d 年　%s' % (roc, name)) if code in CODE_ONCE else
                          ('%d 年第%s次　%s' % (roc, '一二三'[nth - 1], name)) if SPEC.get('multi')
                          else '%d 年　%s%s　%s' % (roc, SPEC.get('nthmark', {}).get(nth, ''), lvname, name),
                 'subjName': name,
                 'src': '考選部考畢試題查詢平臺公開之試題與標準答案',
                 'mins': mins_of(qp, len(qs)), 'qs': qs}
        js = ('/* %s（%d 題）\n   試題與標準答案為考選部考畢試題查詢平臺公開資料；解析為本站自撰。 */\n'
              'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n'
              "window.APP_EXAM_PAPERS['%s'] = %s;\n") % (
              paper['title'], len(qs), pid, json.dumps(paper, ensure_ascii=False, indent=1))
        open(os.path.join('out', pid + '.js'), 'w', encoding='utf-8').write(fix_compat(js))
        done.append([pid, len(qs)]); pdfmap[pid] = '%s_%s_%s' % (code, c, s)
        made.add(key)
        if limit and len(done) >= limit: break
    save_reg(reg)
    sp = SPEC.get('subjpre', '')
    idx = {'subjects': {sp + v['key']: {'name': v['name'], 'lvl': v['lvl'],
                                   'note': sorted(notes[v['key']])} for v in reg.values()
                        if v['key'] in made},
           'tracks': {str(l): {t: sorted(sp + k for k in ks) for t, ks in sorted(d.items())} for l, d in tracks.items()}}
    idx['exam'] = SPEC['exam']
    idx['levels'] = [{'no': no, 'name': nm, 'note': SPEC['note'][no]} for no, nm, _ in SPEC['levels']]
    json.dump(idx, open('%s-index.json' % spec_name, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(skipped, open('%s-skipped.json' % spec_name, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(pdfmap, open('%s-pdf.json' % spec_name, 'w', encoding='utf-8'), indent=0)
    json.dump(figs, open('figs.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print('成卷 %d、題 %d、需裁圖 %d、跳過 %d' % (
        len(done), sum(n for _, n in done), len(figs), len(skipped)))
    if skipped:
        c2 = collections.Counter(x[4].split('：')[0].split(' ')[0] for x in skipped)
        print('  跳過原因：', dict(c2))


if __name__ == '__main__':
    main()
