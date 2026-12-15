#!/usr/bin/env python3
"""收錄基準（2026-12-15 夜檢）：用 GSC URL Inspection API 唯讀查 Google 到底收錄了幾頁。

用法：python3 tools/index-baseline.py [--save] [--n 20] [--pha 30]
  不帶 --save 只印結果；--save 會把這一次寫進 tools/index-baseline.json（同一天只留一筆）。
抽樣：首頁 + 藥師卷頁 --pha 頁（H1 瘦身的主力科目）+ 其他考試卷頁 --n 頁（隨機但種子固定，每次同一批才比得出變化）。
看的是 indexStatusResult.coverageState／verdict：'Submitted and indexed' 才算收錄。
⚠ 這支只讀不改，配額是每天 2,000 次；不要排進每天跑的排程（推廣第 2 輪第 3 題決定頻率後再說）。
"""
import json, sys, time, random, urllib.request, urllib.parse, os, re, datetime
sys.path.insert(0, '/home/tony/TelegramClaude/seoaeo/tools')
KEY = '/home/tony/.config/gcloud-sa/kaohero-gsc.json'
SITE = 'sc-domain:kaohero.com'
OUT = os.path.join(os.path.dirname(__file__), 'index-baseline.json')
import jwt
def token():
    d = json.load(open(KEY)); now = int(time.time())
    claim = {'iss': d['client_email'], 'scope': 'https://www.googleapis.com/auth/webmasters.readonly',
             'aud': d['token_uri'], 'iat': now, 'exp': now + 3600}
    body = urllib.parse.urlencode({'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                                   'assertion': jwt.encode(claim, d['private_key'], algorithm='RS256')}).encode()
    return json.load(urllib.request.urlopen(urllib.request.Request(d['token_uri'], data=body)))['access_token']
TOK = token()
def inspect(url):
    body = json.dumps({'inspectionUrl': url, 'siteUrl': SITE, 'languageCode': 'zh-TW'}).encode()
    req = urllib.request.Request('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
                                 data=body, method='POST')
    req.add_header('Authorization', 'Bearer ' + TOK); req.add_header('Content-Type', 'application/json')
    try:
        r = json.load(urllib.request.urlopen(req))['inspectionResult']['indexStatusResult']
        return r.get('coverageState', '?'), r.get('verdict', '?')
    except urllib.error.HTTPError as e:
        return 'ERROR ' + str(e.code), e.read().decode()[:200]
n = int(sys.argv[sys.argv.index('--n') + 1]) if '--n' in sys.argv else 20
npha = int(sys.argv[sys.argv.index('--pha') + 1]) if '--pha' in sys.argv else 30
sm = open(os.path.join(os.path.dirname(__file__), '..', 'sitemap.xml')).read()
urls = re.findall(r'<loc>([^<]+)</loc>', sm)
pha = [u for u in urls if '/exam/pha-' in u or re.search(r'/exam/pha', u)]
if not pha: pha = [u for u in urls if 'pha' in u]
other = [u for u in urls if u not in pha and u != 'https://kaohero.com/']
rnd = random.Random(20261215)
pick = ['https://kaohero.com/'] + rnd.sample(pha, min(npha, len(pha))) + rnd.sample(other, min(n, len(other)))
res = {}
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(max_workers=5) as ex:   # 一頁約 10 秒，51 頁序列要 9 分鐘；5 條併發約 2 分鐘
    for u, (cov, v) in zip(pick, ex.map(inspect, pick)):
        res[u] = cov
        print(f'  {cov:34s} {u}', flush=True)
def _is_indexed(v):
    # coverageState 會依 GSC 帳號語言回中文或英文，兩種都要認（12/15：只比 'indexed' 把中文的「已提交並建立索引」漏掉，首頁被算成未收錄）
    low = v.lower()
    if 'indexed' in low:
        return 'not ' not in low and 'crawled' not in low
    return '建立索引' in v and '尚未' not in v and '無法' not in v


idx = sum(1 for v in res.values() if _is_indexed(v))
print(f'抽測 {len(res)} 頁：收錄 {idx}、未收錄 {len(res) - idx}（藥師 {len([u for u in pick if u in pha])}、其他 {len(pick) - 1 - len([u for u in pick if u in pha])}）')
if '--save' in sys.argv:
    all_ = json.load(open(OUT)) if os.path.exists(OUT) else []
    day = (datetime.datetime.utcnow() + datetime.timedelta(hours=8)).strftime('%Y-%m-%d')
    all_ = [x for x in all_ if x['day'] != day]
    all_.append({'day': day, 'checked': len(res), 'indexed': idx, 'pages': res})
    json.dump(all_, open(OUT, 'w'), ensure_ascii=False, indent=1)
    print('已寫入 tools/index-baseline.json')
