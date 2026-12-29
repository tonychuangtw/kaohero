# 原卷有上標、題庫沒有的題。輸出 json {pid:{n:[上標清單]}} 用法：supmiss.py out.json [pid…]（不給＝全站，約 3 分）
import sys,os,re,json,subprocess
from collections import Counter
from multiprocessing import Pool
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R+'/tools')
from supfix import *
def one(a):
    pid,m,qs=a;pdf=f'{m[0]}/pdf/{m[1]}_q.pdf'
    if not os.path.exists(pdf):return pid,{}
    try:G,runs=stream(pdf)
    except Exception:return pid,{}
    if not runs:return pid,{}
    rat={}
    for x in runs:rat.setdefault(x[0],[]).append(x[1])
    loc=[];last=0
    for n,q,o,nf in qs:
        if nf or len(q)<6:continue
        r=field(q,G,(runs,rat),last,min(len(G),last+6000))
        if not r or(len(r[2])<5 and r[0]-last>400):
            # 題幹對不到：用開頭 8 個字定位
            k=''.join(nz(c) for c in q)[:8];p=G.find(k,last,last+3000)
            if p<0:continue
            r=(p,p+len(q))
        loc.append((n,q,o,r[0],r[1]));last=r[0]+len(k) if False else r[1]
    out={}
    for k,(n,q,o,g0,g1) in enumerate(loc):
        end=loc[k+1][3] if k+1<len(loc) else g1+400
        txt=q+'\n'+'\n'.join(o)
        have=Counter(x for c in txt if c in SUP.values() or unicodedata.decomposition(c).startswith('<super>') or c in 'ᵝᵅ' for x in unicodedata.normalize('NFKC',c).translate(DASH))
        for e in re.findall(r'\^\(([^)]*)\)|\^(.)',txt):have.update(''.join(map(nz,e[0]+e[1])))
        miss=[]
        for g,t,kd,lg,rg in runs:
            if kd!='sup' or not g0<g<=end or lg>.3:continue
            if t in('o','0','。','○','TM','®','th','st','nd','rd','*'):continue
            pv=G[g-1]
            if not re.match(r'[A-Za-z0-9)\]}α-ωΑ-Ω]',pv):continue
            if not re.match(r'^[-+0-9A-Za-z./()α-ω]+$',t) or re.fullmatch(r'\d{1,2}',t) and g==end:continue
            need=Counter(t)
            if need-have:miss.append(G[max(g0,g-6):g]+'^'+t)
            have-=need
        if miss:out[n]=miss
    return pid,out
if __name__=='__main__':
    os.chdir(R);M=json.load(open('tools/pid-pdf.json'))
    js=("global.window={};const fs=require('fs');const o={};for(const f of fs.readdirSync('js/data/exam')){const p=f.slice(0,-3);require(process.cwd()+'/js/data/exam/'+f);o[p]=window.APP_EXAM_PAPERS[p].qs.map(q=>[q.n,q.q,q.o,!!q.needfig])}process.stdout.write(JSON.stringify(o))")
    Q=json.loads(subprocess.run(['node','-e',js],capture_output=True,check=True).stdout)
    if sys.argv[2:]:Q={p:v for p,v in Q.items() if p in sys.argv[2:]}   # 只查指定卷
    res={}
    with Pool(6) as ex:
        for p,o in ex.imap_unordered(one,[(p,M[p],v) for p,v in Q.items() if p in M],chunksize=8):
            if o:res[p]=o
    json.dump(res,open(sys.argv[1],'w'),ensure_ascii=False)
    print(len(res),sum(map(len,res.values())))
    c=Counter()
    for p,o in res.items():c[p.split('-')[0]]+=len(o)
    print(c.most_common())
