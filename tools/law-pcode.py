#!/usr/bin/env python3
"""law-pcode.py — 修法影響清單裡出現的法規 → 全國法規資料庫 pcode，寫 tools/law-pcode.json（0 token）。
build-index 拿它在「詳解待複核」標示旁附條文直連（LawSingle.aspx?pcode=…&flno=…；2026-12-13 夜檢）。
law-watch.sh 每月比完法規後會跑；手動：python3 tools/law-pcode.py"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import law
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I = json.load(open(os.path.join(ROOT, 'tools/law-impact.json'), encoding='utf-8'))
L = law.load()
alias = getattr(law, 'ALIAS', {})
out = {}
for x in I:
    nm = x['law']
    d = L.get(nm) or L.get(alias.get(nm, ''))
    m = d and re.search(r'pcode=(\w+)', d['url'])
    if m: out[nm] = m[1]
miss = sorted({x['law'] for x in I} - set(out))
f = os.path.join(ROOT, 'tools/law-pcode.json')
json.dump(dict(sorted(out.items())), open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'law-pcode：{len(out)} 部' + (f'，找不到 {len(miss)} 部：{"、".join(miss[:8])}' if miss else ''))
