# -*- coding: utf-8 -*-
"""申論卷的私用區字元還原（2026-12-18）。gen_essay.py 的 parse() 會叫 fix()。

兩種來源：
  1. 考選部造字（對過原卷圖）：U+E0C6 起是 1. 2. …、U+E129 起是（一）（二）…、U+E18C 起是 (A)(B)…、U+E1A6 起是 (a)(b)…
  2. Symbol 字型：U+F000＋字碼就是 Adobe Symbol 編碼（F03D 是等號、F066 是 φ）。
     同一段字碼也可能是 MT Extra（公式編輯器的向量箭頭、帽子）或 Wingdings，
     那些卷列在 essay-pua-fonts.json，只還原認得的，其餘留著（題目會帶 pua 警示）。

  ~/.venvs/pdf/bin/python tools/essay_pua.py    收新考期後重掃一次，更新 essay-pua-fonts.json（約 1 分鐘）
"""
import os, re, json

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, 'essay-pua-fonts.json')
NUMS = '一二三四五六七八九十'

CJK = {chr(0xe129 + i): '（%s）' % (NUMS[i] if i < 10 else '十' + NUMS[i - 10]) for i in range(20) if i != 19}
CJK.update({chr(0xe0c6 + i): '%d. ' % (i + 1) for i in range(20)})
CJK.update({chr(0xe18c + i): '(%s) ' % chr(65 + i) for i in range(26)})
CJK.update({chr(0xe1a6 + i): '(%s) ' % chr(97 + i) for i in range(26)})
CJK.update({'': '裡', '': '熵'})

SYM = {}
for a, t in ((0x20, ' !∀#∃%&∋()∗+,−./0123456789:;<=>?'), (0x40, '≅ΑΒΧ∆ΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_'),
             (0x61, 'αβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼'), (0xa0, '€ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…|—↵'),
             (0xc0, 'ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓◊〈®©™∑⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪'), (0xf1, '〉∫⌠⎮⌡⎞⎟⎠⎤⎥⎦⎫⎬⎭')):
    for i, ch in enumerate(t): SYM[chr(0xf000 + a + i)] = ch
SYM[''] = ''
# Adobe 另外配在 F8E5～F8FE 的括號零件
for i, ch in zip(range(0xf8eb, 0xf8ff), '⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪⎮⎞⎟⎠⎤⎥⎦⎫⎬⎭'): SYM[chr(i)] = ch
SYM[''] = '—'; SYM[''] = '⎮'; SYM[''] = '⎭'

# 下面都對過原卷圖（2026-12-18）。⇀ ^ ˙ ~ ⏟ 是壓在字母上下的向量箭頭、帽子、點、波浪、底括號，
# 純文字排不出來就放在旁邊，gen_essay 會給這種題 math 警示（請對照原卷）
OTHER = {
    'MT Extra': {'\uf06c': 'ℓ', '\uf04c': '⋯', '\uf04d': '⋮', '\uf04f': '⋱', '\uf068': 'ℏ', '\uf06f': '°', '\uf03f': '≫',
                 '\uf083': '⇌', '\uf088': '⇌', '\uf087': '', '\uf086': '⇀', '\uf072': '⇀', '\uf076': '⇀', '\uf075': '',
                 '\uf026': '˙', '\uf025': '~', '\uf0b0': '~', '\uf0b5': '^', '\uf029': '^', '\uf0b6': '⌒', '\uf0bc': '⌒',
                 '\uf056': '¯', '\uf052': '∡', '\uf0d2': '∯', '\uf031': '⏟', '\uf07b': '⏟', '\uf032': '', '\uf033': '', '\uf034': ''},
    'Wingdings': {'\uf06c': '●', '\uf06e': '■', '\uf09f': '•', '\uf09e': '•', '\uf0d8': '➢', '\uf0e0': '→', '\uf0df': '←',
                  '\uf0e7': '←', '\uf081': '①', '\uf082': '②'},
    'Wingdings 2': {'\uf096': '•', '\uf0cd': '×', '\uf050': '✓'},
    'Wingdings 3': {'\uf044': '⇆', '\uf022': '→', '\uf072': '△', '\uf0e0': '→'},
    'other': {'\uf073': 'σ', '\uf06d': 'μ', '\uf061': '', '\uf062': '', '\uf0ae': '', '\uf0ab': ''},
}
_f = None


def fix(raw, stem):
    """stem＝考試_類科_科目。同一份卷裡同一個字碼有兩種字型時不猜，留著。"""
    global _f
    if _f is None: _f = json.load(open(FONTS, encoding='utf-8')) if os.path.exists(FONTS) else {}
    special = _f.get(stem, {})

    def one(m):
        ch = m.group()
        if ch in CJK: return CJK[ch]
        fam = special.get('%x' % ord(ch))
        if fam: return OTHER.get(fam, {}).get(ch, ch)
        return SYM.get(ch, ch)
    return re.sub('[-]', one, raw)


def scan():
    import glob, pymupdf
    out = {}
    for f in sorted(x for d in ('gao', 'local', 'pol') for x in glob.glob(os.path.expanduser('~/exam-pdfs/%s/pdf/*_q.pdf' % d))):
        stem = os.path.basename(f)[:-6]; got = {}
        try: doc = pymupdf.open(f)
        except Exception: continue
        for pg in doc:
            if not re.search('symbol|extra|wingdings|euclid', ' '.join(x[3] for x in pg.get_fonts()), re.I) and \
               not re.search('[-]', pg.get_text()): continue
            for sp in pg.get_texttrace():
                fn = sp['font']
                fam = 'Symbol' if re.search('symbol', fn, re.I) else 'MT Extra' if re.search('extra', fn, re.I) else \
                    'Wingdings %s' % re.search(r'Wingdings ?([23])', fn).group(1) if re.search('Wingdings ?[23]', fn) else \
                    'Wingdings' if 'Wingdings' in fn else 'other'
                for c in sp['chars']:
                    if 0xf000 <= c[0] <= 0xf8ff: got.setdefault('%x' % c[0], set()).add(fam)
        for v in got.values():
            if 'Symbol' in v: v.discard('other')
        sp = {k: (next(iter(v)) if len(v) == 1 else 'mixed') for k, v in got.items() if v != {'Symbol'}}
        if sp: out[stem] = dict(sorted(sp.items()))
    json.dump(out, open(FONTS, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('有非 Symbol 字型的卷', len(out))


if __name__ == '__main__':
    scan()
