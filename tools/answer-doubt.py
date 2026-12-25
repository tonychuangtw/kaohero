#!/usr/bin/env python3
"""列出詳解總複查判「正解存疑」、程式不會自動上網查證的題（2026-12-24 夜檢，0 token）。
用法：python3 tools/answer-doubt.py [--write]   --write 更新 docs/answer-doubt.md（「重」排前面，查完一題就從 exp-review-doubts.json 拿掉再重跑）
同時拿考選部的更正答案檔對一輪：題庫漏標送分或多答案的先列出來，那種直接改題庫，不必再查。"""
import collections, json, os, re, subprocess, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = [x for x in json.load(open('tools/exp-review-doubts.json')) if x.get('cat') == '正解存疑']
S = json.loads(subprocess.run(['node', '-e', r'''const L=require("./tools/bank-lib.js"),D=JSON.parse(require("fs").readFileSync(0,"utf8")),fs=require("fs");
console.log(JSON.stringify(D.map(([p,n])=>{const b=L.get(p).b[n]||{};return [!!b.void,(b.alt||[]).length,!!b.exp,fs.existsSync("exam/"+p),"ABCD"[b.a]]})))'''],
    input=json.dumps([[x['pid'], x['n']] for x in D]), capture_output=True, text=True, check=True).stdout)
pids = sorted({x['pid'] for x in D})
r = subprocess.run([sys.executable, 'tools/corr-check.py', *pids], capture_output=True, text=True).stdout
off = set(re.findall(r'^(\S+?):(\d+) 更正檔', r, re.M)); M = json.load(open('tools/pid-pdf.json'))
rows = []
for x, s in zip(D, S):
    k = (x['pid'], str(x['n']))
    st = '更正檔不符，改題庫' if k in off else '已標送分' if s[0] else '已標多答案' if s[1] else '詳解已撤' if not s[2] else ''
    hasa = x['pid'] in M and os.path.exists(os.path.expanduser(f'{M[x["pid"]][0]}/pdf/{M[x["pid"]][1]}_m.pdf'))
    rows.append(dict(pid=x['pid'], n=x['n'], sev=x.get('sev', ''), up=s[3], st=st, m=hasa, a=s[4], ck=x.get('checked', ''), ckw=x.get('checkedwhy') or '', why=(x.get('why') or '').replace('\n', ' ')))
rest = sorted((r for r in rows if not r['st']), key=lambda r: ('重中輕'.find(r['sev'][:1] or '輕'), not r['up'], r['pid'], r['n']))
print(f'正解存疑 {len(D)} 題（已上架 {sum(r["up"] for r in rows)}）；篩掉：{dict(collections.Counter(r["st"] for r in rows if r["st"]))}；剩 {len(rest)}（已手查沒找到可靠出處 {sum(bool(r["ck"]) for r in rest)}、還沒查 {sum(not r["ck"] for r in rest)}）：{dict(collections.Counter(r["sev"] for r in rest))}；其中那卷有更正檔、但這題沒更正 {sum(r["m"] for r in rest)}')
if '--write' in sys.argv:
    old = [r for r in rest if r['ck']]; new = [r for r in rest if not r['ck']]
    def tab(rs, last): return f'| 題 | 輕重 | 上架 | 官方答案 | 疑點 |{" 查到哪裡 |" if last else ""}\n|---|---|---|---|---|{"---|" if last else ""}\n' + ''.join(f'| {r["pid"]}#{r["n"]} | {r["sev"]} | {"是" if r["up"] else ""} | {r["a"]} | {r["why"][:160].replace("|", "／")} |' + (f' {r["ck"]}：{r["ckw"][:160].replace("|", "／")} |' if last else '') + '\n' for r in rs)
    with open('docs/answer-doubt.md', 'w') as f:
        f.write('# 正解存疑的題\n\n`python3 tools/answer-doubt.py --write` 產生，勿手改。這些是模型判的疑點，不能直接照改；官方更正檔已對過。\n\n')
        f.write(f'## 還沒查（{len(new)} 題）\n\n' + (tab(new, False) if new else '無。\n') + f'\n## 已手查、沒找到可靠出處（{len(old)} 題）\n\n不要再重查同一條路；有新出處再開。站上詳解照官方答案寫，並已掛「官方答案有疑義」標示。查到哪裡是實際查過的來源或檢索詞；沒留下紀錄的照實寫。\n\n' + (tab(old, True) if old else '無。\n'))
