#!/usr/bin/env python3
"""moex-watch.py／corr-watch.py 的測試：斷線、空清單、一月、抓到更正檔、到期。不連網。  python3 test/moex-test.py"""
import contextlib, datetime, importlib.util, io, os, sys, tempfile
os.environ['TMPDIR'] = '/var/tmp'
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); _tmp = tempfile.TemporaryDirectory(dir='/var/tmp'); T = _tmp.name
os.environ['MOEX_STATE'], os.environ['CORR_STATE'] = T + '/a.json', T + '/b.json'; sys.argv = ['x']
def load(n):
    s = importlib.util.spec_from_file_location(n.replace('-', '_'), f'tools/{n}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
W, C = load('moex-watch'), load('corr-watch'); bad = 0
def run(f, *a, **k):
    o = io.StringIO()
    with contextlib.redirect_stdout(o), contextlib.redirect_stderr(io.StringIO()): r = f(*a, **k)
    return r, o.getvalue()
def eq(n, a, b):
    global bad
    if a != b: bad = 1; print('✗', n, a, '應為', b)
DEC, JAN = datetime.date(2026, 12, 9), datetime.date(2027, 1, 5)
NEW = [('999010', '999年公務人員初等考試')]
def codes(d):
    def f(y):
        if isinstance(d[y], Exception): raise d[y]
        return d[y]
    return f
W.downloadable = lambda c: True
def watch(d, day):
    if os.path.exists(T + '/a.json'): os.remove(T + '/a.json')
    W.M.year_codes = codes(d); r, o = run(W.main, day); return r, '999010' in o
eq('正常', watch({2025: [('1', 'x')], 2026: NEW}, DEC), (0, True))
eq('一年斷線，另一年查到的照印', watch({2025: OSError('斷線'), 2026: NEW}, DEC), (1, True))
eq('清單是空的', watch({2025: [('1', 'x')], 2026: []}, DEC), (1, False))
eq('一月新年度還沒有考試', watch({2026: NEW, 2027: []}, JAN), (0, True))
eq('一月但去年也空', watch({2026: [], 2027: []}, JAN), (1, False))
def boom(c): raise OSError('斷線')
W.downloadable = boom; eq('試抓斷線', watch({2025: [('1', 'x')], 2026: NEW}, DEC), (1, False))

os.makedirs(T + '/pdf'); open(T + '/pdf/999_1_2_m.none', 'w'); open(T + '/pdf/999_1_3_m.none', 'w')
P = {'p2': [T, '999_1_2'], 'p3': [T, '999_1_3']}; C.check = lambda p: '核對 1 題，不符 0'
def dl(have):
    def f(code, c, s, t, path):
        if t + s in have or t in have: open(path, 'w').write('x'); return 1
    return f
go = lambda day: run(C.main, {'999': '2027-01-22'}, P, day, 0)
C.M.download = dl({'S'}); eq('還沒公布', go('2026-12-09'), (0, ''))
C.M.download = dl(set()); eq('答案檔也抓不到', go('2026-12-09'), (1, ''))
C.M.download = dl({'S', 'M3'}); was = sorted(os.listdir(T + '/pdf')); r, o = run(C.main, {'999': '2027-01-22'}, P, '2026-12-09', 0, True)
eq('試跑會報但不留檔', [r, o.startswith('📝'), sorted(os.listdir(T + '/pdf')) == was], [0, True, True])
r, o = go('2026-12-09')
eq('抓到一卷', [r, o.startswith('📝'), 'p3' in o, 'p2' in o, sorted(os.listdir(T + '/pdf'))], [0, True, True, False, ['999_1_2_m.none', '999_1_3_m.pdf']])
eq('抓過的不再報', go('2026-12-10'), (0, ''))
r, o = go('2027-01-23'); eq('到期報一次', [r, '停止' in o, go('2027-01-24')], [0, True, (0, '')])
print('✗ 有問題' if bad else '全部通過'); sys.exit(bad)
