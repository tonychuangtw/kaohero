# -*- coding: utf-8 -*-
"""每日小更新：查考選部有沒有「本站已收的考試」出了新考期、本站還沒收（2026-11-05）。

只負責發現、不自動轉檔：每種考試的轉檔各有眉角（護理師要 nurse-inv-fix、公職要 rows-<roc>.json、圖要另裁），
自動硬轉出錯比晚一天上架糟。發現了由 daily-release.sh 通知本線，本線先問 Tony，收到明確同意後才照 CLAUDE.md 轉檔上架。

用法：python3 tools/moex-watch.py [--all]
  印出每個新考期一行「代碼<TAB>名稱」；同一個代碼通知過就記在 ~/.cache/kaohero-moex-watch.json，不再印（--all 照印）。
判法：考選部該年度考試清單的名稱含本站考試的關鍵字，本站題本檔裡沒有任何一卷的 code 是它，而且試題與答案已能下載
（還不能下載的不記、隔天再看）。
查詢失敗、或清單是空的（網站改版也會這樣）→ 查到的照印照記，最後離開碼 1，daily-release.sh 會報 🔴。1 月新年度還沒有考試是正常的。
測試：python3 test/moex-test.py。申論題庫更新步驟在 CLAUDE.md「申論題庫」（moex-sweep.py … Q --essay → essay-refresh.sh）。
"""
import os, re, sys, json, glob, datetime, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moexlib as M

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = os.environ.get('MOEX_STATE') or os.path.expanduser('~/.cache/kaohero-moex-watch.json')
# 本站已收的考試 → 關鍵字：tools/moex-kw.json（2026-12-08 以前寫死在這裡，後來收的 20 幾種考試都漏了）
KWS = {k: v for k, v in json.load(open(os.path.join(ROOT, 'tools/moex-kw.json'), encoding='utf-8')).items()
       if v and not k.startswith('_')}
KW = re.compile('|'.join('(?:%s)' % v for v in KWS.values()))
ESSAY = re.compile('|'.join(KWS[k] for k in ('gao', 'loc', 'pol')))   # 申論題庫有收的三種
SKIP = re.compile(r'第二試|升官等|升資')

def downloadable(code):
    """試題和答案都抓得到才算公布了。清單會先列出考試，檔案晚幾天才放。測驗題科目才有答案檔，先挑最可能是測驗題的試。"""
    subs = M.exam_subjects(code)
    subs.sort(key=lambda x: not re.search('大意|法學知識|測驗|常識|學概要|基礎', x[3]))
    with tempfile.TemporaryDirectory() as d:
        for c, _, s, _ in subs[:40]:
            if M.download(code, c, s, 'S', d + '/s.pdf') and M.download(code, c, s, 'Q', d + '/q.pdf'): return True
    return False

def main(today=None):
    have = set()
    for f in glob.glob(os.path.join(ROOT, 'js/data/exam/*.js')):
        m = re.search(r'"code":\s*"(\d+)"', open(f, encoding='utf-8').read(4000))
        if m: have.add(m.group(1))
    try: seen = set(json.load(open(STATE)))
    except Exception: seen = set()
    today = today or datetime.date.today(); y = today.year
    new, bad = [], []
    def fail(t): bad.append(t); print(t, file=sys.stderr)
    for yy in (y - 1, y):
        try: codes = M.year_codes(yy)
        except Exception as e:
            fail('查 %d 年失敗：%s' % (yy - 1911, e)); continue
        if not codes and not (yy == y and today.month == 1): fail('%d 年的考試清單是空的，考選部網頁可能改版' % (yy - 1911))
        for code, title in codes:
            if code in have or not KW.search(title) or SKIP.search(title): continue
            if code in seen and '--all' not in sys.argv: continue
            try: ok = downloadable(code)
            except Exception as e: fail('%s 試抓失敗：%s' % (code, e)); continue
            if not ok: print('%s 已列出，試題或答案還沒公布' % code, file=sys.stderr); continue
            new.append((code, title + ('（這次也有申論題，同意的話申論題庫一起更新）' if ESSAY.search(title) else '')))
    for code, title in new:
        print('%s\t%s' % (code, title))
    if '--all' not in sys.argv and new:
        os.makedirs(os.path.dirname(STATE), exist_ok=True)
        json.dump(sorted(seen | {c for c, _ in new}), open(STATE, 'w'))
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
