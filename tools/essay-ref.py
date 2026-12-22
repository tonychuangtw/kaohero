# -*- coding: utf-8 -*-
"""申論題「參考架構」（q.ref）的挑題與寫入。批次流程見 tools/essay-ref-batch.sh。

  python3 tools/essay-ref.py targets [--limit 12] [--out q.txt]   倒出下一批要寫的題（同一科、新→舊）
  python3 tools/essay-ref.py count [--roc 115] [--left|--years]   有架構＋待寫＋跳過＋警示不寫＝總題數；--left 只印待寫數、--years 印各年度待寫（115:12,116:3，沒有印 0；規則同 targets）
  python3 tools/essay-ref.py drop <'key|年|題|卷' …>      從跳過清單移除（重審後要重寫）
  python3 tools/essay-ref.py set <refs.json> [--write]            驗格式、寫回 js/data/essay/<f>.js 與 essays.js 的計數

挑題順序：先挑 PRIORITY 類科的科目（考生最多的行政類），再依「掛幾個類科」由多到少；
同一科從最新年度往回寫。有圖表／公式警示（q.warn）的題不寫——看不到圖寫出來的架構不可靠。
一批只挑同一科的題，prompt 比較集中、模型也比較不會把不同科的觀念混在一起。
"""
import subprocess, os, sys, re, json, hashlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from gen_essay import load_papers

PRIORITY = ['社會行政', '一般行政', '一般民政', '人事行政', '勞工行政', '教育行政', '戶政', '法制', '財稅行政',
            '經建行政', '地政', '會計', '廉政', '司法行政', '行政警察']
RECENT = int(os.environ.get('ESSAY_RECENT', 110))   # 近年門檻（民國年）
REJ = os.path.join(HERE, 'essay-ref-rejects.json')   # 格式退回次數
SKIP = os.path.join(HERE, 'essay-ref-skips.json')   # 模型判定寫不出來的題，記下來不再挑（不然會無限重挑）
IDX = os.path.join(ROOT, 'js/data/essays.js')
# 法律科目（要引條號）只給 Claude 寫；其他科可以走 Gemini flash（Tony 2026-09-27「好」）。
# 名稱有「法」但不是法規科的：研究方法、抽樣方法、漁法、平差法、法文
LAW_RE = re.compile('法|登記|考銓|稅')   # 名稱沒有「法」但滿是條文的科目也算
NOT_LAW_RE = re.compile('方法|研究法|漁法|平差法|法文')
SCOPE = os.environ.get('ESSAY_SCOPE', 'all')   # all | law | nolaw
# 分片（2026-09-29 雲端 session 試點）：ESSAY_SHARD=i/n → 只挑 sha1(科目 key) % n == i 的科目，
# 讓本機 Gemini 批次與幾條雲端 session 同時寫而科目不重疊；不設＝全部。ESSAY_RECENT_ONLY=1 → 近年寫完就停，不回頭寫舊年度
SHARD = os.environ.get('ESSAY_SHARD', '')
RECENT_ONLY = os.environ.get('ESSAY_RECENT_ONLY') == '1'
# 允許的警示（2026-10-04 Tony「好」）：ESSAY_WARN_OK=pua → 只有 pua（少數符號轉檔成私用區字元、題意完整）的題也寫。
# fig／math 要看原卷那頁才寫得出來，不在這條。
WARN_OK = set(x for x in os.environ.get('ESSAY_WARN_OK', '').split(',') if x)


PDF_DIRS = [os.path.expanduser('~/exam-pdfs/%s/pdf' % d) for d in ('gao', 'local', 'pol')]
PAGE_CACHE = os.path.expanduser('~/.cache/essay-pages')


def _nsp(t):
    return re.sub(r'\s+', '', t or '')


