#!/usr/bin/env python3
"""上下標還原：pdftotext 會把上下標弄丟（¹²³I → I）或推到行尾（「琥珀-2 -2」其實是下一題的 10⁻²）。
原卷 PDF 每個字都有字級與基線，這支照座標找出上下標，放回題幹與選項正確的位置。只動上下標與它旁邊的空格，其他字一個都不改；
對不起來的欄位整欄不動。

  ~/.venvs/pdf/bin/python tools/supfix.py out.json [pid …]     # 不給 pid＝全站；要有 tools/pid-pdf.json 對照
  node tools/set-text.js out.json --write
"""
import json, os, re, subprocess, sys, unicodedata
from collections import Counter
from multiprocessing import Pool
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUP = dict(zip('0123456789+-=()nm', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿᵐ'))
SUB = dict(zip('0123456789+-=()', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎'))
BACK = {v: k for k, v in {**{a: b for a, b in SUP.items()}}.items()}
BACK.update({v: k for k, v in SUB.items()})
DASH = dict.fromkeys(map(ord, '−–—－‐‑﹣'), '-')
DASH.update({ord('＋'): '+', ord('﹢'): '+', ord(''): '-', ord(''): '+'})


def nz(c):
    """比對用：一個字轉成標準寫法，空白回空字串。"""
    if c in BACK:
        return BACK[c]
    c = unicodedata.normalize('NFKC', fix(c)).translate(DASH)
    c = {'，': ',', '：': ':', '；': ';', '？': '?', '！': '!', '（': '(', '）': ')', '’': "'", '‘': "'", '“': '"', '”': '"'}.get(c, c)
    return re.sub(r'\s', '', c)


def stream(pdf):
    """下標通常是本文字級的 0.65；106 年第二次醫事卷是 0.83，一個都沒找到時放寬再找一次。"""
    r = scan(pdf, .8)
    return r if r[1] else scan(pdf, .87)


def scan(pdf, ratio):
    """→ base（本文字串）, runs[(位置, 文字, 'sup'/'sub', 左間距, 右間距)]，間距以字級為單位"""
    base, runs = [], []
    for page in pymupdf.open(pdf):
        cs = []
        for b in page.get_text('rawdict')['blocks']:
            for l in b.get('lines', []):
                if abs(l['dir'][1]) > .1:
                    continue
                for s in l['spans']:
                    for c in s['chars']:
                        if c['c'].strip() and c['c'] != '　':
                            cs.append((c['origin'][1], c['bbox'][0], c['bbox'][2], s['size'], c['c']))
        if not cs:
            continue
        main = Counter(round(c[3]) for c in cs).most_common(1)[0][0]
        big = sorted(c for c in cs if c[3] >= main * ratio)
        small = [c for c in cs if c[3] < main * ratio]
        lines = []
        for c in big:
            if lines and c[0] - lines[-1][0] < 2.6:
                lines[-1][1].append(c + ('',))
            else:
                lines.append([c[0], [c + ('',)]])
        for c in small:
            best = None
            for L in lines:
                d = c[0] - L[0]
                if -main * .75 < d < main * .5 and (best is None or abs(d) < abs(best[0])):
                    near = min((max(c[1] - x[2], x[1] - c[2], 0) for x in L[1] if x[5] == ''), default=99)
                    if near < main * 2.5:
                        best = (d, L)
            if best:
                d = best[0]
                best[1][1].append(c + ('sup' if d < -main * .12 else 'sub' if d > main * .06 else 'same',))
        for _, L in lines:
            L.sort(key=lambda c: c[1])
            i = 0
            while i < len(L):
                if L[i][5] in ('', 'same'):
                    base += [(x, ) for x in nz(L[i][4])]
                    i += 1
                    continue
                j = i
                while j + 1 < len(L) and L[j + 1][5] == L[i][5] and L[j + 1][1] - L[j][2] < main * .35:
                    j += 1
                t = ''.join(nz(x[4]) for x in L[i:j + 1])
                lg = (L[i][1] - L[i - 1][2]) / main if i else 9
                rg = (L[j + 1][1] - L[j][2]) / main if j + 1 < len(L) else 9
                if ratio > .8 and re.fullmatch(r'(\d{1,3}|[A-D])\.', t):   # 這種卷的題號、選項標記也是小字
                    base += [(x, ) for x in t]
                elif t:
                    runs.append((len(base), t, L[i][5], lg, rg))
                i = j + 1
    return ''.join(x[0] for x in base), runs


def conv(t, kind, prev, nxt):
    if kind == 'sup':
        if t in ('o', '0', '。', '○') and nxt in ('C', 'F') and (prev.isdigit() or not prev):
            return '°'
        if all(c in SUP for c in t) and t not in ('n', 'm', '(', ')'):
            return ''.join(SUP[c] for c in t)
        if prev and re.match(r'[0-9A-Za-z)]', prev) and re.match(r'^[-+]?[0-9.]*[0-9][0-9.]*[A-Za-z]{0,2}$|^-[A-Za-z0-9./]+$|^n[-+]\d$|^[ntxk]$', t) and (prev in 'e0)' or t[0] in '-+'):
            return '^' + (t if len(t) == 1 else '(' + t + ')')
        if prev and re.match(r'[A-Za-z0-9)]', prev) and re.match(r'^-?[0-9]*[./][0-9]+$', t):
            return '^(' + t + ')'                                # K^(1/3)
        if prev and re.match(r'[A-Za-z)]', prev) and re.match(r'^[-+0-9./αβγθλσ]*[αβγθλσ][-+0-9./αβγθλσ]*$', t):
            return '^' + (t if len(t) == 1 else '(' + t + ')')   # K^αL^(1-α)
        return t
    return ''.join(SUB[c] for c in t) if all(c in SUB for c in t) else t


def field(txt, G, runs, lo, hi):
    """txt 放到 G[lo:hi] 裡比；回 (g0, g1, 新文字, 多出來的字) 或 None"""
    RAT = runs[1]
    B = []                                    # (標準字, 原字位置)
    for i, c in enumerate(txt):
        for x in nz(c):
            B.append((x, i))
    if not B:
        return None
    s = ''.join(b[0] for b in B)
    cand = []
    for skip in range(0, min(6, len(s))):      # 開頭可能是殘留的上下標
        if skip and not re.match(r'^[-+0-9a-zA-Z.]+$', s[:skip]):
            break
        for k in (12, 7, 4, 2, 1):
            key = s[skip:skip + k]
            if len(key) < min(k, len(s) - skip) or not key:
                continue
            p = G.find(key, lo, hi)
            while p >= 0 and len(cand) < 40:
                cand.append((skip, p))
                p = G.find(key, p + 1, hi)
    best = None
    for skip, p in dict.fromkeys(cand):
        ex = list(range(skip))
        g, i, at = p, skip, {}
        seen = set()
        while i < len(B):
            hit = next((t for t in RAT.get(g, ()) if (g, t) not in seen and s.startswith(t, i)), None)
            if hit and i > skip:                  # 上下標就在原位：先吃掉，免得對到後面下一題的題號
                seen.add((g, hit))
                ex += range(i, i + len(hit))
                i += len(hit)
                continue
            if g < hi and B[i][0] == G[g]:
                at[i] = g
                g += 1
            else:
                ex.append(i)
                if len(ex) > 24 + 4 * len(seen) or not re.match(r"[-+0-9A-Za-z=().,/*αβγδ∞'°]", B[i][0]):
                    break
            i += 1
        else:
            if len(at) >= max(1, len(B) * .4) and (best is None or len(ex) < len(best[0])):
                best = (ex, p, g, at)
                if not ex:
                    break
    if not best:
        return None
    ex, g0, g1, at = best
    return g0, g1, B, ex, at


def rebuild(txt, r, runs, G):
    g0, g1, B, ex, at = r
    inside = [x for x in runs if g0 <= x[0] <= g1]
    kill = {B[i][1] for i in ex}
    pos = {g: B[i][1] for i, g in at.items()}   # 本文位置 → 原字串位置
    out, ins = [], {}
    for x in inside:
        ins.setdefault(x[0], []).append(x)
    owner = {v: g for g, v in pos.items()}
    def put(g, keep=False):
        todo = ins.pop(g, [])
        for p, t, kind, lg, rg in todo:
            pv = G[g - 1] if g > g0 else ''
            if g == g1 and lg > .3:              # 欄尾隔很開的小字＝頁碼、圖裡的字，不是這欄的
                continue
            while out and out[-1] == ' ':
                out.pop()
            if out and lg > .16 and out[-1] not in '（，、；。：？「(':
                out.append(' ')
            out.append(conv(t, kind, pv if lg <= .3 else '', G[g] if g < len(G) else ''))
            out.append('\0' if rg <= .16 and not (keep and p == todo[-1][0] and t is todo[-1][1]) else ' ')
    for i, c in enumerate(txt):
        if i in kill:
            continue
        if i in owner:
            put(owner[i], i > 1 and txt[i - 1] == ' ' and i - 2 in kill)   # 上下標本來就在原位，後面的空格是原有的
        if c == ' ' and out and out[-1] in (' ', '\0'):
            continue
        out.append(c)
    put(g1)
    s = ''.join(out)
    s = re.sub(r'\0 ?', '', s)
    s = re.sub(r',(?=[\u4e00-\u9fff])', '，', s) if '，' in txt else s
    s = re.sub(r'⁹⁹m(?=Tc)', '⁹⁹ᵐ', s)
    s = re.sub(r'(?<=[㎝㎜A-Za-z]) +(?=[²³](?![0-9⁰-⁹A-Z]))', '', s)
    s = re.sub(r'(?<=[分米尺秒A-Za-z0-9]) +(?=[⁰¹²³⁴-⁹⁺⁻]+(?![⁰¹²³⁴-⁹⁺⁻ᵐA-Za-z]| [A-Z]))', '', s)   # 公尺 ² → 公尺²
    s = re.sub(r'(^|(?<=[\s，、（]))([¹²³⁴-⁹][⁰¹²³⁴-⁹]*) (?=[A-Z])', r'\1\2', s)                    # ¹²³ I → ¹²³I
    s = re.sub(r' +(?=[，。、；：？！）」])', '', s)
    s = re.sub(r' {2,}', ' ', s).strip()
    if '～' in txt:
        s = s.replace('~', '～') if '~' not in txt else s
    # 行尾殘字剛好等於下一題題號（支配1 3｜13.）會被當成本文留下來：跟剛放回去的上下標一樣就拿掉
    m = re.search(r'(?<=[\u4e00-\u9fff）])[0-9](?: [0-9])*$', s)
    if m and m[0].replace(' ', '') == ''.join(nz(c) for c in s[:m.start()] if c in BACK and nz(c).isdigit()):
        s = s[:m.start()]
    for m in re.finditer(r'([\u4e00-\u9fff]) ([\u4e00-\u9fff])', s):      # 拿掉殘字後留下的空格
        if m[0] not in txt:
            s = s.replace(m[0], m[1] + m[2])
    return s


SB, SP = '₀-₉₊₋', '⁰¹²³⁴-⁹⁺⁻'


def flat(v):
    """攤平成一般字（^、括號、空白拿掉），用來數字元有沒有增減"""
    v = re.sub(r'\^\(([^)]*)\)', r'\1', v).replace('^', '')
    return Counter(c for c in ''.join(map(nz, v)) if c.isalnum() or c in '+-*.')


def odd(x, z):
    """改完長得不對勁：上下標懸空、尾巴多字、標點被挪、冒出原本沒有的一般數字"""
    if re.search(rf'(?:^|[\s，：、。；（])[{SB}]+(?![{SB}{SP}A-Za-z])', z) or re.search(rf'(?:^|[\s，：、。；（])[⁺⁻]+(?:\s|$)', z):
        return '懸空'
    if re.search(rf'[{SB}]\*[{SB}]|[{SP}] [{SP}]|[{SB}] [{SB}]', z):
        return '拆開'
    if re.search(r' [-+0-9]+$', z) and re.search(r'(\S+)$', z).group(1) != re.search(r'(\S+)$', x).group(1):
        return '尾巴'
    if re.search(r' [0-9]$', z) and re.search(rf'[{SB}{SP}^)] [0-9]$', z):
        return '尾巴'
    if Counter(c for c in z if c in '0123456789') - Counter(c for c in re.sub(r'[⁰¹²³⁴-⁹₀-₉]', lambda m: nz(m[0]), x) if c.isdigit()):
        return '多一般數字'
    if re.search(r'₌|₋⁺|e⁻ \d', z) or re.search(r'([A-Z])\1[₀-₉]|([₀-₉])B\b(?=[^a-zA-Z]|$)', z) and 'BB' in z + x:
        return '算式'
    if re.search(r'(?<![0-9.,])10[0-9]{1,2}(?= ?[～~、，-])', z) and re.search(r'10[⁰¹²³⁴-⁹⁻]', z):
        return '只還原一半'
    for m in re.finditer(rf'([₀-₉])\1', z):
        if nz(m[1]) * 2 not in x:
            return '疊字'
    a, b = (re.findall(r'[A-Za-z\u4e00-\u9fff，：、。；]', re.sub(r'\^\([^)]*\)|\^.|99m|⁹⁹ᵐ', '', v)) for v in (x, z))
    if '^' not in z and 'ᵐ' not in z and len(a) == len(b) and a != b:
        return '標點挪位'
    return ''


def paper(a):
    pid, m, qs = a
    pdf = f'{m[0]}/pdf/{m[1]}_q.pdf'
    if not os.path.exists(pdf):
        return pid, None, {}
    try:
        G, runs = stream(pdf)
    except Exception as e:
        return pid, None, {}
    st, out, last = Counter(), {}, 0
    if not runs:
        return pid, out, st
    rat = {}
    for x in runs:
        rat.setdefault(x[0], []).append(x[1])
    both = (runs, rat)
    loc = []
    for n, q, o, nf in qs:                       # 先定位每一題
        if nf:
            continue
        hi = min(len(G), last + 6000)
        r = field(q, G, both, last, hi)
        if not r or (len(r[2]) < 5 and r[0] - last > 400):
            st['題幹對不到'] += 1
            continue
        loc.append((n, q, o, r))
        last = r[1]
    moved = set()
    for k, (n, q, o, r) in enumerate(loc):
        end = loc[k + 1][3][0] if k + 1 < len(loc) else min(len(G), r[1] + 1500)
        fs, p = [(q, r)], r[1]
        for x in o:
            y = field(x, G, both, p, end)
            fs.append((x, y))
            if y:
                p = y[1]
        # 題號、選項標記附近的殘留可能是前後行的上下標，範圍放寬到前後各一題
        pool = Counter(''.join(t for g, t, *_ in runs if r[0] - 160 <= g <= end + 160))
        new = []
        for j, (x, y) in enumerate(fs):
            if not y:
                new.append(x)
                if x:
                    st['欄位對不到'] += 1
                continue
            e = Counter(y[2][i][0] for i in y[3])
            if e - pool:
                st['多出來的字不是上下標'] += 1
                new.append(x)
                continue
            nb = [z for jj, (_, z) in enumerate(fs) if z and jj != j and (z[0] == y[1] or z[1] == y[0])]
            if nb and any(g in (y[0], y[1]) for g, *_ in runs):
                st['邊界分不清'] += 1
                new.append(x)
                continue
            z = rebuild(x, y, runs, G)
            # 字母的順序不准變（例外：99m 的 m、寫成 ^ 的指數）
            a, b = (''.join(c for c in ''.join(map(nz, re.sub(r'99m|⁹⁹ᵐ|\^\([^)]*\)|\^.', '', v))) if c.isalpha()) for v in (x, z))
            if a != b and not ('^' in z and not Counter(b) - Counter(a)) and not re.search(r'\dm\b', x):
                st['字母數不合'] += 1
                z = x
            w = odd(x, z) if z != x else ''
            if re.fullmatch(r'[A-Za-z]+[0-9]+', x) and flat(x) - flat(z):      # 選項就是「A1」，不會是殘字
                w = '少字'
            if w:
                st[w] += 1
                z = x
            new.append(z)
        # 拿掉的字要在同一題別處補回來；D 選項尾巴直接黏在中文後面的殘字例外（屬於下一題）
        old = [q, *o]
        gain = sum((flat(z) - flat(x) for x, z in zip(old, new)), Counter())
        for j, (x, z) in enumerate(zip(old, new)):
            lost = flat(x) - flat(z)
            if lost - gain and not (j == len(o) and re.fullmatch(re.escape(z) + r'(?:[-+0-9. ]|(?<=99)m|TM)+', x) and re.search(r'[\u4e00-\u9fff）]$', z)):
                st['少字'] += 1
                new[j] = x
        if any(flat(x) != flat(z) for x, z in zip(old, new)):
            moved.add(n)
        if re.sub(r'\s', '', ''.join(new)) != re.sub(r'\s', '', q + ''.join(o)):
            out[n] = {'q': new[0], 'o': new[1:], 'mv': n in moved}
            st['改'] += 1
    return pid, out, st


if __name__ == '__main__':
    os.chdir(ROOT)
    dst, want = sys.argv[1], sys.argv[2:]
    M = json.load(open('tools/pid-pdf.json'))
    js = ("global.window={};const fs=require('fs');const w=process.argv.slice(1);const o={};for(const f of fs.readdirSync('js/data/exam')){"
          "const p=f.slice(0,-3);if(w.length&&!w.includes(p))continue;require(process.cwd()+'/js/data/exam/'+f);"
          "o[p]=window.APP_EXAM_PAPERS[p].qs.map(q=>[q.n,q.q,q.o,!!q.needfig])}process.stdout.write(JSON.stringify(o))")
    Q = json.loads(subprocess.run(['node', '-e', js, *want], capture_output=True, check=True).stdout)
    jobs = [(p, M[p], v) for p, v in Q.items() if p in M]
    res, tot = {}, Counter()
    with Pool(8) as ex:
        for pid, out, st in ex.imap_unordered(paper, jobs, chunksize=8):
            if out:
                res[pid] = out
            tot.update(st)
    json.dump(res, open(dst, 'w'), ensure_ascii=False, indent=0)
    print(f'{len(jobs)} 卷，要改 {len(res)} 卷 {sum(map(len, res.values()))} 題', dict(tot))
