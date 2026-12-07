# 整卷選擇題拼成一張圖，一次看完：~/.venvs/pdf/bin/python tools/exam-sheet.py <輸出前綴> pid…
import json,sys,fitz
from PIL import Image,ImageOps
M=json.load(open('tools/pid-pdf.json'))
import os
for pid in sys.argv[2:]:
    d,f=M[pid][:2]; D=fitz.open(os.path.join(os.path.expanduser(d),'pdf',f+'_q.pdf')); ims=[]; on=False
    for p in D:
        t=p.get_text(); y0=0
        if not on:
            r=p.search_for('乙、測驗') or p.search_for('測驗題部分') or p.search_for('2B')
            if r: on=True; y0=r[0].y0
            elif len(D)>2 and '甲、申論' in D[0].get_text(): continue
        x=p.get_pixmap(dpi=110,clip=fitz.Rect(0,y0,p.rect.width,p.rect.height)); im=Image.frombytes('RGB',(x.width,x.height),x.samples)
        b=ImageOps.invert(im.convert('L')).getbbox(); ims.append(im.crop((0,b[1],im.width,b[3]+6)))
    w=max(i.width for i in ims); cols=[[],[]]; h=[0,0]
    n=len(ims); 
    for k,i in enumerate(ims): c=0 if k<(n+1)//2 else 1; cols[c].append(i); h[c]+=i.height
    o=Image.new('RGB',(w*2,max(h)),'white')
    for c in (0,1):
        y=0
        for i in cols[c]: o.paste(i,(c*w,y)); y+=i.height
    o.save(f'{sys.argv[1]}{pid}.png'); print(pid,o.size,n)
