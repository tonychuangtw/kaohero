#!/usr/bin/env python3
"""把題庫裡的相容區／部首區漢字換回一般漢字（列 U+F99C→列、⽤ U+2F64→用）。
考選部部分 PDF 的文字層用這些碼位，畫面看起來一樣，但使用者搜尋、Google、錯題比對都對不到。
用法：python3 tools/clean_compat.py [--write] [檔…]（預設 js/data/exam、js/data/essay 全部）"""
import glob, re, sys, unicodedata
RE = re.compile('[⺀-⿟豈-﫿｢｣]')
EXTRA = {'⻑': '長', '⺠': '民', '⻄': '西'}      # NFKC 不會轉的；半形引號 ｢｣ NFKC 會轉成「」


CTRL = re.compile('[\u0081\u008d\u008e\u008f]')   # 圈號前後看不見的控制字元


def fix(t):
    t = CTRL.sub('', t)
    return RE.sub(lambda m: EXTRA.get(m.group(0)) or unicodedata.normalize('NFKC', m.group(0)), t)


if __name__ == '__main__':
    write = '--write' in sys.argv
    files = [a for a in sys.argv[1:] if not a.startswith('--')] or glob.glob('js/data/exam/*.js') + glob.glob('js/data/essay/*.js')
    n = k = 0
    for f in files:
        t = open(f, encoding='utf8').read()
        m = len(RE.findall(t)) + len(CTRL.findall(t))
        if not m:
            continue
        n += 1
        k += m
        if write:
            open(f, 'w', encoding='utf8').write(fix(t))
    print(('已改' if write else '試跑：要改'), n, '檔', k, '字')
