#!/usr/bin/env python3
"""考後答案頁「先存作答」（#EX5W）的檢查：藥師、醫檢師、物理治療師公布前後兩頁與行事曆檔對不對。約 10 秒，不動正式檔。瀏覽器實跑看 smoke-answer.mjs"""
import os, re, subprocess, tempfile
os.environ['TMPDIR'] = '/var/tmp'
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
bad = 0
def ok(name, v, how=''):
    global bad
    if not v: bad += 1; print('✗', name, '→', how)
def build(T, ID, after=''):
    r = subprocess.run(['node', '-r', './test/answer-save-hook.js', 'tools/build-pages.js'], env={**os.environ, 'OUT': T, 'ID': ID, 'AFTER': after}, capture_output=True, text=True)
    if r.returncode: raise SystemExit('✗ 產不出答案頁 ' + ID + '\n' + r.stderr[-600:])
    return open(f'{T}/{"after" if after else "before"}.html', encoding='utf8').read()
due = '1/19 到 1/21'      # 1/18 考完，次日起三日內
def pages(b, a, ID):
    for n, h in ((ID + ' 公布前', b), (ID + ' 公布後', a)):
        ok(n + ' 六科輸入框', len(re.findall(r'<textarea ', h)) == 6, '每科一個')
        ok(n + ' 輸入框不進錄影', h.count('class="sc" data-clarity-mask="true"') == 6, '.sc 要有 data-clarity-mask')
        ok(n + ' 複製與清除鈕', 'id="ac"' in h and 'id="ax"' in h, 'BTNS 沒印出來')
        ok(n + ' 給 Google 收', 'noindex' not in h, 'tools/index-keep.js 的 EXAMS 或 ANSWERS（#EBI3）')
        ok(n + ' 存檔鍵帶考試代號', h.count(f'data-k="kh-ans:{ID}:') == 6, '三種考試的作答不能互相蓋掉')
    ok(ID + ' 換瀏覽器的提醒在輸入框前面', 0 < b.find('請先改用 Safari 或 Chrome') < b.find('<textarea '), '內建瀏覽器存的作答帶不出來，先看到提醒再輸入')
    ok(ID + ' 提醒只出現一次', b.count('Safari 或 Chrome') == 1, '下方那句要拿掉')
    ok(ID + ' 公布前有疑義期限', due in b, 'watch.json 要有 last；看 md(plus(w.last, …))')
    ok(ID + ' 公布後有疑義期限', due in re.sub('<[^>]+>', '', a), '看 .as-due')
    ok(ID + ' 疑義期限在第一科答案前面', 0 < a.find('as-due') < a.find('<textarea '), '放在開頭')
    ok(ID + ' 公布後的輸入框接到答案格', len(re.findall(r'data-g="', a)) == 6 and 'data-n=' not in a.split('<script')[0], 'box() 要帶 gid')
with tempfile.TemporaryDirectory(dir='/var/tmp') as T:
    for ID in ('mlt-116-1', 'pt-116-1', 'pha-116-1'):      # 藥師放最後：下面驗它的 .ics
        pages(build(T, ID), build(T, ID, ID.replace('116-1', '115-2')), ID)
        ics = open(f'{T}/remind.ics', encoding='utf8', newline='').read()
        live = open(f'answer/{ID}/remind.ics', encoding='utf8', newline='').read() if os.path.exists(f'answer/{ID}/remind.ics') else ''
        ok(ID + ' 站上的行事曆檔是最新的', live == ics, '全量跑 node tools/build-pages.js --write，並把 answer/ 一起提交')
L = ics.split('\r\n')
ok('ics 換行是 CRLF', '\n' not in ics.replace('\r\n', '') and ics.endswith('\r\n'), 'iPhone 不收別的換行')
ok('ics 每行不超過 75 位元組', max(len(x.encode()) for x in L) <= 75, 'RFC 5545，折行看 remind()')
U = ics.replace('\r\n ', '').split('\r\n'); F = dict(x.split(':', 1) for x in U if ':' in x)
ok('ics 欄位', all(k in F for k in ('VERSION', 'PRODID', 'UID', 'DTSTAMP', 'DTSTART', 'DTEND', 'SUMMARY')) and U.count('BEGIN:VALARM') == U.count('END:VALARM') == 1, '必填欄位少了')
ok('ics 時間是考完隔天中午', F['DTSTART'] == '20270119T040000Z', '台北 12:00＝UTC 04:00')
ok('ics 網址', F['URL'] == 'https://kaohero.com/answer/pha-116-1/', '')
print('answer-save：' + (f'{bad} 項沒過' if bad else '全部通過')); raise SystemExit(bool(bad))