def page_images(src, qtext):
    """有圖表／公式的題：把原卷裡這題所在的頁（題目跨頁就連下一頁）轉成 PNG，回傳路徑。找不到回 []。"""
    m = re.search(r'code=(\d+)&c=(\d+)&s=(\d+)', src)
    if not m: return []
    stem = '%s_%s_%s' % m.groups()
    pdf = next((os.path.join(d, stem + '_q.pdf') for d in PDF_DIRS if os.path.exists(os.path.join(d, stem + '_q.pdf'))), None)
    if not pdf: return []
    txt = subprocess.run(['pdftotext', pdf, '-'], capture_output=True).stdout.decode('utf-8', 'ignore')
    pages = [_nsp(x) for x in txt.split('\f')]
    q = _nsp(qtext)
    head, tail = q[:14], q[-10:]
    p0 = next((i for i, pg in enumerate(pages) if head and head in pg), None)
    if p0 is None:
        p0 = next((i for i, pg in enumerate(pages) if q[:6] and q[:6] in pg), None)
    if p0 is None: return []
    want = [p0]
    if tail and tail not in pages[p0] and p0 + 1 < len(pages) and pages[p0 + 1]: want.append(p0 + 1)
    os.makedirs(PAGE_CACHE, exist_ok=True)
    out = []
    for i in want:
        png = os.path.join(PAGE_CACHE, '%s_p%d.png' % (stem, i + 1))
        if not os.path.exists(png):
            subprocess.run(['pdftoppm', '-r', '110', '-png', '-singlefile', '-f', str(i + 1), '-l', str(i + 1),
                            pdf, png[:-4]], capture_output=True)
        if os.path.exists(png): out.append(png)
    return out


def writable(q):
    return not q.get('ref') and set(q.get('warn') or []) <= WARN_OK


def in_shard(k):
    if not SHARD: return True
    # 可用逗號合併多片（4/8,5/8），縮減支數時把幾片併給同一支（2026-10-02）
    h = int(hashlib.sha1(k.encode('utf-8')).hexdigest(), 16)
    return any(h % int(n) == int(i) for i, n in (x.split('/') for x in SHARD.split(',')))


def is_law(name):
    return bool(LAW_RE.search(name)) and not NOT_LAW_RE.search(name)


def load_idx():
    t = open(IDX, encoding='utf-8').read()
    return json.loads(t[t.index('= ') + 2:t.rindex(';')])


def save_idx(idx):
    open(IDX, 'w', encoding='utf-8').write(
        '/* 申論題科目索引（tools/gen_essay.py 產生，勿手改） */\nwindow.APP_ESSAY_SUBJ = '
        + json.dumps(idx, ensure_ascii=False, separators=(',', ':')) + ';\n')


def save_papers(f, key, ps):
    fn = os.path.join(ROOT, 'js/data/essay', f + '.js')
    head = open(fn, encoding='utf-8').read().split('window.APP_ESSAY_PAPERS[')[0]
    open(fn, 'w', encoding='utf-8').write(head + 'window.APP_ESSAY_PAPERS[%s] = %s;\n' % (
        json.dumps(key, ensure_ascii=False), json.dumps(ps, ensure_ascii=False, separators=(',', ':'))))


def cid(p):
    # 原卷代碼（考試_類科_科目），同一科同一年可能有兩份卷，題號會撞
    m = re.search(r'code=(\d+)&c=(\d+)&s=(\d+)', p.get('src') or '')
    return '_'.join(m.groups()) if m else '-'


def sid(k, p, n):
    # 跳過清單的鍵。2026-12-18 起帶原卷代碼：以前只有 科目|年|題號，跳過一份卷的題會連帶跳過同年另一份卷的
    return '%s|%d|%d|%s' % (k, p['roc'], n, cid(p))


def skips():
    return set(json.load(open(SKIP, encoding='utf-8'))) if os.path.exists(SKIP) else set()


