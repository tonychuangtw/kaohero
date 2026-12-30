# -*- coding: utf-8 -*-
"""cloze.py — 從原卷版面讀題組：文章＋克漏字（題號後面直接接四個選項、沒有題幹）。

gen_civil 轉檔時用：克漏字題以前會因為「題幹過短」整題變成圖片。
groups(pdf) 回傳 [(起, 迄, 文章)]；options(pdf) 回傳 {題號: [四個選項]}（只有沒題幹的題）。"""
import re
import subprocess
from clean_compat import fix

NUM = '\x01'      # bymark 內部記號：這行開頭原本是題號
MK = ''
HEAD = re.compile(r'請依下[文列][^\n]{0,20}?第\s*(\d+)\s*題?\s*(?:至|到|~|～|-)\s*第?\s*(\d+)\s*題')
JUNK = re.compile(r'^\s*(?:代號[：:].*|頁次[：:].*|\d{4,5}([-、－]\d+)*|[（(]?請接(?:背面|第.頁)[）)]?|.*全[一二三四]張.*|.*[（(](?:正面|背面|第.頁)[）)].*|類\s*科.*|科\s*目[：:].*|等\s*別.*|.*考試試題.*)\s*$')


def lines(pdf):
    t = subprocess.run(['pdftotext', '-layout', pdf, '-'], stdin=subprocess.DEVNULL, capture_output=True,
                       timeout=60).stdout.decode('utf-8', 'replace').replace('\f', '\n')
    return [l.rstrip() for l in t.split('\n') if l.strip() and not JUNK.match(l)]


def options(pdf, ls=None):
    ls = ls or lines(pdf); out = {}
    for i, l in enumerate(ls):
        m = re.match(r'^\s{0,6}(\d{1,3})\s*[-]?\s*(?=)', l)
        if not m: continue
        s = l[m.end():]; j = i + 1
        while MK[3] not in s and j < len(ls) and j < i + 4 and re.match(r'^\s*[%s]' % MK, ls[j]):
            s += ' ' + ls[j].strip(); j += 1
        o = re.match(r'^%s(.*)%s(.*)%s(.*)%s(.*)$' % tuple(MK), s)
        if o: out[int(m.group(1))] = [re.sub(r'\s+', ' ', x).strip() for x in o.groups()]
    return out


def groups(pdf, ls=None):
    ls = ls or lines(pdf); out = []
    for i, l in enumerate(ls):
        m = HEAD.search(l)
        if not m: continue
        a, b = int(m.group(1)), int(m.group(2))
        if not 0 < b - a < 12: continue
        body = []
        for x in ls[i + 1:]:
            if re.match(r'^\s{0,6}%d\s*[-]?(?:\s{1,}\S|[])' % a, x) and not re.match(r'^\s{0,6}%d [a-z]' % a, x): break
            if any(c in x for c in MK): body = []; break      # 走過頭：文章裡不該有選項代號
            body.append(x)
        if body: out.append((a, b, join(body)))
    # 沒有引導語的克漏字：往上找到前一題的選項為止，中間那段要真的含有這些格號
    opt = options(pdf, ls); got = {n for a, b, _ in out for n in range(a, b + 1)}
    for a in sorted(opt):
        if a in got: continue
        i = next(k for k, x in enumerate(ls) if re.match(r'^\s{0,6}%d\s*[\ue0c6-\ue0cf]?\s*\ue18c' % a, x))
        j = i
        while j and not any(c in ls[j - 1] for c in MK) and i - j < 45: j -= 1
        while j < i and not (re.match(r'^\s{3,}\S', ls[j]) or len(ls[j]) > 85): j += 1      # 前一題選項的續行
        body = ls[j:i]; t = ' '.join(body)
        has = lambda n: re.search(r'(?<![\d.,])%d(?![\d.,]*\d)' % n, t)
        b = a
        while b + 1 in opt and has(b + 1): b += 1
        if b == a or not has(a) or len(t) < 150: continue
        out.append((a, b, join(body))); got |= set(range(a, b + 1))
    return sorted(out)


