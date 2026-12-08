#!/usr/bin/env python3
"""法條辨識與修法沿革解析（0 token，不連網）：python3 test/law-test.py"""
import importlib.util, os, sys
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'); sys.path.insert(0, T)
import law
sp = importlib.util.spec_from_file_location('lw', T + '/law-watch.py'); lw = importlib.util.module_from_spec(sp); cwd = os.getcwd(); sp.loader.exec_module(lw); os.chdir(cwd)
A = lambda *k: dict(arts={x: '' for x in k}, drop='')
L = {'民法': A('12', '25', '26', '27', '28', '1223'), '中華民國刑法': A('18', '19', '20'), '入出國及移民法': A('4', '5', '6', '77'), '行政訴訟法': A('3-1', '8')}
def c(t): return [f'{a} {b}' for a, b in law.cited(t, L)]
bad = 0
def eq(name, got, want):
    global bad
    if got != want: bad += 1; print('✗', name, got, '應為', want)
eq('簡稱', c('依刑法第 18 條'), ['中華民國刑法 18'])
eq('同法沿用', c('民法第 12 條、同法第 1223 條'), ['民法 12', '民法 1223'])
eq('區間', c('民法第 25～28 條'), ['民法 25', '民法 26', '民法 27', '民法 28'])
eq('條至第', c('入出國及移民法第4條至第6條、第77條'), ['入出國及移民法 4', '入出國及移民法 5', '入出國及移民法 6', '入出國及移民法 77'])
eq('之一', c('行政訴訟法第 3 條之 1'), ['行政訴訟法 3-1'])
eq('不認得的法不沿用前一部', c('民法第 12 條；某某法第 9 條'), ['民法 12'])
eq('不把國民法當民法', c('國民法官法第 3 條') if '國民法官法' in L else [], [])
H = '''36. 中華民國一百十年一月二十日總統華總一義字第 11000004851  號令
    修正公布第 205  條條文；並自公布後六個月施行
37. 中華民國一百十五年八月十七日總統華總一義字第 11500076161  號
    令修正公布第 12、25～27 條條文；增訂第 28-1 條條文；並刪除第
    1223 條條文；除第 99 條自一百十六年一月一日施行外，自公布日施行
    中華民國一百十五年十月二十八日行政院院臺交字第 1151027653 號
    令發布第 28 條定自一百十五年十二月三十一日施行'''
eq('沿革', lw.amended(H, 20260101, L['民法']['arts']), {'12': 20260817, '25': 20260817, '26': 20260817, '27': 20260817, '1223': 20260817})
eq('全文修正', lw.amended('中華民國一百十五年一月二日內政部令修正發布全文 4 條', 20260101, L['入出國及移民法']['arts']), {k: 20260102 for k in ('4', '5', '6', '77')})
print('✗ 有問題' if bad else '全部通過'); sys.exit(bool(bad))
