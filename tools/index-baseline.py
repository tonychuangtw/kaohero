#!/usr/bin/env python3
"""Google 收錄追蹤：用 GSC URL Inspection API 唯讀查藥師卷頁收了幾頁（2026-12-15 夜檢；12-17 改成固定抽樣、分三類、失敗另計）。

用法：python3 tools/index-baseline.py            只印結果
      python3 tools/index-baseline.py --watch    每週追蹤（index-watch.sh 用）：存檔並在最後印「MSG:」開頭的回報文字
      python3 tools/index-baseline.py URL…       只查這幾頁（例：首頁）
抽樣固定為 tools/index-sample.json 的 30 頁藥師卷頁（跟 12/16 基準同一批），不含首頁——首頁本來就有收，混進去會把 0 頁報成 1 頁。
判定（推廣企劃第 10 節第 3 題）：H1 12/16 上線滿 4 週＝2027-01-13 起才判，收錄 ≥ 10 頁有效，0 頁照 #3VHK A 維持現狀、不再送審，1～9 頁再看 4 週到 2/10（2027-01-02 夜檢）。
0 頁時分流（branch）：H1 之後 Google 爬過 10 頁以上、一頁都沒收＝內容或信任問題（2026-12-28 夜檢 seo 1；做法 Tony 2027-01-02 已定 A）；否則沒來過的過半先補連結。
任何一頁查詢失敗（重試 2 次後）＝這次量測失敗：只告警、不存檔、不判定。配額每天 2,000 次。測試：python3 test/index-watch-test.py
"""
import datetime, json, os, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
KEY = os.path.expanduser('~/.config/gcloud-sa/kaohero-gsc.json')
SITE = 'sc-domain:kaohero.com'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'index-baseline.json')
SAMPLE = os.path.join(HERE, 'index-sample.json')
# 考後答案頁（H4）另外列，不混入上面 30 頁的判定
ANSWERS = [f'https://kaohero.com/answer/{x}/' for x in ('pha-115-2', 'pha-116-1', 'mlt-116-1', 'pt-116-1')]   # 後兩頁 12/29 才放行（#EBI3）
# 線在 Search Console 按過「要求建立索引」的 16 頁（12/20 按 5 頁、12/24 按 9 頁、12/31 按 2 頁），另外列。
# 這組是人工送審的，被收只能說「開始被收」，不能算 H1 瘦身的成效；四個答案頁兩邊都會出現（2026-12-26 夜檢）
B = 'https://kaohero.com/'
MANUAL = [B, B + 'exam/pharm/', B + 'mock/pharm/', *ANSWERS] + [B + f'exam/pha-115-2-ph{n}/' for n in (1, 2, 3, 4, 6)] + [B + f'exam/pha-115-1-ph{n}/' for n in (1, 2, 3, 4)]
START, JUDGE = datetime.date(2026, 12, 16), datetime.date(2027, 1, 13)
H1 = '2026-12-16T16:00:00'   # lastCrawlTime 是 UTC；12/16 當天上線，從台北 12/17 00:00 起才算「看過瘦身後的站」


