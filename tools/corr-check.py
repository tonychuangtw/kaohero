#!/usr/bin/env python3
"""拿每卷更正答案檔（_m.pdf）的備註跟題庫對：送分題有沒有標 void、多答案有沒有標 alt。

用法（repo 根目錄）：python3 tools/corr-check.py [pid…]    全站約 1 分鐘，只列不符的題；有不符離開碼 1。
新收考試抄進站後跑一次。修法：送分補 q.void=true（拿掉 alt），多答案補 q.alt=[索引]。
"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse as P

M = json.load(open('tools/pid-pdf.json'))

def corr(pid):
    f = os.path.expanduser(f'{M[pid][0]}/pdf/{M[pid][1]}_m.pdf')
    return pid, (P.parse_corrections(f) if os.path.exists(f) else {})

pids = [p for p in (sys.argv[1:] or M) if p in M and os.path.exists(f'js/data/exam/{p}.js')]
with ThreadPoolExecutor(8) as ex:
    C = {p: {n: ''.join(sorted(v)) for n, v in c.items()} for p, c in ex.map(corr, pids) if c}
JS = r'''
const L=require(process.cwd()+'/tools/bank-lib.js');const C=JSON.parse(require('fs').readFileSync(0,'utf8'));let bad=0,n=0;
for(const p in C){const b=L.get(p).b;for(const k in C[p]){const q=b[k];if(!q)continue;n++;
 const h=q.void?'ABCD':[...new Set([q.a,...(q.alt||[])])].map(i=>'ABCD'[i]).sort().join('');
 if(h!==C[p][k]){bad++;console.log(p+':'+k,'更正檔',C[p][k],'題庫',q.void?'送分':h)}}}
console.log('核對',n,'題，不符',bad);process.exit(bad?1:0)'''
sys.exit(subprocess.run(['node', '--max-old-space-size=8000', '-e', JS], input=json.dumps(C), text=True).returncode)