def join(body):
    ind = min((len(x) - len(x.lstrip()) for x in body), default=0); t = ''
    for x in body:
        first = len(x) - len(x.lstrip()) - ind >= 3
        s = re.sub(r'\s+', ' ', x.strip())
        if not t: t = s
        elif first or re.match(r'(?:[A-Z][A-Za-z]*|[甲乙丙]) ?[:：]', s): t += '\n' + s
        elif re.search(r'[一-鿿，。；、：」』]$', t) and re.match(r'[一-鿿「『（，。]', s): t += s
        else: t += ' ' + s
    return t


def apply(pdf, qs):
    """把題組文章與克漏字選項補進 parse_questions 的結果（就地改）。"""
    ls = lines(pdf); opt = options(pdf, ls); by = {q['n']: q for q in qs}; k = 0
    for a, b, t in groups(pdf, ls):
        if re.search(r'[\ue000-\uf8ff]', t): continue
        for n in range(a, b + 1):
            q = by.get(n)
            if not q: continue
            q['psg'] = t
            if n in opt and all(opt[n]):
                q['q'] = '依短文選出第 %d 格最適合的答案' % n; q['o'] = opt[n]; q.pop('needfig', None); k += 1
        p = by.get(a - 1)
        if p and p.get('o'):      # 前一題最後一個選項黏到文章開頭
            i = p['o'][-1].find(t[:25])
            if i > 0: p['o'][-1] = p['o'][-1][:i].strip()
    return k


def bymark(pdf, expect):
    """題號切不齊時的退路：用選項代號（造字 E18C～E18F）切題，數目剛好等於答案數才算。"""
    ls = lines(pdf)
    k = next((i for i, l in enumerate(ls) if re.search(r'共\s*\d+\s*題', l)), -1)
    ls = [l for l in ls[k + 1:] if not re.match(r'^\s*(?:禁止使用電子|論試卷上作答|該題不予計分|[\d、－-]{5,}\s*$)', l)]
    qs, stem, opt = [], [], None
    en = sum(c.isascii() and c.isalpha() for l in ls for c in l) > sum('一' <= c <= '鿿' for l in ls for c in l)
    for l in ls:
        num = re.match(r'^\s{0,6}%d(?=[\s\ue0c6-\ue0cf「A-Z])' % (len(qs) + 1), l)
        if num and MK[0] not in l and (not qs or MK[3] in qs[-1][1]): l = NUM + l[num.end():]
        if MK[0] in l or opt is not None and any(c in l for c in MK):
            if MK[0] in l:
                h, l = l.split(MK[0], 1)
                if h.strip(): stem.append(h)
                opt = ''; qs.append([stem, '']); stem = []; l = MK[0] + l
            qs[-1][1] += ' ' + l.strip()
        elif opt is not None and MK[3] not in qs[-1][1]: qs[-1][1] += ('' if not en else ' ') + l.strip()
        elif not stem and qs and not num and not en and not re.match(r'^\s*(?:請依|閱讀|「)', l):
            qs[-1][1] += l.strip()                      # 選項 D 的續行
        else: stem.append(l)
    if len(qs) != expect: return []
    out, psg, end = [], '', 0
    gap = lambda l: (l[:len(l) - len(l.lstrip())] + re.sub(r'(?<=[^\s])\s{4,}(?=\S)', ' ＿＿＿ ', l.strip())) if en else l
    for i, (st, op) in enumerate(qs):
        n = i + 1
        o = re.match(r'^\s*%s(.*)%s(.*)%s(.*)%s(.*)$' % tuple(MK), op)
        if not o: return []
        st = [x for x in st if not re.match(r'^\s*%d\s*[\ue0c6-\ue0cf]?\s*$' % n, x)]
        h = next((k for k, x in enumerate(st) if HEAD.search(x)), None)
        if h is not None:
            end = int(HEAD.search(st[h]).group(2)); st = st[h + 1:]
            c = next((k for k, x in enumerate(st) if x.startswith(NUM)), None)
            if c is None and i + 1 < len(qs) and qs[i + 1][0]: c = len(st) - 1      # 沒有題號：最後一行是題目
            if c is None: c = len(st)
            psg, st = join([x.replace(NUM, ' ') for x in st[:c]]), st[c:]
        elif any(x.startswith(NUM) for x in st):                                     # 題號之前的是頁首殘留或說明
            st = st[next(k for k, x in enumerate(st) if x.startswith(NUM)):]
        t = join([gap(x.replace(NUM, '  ')) for x in st]) if st else ''
        q = {'n': n, 'q': t.strip() or '依短文選出第 %d 格最適合的答案' % n,
             'o': [re.sub(r'\s+', ' ', x).strip() for x in o.groups()]}
        if n <= end: q['psg'] = psg
        out.append(q)
    return out