def token():
    import jwt
    d = json.load(open(KEY)); now = int(time.time())
    claim = {'iss': d['client_email'], 'scope': 'https://www.googleapis.com/auth/webmasters.readonly',
             'aud': d['token_uri'], 'iat': now, 'exp': now + 3600}
    body = urllib.parse.urlencode({'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                                   'assertion': jwt.encode(claim, d['private_key'], algorithm='RS256')}).encode()
    return json.load(urllib.request.urlopen(urllib.request.Request(d['token_uri'], data=body), timeout=60))['access_token']


def inspect(url, tok, tries=3):
    """回 (分類, Google 的原文, 最後一次來爬的時間 UTC，沒有是空字串)。分類：indexed／crawled（來過沒收）／unknown（沒來過）／other／error"""
    body = json.dumps({'inspectionUrl': url, 'siteUrl': SITE, 'languageCode': 'en-US'}).encode()
    err = ''
    for i in range(tries):
        if i: time.sleep(5 * i)
        req = urllib.request.Request('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', data=body, method='POST')
        req.add_header('Authorization', 'Bearer ' + tok); req.add_header('Content-Type', 'application/json')
        try:
            r = json.load(urllib.request.urlopen(req, timeout=90))['inspectionResult']['indexStatusResult']
            return classify(r.get('verdict', ''), r.get('coverageState', ''), r.get('lastCrawlTime')) + (r.get('lastCrawlTime') or '',)
        except urllib.error.HTTPError as e: err = f'HTTP {e.code}'
        except Exception as e: err = type(e).__name__
    return 'error', err, ''


def classify(verdict, cov, crawled=None):
    # 收錄只認 verdict=PASS，不靠 coverageState 的字（會隨語言變；12/15 就因為比字串把首頁算錯過）
    if not verdict or not cov: return 'error', '回應缺欄位'
    if verdict == 'PASS': return 'indexed', cov
    low = cov.lower()
    if 'unknown to google' in low or '無法辨識' in cov: return 'unknown', cov
    if crawled or low.startswith('crawled') or cov.startswith('已檢索'): return 'crawled', cov
    return 'other', cov


def sitemap_line(tok):
    """Google 最後一次讀 sitemap 的時間（台北）。只是附註，查不到不影響判定。"""
    try:
        u = 'https://www.googleapis.com/webmasters/v3/sites/' + urllib.parse.quote(SITE, safe='') + '/sitemaps/' + urllib.parse.quote('https://kaohero.com/sitemap.xml', safe='')
        r = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'Authorization': 'Bearer ' + tok}), timeout=60))
        t = datetime.datetime.fromisoformat(r['lastDownloaded'][:19]) + datetime.timedelta(hours=8)
        n = (r.get('contents') or [{}])[0].get('submitted', '?')
        new = t >= datetime.datetime(2026, 12, 17, 6, 52)   # 12/17 06:52 重交瘦身後的 173 筆
        return f"sitemap：Google {t:%m/%d %H:%M} 讀過，{n} 個網址" + ('。' if new else '（還是 H1 之前的舊版）。')
    except Exception as e: return f'sitemap 讀取時間查不到（{type(e).__name__}）。'


def pharma_manual(res):
    """手送的藥師頁，排除首頁、醫檢和物治。"""
    return {u: v for u, v in res.items() if u != B and u not in ANSWERS[2:]}


def seen(res):
    """H1 之後爬過、仍沒收的頁"""
    return {u for u, v in res.items() if v[0] == 'crawled' and len(v) > 2 and v[2] >= H1}


def branch(n, total, after=()):
    """沒達標時先分兩種（2026-12-27 夜檢 seo 2）：沒來過＝找不到頁，先補站內連結；來過沒收＝看了不想收，才談改內容。10 頁門檻不動。
    after：H1 之後爬過仍沒收的頁（固定抽樣＋手動送審，不重複）。滿 10 頁又一頁都沒收，問題不在找不到頁，先看這條。
    2027-01-02 Tony 回 #3VHK 選 A：維持只給藥師、停止手動送審、靠答案頁和外部連結；0 頁時照這個做，不再問一次。"""
    if not n['indexed'] and len(after) >= 10: return f"H1 之後 Google 來過 {len(after)} 頁、一頁都沒收：問題在內容或信任，不是找不到頁。"
    if n['unknown'] * 2 > total: return f"其中 {n['unknown']} 頁 Google 根本沒來過（過半）：問題在連結，本線先補站內連結，不動內容。"
    if n['crawled'] >= n['unknown']: return f"其中 {n['crawled']} 頁 Google 來過但不收：問題在內容。"
    return '沒來過與來過沒收差不多，先補連結再看一輪。'


def report(res, today, man=None):
    """res: {url: (分類, 原文)} → (這次量測成不成功, 回報文字)；man＝手動送審那組，只拿來算 H1 之後爬過幾頁"""
    n = {k: sum(1 for v in res.values() if v[0] == k) for k in ('indexed', 'crawled', 'unknown', 'other', 'error')}
    wk = (today - START).days // 7 + 1
    head = f'📊 藥師頁收錄追蹤（H1 第 {wk} 週）：'
    if n['error'] or not res:
        why = sorted({v[1] for v in res.values() if v[0] == 'error'})
        return False, f"⚠️ 藥師頁收錄追蹤量測失敗：{len(res)} 頁有 {n['error']} 頁查不到（{'、'.join(why) or '沒有結果'}）。這次不算數、不判定，本線會查原因後重跑。"
    m = head + f"固定 {len(res)} 頁藥師卷頁，已收錄 {n['indexed']}、來過沒收 {n['crawled']}、Google 還沒來過 {n['unknown']}" + (f"、其他 {n['other']}" if n['other'] else '') + '。'
    if today < JUDGE: m += '還在觀察期，1/13 起才判定。'
    elif n['indexed'] >= 10: m += '已達「4 週收錄 ≥ 10 頁」的有效標準，可以談下一步（放回更多考試的頁）。'
    elif n['indexed'] == 0: m += '滿 4 週仍是 0 頁 → 照你 1/2 選的 A：維持只給藥師、不擴大、不再手動送審，改靠答案頁和外部連結。'
    else: m += '滿 4 週、不到 10 頁，再看 4 週（到 2/10），這段期間先不擴大。'
    man = pharma_manual(man or {})
    if today >= JUDGE and n['indexed'] == 0: m += branch(n, len(res), seen(res) | (seen(man) if not any(v[0] == 'indexed' for v in man.values()) else set()))
    return True, m


