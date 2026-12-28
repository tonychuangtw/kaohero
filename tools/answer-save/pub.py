import re,sys,shutil,os
# 把 build.sh 產的兩頁轉成單檔預覽，放進 plans 的 kaohero 目錄
S,D=sys.argv[1:3]
css=open('css/paper.css',encoding='utf8').read()
N={'before':('預覽 1：公布前，先存作答','answer-preview-after'),'after':('預覽 2：公布後，自動帶入對分','answer-preview')}
for k,(t,other) in N.items():
    h=open(f'{S}/{k}.html',encoding='utf8').read()
    h=re.sub(r'<link rel="stylesheet"[^>]*>',lambda m:'<style>'+css+'</style>',h)
    h=re.sub(r'<script src="/js/(hit|clarity)\.js" defer></script>','',h)
    h=re.sub(r'<link rel="(canonical|icon)"[^>]*>|<script type="application/ld\+json">.*?</script>','',h,flags=re.S)
    h=h.replace('href="/answer/pha-116-1/remind.ics"','href="answer-remind.ics"')
    h=re.sub(r'(href|src)="/(?!/)',r'\1="https://kaohero.com/',h)
    h=re.sub(r'<title>.*?</title>',f'<title>答案頁先存作答（{t}）</title><meta name="plan-index" content="no"><meta name="robots" content="noindex">',h,count=1)
    note='下面的答案借用 115 年第二次的，示範用。' if k=='after' else '在這裡輸入幾題，再按右邊看公布後的樣子。'
    bar=f'<div style="background:#c0392b;color:#fff;padding:10px 14px;font-size:15px;line-height:1.6">{t}。{note} <a style="color:#fff;font-weight:700;text-decoration:underline" href="{other}">看{"公布後" if k=="before" else "公布前"}</a></div>'
    h=re.sub(r'(<body[^>]*>)',lambda m:m[1]+bar,h,count=1)
    open(f'{D}/{"answer-preview" if k=="before" else "answer-preview-after"}.html','w',encoding='utf8').write(h)
shutil.copy(f'{S}/remind.ics',f'{D}/answer-remind.ics')
