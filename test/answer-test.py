#!/usr/bin/env python3
"""answer-fetch.py 的測試：用假的考選部（不連網）。PDF 讀取用 parse.py 的假文字。跑法 python3 test/answer-test.py"""
import importlib.util, io, json, os, sys, tempfile, contextlib
os.environ['TMPDIR'] = '/var/tmp'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + '/tools')
_tmp = tempfile.TemporaryDirectory(dir='/var/tmp'); D = _tmp.name; os.environ['ANSWER_DIR'] = D
sp = importlib.util.spec_from_file_location('af', R + '/tools/answer-fetch.py'); F = importlib.util.module_from_spec(sp); sp.loader.exec_module(F)
W = {'_x': '', 'p1': {'exam': 'pharm', 'roc': 116, 'nth': 1, 'code': '', 'kw': '藥師', 'from': '2027-01-16', 'to': '2027-03-31', 'cs': {'a': '1_1', 'b': '1_2'}, 'n': {'a': 5, 'b': 5}}}
json.dump(W, open(D + '/watch.json', 'w'))
S = {}; codes = []; subs = [('1', '', '1', ''), ('1', '', '2', '')]
F.M.year_codes = lambda y: codes; F.M.exam_subjects = lambda c: subs
def dl(code, c, s, t, path):
    x = S.get((s, t))
    if isinstance(x, Exception): raise x
    if not x: return None
    open(path, 'w').write(x); return 1
F.M.download = dl; F.P.text = lambda f, layout=True: open(f).read()
ans = lambda s: '題號 ' + ' '.join(str(i + 1) for i in range(len(s))) + '\n答案 ' + ' '.join(s)
n = bad = 0
def ok(c, m):
    global n, bad; n += 1
    if not c: bad += 1; print('✗', m)
def run(day='2027-01-17'):
    o, e = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(o), contextlib.redirect_stderr(e): rc = F.main([], day)
    return rc, o.getvalue(), e.getvalue()
saved = lambda: json.load(open(D + '/p1.json'))['papers'] if os.path.exists(D + '/p1.json') else {}

ok(run('2027-01-15') == (0, '', ''), '日期沒到不查')
ok(run() == (0, '', '') and not saved(), '考試還沒列出：安靜')
codes[:] = [('116020', '116年第一次專技人員高等考試醫師牙醫師中醫師藥師考試')]
ok(run()[:2] == (0, '') and not saved(), '列出但答案沒公布：安靜、不寫檔')
S['1', 'S'] = ans('ABCDA'); rc, o, e = run()
ok(rc == 0 and 'a 標準答案公布' in o and saved()['a']['a'] == 'ABCDA' and 'b' not in saved(), '先公布一科就先上一科')
ok(run()[:2] == (0, ''), '沒變不重報')
S['2', 'S'] = ans('ABC'); rc, o, e = run()
ok(rc == 1 and 'b' not in saved() and '3 題' in e, '題數不對不寫、離開碼 1')
S['2', 'S'] = ans('DDDDD'); ok('b 標準答案公布' in run()[1], '第二科補上')
S['1', 'M'] = ans('A#CDA') + '\n備 註：第2題一律給分，第3題答Ａ、Ｃ給分'; rc, o, e = run()
ok('a 更正 2 題' in o and saved()['a']['corr'] == {'2': 'ABCD', '3': 'AC'} and saved()['a']['a'] == 'ABCDA', '更正寫進 corr，原答案保留')
S['1', 'M'] = ans('A#CDA') + '\n備 註：第2題除未作答者不給分外，其餘均給分，第3題答Ａ、Ｃ給分'; rc, o, e = run()
ok(rc == 0 and saved()['a']['corr'] == {'2': 'ABCD', '3': 'AC'} and saved()['a']['blank'] == [2], '除未作答才給分的題要另外記')
S['2', 'M'] = '看不懂的格式'; rc, o, e = run(); ok(rc == 1 and 'corr' not in saved()['b'], '更正檔讀不出來要報錯，不能當成沒更正')
S['2', 'M'] = OSError('timeout'); ok(run()[0] == 1 and saved()['b']['a'] == 'DDDDD', '連線失敗離開碼 1、舊資料不動')
os.remove(D + '/p1.json'); subs.pop(); ok(run()[0] == 1 and not saved(), '科目代碼變了要報錯')
print(f'{n} 項，{bad} 項失敗' if bad else f'全部通過（{n} 項）'); sys.exit(1 if bad else 0)