# 選項 D 尾巴黏到的東西：頁首、科目代碼、題組引導語、日文大題說明
TAIL = re.compile(r'(?:\s*\||\s*(?:\d{5}\s*(?:[|｜]?\s*全一張|[-－]\s*\d{5}\b|[|｜]))[^\n]*'
                  r'|\s*1\d\d\s*年\s*(?:公\s*務\s*人\s*員|特\s*種\s*考\s*試|國\s*軍\s*上\s*校).*'
                  r'|\s*(?:請依|請?閱讀|依)(?:下文|上文|下列情境)[^。？]{0,12}回答(?:下列)?第.*)$', re.S)
JA = re.compile(r'(下線(?:部|の)[^。]*(?:なさい|ものはどれか)。)$')


def tidy(pdf, qs):
    """切掉選項 D 黏到的尾巴；題幹裡「A、B 兩人」「P. A. Samuelson」換行後被當成選項 A 的接回去；英文續行補空格。"""
    raw = re.sub(r'\s', '', fix('\n'.join(lines(pdf))))
    for q in qs: q['q'] = fix(q['q'] or ''); q['o'] = [fix(x or '') for x in q['o']]
    mark = bymark(pdf, len(qs))
    ns = lambda t: re.sub(r'\s', '', t)
    for i, q in enumerate(qs):
        if len(q['o']) < 4: continue
        d = TAIL.sub('', q['o'][-1]).strip()
        m = JA.search(d)
        if m and m.start() and i + 1 < len(qs):
            d = d[:m.start()].strip()
            qs[i + 1]['q'] = m.group(1) + '\n' + qs[i + 1]['q']
        if d: q['o'][-1] = d
        a = re.match(r'^(.{4,}[？：:?].*?)A\s*[.．]\s*(.+)$', q['o'][0], re.S)
        if a and q['q']:
            for sep in ('A、', 'A.', 'A'):
                if ns(q['q'])[-6:] + sep + ns(a.group(1))[:6] in raw:
                    sp = ' ' if sep != 'A、' else ''
                    q['q'] = q['q'].rstrip() + (' ' if q['q'][-1].isascii() else '') + sep + sp + a.group(1).strip()
                    q['o'][0] = a.group(2).strip(); break
        if mark:
            x, y = q['o'][-1], mark[i]['o'][3]
            if len(y) > 12 and len(x) > len(y) and x.startswith(y) and re.search(r'[a-z,]$', y) and re.match('[a-zA-Z]', x[len(y):]):
                q['o'][-1] = y + ' ' + x[len(y):]


if __name__ == '__main__':
    import sys
    for p in sys.argv[1:]:
        ls = lines(p)
        print(p); [print('  ', a, b, repr(t[:150]), '…', repr(t[-80:])) for a, b, t in groups(p, ls)]
        print('  ', options(p, ls))
