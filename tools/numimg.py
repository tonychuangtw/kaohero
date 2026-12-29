#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""題號抽不到字的卷：在 PDF 副本補上題號文字，之後 gen／cropfig 照常讀（2026-12-30 植物診療師）。

症狀：gen_civil 報「題數 0≠答案 80」而原卷看起來正常＝題號是左邊一張張小圖；
      「題數 58≠答案 80」而下一題題號單獨佔一行（題幹上面是圖）＝被當成頁碼丟掉。
做法：小圖位置依序寫上「N.」；有題號單獨一行的卷，每個題號後面補一個點。原檔另存成 .orig.pdf。
用法：~/.venvs/pdf/bin/python tools/numimg.py <題本.pdf> <題數> [--write]
"""
import os, re, shutil, sys
import pymupdf


def main():
    pdf, n = sys.argv[1], int(sys.argv[2])
    orig = re.sub(r'\.pdf$', '.orig.pdf', pdf)
    d = pymupdf.open(orig if os.path.exists(orig) else pdf)
    marks = [(i, pymupdf.Rect(x['bbox'])) for i, p in enumerate(d) for x in p.get_image_info()
             if x['bbox'][2] < 62 and 6 < x['bbox'][3] - x['bbox'][1] < 12]
    marks.sort(key=lambda m: (m[0], m[1].y0))
    if marks:
        print('題號小圖 %d 個（題數 %d）' % (len(marks), n))
        if len(marks) != n: sys.exit('🔴 小圖數與題數不同，不處理')
        for k, (i, r) in enumerate(marks, 1):
            d[i].draw_rect(r + (-1, -1, 1, 1), color=(1, 1, 1), fill=(1, 1, 1))   # 先蓋掉小圖，裁圖才不會重影
            d[i].insert_text((r.x0 - (0 if r.width > 8 else 5), r.y1), '%d.' % k, fontsize=8)
    lone, want, dots = 0, 1, []
    for i, p in enumerate(d if not marks else []):
        ws = p.get_text('words')
        for w in sorted((w for w in ws if w[0] < 62), key=lambda w: w[1]):
            if w[4] != str(want): continue
            want += 1
            dots.append((i, w))
            if not any(v is not w and abs(v[3] - w[3]) <= 4 for v in ws):
                lone += 1; print('單獨一行的題號', w[4])
    if lone:
        if want != n + 1: sys.exit('🔴 只接得到第 %d 題，不處理' % (want - 1))
        # 每個題號都補：同卷常有題號後面只空一格的題，切題要嘛全嚴格、要嘛全放寬
        for i, w in dots: d[i].insert_text((w[2], w[3] - 2), '.', fontsize=8)
    if not marks and not lone: sys.exit('沒有要補的題號')
    if '--write' in sys.argv:
        if not os.path.exists(orig): shutil.copy2(pdf, orig)
        d.save(pdf + '.tmp'); os.replace(pdf + '.tmp', pdf); print('已寫入', pdf)


main()
