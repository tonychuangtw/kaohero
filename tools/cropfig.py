# -*- coding: utf-8 -*-
"""把某一題整題（題幹＋選項）從原始 PDF 裁成圖，給「選項是圖片／①②③在 pdftotext 讀不出來」的題用。
   用 pdftotext -bbox-layout 取得每個字的座標，抓「第 N 題起點」到「第 N+1 題起點」之間；
   跨頁時本頁裁到頁底、下一頁裁頁首，再用 ffmpeg vstack 接起來。"""
import re, subprocess, os, sys, tempfile, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse as P

DPI = 200
def boxes(pdf):
    x = subprocess.run(['pdftotext', '-bbox-layout', pdf, '-'], capture_output=True).stdout.decode('utf-8', 'ignore')
    pages = []
    for pm in re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>', x, re.S):
        w, h, body = float(pm.group(1)), float(pm.group(2)), pm.group(3)
        lines = []
        for lm in re.finditer(r'<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</line>', body, re.S):
            words = re.findall(r'<word[^>]*>(.*?)</word>', lm.group(5), re.S)
            t = ''.join(words)
            # 舊卷的題號與選項代號都是私用區字元，不還原就找不到題號
            for k, v in P.PUA.items(): t = t.replace(k, v)
            t = re.sub(r'[\ue0c6-\ue0cf]', lambda m: '%d.' % (ord(m.group(0)) - 0xE0C6 + 1), t)
            lines.append({'x0': float(lm.group(1)), 'y0': float(lm.group(2)),
                          'x1': float(lm.group(3)), 'y1': float(lm.group(4)),
                          't': t})
        lines.sort(key=lambda l: (l['y0'], l['x0']))
        pages.append({'w': w, 'h': h, 'lines': lines})
    return pages

def _norm(t):
    return re.sub(r'[^0-9A-Za-z\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]', '', unicodedata.normalize('NFKC', t or ''))

def find_q(pages, n, stem=None):
    """回傳 (page_index, y0)；題號要在該行行首、且靠左（避免內文裡的『30.』）。
    stem＝題庫裡的題幹：有給就從所有像題號的行裡挑「後面接的字跟題幹最像」的那一行。
    不給的話只取第一個，內文「12 日支付」、申論題附表的「6 0.888」都會被當成題號，
    裁出來變成一大段別題（2026-12-07 補圖批次約 1% 這樣）。"""
    # 題號三種寫法：「12.」、舊卷的「 12   」（號碼後直接空好幾格），
    # 以及 -bbox 把一行的字全部黏起來時的「12下列那一個…」（數字後面直接接內文）
    pat = re.compile(r'^[ \t]{0,1}%d(?:[ \t]*[.．、]|[ \t]{2,}|$|[^\d\s])' % n)
    cands = []
    # 題號一定在左半邊，但左邊界每份卷不同（有的 45、有的 90），放寬到 140 點；
    # 還是要求「行首就是這個題號」，所以不會抓到內文裡的數字
    for pi, pg in enumerate(pages):
        for l in pg['lines']:
            if l['x0'] < 140 and pat.match(l['t']):
                cands.append((pi, l['y0'], l))
    if not cands: return None
    key = _norm(stem)[:14]
    if key and len(cands) > 1:
        grams = {key[i:i + 2] for i in range(len(key) - 1)} or {key}
        def score(c):
            near = _norm(''.join(l['t'] for l in pages[c[0]]['lines'] if -6 < l['y0'] - c[1] < 24))
            return sum(g in near for g in grams)
        best = max(cands, key=score)          # 同分取最前面的
        if score(best) > 0: return best[:2]
    return cands[0][:2]

HEAD = re.compile(r'代號|頁次|類科|^\d{4,5}([-－~、]\d{4,5})*$|^\d+[-－–]\d+$')
FOOT = re.compile(r'請接背面|請接第|請以背面|背面尚有')

