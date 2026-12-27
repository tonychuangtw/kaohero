#!/usr/bin/env python3
"""exam-facts.py — 把考選部開放資料的「報考、到考、及格人數」併進 tools/exam-facts.json（考試頁的及格率）。0 token。
用法：python3 tools/exam-facts.py <統計 zip>…
zip 從 data.gov.tw 考選部的考試統計資料集下載（https://wwwc.moex.gov.tw/main/ExamReport/wHandStatisticsFile.ashx?file_id=N；
115 年第二次＝3542、114＝3439、113＝3332）。那台伺服器少送中繼憑證，curl 會說 unable to get local issuer certificate：
抓憑證裡 AIA 標的 http://sslserver.twca.com.tw/cacert/cyber_rootg3_2026.crt 接在系統憑證後面給 --cacert，⛔ 不要用 -k。
每年考完多一份統計就再跑一次，跑完全量重產 build-pages.js。及格標準（pass）是照考試規則條文手寫的。"""
import json, os, re, sys, zipfile
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'exam-facts.json')
MAP = {'醫師(一)': ('doctor', '第一階段'), '醫師(二)': ('doctor', '第二階段'), '牙醫師一': ('dentist', '第一階段'), '牙醫師二': ('dentist', '第二階段'),
       '中醫師一': ('cm', '第一階段'), '中醫師二': ('cm', '第二階段'), '藥師一': ('pharm', '第一階段'), '藥師二': ('pharm', '第二階段'),
       '醫事檢驗師': ('mlt', ''), '醫事放射師': ('rad', ''), '助產師': ('mid', ''), '物理治療師': ('pt', ''), '職能治療師': ('ot', ''),
       '呼吸治療師': ('rt', ''), '獸醫師': ('vet', ''), '護理師': ('nurse', ''), '營養師': ('nut', '')}
ONCE = {'ot', 'rt', 'vet', 'mid'}   # 一年只考一次，不寫「第二次」
def main():
    d = json.load(open(F, encoding='utf-8'))
    for z in sys.argv[1:]:
        z = zipfile.ZipFile(z); n = [x for x in z.namelist() if '表一' in x and x.endswith('.xml')]
        for r in re.findall(r'<data>(.*?)</data>', z.read(n[0]).decode('utf-8-sig'), re.S):
            g = lambda k: re.search(f'<{k}>(.*?)</{k}>', r).group(1).strip()
            m = re.match(r'(\d+)年(?:第([一二])次)?', g('考試名稱')); k = MAP.get(g('類科名稱'))
            if not k: print('略過', g('類科名稱')); continue
            row = {'roc': int(m[1]), 'nth': 0 if k[0] in ONCE else {'一': 1, '二': 2}.get(m[2], 0), 'stage': k[1],
                   'reg': int(g('報考人數總計')), 'att': int(g('到考人數總計')), 'ok': int(g('錄取或及格人數總計')), 'rate': g('總及格率')}
            assert abs(row['ok'] / row['att'] * 100 - float(row['rate'])) < 0.02, (k, row)
            s = d.setdefault(k[0], {}).setdefault('stats', [])
            s[:] = [x for x in s if (x['roc'], x['nth'], x['stage']) != (row['roc'], row['nth'], row['stage'])] + [row]
            s.sort(key=lambda x: (x['stage'] != '第一階段', -x['roc'], -x['nth']))
    json.dump(d, open(F, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print({k: len(v.get('stats', [])) for k, v in d.items() if k[0] != '_'})
main()