def answer_line(res):
    """考後答案頁有沒有被收。沒被收時 7 天曝光數沒有意義：分不出是沒人搜還是 Google 沒收。"""
    zh = {'indexed': '已收錄', 'crawled': '來過沒收', 'unknown': 'Google 還沒來過', 'other': '其他狀態', 'error': '這次查不到'}
    out = '考後答案頁（另計）：' + '、'.join(f"{u.rstrip('/').split('/')[-1]} {zh[v[0]]}" for u, v in res.items()) + '。'
    if any(v[0] not in ('indexed', 'error') for v in res.values()): out += '沒被收的頁先記「無法判定」，收錄後才看曝光。'
    return out


def manual_line(res):
    n = sum(1 for v in res.values() if v[0] == 'indexed'); e = sum(1 for v in res.values() if v[0] == 'error'); home = res.get(B, ('',))[0] == 'indexed'
    pharma = pharma_manual(res).values()
    indexed = sum(v[0] == 'indexed' for v in pharma)
    visited = sum(v[0] in ('indexed','crawled') or bool(len(v) > 2 and v[2]) for v in pharma)
    detail = f'藥師手送 {len(pharma)} 頁，來過 {visited} 頁、收錄 {indexed} 頁。'
    if len(pharma) == 13 and not indexed and not any(v[0] == 'error' for v in pharma):
        detail += '不再加送藥師卷頁。'
    return detail + (f"手動送審 {len(res)} 頁（另計，不算 H1 成效）：" + ('首頁早就有收；其餘 ' if home else '') + f"{len(res) - home} 頁" + (f"有 {n - home} 頁開始被收" if n > home else '還沒開始被收')
            + (f"，{e} 頁這次查不到" if e else '') + '。')


def main():
    watch = '--watch' in sys.argv
    urls = [a for a in sys.argv[1:] if a.startswith('http')] or json.load(open(SAMPLE))
    tok = None
    try: tok = token()
    except Exception as e: res = {u: ('error', '登入失敗 ' + type(e).__name__, '') for u in urls}
    else:
        with ThreadPoolExecutor(max_workers=5) as ex:
            res = dict(zip(urls, ex.map(lambda u: inspect(u, tok), urls)))
    show = lambda u, v: print(f'  {v[0]:8s} {v[1]:44s} {v[2][:10]:10s} {u}')
    for u, v in res.items(): show(u, v)
    today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).date()
    ans, man = {}, {}
    if tok and len(sys.argv) == 1 + watch and not any(v[0] == 'error' for v in res.values()):   # 指定網址或量測失敗時不另查
        ans = {u: inspect(u, tok) for u in ANSWERS}
        with ThreadPoolExecutor(max_workers=5) as ex:
            man = dict(zip(MANUAL, ex.map(lambda u: ans.get(u) or inspect(u, tok), MANUAL)))
        for u, v in {**ans, **man}.items(): show(u, v)
    good, msg = report(res, today, man)
    if good and tok: msg += sitemap_line(tok)
    if man: msg += answer_line(ans) + manual_line(man)
    if watch and good:
        all_ = [x for x in json.load(open(OUT)) if x['day'] != str(today)]
        all_.append({'day': str(today), 'checked': len(res), 'indexed': sum(1 for v in res.values() if v[0] == 'indexed'),
                     'pages': {u: v[1] for u, v in res.items()}, 'answers': {u: v[0] for u, v in ans.items()}, 'manual': {u: v[0] for u, v in man.items()},
                     'crawled_at': {u: v[2] for u, v in {**res, **man}.items() if v[2]}, 'after_h1': len(seen(res) | seen(pharma_manual(man)))})
        json.dump(all_, open(OUT, 'w'), ensure_ascii=False, indent=1)
    print('MSG:' + msg)
    sys.exit(0 if good else 1)


if __name__ == '__main__': main()
