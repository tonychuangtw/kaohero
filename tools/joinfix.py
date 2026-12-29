#!/usr/bin/env python3
"""外文換行少空格：原卷在單字之間換行，轉檔接成一個字（beingsabotaged）。照原卷換行處補回空格。
用法：joinfix.py out.json [pid…]   （pid 省略＝全站；PDF 對照用 tools/pid-pdf.json）→ 再 node tools/set-join.js out.json --write
也可 import：pairs(pdf) 取換行處的（前行尾, 後行頭），mend(字串, pairs) 回補好的字串"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clean_compat import fix
LAT = r"A-Za-zÀ-ÖØ-öø-ÿĀ-ɏЀ-ӿḀ-ỹ"
PUA = re.compile('[-]')


def pairs(pdf):
    out = set()
    for mode in (['-layout'], []):
        x = subprocess.run(['pdftotext', *mode, pdf, '-'], capture_output=True, text=True, timeout=60,
                           stdin=subprocess.DEVNULL).stdout
        L = [re.sub(r'\s+', ' ', PUA.sub('', l)).strip() for l in fix(x).replace('\f', '\n').split('\n')]
        L = [l for l in L if l]
        for a, b in zip(L, L[1:]):
            # 前行要以外文字收尾（可帶標點）、後行以外文字開頭；連字號斷字不動
            if not re.search(r"[%s][%s’'\"”)]*[,.;:!?]?[”\"’)]?$|[%s] \d+[,.]?$" % (LAT, LAT, LAT), a): continue
            if not re.match(r"[\"“‘'(]?[%s]" % LAT, b): continue
            if len(a) < 25: continue
            out.add((a[-14:], b[:10]))
    return out


def mend(s, ps):
    for a, b in ps:
        if a + b in s: s = s.replace(a + b, a + ' ' + b)
    return s


if __name__ == '__main__':
    R = os.environ.get('KH_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    pm = json.load(open(R + '/tools/pid-pdf.json'))
    only = sys.argv[2:]
    res, miss = {}, 0
    part = os.environ.get('KH_PART')  # 例 0/4：分四份同時跑
    k, m = map(int, (part or '0/1').split('/'))
    for i, (pid, v) in enumerate(pm.items()):
        if (only and pid not in only) or i % m != k: continue
        f, pdf = R + '/js/data/exam/%s.js' % pid, os.path.expanduser('%s/pdf/%s_q.pdf' % (v[0], v[1]))
        if not os.path.exists(f): continue
        if not os.path.exists(pdf): miss += 1; continue
        t = open(f).read()
        if not re.search('[%s]{4}' % LAT, t[t.index('= {'):]): continue
        p = json.loads(t[t.index('= {') + 2:].strip().rstrip(';'))
        ps = None
        for q in p['qs']:
            if not re.search('[%s]{4}' % LAT, q['q'] + '\n'.join(q['o']) + q.get('psg', '')): continue
            if ps is None: ps = pairs(pdf)
            n = {'q': mend(q['q'], ps), 'o': [mend(o, ps) for o in q['o']]}
            if q.get('psg'): n['psg'] = mend(q['psg'], ps)
            d = {k: w for k, w in n.items() if w != q[k]}
            if d: res.setdefault(pid, {})[q['n']] = d
    json.dump(res, open(sys.argv[1], 'w'), ensure_ascii=False)
    print('卷', len(res), '題', sum(map(len, res.values())), '沒有 PDF', miss)
