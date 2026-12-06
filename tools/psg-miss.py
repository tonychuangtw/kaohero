#!/usr/bin/env python3
"""掃題組缺文章：原卷有「回答第 N 題至第 M 題」，題庫那幾題卻沒有 psg。

  ~/.venvs/pdf/bin/python tools/psg-miss.py out.json [pid …]     不給 pid 就掃全部

輸出 [[pid, 起, 迄, 缺的題號, 原卷引言＋文章, 同組既有文章開頭, 引言前 3 行]]。只列不改；
教檢的非選題、引言沒有情境內容、文章做成圖的組會一直列出來，屬正常。
"""
import sys,os,json,re,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig2text as F,pymupdf
from clean_compat import fix
from multiprocessing import Pool
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def load(pids):
    js=("global.window={};const fs=require('fs');const w=new Set(process.argv.slice(1));const o={};"
        "for(const f of fs.readdirSync('js/data/exam'))if(!w.size||w.has(f.slice(0,-3)))require(process.cwd()+'/js/data/exam/'+f);"
        "for(const p in window.APP_EXAM_PAPERS)o[p]=Object.fromEntries(window.APP_EXAM_PAPERS[p].qs.map(q=>[q.n,{p:q.psg||''}]));"
        "process.stdout.write(JSON.stringify(o))")
    return json.loads(subprocess.run(['node','-e',js,*pids],cwd=ROOT,check=True,stdout=subprocess.PIPE).stdout)
RG=re.compile(r'第?\s*(\d{1,3})\s*題?\s*(?:至|到|～|~|-|－|、)\s*第?\s*(\d{1,3})\s*題')
def run(a):
    p,Q=a;Q={int(k):v for k,v in Q.items()};m=F.M.get(p);out=[]
    f=m and os.path.expanduser(f'{m[0]}/pdf/{m[1]}_q.pdf')
    if not f or not os.path.exists(f):return out
    L=[r for g in pymupdf.open(f) for r in F.rows(g) if not F.HEAD.search(r[2])]
    for i,r in enumerate(L):
        t=re.sub(r'\s+',' ',r[2]);x=RG.search(t)
        if not x or not re.search('回答|下文|短文|題組|依|閱讀|上述|資料',t) or any(c in F.MK for c in t):continue
        A,B=int(x[1]),int(x[2])
        if not(A<B<=A+12 and A in Q and B in Q):continue
        miss=[n for n in range(A,B+1) if not Q[n]['p']]
        if not miss:continue
        c=[j for j in range(i+1,min(i+70,len(L))) if re.match(rf'\s*{A}(?![\d.,%])',L[j][2])]
        if not c:out.append([p,A,B,miss,None,t[:80],[]]);continue
        j=next((j for j in c if '' in L[j][2]),c[0])
        s=''
        for y in L[i:j]:s=F.join(s,y[2])
        pre=L[i-3:i]
        out.append([p,A,B,miss,fix(re.sub(r'\s+',' ',s)).strip(),next((Q[n]['p'] for n in range(A,B+1) if Q[n]['p']),'')[:60],[y[2][:60] for y in pre]])
    return out
if __name__=='__main__':
    if len(sys.argv)<2:sys.exit(__doc__)
    D=load(sys.argv[2:])
    with Pool(8) as ex:r=[y for x in ex.map(run,D.items(),chunksize=20) for y in x]
    json.dump(r,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
    import collections
    print(len(r),sum(len(x[3]) for x in r),collections.Counter(x[0].split('-')[0] for x in r))
    for x in r:print(x[0],f'{x[1]}-{x[2]}','缺',x[3] if len(x[3])<x[2]-x[1]+1 else '全',len(x[4] or ''),(x[4] or 'None '+x[5])[:150])
