# 找夾在文字行裡、約一個字大小的小圖（轉檔會掉字，例「屈 長肌」「氧分壓（）」）：inline-img.py out.json [pid…]
# 每筆 [pid, 頁, bbox, 圖指紋, 左邊 8 字, 右邊 8 字, 是否緊貼]；看過的圖是什麼字記在 inline-img-map.json（指紋→字）
import sys,json,os,hashlib,pymupdf as f
from multiprocessing import get_context
M=json.load(open('tools/pid-pdf.json'))
def go(p):
    t=M[p];fn=f'{t[0]}/pdf/{t[1]}_q.pdf';R=[]
    fn=os.path.expanduser(fn)
    if not os.path.exists(fn):return R
    try:d=f.open(fn)
    except Exception:return R
    for i,g in enumerate(d):
        try:im=[x for x in g.get_image_info(hashes=True) if 3<x['bbox'][2]-x['bbox'][0]<75 and 4<x['bbox'][3]-x['bbox'][1]<30 and x['digest'].hex()[:10]!='8dd6bb7329']
        except Exception:continue
        if not im:continue
        ch=[]
        for b in g.get_text('rawdict')['blocks']:
            for l in b.get('lines',[]):
                for s in l['spans']:
                    for c in s['chars']:
                        if c['c'].strip():ch.append((c['bbox'],c['c']))
        for x in im:
            X0,Y0,X1,Y1=x['bbox'];cy=(Y0+Y1)/2
            row=[(b,c) for b,c in ch if b[1]-2<cy<b[3]+2]
            L=''.join(c for b,c in sorted([r for r in row if r[0][2]<=X0+3],key=lambda r:r[0][0])[-8:])
            Rr=sorted([r for r in row if r[0][0]>=X1-3],key=lambda r:r[0][0])[:8]
            near=any(X0-b[2]<4 for b,c in row if b[2]<=X0+3)
            R.append([p,i+1,[round(v,1) for v in x['bbox']],x['digest'].hex()[:10],L,''.join(c for b,c in Rr),near])
    return R
if __name__=='__main__':
    P=sys.argv[2:] or list(M)
    with get_context('forkserver').Pool(6) as po:
        O=[r for q in po.imap_unordered(go,P,8) for r in q]
    json.dump(O,open(sys.argv[1],'w'),ensure_ascii=False);print(len(O),len({r[3] for r in O}),len({r[0] for r in O}))