def inkrows(pdf, pidx, box):
    """這塊範圍裡有墨的每一列（像素，從 0 起）；讀不到頁面回 None。"""
    x, y, w, h = box
    d = subprocess.run(['pdftoppm', '-r', str(DPI), '-f', str(pidx + 1), '-l', str(pidx + 1), '-gray', '-singlefile',
                        '-x', str(x), '-y', str(y), '-W', str(w), '-H', str(h), pdf], capture_output=True).stdout
    m = re.match(rb'P5\s+(\d+)\s+(\d+)\s+\d+\s', d)
    if not m: return None
    W, H = int(m.group(1)), int(m.group(2)); px = d[m.end():]
    return [i for i in range(H) if min(px[i * W:(i + 1) * W] or b'\xff') < 200]

def ink(pdf, pidx, box):
    """回傳這塊範圍裡第一列與最後一列有墨的 y（像素），全白回 None。"""
    rows = inkrows(pdf, pidx, box)
    if rows is None: return (0, box[3])
    return (rows[0], rows[-1]) if rows else None

def crop(pdf, n, out, pages=None, stems=None):
    # pages 可以由呼叫端先算好重複使用：同一份 PDF 要裁很多題時，boxes() 佔掉幾乎全部時間
    # （pdftotext -bbox-layout 整份重跑一次），一卷 10 題就是 10 倍（2026-09-23 補圖批次時加）
    if pages is None: pages = boxes(pdf)
    stems = stems or {}                       # {題號: 題幹}，給了才分得出內文數字與題號
    a = find_q(pages, n, stems.get(n))
    b = find_q(pages, n + 1, stems.get(n + 1))
    if a and b and b < a: b = None            # 下一題不可能在前面，當成找不到
    # ⚠ 不要用 SystemExit：批次裁圖時 except Exception 攔不到，整批會從中間斷掉
    if a is None: raise ValueError('找不到第 %d 題' % n)
    pi, y0 = a
    k = DPI / 72.0
    pg = pages[pi]
    # 內文左右邊界（取整頁文字的實際範圍）
    xs = [l['x0'] for p in pages for l in p['lines']] or [40]
    xe = [l['x1'] for p in pages for l in p['lines']] or [pg['w'] - 40]
    x0, x1 = max(min(xs) - 6, 0), min(max(xe) + 6, pg['w'])
    def render(pidx, ytop, ybot, path):
        X, Y, W, H = int(x0 * k), int(ytop * k), int((x1 - x0) * k), int((ybot - ytop) * k)
        r = ink(pdf, pidx, (X, Y, W, H))
        if r is None: return False            # 整塊空白（題目剛好在頁尾結束）
        top = max(r[0] - 14, 0); H = min(r[1] + 14, H) - top; Y += top
        args = ['-x', str(X), '-y', str(Y), '-W', str(W), '-H', str(H)]
        subprocess.run(['pdftoppm', '-r', str(DPI), '-f', str(pidx + 1), '-l', str(pidx + 1),
                        '-png', '-singlefile'] + args + [pdf, path[:-4]], check=True)
        return True
    def gap(p, y):
        """第 p 頁、題號行頂端在 y 的那一題，上緣該切在哪裡。
        題號行裡的分數、矩陣、右側電路圖常比文字高，照文字框切會切掉公式或帶進下一題的上半截；
        所以在「上一行真正的文字」與題號行之間找最寬的空白，切在空白的中間（2026-12-07）"""
        ls = pages[p]['lines']; mid = y + 6
        def is_text(l):
            if re.search(r'[\u3400-\u9fff]{4}|[A-Za-z]{12}', l['t']) or HEAD.search(l['t'].strip()): return True
            if re.match(r'^\s*(?:[(（]?[A-D][)）.．、]|[\ue000-\uf8ff⑴-⒵])', l['t']): return True
            # 選項記號與數字常不在文字層，整列只剩「日　日　日　日」：同高度有好幾段、橫跨半頁就是選項列
            row = [m for m in ls if abs(m['y0'] - l['y0']) < 1.5]
            return (max(m['x1'] for m in row) - min(m['x0'] for m in row) > 200
                    and (len(row) >= 3 or len(row) == 2 and any(re.search(r'[\u3400-\u9fff]', m['t']) for m in row)))
        real = [(l['y0'] + l['y1']) / 2 for l in ls if (l['y0'] + l['y1']) / 2 < mid - 8 and is_text(l)]
        top = max([mid - 60, 0] + real); H = int((mid - top) * k)
        rows = inkrows(pdf, p, (int(x0 * k), int(top * k), int((x1 - x0) * k), H))
        if rows is None: return y
        has, runs, st = set(rows), [], None
        for i in range(H + 1):
            if i < H and i not in has: st = i if st is None else st
            elif st is not None: runs.append((i - st, st, i)); st = None
        if not runs: return y
        w, s, e = max(runs)
        return top + (s + e) / 2 / k
    def bottom(p, y): return gap(p, y)
    def page_top(p):
        hs = [l['y1'] for l in pages[p]['lines'] if l['y0'] < 110 and HEAD.search(l['t'].strip())]
        return max(hs) + 5 if hs else 20.0
    def page_bot(p):
        fs = [l['y0'] for l in pages[p]['lines'] if l['y0'] > pages[p]['h'] * .6 and FOOT.search(l['t'])]
        return min(fs) - 2 if fs else pages[p]['h'] - 12
    ytop = gap(pi, y0)
    with tempfile.TemporaryDirectory() as td:
        parts = []
        if b and b[0] == pi:
            if render(pi, ytop, bottom(pi, b[1]), td + '/p0.png'): parts.append(td + '/p0.png')
        else:
            if b is None and pi + 1 < len(pages):
                # 最後一題：本頁 y0 以下湊不齊 A~D 就代表續到下一頁
                have = sum(1 for L in 'ABCD'
                           if any(l['y0'] >= y0 and re.match(r'^\s*%s\s*[.．、]' % L, l['t']) for l in pg['lines']))
                if have < 4: b = (pi + 1, pages[pi + 1]['h'] - 12)
            last = b[0] if b else pi
            # ⚠ 一題可能橫跨三頁以上（選項是整頁圖時常見）：中間每一頁都要接進來，不能只接頭尾
            for p in range(pi, last + 1):
                top = ytop if p == pi else page_top(p)
                bot = bottom(p, b[1]) if (b and p == b[0]) else page_bot(p)
                if bot - top < 8: continue
                f = td + '/p%d.png' % p
                if render(p, top, bot, f): parts.append(f)
        if not parts:
            # 兩題之間量不出高度（例如題號緊接在頁尾）：至少把題號那一頁的下半頁裁出來
            f = td + '/only.png'; render(pi, ytop, pg['h'] - 12, f); parts = [f]
        if len(parts) == 1:
            png = parts[0]
        else:
            args = []
            for f in parts: args += ['-i', f]
            ins = ''.join('[%d:v]' % i for i in range(len(parts)))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + args +
                           ['-filter_complex', ins + 'vstack=inputs=%d[o]' % len(parts), '-map', '[o]', td + '/c.png'], check=True)
            png = td + '/c.png'
        os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
        # 四周補一點白：排得緊的卷切線貼著字，直接貼在頁面上看起來像被切掉
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', png, '-vf', 'pad=iw:ih+16:0:8:white', td + '/w.png'], check=True)
        subprocess.run(['cwebp', '-quiet', '-q', '82', td + '/w.png', '-o', out], check=True)
    return out

if __name__ == '__main__':
    crop(sys.argv[1], int(sys.argv[2]), sys.argv[3])
    print(sys.argv[3], os.path.getsize(sys.argv[3]))
