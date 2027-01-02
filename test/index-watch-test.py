#!/usr/bin/env python3
"""收錄追蹤的判定測試（不打網路）：python3 test/index-watch-test.py"""
import datetime, importlib.util, json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools')
s = importlib.util.spec_from_file_location('ib', os.path.join(R, 'index-baseline.py')); ib = importlib.util.module_from_spec(s); s.loader.exec_module(ib)
D = datetime.date
def res(**k):
    out = {}
    for kind, n in k.items():
        for i in range(n): out[f'{kind}{i}'] = (kind, 'HTTP 429' if kind == 'error' else 'x')
    return out
def t(name, c): assert c, name; print('✓', name)
g, m = ib.report(res(unknown=20, crawled=10), D(2027, 1, 17)); t('滿 4 週 0 頁 → 照 #3VHK A 回報，不會報成 1、不再問一次', g and '已收錄 0、' in m and '不再手動送審' in m and '等你決定' not in m)
g, m = ib.report(res(indexed=12, crawled=18), D(2027, 1, 17)); t('滿 4 週 ≥ 10 頁 → 有效', g and '有效標準' in m)
g, m = ib.report(res(indexed=12, crawled=18), D(2027, 1, 10)); t('1/10 還不判定（就算已達標）', g and '有效標準' not in m and '1/13' in m)
g, m = ib.report(res(indexed=12, crawled=17, error=1), D(2027, 1, 17)); t('有一頁查詢失敗 → 量測失敗，不判定、不當 0 頁', not g and '量測失敗' in m and '有效' not in m and '不再手動送審' not in m)
g, m = ib.report(res(indexed=3, crawled=27), D(2027, 1, 13)); t('1/13 當天開始判定', g and '不到 10 頁' in m)
for k in (1, 9):
    g, m = ib.report(res(indexed=k, unknown=30 - k), D(2027, 1, 13)); t(f'收 {k} 頁 → 只說再看到 2/10，不叫人決定、不叫人補連結', g and '2/10' in m and '決定' not in m and '連結' not in m)
g, m = ib.report(res(unknown=21, crawled=9), D(2027, 1, 13)); t('沒達標、沒來過過半 → 先補連結', '先補站內連結' in m and '要不要改版' not in m)
g, m = ib.report(res(unknown=9, crawled=21), D(2027, 1, 13)); t('沒達標、來過沒收居多 → 說明問題在內容', '問題在內容。' in m and '先補站內連結' not in m)
A, Z = '2026-12-20T01:00:00Z', '2026-12-10T01:00:00Z'
def at(ts, n, kind='crawled', pre='c'): return {f'{pre}{i}': (kind, 'x', ts) for i in range(n)}
g, m = ib.report({**res(unknown=20), **at(A, 10)}, D(2027, 1, 13)); t('H1 後爬過 10 頁、收 0 → 內容或信任，不再補連結（就算沒來過的過半）', '內容或信任' in m and '先補站內連結' not in m)
g, m = ib.report({**res(unknown=21), **at(A, 9)}, D(2027, 1, 13)); t('只爬過 9 頁 → 照舊先補連結', '內容或信任' not in m and '先補站內連結' in m)
g, m = ib.report({**res(unknown=20), **at(Z, 10)}, D(2027, 1, 13)); t('H1 之前爬的不算', '內容或信任' not in m)
g, m = ib.report({**res(unknown=21), **at(A, 9)}, D(2027, 1, 13), at(A, 3, pre='m')); t('手動送審的頁也算進爬過幾頁', '來過 12 頁' in m)
g, m = ib.report({**res(unknown=21), **at(A, 9)}, D(2027, 1, 13), {**at(A, 3, pre='m'), 'mm': ('indexed', 'x', A)}); t('手動送審有一頁被收 → 不判內容問題', '內容或信任' not in m)
g, m = ib.report({**res(unknown=19, indexed=1), **at(A, 10)}, D(2027, 1, 13)); t('有收錄 → 不走這條', '內容或信任' not in m)
g, m = ib.report(res(indexed=12, unknown=18), D(2027, 1, 13)); t('達標就不分流', '先補' not in m and '改版' not in m)
g, m = ib.report(res(unknown=30), D(2027, 1, 12)); t('判定日前不分流', '先補' not in m)
t('分類', [ib.classify(*a)[0] for a in (('PASS', 'Submitted and indexed'), ('NEUTRAL', 'URL is unknown to Google'), ('NEUTRAL', 'Crawled - currently not indexed', 'x'), ('NEUTRAL', 'Discovered - currently not indexed'), ('', ''))] == ['indexed', 'unknown', 'crawled', 'other', 'error'])
S = json.load(open(os.path.join(R, 'index-sample.json'))); t('抽樣固定 30 頁、全是藥師卷頁', len(set(S)) == 30 and all('/exam/pha-' in u for u in S))
t('手動送審固定 16 頁，不跟抽樣重複', len(set(ib.MANUAL)) == 16 and set(ib.ANSWERS) <= set(ib.MANUAL) and not set(ib.MANUAL) & set(S))
g = ib.manual_line({u: ('indexed' if i < 3 else 'unknown', 'x') for i, u in enumerate(ib.MANUAL)}); t('手動送審另計、扣掉本來就收的首頁、不歸功 H1', '其餘 15 頁有 2 頁開始被收' in g and '不算 H1 成效' in g)
g = ib.manual_line({u: ('indexed' if u == ib.B else 'unknown', 'x') for u in ib.MANUAL}); t('只有首頁被收 → 其餘還沒開始', '其餘 15 頁還沒開始被收' in g)

extra = {u: ('crawled', 'x', A) for u in ib.ANSWERS[2:]}
_, m = ib.report({**res(unknown=21), **at(A, 9)}, D(2027, 1, 13), extra)
t('醫檢、物治的檢索不算藥師門檻', '內容或信任' not in m)
_, m = ib.report({**res(unknown=21), **at(A, 9)}, D(2027, 1, 13), {**at(A, 1, pre='m'), ib.ANSWERS[2]: ('indexed', 'x', A)})
t('醫檢已收錄不掩蓋藥師零收錄', '內容或信任' in m)
t('手送藥師維持 13 頁', len(ib.pharma_manual(dict.fromkeys(ib.MANUAL))) == 13)
