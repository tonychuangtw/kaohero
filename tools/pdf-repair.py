#!/usr/bin/env python3
"""轉檔前修 PDF 的文字層（畫面不變）。要用 ~/.venvs/pdf/bin/python 跑（pymupdf）。

  ~/.venvs/pdf/bin/python tools/pdf-repair.py <pdf目錄> [--write]

修兩種考選部舊卷的毛病，兩種都會讓題目看起來正常、內容卻是錯的：
 ① 圈號對照表壞掉：③④⑤ 的字符對到 ①（症狀：四個選項是「①①①」「①②①」），
    字符編號本身是對的（0x835b 起依序 ①②③…）→ 改 ToUnicode
 ② 選項代號 A~D 用小圖貼的（105030 整場）：pdftotext 讀不到代號，選項折行就切錯
    → 在原位置補一層看不見的「A.」文字
原檔搬到 <pdf目錄>/../pdf-orig/。"""
import sys, os, re, glob, shutil, subprocess, pymupdf
pymupdf.TOOLS.mupdf_display_errors(False)
CID0, N = 0x835b, 10
LET = '\ue18c\ue18d\ue18e\ue18f'

def fix_circ(d):
    n = 0
    for x in range(1, d.xref_length()):
        try: o = d.xref_object(x)
        except Exception: continue
        m = re.search(r'/ToUnicode (\d+) 0 R', o)
        if not m or 'MingLiU' not in o: continue
        t = int(m.group(1)); s = d.xref_stream(t).decode('latin1')
        def rep(g):
            nonlocal n
            c = int(g.group(1), 16)
            if not CID0 <= c < CID0 + N: return g.group(0)
            want = 0x2460 + c - CID0
            if int(g.group(2), 16) == want: return g.group(0)
            n += 1; return '<%s> <%04X>' % (g.group(1), want)
        def rng(g):
            nonlocal n
            c = int(g.group(1), 16)
            if not CID0 <= c < CID0 + N or int(g.group(3), 16) == 0x2460 + c - CID0: return g.group(0)
            n += 1; return '<%s> <%s> <%04X>' % (g.group(1), g.group(2), 0x2460 + c - CID0)
        s2 = re.sub(r'(?m)^<([0-9a-fA-F]{4})>\s*<([0-9a-fA-F]{4})>[ \t]*$', rep, s)
        s2 = re.sub(r'(?m)^<([0-9a-fA-F]{4})>\s*<([0-9a-fA-F]{4})>\s*<([0-9a-fA-F]{4})>[ \t]*$', rng, s2)
        if s2 != s: d.update_stream(t, s2.encode('latin1'))
    return n

def fix_letters(d, f):
    raw = subprocess.run(['pdftotext', f, '-'], capture_output=True).stdout.decode('utf-8', 'ignore')
    if sum(raw.count(c) for c in LET) + len(re.findall(r'(?m)^\s*[A-D][.．]', raw)) > 40: return 0
    hit = []
    for pg in d:
        im = [i['bbox'] for i in pg.get_image_info()]
        im = sorted({tuple(b) for b in im if 18 <= b[2] - b[0] <= 30 and 9 <= b[3] - b[1] <= 12.5}, key=lambda b: b[1])
        rows = []
        for b in im:            # 同一列（y 差 6pt 內）由左到右
            if rows and abs(rows[-1][0][1] - b[1]) < 6: rows[-1].append(b)
            else: rows.append([b])
        hit += [(pg, b) for r in rows for b in sorted(r)]
    if len(hit) < 40: return 0
    if len(hit) not in (100, 160, 200, 320):     # 25／40／50／80 題
        print('  ⚠', os.path.basename(f), '代號小圖 %d 個，對不上題數，不動' % len(hit)); return 0
    for k, (pg, b) in enumerate(hit):
        pg.insert_text((b[0], b[3] - 2), 'ABCD'[k % 4] + '.', fontsize=8, render_mode=3)
    return len(hit)

def main():
    D = sys.argv[1].rstrip('/'); W = '--write' in sys.argv
    O = os.path.join(os.path.dirname(os.path.abspath(D)), 'pdf-orig')
    for f in sorted(glob.glob(D + '/*_q.pdf')):
        d = pymupdf.open(f); a = fix_circ(d); b = fix_letters(d, f)
        if not (a or b): continue
        print(os.path.basename(f), '圈號對照 %d' % a, '補代號 %d' % b)
        if W:
            os.makedirs(O, exist_ok=True); d.save(f + '.tmp'); d.close()
            o = O + '/' + os.path.basename(f)
            if not os.path.exists(o): shutil.move(f, o)
            os.replace(f + '.tmp', f)
main()