def save_skips(sk):
    json.dump(sorted(sk), open(SKIP, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)


def find_q(ps, r, ok=lambda q: True):
    # 有帶卷代碼 p 就認卷；沒帶（舊格式）依卷序找第一題還沒寫的，targets 也是照卷序挑題
    return next(((p, q) for p in ps if p['roc'] == int(r['roc']) and (not r.get('p') or cid(p) == r['p'])
                 for q in p['qs'] if q['n'] == int(r['n']) and ok(q)), (None, None))


CJK = '\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef\u3000-\u303f'
COMMA = re.compile('(?<=[%s])[ ]*,[ ]*|,[ ]*(?=[%s])' % (CJK, CJK))


def tidy(ref):
    # 半形逗號夾在中文裡 → 全形。不動的：兩邊都是英數（1,200、f(x,y)、SQL）、
    # 函式／資料表欄位 R(編號,名稱)、括號裡逗號後有空格的座標與序對 (0, 任意, 6)、<T, 舊值>、
    # 全文用全形標點時的下標（Cp,醋酸、Vu,支承）
    ref = ref.strip()
    half = len(COMMA.findall(ref)); formal = ref.count('，') > 3 * half

    def one(m):
        i = m.start()
        line = ref[ref.rfind('\n', 0, i) + 1:i]
        st = []
        for j, ch in enumerate(line):
            if ch in '([{' or (ch == '<' and line[j + 1:j + 2].isalpha()): st.append(j)
            elif ch in ')]}>' and st: st.pop()
        if st:
            if m.group().endswith(' '): return m.group()
            j = st[-1]
            if j and line[j] == '(' and re.match(r"[A-Za-z0-9_']", line[j - 1]): return m.group()
            if line[j] in '{<': return m.group()
        if formal and not m.group().endswith(' ') and re.match('[A-Za-z]', line[-1:]): return m.group()
        return '，'
    return COMMA.sub(one, ref)


def rank(k, e):
    tr = [t.split('-', 1)[1] for t in e['tracks']]
    pri = min([PRIORITY.index(t) for t in tr if t in PRIORITY] or [99])
    return (pri, -len(e['tracks']), -e['nq'], k)


def targets(limit, out):
    idx = load_idx(); sk = skips()
    # 兩輪：先把所有科目的近年（RECENT 年起）寫完，再回頭寫舊年度（Tony 2026-09-25「好」：全部 5.6 萬題要一個月以上，近 5 年先上）
    total = 0; recent = 0; pick = None; old = None
    for k in sorted(idx, key=lambda k: rank(k, idx[k])):
        if SCOPE != 'all' and is_law(idx[k]['name']) != (SCOPE == 'law'):
            continue
        if not in_shard(k): continue
        ps = load_papers(idx[k]['f'], k)
        todo = [(p, q) for p in ps for q in p['qs']
                if writable(q) and sid(k, p, q['n']) not in sk]
        new = [t for t in todo if t[0]['roc'] >= RECENT]
        total += len(todo); recent += len(new)
        if new and pick is None: pick = (k, new[:limit])
        if todo and old is None: old = (k, todo[:limit])
    pick = pick or (None if RECENT_ONLY else old)
    if not pick:
        print('0 題（全部 %d，%d 年起 %d）' % (total, RECENT, recent)); return
    k, todo = pick
    e = idx[k]
    lines = ['科目：%s（%s，%s）' % (e['name'], {'gao': '高普考', 'local': '地方特考', 'pol': '警察特考'}[e['exam']], e['lv']),
             '考這科的類科：' + '、'.join(t.split('-', 1)[1] for t in e['tracks'][:12]), '']
    for p, q in todo:
        lines += ['### key=%s roc=%d n=%d p=%s（%d 分）' % (k, p['roc'], q['n'], cid(p), q['pt']), q['q'], '']
        w = q.get('warn') or []
        if 'fig' in w or 'math' in w:
            imgs = page_images(p['src'], q['q'])
            if imgs:
                lines[-1:-1] = ['（注意：本題有圖表或公式，上面的轉檔文字不完整。動筆前一定要先用 Read 工具打開原卷頁面圖：'
                                + '、'.join(imgs) + '，以圖上的題目、數據與公式為準。圖上看不清楚、或缺了圖就無法作答，這題就判 skip）']
            else:
                lines[-1:-1] = ['（注意：本題有圖表或公式，但找不到原卷頁面圖。題意不完整就判 skip）']
        if 'pua' in w:
            lines[-1:-1] = ['（注意：本題有少數符號在轉檔時變成無法顯示的字元（例如 \\ue000 這類私用區字元），'
                            '請依上下文推斷原本是什麼符號，在參考架構裡寫成正確的符號；推斷不出來而且會影響作答方向，這題就判 skip）']
    open(out, 'w', encoding='utf-8').write('\n'.join(lines))
    print('%d 題（全部 %d，%d 年起 %d）→ %s' % (len(todo), total, RECENT, recent, out))


BAD = re.compile('[✅❌📚]')
NO_ART = os.environ.get('ESSAY_NO_ARTICLE') == '1'
ART_RE = re.compile(r'第\s*[0-9０-９一二三四五六七八九十百]+\s*條')


def check(r):
    ref = r.get('ref', '')
    if not isinstance(ref, str): return '不是字串'
    n = len(ref)
    if n < 150 or n > 1500: return '長度 %d 不在 150～1500' % n
    if '【答題架構】' not in ref: return '缺【答題架構】'
    if BAD.search(ref): return '用了 ✅❌📚'
    # flash 批次（ESSAY_NO_ARTICLE=1）一律不准寫條號：Gemini／DeepSeek 都會掰出很像的條號（2026-09-27）
    if NO_ART and ART_RE.search(ref): return '寫了條號（此批次只准寫法規名稱）'
    return None


def set_refs(path, write):
    # strict=False：flash 偶爾在字串裡放原生換行，嚴格解析會整批炸掉（2026-09-27 16:44 批次因此停 8 小時）
    refs = json.load(open(path, encoding='utf-8'), strict=False)
    idx = load_idx(); sk = skips()
    bad = []; by = {}; cache = {}

    def add_skip(k, r):
        if k not in cache: cache[k] = load_papers(idx[k]['f'], k)
        p, q = find_q(cache[k], r, lambda q: not q.get('ref') and sid(k, next(x for x in cache[k] if q in x['qs']), q['n']) not in sk)
        if q: sk.add(sid(k, p, q['n']))
    for r in refs:
        k = r.get('key'); roc = r.get('roc'); n = r.get('n')
        if k not in idx: bad.append('%s 不是科目 key' % k); continue
        if r.get('skip'):
            add_skip(k, r); continue
        why = check(r)
        if why: bad.append('%s %s #%s：%s' % (k, roc, n, why)); continue
        by.setdefault(k, []).append(r)
    # 部分退回：格式不合的題不寫、也不記 skip（下一批會再挑到重寫），其餘照寫。
    # 以前整批退回＋批次停止，一題超長就把整批 12 題丟掉（2026-09-24 21:12）
    # 同一題第二次被退回就記進 skip，不然一科只剩這題時會每批挑到同一題、批次停住（2026-09-25 04:58）
    if bad:
        print('退回：', *bad, sep='\n  ')
        rj = json.load(open(REJ, encoding='utf-8')) if os.path.exists(REJ) else {}
        for r in refs:
            k = '|'.join(str(r.get(x) or '') for x in ('key', 'roc', 'n', 'p')).rstrip('|')
            if r.get('skip') or r.get('key') not in idx or not check(r): continue
            rj[k] = rj.get(k, 0) + 1
            if rj[k] >= 2: add_skip(r['key'], r)
        if write: json.dump(rj, open(REJ, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    got = 0; cache_after = {}
    for k, rs in by.items():
        ps = load_papers(idx[k]['f'], k)
        # 同一科同一年可能有兩份卷，(年度, 題號) 不唯一：以前用 dict 對，後一份蓋前一份，
        # 外國文（新聞組）空轉 91 批（2026-10-02）。現在認卷代碼 p
        for r in rs:
            p, q = find_q(ps, r, writable)
            if not q: print('找不到 %s %s #%s（或已寫過）' % (k, r['roc'], r['n'])); continue
            q['ref'] = tidy(r['ref']); sk.discard(sid(k, p, q['n'])); got += 1
        idx[k]['ref'] = sum(1 for p in ps for q in p['qs'] if q.get('ref'))
        cache_after[k] = ps
        if write: save_papers(idx[k]['f'], k, ps)
    # 已經有架構的題不該還留在跳過清單（109 年微積分兩題別處補寫後沒刪鍵，count 一直回 1；2026-12-22 夜檢）
    for k in by:
        for p in cache_after[k]:
            for q in p['qs']:
                if q.get('ref'): sk.discard(sid(k, p, q['n']))
    if write:
        save_idx(idx)
        save_skips(sk)
    print('寫入 %d 題%s' % (got, '' if write else '（試跑，未寫檔）'))


def skip_keys(qfile):
    # 被內容過濾擋掉、單題重試也擋掉的題直接記 skip（2026-09-28 營建法規概要一批連擋 3 次，批次停住）
    sk = skips()
    for m in re.finditer(r'^### key=(\S+) roc=(\d+) n=(\d+) p=([\d_-]+)', open(qfile, encoding='utf-8').read(), re.M):
        sk.add('|'.join(m.groups())); print('skip', *m.groups())
    save_skips(sk)


def count(roc_min, left, years=False):
    # 跟 targets 同一套規則（writable、不在 skips、照 SCOPE），roc_min 起。四個數加起來一定要等於總題數，不等就是鍵對錯了（2026-12-18 夜檢）
    idx = load_idx(); sk = skips(); c = dict(有架構=0, 待寫=0, 跳過=0, 警示不寫=0); tot = 0; seen = set(); yr = {}
    for k in idx:
        for p in load_papers(idx[k]['f'], k):
            for q in p['qs']:
                s = sid(k, p, q['n']); hit = s in sk
                if hit and not q.get('ref'): seen.add(s)
                if p['roc'] < roc_min or SCOPE != 'all' and is_law(idx[k]['name']) != (SCOPE == 'law'): continue
                tot += 1
                w = '有架構' if q.get('ref') else '跳過' if hit else '待寫' if writable(q) else '警示不寫'
                c[w] += 1
                if w == '待寫': yr[p['roc']] = yr.get(p['roc'], 0) + 1
    if years: print(','.join('%s:%d' % x for x in sorted(yr.items())) or '0'); return
    if left: print(c['待寫']); return
    print('＋'.join('%s %d' % x for x in c.items()) + '＝總題數 %d' % tot)
    if sk - seen: sys.exit('🔴 跳過清單有 %d 筆對不到缺架構的題：%s' % (len(sk - seen), '、'.join(sorted(sk - seen)[:5])))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'count':
        count(int(a[a.index('--roc') + 1]) if '--roc' in a else 0, '--left' in a, '--years' in a)
    elif a and a[0] == 'targets':
        targets(int(a[a.index('--limit') + 1]) if '--limit' in a else 12,
                a[a.index('--out') + 1] if '--out' in a else '/dev/stdout')
    elif a and a[0] == 'set':
        set_refs(a[1], '--write' in a)
    elif a and a[0] == 'drop':
        sk = skips(); n = len(sk); save_skips(sk - set(a[1:])); print('移除 %d 筆' % (n - len(skips())))
    elif a and a[0] == 'skip':
        skip_keys(a[1])
    else:
        sys.exit(__doc__)
