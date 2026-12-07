# 原卷用線條畫的根號（文字層沒有 √）對題庫：列出題庫 √ 比原卷少的題
import sys,json,re,os,subprocess,multiprocessing as mp
import pymupdf as f
PP=json.load(open('tools/pid-pdf.json'))
def rad(it):
    # 折線：短勾→下→上→水平橫線；取連續線段
    L=[(i[1],i[2]) for i in it if i[0]=='l']
    if not 3<=len(L)<=14 or len(L)<len(it)*.9: return None
    xs=[p.x for l in L for p in l];ys=[p.y for l in L for p in l]
    x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    if not(6<y1-y0<45 and 8<x1-x0<250): return None
    top=[l for l in L if abs(l[0].y-l[1].y)<.6 and l[0].y<y0+1.5 and abs(l[0].x-l[1].x)>4 and max(l[0].x,l[1].x)>x1-1.5]
    up=[l for l in L if abs(l[0].y-l[1].y)>(y1-y0)*.75 and .5<abs(l[0].x-l[1].x)<12]
    if not top or not up: return None
    xt=min(min(l[0].x,l[1].x) for l in top)
    if not .5<xt-x0<16: return None
    return (x0,y0,x1,y1)
def job(a):
    pid,qs=a;p=PP.get(pid);pdf=p and f'{p[0]}/pdf/{p[1]}_q.pdf'
    if not pdf or not os.path.exists(pdf): return pid,{}
    res={};cur=0
    try: d=f.open(pdf)
    except Exception: return pid,{}
    for P in d:
        try: dr=P.get_drawings()
        except Exception: continue
        R=[];V=[];Z=[]
        for g in dr:
            r=rad(g['items'])
            if r and not any(abs(r[0]-q[0])<3 and abs(r[1]-q[1])<3 for q in R): R.append(r)
            for i in g['items']:
                if i[0]=='l':
                    a,b=i[1],i[2]
                    if abs(a.y-b.y)<.6 and 4<abs(a.x-b.x)<250: Z.append((min(a.x,b.x),max(a.x,b.x),a.y))
                    elif 6<abs(a.y-b.y)<45 and .8<abs(a.x-b.x)<12:
                        u,w=(a,b) if a.y<b.y else (b,a)
                        if u.x>w.x: V.append((u.x,u.y,w.x,w.y))
                elif i[0]=='re' and i[1].height<1.3 and 4<i[1].width<250: Z.append((i[1].x0,i[1].x1,i[1].y0))
        if len(V)<400:
            for ux,uy,wx,wy in V:
                for z in Z:
                    if abs(z[0]-ux)<1.5 and abs(z[2]-uy)<1.5:
                        r=(wx-3,uy,z[1],wy)
                        if not any(abs(r[0]-q[0])<5 and abs(r[1]-q[1])<4 for q in R): R.append(r)
                        break
        W=P.get_text('words');H=[]
        for w in W:
            m=re.match(r'\d{1,3}(?!\d)',w[4])
            if m and w[0]<72 and not any(v[2]<w[0]-1 and abs(v[3]-w[1])<4 for v in W): H.append((w[1],int(m[0])))
        H.sort()
        for r in sorted(R,key=lambda r:r[1]):
            h=[n for y,n in H if y<=r[1]+10]
            n=h[-1] if h else cur
            t=''.join(w[4] for w in W if w[0]>=r[0]-2 and w[2]<=r[2]+12 and w[1]<r[3] and w[3]>r[1]+3)
            res.setdefault(n,[]).append(t[:12])
        if H: cur=H[-1][1]
    return pid,res
if __name__=='__main__':
    js="const fs=require('fs');global.window={};const r=[];for(const f of fs.readdirSync('js/data/exam')){const p=f.slice(0,-3);require(process.cwd()+'/js/data/exam/'+f);r.push([p,window.APP_EXAM_PAPERS[p].qs.map(q=>({n:q.n,q:q.q,o:q.o,x:!!q.exp,f:q.needfig?2:q.fig?1:0}))])}process.stdout.write(JSON.stringify(r))"
    bank=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True).stdout)
    B={p:{q['n']:q for q in qs} for p,qs in bank};n=tot=0;out=open(sys.argv[1],'w')
    with mp.get_context('forkserver').Pool(6) as pool:
        for pid,r in sorted(pool.imap_unordered(job,bank,chunksize=8)):
            for k,v in r.items():
                tot+=len(v);q=B[pid].get(k)
                if not q or q['f']==2: continue
                t=q['q']+' ‖ '+' ‖ '.join(q['o']);c=len(re.findall('[√∛]',t))
                if c<len(v): n+=1;out.write(f"{pid}:{k}\t{len(v)}/{c}\t{'F' if q['f'] else '-'}{'' if q['x'] else '無解'}\t{v[:6]}\t{t[-170:]!r}\n")
    print(n,'題；原卷根號',tot)
