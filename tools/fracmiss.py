#!/usr/bin/env python3
"""找原卷有分數線、題庫卻沒有分數的題（轉檔時分子分母會掉或插到別行）。
用法（repo 根目錄）：~/.venvs/pdf/bin/python tools/fracmiss.py out.txt
欄位：題號、原卷分數數／題庫分數數、0 沒圖 1 有圖、分數、題目開頭。
會計表格、電路圖、外語底線是雜訊；題號偶爾認不到，分數可能屬於下一題。要對原卷再改。"""
import sys,json,re,os,subprocess,multiprocessing as mp
import pymupdf as f
PP=json.load(open('tools/pid-pdf.json'))
def job(a):
    pid,qs=a;p=PP.get(pid);pdf=p and f'{p[0]}/pdf/{p[1]}_q.pdf'
    if not pdf or not os.path.exists(pdf): return pid,{}
    res={};cur=0;ns=[q['n'] for q in qs]
    try: d=f.open(pdf)
    except Exception: return pid,{}
    for P in d:
        ch=[]
        for s in P.get_texttrace():
            for u,g,o,b in s['chars']:
                if chr(u).strip() if u>0 else False: ch.append((chr(u),b[0],o[1]-s['size']*.75,b[2],o[1],s['size']))
        if not ch: continue
        L=[]
        for dr in P.get_drawings():
            for it in dr['items']:
                if it[0]=='l' and abs(it[1].y-it[2].y)<.6: L.append((min(it[1].x,it[2].x),max(it[1].x,it[2].x),it[1].y))
                elif it[0]=='re' and it[1].height<1.3: L.append((it[1].x0,it[1].x1,it[1].y0))
        L=[l for l in L if 3<l[1]-l[0]<120]
        if not L: continue
        # 題號：行首數字
        rows={}
        for c in ch: rows.setdefault(round(c[4]/3),[]).append(c)
        heads=[]
        for r in rows.values():
            r.sort(key=lambda c:c[1])
            if r[0][1]>75: continue
            m=re.match(r'\d{1,3}',''.join(c[0] for c in r[:3]))
            if m: heads.append((r[0][2],int(m[0])))
        heads.sort()
        for x0,x1,y in L:
            mid=[c for c in ch if c[1]<x1-.5 and c[3]>x0+.5]
            un=[c for c in mid if -2<c[2]-y<8 and c[4]>y+3 and c[1]>=x0-3 and c[3]<=x1+3]
            ov=[c for c in mid if -1<y-c[4]<8 and c[1]>=x0-3 and c[3]<=x1+3]
            if not un or not ov: continue
            w=lambda z:max(c[3] for c in z)-min(c[1] for c in z)
            if max(w(un),w(ov))<(x1-x0)*.45: continue
            J=lambda z:''.join(c[0] for c in sorted(z,key=lambda c:c[1]))
            h=[n for yy,n in heads if yy<=y+12]
            if h: cur=h[-1]
            res.setdefault(cur,[]).append(J(ov)+'/'+J(un))
        if heads: cur=heads[-1][1]
    return pid,res
if __name__=='__main__':
    js="const fs=require('fs');global.window={};const r=[];for(const f of fs.readdirSync('js/data/exam')){const p=f.slice(0,-3);require(process.cwd()+'/js/data/exam/'+f);r.push([p,window.APP_EXAM_PAPERS[p].qs.map(q=>({n:q.n,q:q.q,o:q.o,f:q.needfig?2:q.fig?1:0}))])}process.stdout.write(JSON.stringify(r))"
    bank=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True).stdout)
    B={p:{q['n']:q for q in qs} for p,qs in bank};n=0;out=open(sys.argv[1],'w')
    with mp.get_context('forkserver').Pool(6) as pool:
        for pid,r in sorted(pool.imap_unordered(job,bank,chunksize=8)):
            for k,v in r.items():
                q=B[pid].get(k)
                if not q or q['f']==2: continue
                t=q['q']+' '+' '.join(q['o']);import unicodedata
                t2=unicodedata.normalize('NFD',t)
                if re.search('[一-鿿]{2}',''.join(v)) : v=[x for x in v if not re.search('[一-鿿]{2}',x)]
                if not v: continue
                c=len(re.findall('[/／⁄½⅓¼¾⅔÷∕┘└┐┌]|分之|⁻¹',t2))
                if c<len(v): n+=1;out.write(f"{pid}:{k}\t{len(v)}/{c}\t{q['f']}\t{v[:6]}\t{t[:170]!r}\n")
    print(n)
