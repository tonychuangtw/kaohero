# -*- coding: utf-8 -*-
"""考選部考畢試題平臺：列考試代碼、列某次考試的類科／科目、下載試題與答案 PDF。
   下載端點是單純 GET：wHandExamQandA_File.ashx?t=Q|S|M|A&code=&c=&s=&q=1"""
import re, urllib.parse, urllib.request, urllib.error, http.cookiejar, http.client, os, html, fcntl, time
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'}
BASE = 'https://wwwq.moex.gov.tw/exam/wFrmExamQandASearch.aspx'
FILE = 'https://wwwq.moex.gov.tw/exam/wHandExamQandA_File.ashx'
_cj = http.cookiejar.CookieJar()
_op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(_cj))

# 同一條連線重複用，而且全機最多 PARALLEL 個請求同時跑（跨程序，拿 ~/.cache/moex-slot*.lock）。
# 2026-12-30 早上 5 個程序同時抓、每個 PDF 各開新連線（3,845 檔）的同一段時間，brain 到路由器掉包四成多，全線連不出去。
# ⛔ 不要改回每檔開新連線，也不要調高 PARALLEL；要快就放到 runner 跑。
PARALLEL = 2
_conn = {}      # host → HTTPSConnection

def _slot():
    d = os.path.expanduser('~/.cache'); os.makedirs(d, exist_ok=True)
    fs = [open(os.path.join(d, 'moex-slot%d.lock' % i), 'w') for i in range(PARALLEL)]
    while True:
        for f in fs:
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError: continue
            for g in fs:
                if g is not f: g.close()
            return f
        time.sleep(0.1)

def _send(req, timeout):
    """送一個 urllib Request。伺服器把閒置連線關掉時重連一次；轉址交回 urllib 處理。"""
    u = urllib.parse.urlsplit(req.full_url)
    if u.scheme != 'https': return _op.open(req, timeout=timeout).read()
    _cj.add_cookie_header(req)
    path = (u.path or '/') + ('?' + u.query if u.query else '')
    while True:
        c = _conn.get(u.netloc); reused = c is not None
        if c is None: c = _conn[u.netloc] = http.client.HTTPSConnection(u.netloc, timeout=timeout)
        elif c.sock: c.sock.settimeout(timeout)
        try:
            c.request(req.get_method(), path, body=req.data, headers=dict(req.header_items()))
            r = c.getresponse(); b = r.read(); break
        except Exception as e:
            c.close(); _conn.pop(u.netloc, None)
            if reused and isinstance(e, (ConnectionError, http.client.BadStatusLine)): continue
            raise
    _cj.extract_cookies(r, req)
    if 300 <= r.status < 400: return _op.open(req, timeout=timeout).read()
    if r.status >= 400: raise urllib.error.HTTPError(req.full_url, r.status, r.reason, r.headers, None)
    return b

def _open(req, timeout):
    f = _slot()
    try: return _send(req, timeout)
    finally: f.close()

def _get(url):
    return _open(urllib.request.Request(url, headers=UA), 60)

def _post(url, data):
    body = urllib.parse.urlencode(data).encode()
    req = urllib.request.Request(url, data=body, headers={**UA, 'Content-Type': 'application/x-www-form-urlencoded'})
    return _open(req, 90).decode('utf-8', 'ignore')

def _hidden(h):
    d = {}
    for m in re.finditer(r'<input[^>]*type="hidden"[^>]*>', h):
        t = m.group(0); n = re.search(r'name="([^"]+)"', t); v = re.search(r'value="([^"]*)"', t)
        if n: d[n.group(1)] = html.unescape(v.group(1)) if v else ''
    return d

def year_codes(year_ad):
    """某西元年（下拉選單的 value）底下所有考試代碼 [(code, 名稱)]"""
    h = _get(BASE).decode('utf-8', 'ignore')
    d = _hidden(h)
    for k in re.findall(r'name="(ctl00\$holderContent\$wUctlExamYear\w+\$ddlExamYear)"', h):
        d[k] = str(year_ad)
    d['ctl00$holderContent$btnYear'] = ''
    r = _post(BASE, d)
    m = re.search(r'<select[^>]*ddlExamCode[^>]*>(.*?)</select>', r, re.S)
    if not m: return []
    return [(v, html.unescape(t)) for v, t in re.findall(r'<option[^>]*value="([^"]*)"[^>]*>([^<]*)</option>', m.group(1)) if v]

def exam_subjects(code, year_ad=None):
    """某次考試底下的 [(c, 類科名, s, 科目名)]。
       ⚠ 一定要先把年度下拉選到該考試的年份（btnYear）再查，否則舊年份查出來是空的。"""
    if year_ad is None: year_ad = int(code[:3]) + 1911
    h = _get(BASE).decode('utf-8', 'ignore')
    d = _hidden(h)
    for k in re.findall(r'name="(ctl00\$holderContent\$wUctlExamYear\w+\$ddlExamYear)"', h): d[k] = str(year_ad)
    d['ctl00$holderContent$btnYear'] = ''
    h2 = _post(BASE, d)
    d = _hidden(h2)
    for k in re.findall(r'name="(ctl00\$holderContent\$wUctlExamYear\w+\$ddlExamYear)"', h2): d[k] = str(year_ad)
    d['ctl00$holderContent$ddlExamCode'] = code
    d['ctl00$holderContent$btnSearch'] = '查詢'
    r = _post(BASE, d)
    out = []; cur_c = None; cur_name = ''
    for m in re.finditer(r'chk_%s_(\d+)(?:_(\w+))?"[^>]*>(?:.*?)<label[^>]*>([^<]*)</label>' % code, r, re.S):
        c, s, name = m.group(1), m.group(2), html.unescape(m.group(3)).strip()
        if s is None:
            cur_c, cur_name = c, name
        else:
            out.append((c, cur_name if c == cur_c else '', s, name))
    return out

def download(code, c, s, t, path):
    url = '%s?t=%s&code=%s&c=%s&s=%s&q=1' % (FILE, t, code, c, s)
    b = _get(url)
    if not b.startswith(b'%PDF'): return None
    open(path, 'wb').write(b); return len(b)
