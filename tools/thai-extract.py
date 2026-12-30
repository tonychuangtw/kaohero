# 泰文卷從原卷抽正確文字：thai-extract.py out.json 年或完整卷號…（年＝tou-<年>-1-d010）。輸出 {年或卷號:[行…]}，␣＝大間距、¶＝行沒排滿。
# 聲調在造字區或 É Ê Ë Ì Í，空格要依實際字距判斷；接著 node tools/thai-fix.js out.json [-v] [--write]
import fitz,json,re,sys
M={0xF700:'ฐ',0xF70F:'ญ',0xF710:'ั',0xF711:'ํ',0xF712:'็',0xF718:'ุ',0xF719:'ู',0xF71A:'ฺ',0xc9:'่',0xca:'้',0xcb:'๊',0xcc:'๋',0xcd:'์'}
for i in range(4): M[0xF701+i]='ิีึื'[i]
for b in (0xF705,0xF70A,0xF713):
    for i in range(5): M[b+i]='่้๊๋์'[i]
MK=re.compile('[ัิ-ฺ็-๎]')
pp=json.load(open('tools/pid-pdf.json'));R={}
for y in sys.argv[2:]:
    pid=y if '-' in y else f'tou-{y}-1-d010';y=int(y) if y.isdigit() else y;m=pp[pid];d=fitz.open(f'{m[0]}/pdf/{m[1]}_q.pdf');out=[]
    for p in d:
        for b in p.get_text('rawdict',flags=fitz.TEXTFLAGS_RAWDICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
            for l in b.get('lines',[]):
                cs=[(c['c'].translate(M),c['bbox'],s['size']) for s in l['spans'] for c in s['chars']]
                t='';pr=None;i=0
                while i<len(cs):
                    c,bb,sz=cs[i]
                    if c in ' \xa0':
                        j=i
                        while j<len(cs) and cs[j][0] in ' \xa0': j+=1
                        if j<len(cs) and pr is not None:
                            nx=cs[j];g=nx[1][0]-pr
                            am=(nx[0]=='า' or (MK.match(nx[0]) and j+1<len(cs) and cs[j+1][0]=='า')) and y in(104,105)
                            if am:
                                if nx[0]=='า': t+='ำ'; i=j+1
                                else: t+=nx[0]+'ำ'; i=j+2
                                pr=cs[i-1][1][2]; continue
                            if MK.match(nx[0]): pass
                            elif g>1.2*sz: t+='␣'
                            elif g>0.13*sz: t+=' '
                        i=j; continue
                    t+=c
                    if not MK.match(c): pr=bb[2]
                    i+=1
                t=re.sub('ํ([่-๋])า',r'\1ำ',t);t=re.sub('([่-๋])ํา',r'\1ำ',t).replace('ํา','ำ')
                if t.strip() and not re.match(r'\s*(代號|頁次)：',t): out.append(t+('¶' if l['bbox'][2]<p.rect.width-125 else ''))
    R[y]=out
json.dump(R,open(sys.argv[1],'w'),ensure_ascii=False)
