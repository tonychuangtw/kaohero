#!/usr/bin/env python3
"""修法影響清單（2026-12-08 Tony #WWXO「A」）：哪些條文改了、哪些勘誤與詳解引到它。純腳本 0 token。
  python3 tools/law-watch.py                  每月跑：重抓法規，跟上次存的條文逐字比，有變的加進清單、更新基準與案子頁
  python3 tools/law-watch.py --dry            只印，不寫檔
  python3 tools/law-watch.py --since 20250101 用修法沿革找這天以後修過的條文（第一次建清單用）
  python3 tools/law-watch.py --ref            替還沒有 q.ref 的勘誤補上依據的法條（會改題庫，要拿 commit 鎖）
  python3 tools/law-watch.py --show 民法 1223 印這一條的新舊條文與引到它的題
  python3 tools/law-watch.py --done 民法 1223 看過、該改的題改完，從清單劃掉（後面可接一句結果；只記法規名的寫「整部」）
檔案：tools/law-impact.json 清單；tools/law-base.json.gz 上次的條文。
q.ref 是字串陣列：「民法 1223」＝那一條，「民法」＝整部（任何一條改都算），不在全國法規資料庫的（公報、手冊、國際公約）只記名稱、比不了。
⚠ 列出來的是「可能過時」：條文改了字不代表答案變。詳解只看寫了條號的；沒寫條號的詳解比不到。"""
import collections, gzip, hashlib, json, os, re, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import law
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
IMPACT, BASE = 'tools/law-impact.json', 'tools/law-base.json.gz'
PAGE = os.environ.get('LAW_PAGE', os.path.expanduser('~/TelegramClaude/plans/kaohero/data-quality.md'))
DUMP = r'''global.window={};const fs=require('fs');for(const f of fs.readdirSync('js/data/exam'))if(f.endsWith('.js'))require(process.cwd()+'/js/data/exam/'+f);
const up=(()=>{try{require(process.cwd()+'/js/data/exams.js');return new Set(window.APP_EXAMS.map(e=>e.id))}catch(e){return new Set()}})();
const o=[];for(const [pid,p] of Object.entries(window.APP_EXAM_PAPERS))for(const q of p.qs)if(q.note||/第\s*\d[^條\n]{0,40}條/.test(q.exp||''))
o.push({pid,n:q.n,up:up.has(pid),note:q.note||'',exp:q.note?'':q.exp,ref:q.ref||null,q:q.note?q.q+'\n'+q.o.join('\n'):''});process.stdout.write(JSON.stringify(o))'''
HAND = {  # 勘誤內文沒寫出法規名，人工對的
 'acc-108-1-k004#14': ['所得基本稅額條例 12'], 'acc-108-1-k004#21': ['營利事業所得稅查核準則 88'], 'chu-104-1-e028#33': ['運輸事故調查法'],
 'gao-108-1-g021#2': ['民法 180'], 'loc-111-1-c010#10': ['優生保健法 9'], 'pol-102-1-b004#8': ['公務人員保障法 25', '公務人員保障法 77'],
 'pol-102-1-c003#44': ['行政訴訟法 3-1'], 'rai-102-1-raic004#2': ['智慧財產及商業法院組織法'], 'rai-105-1-raib003#30': ['行政訴訟法 306'],
 'rai-105-1-raic010#34': ['交通部民用航空局各航空站組織準則'], 'rai-107-1-raib003#42': ['行政訴訟法 3-1'], 'rai-107-1-raic021#45': ['政府採購法 47'],
 'rai-108-1-raic021#1': ['政府採購法 13', '政府採購法 47'], 'rea-103-1-r002#16': ['平均地權條例 47'], 'rea-103-1-r003#10': ['平均地權條例 47'],
 'rea-106-1-r003#6': ['平均地權條例 47'], 'rea-106-1-r002#31': ['所得稅法 14-4'], 'rea-114-1-r004#20': ['民法 1030-1']}
OTHER = [(r'政府會計準則公報|[第]?[一二三四五六七八九]號公報|舊制.{0,40}(分錄|科目|帳|處理)|歲[出入](保留|預算)數|長期負債帳|資本資產', '政府會計準則公報'), (r'國有公用財產管理手冊', '國有公用財產管理手冊'),
         (r'辦公處所管理手冊', '辦公處所管理手冊'), (r'MARPOL|含硫量', 'MARPOL 公約'), (r'\b(IFRS|IAS)\b|國際會計準則', '國際財務報導準則'), (r'釋字第', '司法院解釋')]

def questions(): return json.loads(subprocess.run(['node', '-e', DUMP], capture_output=True, text=True, check=True).stdout)
def norm(t): return re.sub(r'\s', '', t)
def key(a): return tuple(int(x) for x in a.split('-')) if a else (0,)
def tw(fmt='%Y-%m-%d'): return time.strftime(fmt, time.gmtime(time.time() + 8 * 3600))

def names_rx(L):
    ns = [k for k in L if len(k) >= 4 and not L[k]['drop']] + ['民法', '刑法', '公司法', '會計法', '預算法', '審計法', '決算法', '鐵路法', '公路法', '土地法'] + [a for a in law.ALIAS if len(a) >= 3]
    return re.compile('|'.join(map(re.escape, sorted(set(ns), key=len, reverse=True))))

def guess(q, L, rx):
    """勘誤依據：內文的條號 → 內文的法規名 → 已知的非法規依據 → 題目裡的條號或法規名"""
    k = f"{q['pid']}#{q['n']}"
    if k in HAND: return HAND[k]
    def arts(t): return [f'{a} {b}' for a, b in law.cited(t, L) if b in L[a]['arts']]
    def names(t): return list(dict.fromkeys(law.ALIAS.get(x, x) for x in rx.findall(t)))
    a = arts(q['note']); have = {x.split(' ')[0] for x in a}
    out = a + [x for x in names(q['note']) if x not in have]
    if not out: out = [n for r, n in OTHER if re.search(r, q['note'])]
    if not out and re.search(r'修正|現行|舊法|舊規定|修法|廢止', q['note']): out = arts(q['q']) or names(q['q'])
    return out

def cites(Q, L):
    """(法規, 條號或 '') → 引到的題"""
    c = collections.defaultdict(list)
    for q in Q:
        ks = [tuple((r.split(' ') + [''])[:2]) for r in q['ref'] or []] if q['note'] else law.cited(q['exp'], L)
        for k in ks:
            if k[0] in L: c[k].append([q['pid'], q['n'], 'note' if q['note'] else 'exp', int(q['up'])])
    return c

def cn(s):
    t = c = 0
    for ch in s:
        if ch in '○〇零': c = 0
        elif ch == '百': t += (c or 1) * 100; c = 0
        elif ch == '十': t += (c or 1) * 10; c = 0
        else: c = '一二三四五六七八九'.index(ch) + 1
    return t + c

def amended(hist, since, arts):
    """沿革裡 since 以後修正或刪除的條號 → 最近一次日期；全文修正＝全部條文。只增訂的不算（沒有舊條文）"""
    h, out = re.sub(r'\s', '', hist), {}
    for m in re.finditer(r'中華民國([○〇零一二三四五六七八九十百]+)年([一二三四五六七八九十]+)月([一二三四五六七八九十]+)日(.*?)(?=中華民國[○〇零一二三四五六七八九十百]+年|$)', h):
        d = (cn(m[1]) + 1911) * 10000 + cn(m[2]) * 100 + cn(m[3])
        if d < since: continue
        body = re.split(r'；除第|；並自|；施行|；自', m[4])[0]
        for part in re.split(r'；', body):
            if not re.search(r'修正|刪除', part) or re.search(r'^(並)?增訂', part): continue
            if '全文' in part: out.update({a: d for a in arts}); continue
            for g in re.findall(r'第([\d、～,，及-]+)條', part):
                for x in re.split(r'[、,，及]', g):
                    e = [y for y in x.split('～') if re.fullmatch(r'\d+(-\d+)?', y)]
                    if len(e) == 2: out.update({a: d for a in arts if key(e[0]) <= key(a) <= key(e[1])})
                    elif e: out[e[0]] = d
    return out

def load_json(p, d): return json.load(open(p)) if os.path.exists(p) else d
def save_impact(I): json.dump(I, open(IMPACT, 'w'), ensure_ascii=False, indent=1)

def page(I):
    if not os.path.exists(PAGE): return print('找不到案子頁，沒更新', PAGE)
    op = sorted([x for x in I if not x.get('done')], key=lambda x: (-sum(q[2] == 'note' for q in x['qs']), -len(x['qs'])))
    n = lambda xs, k: len({(q[0], q[1]) for x in xs for q in x['qs'] if q[2] == k})
    t = [f"{tw('%m/%d')} 共 {len(op)} 條待看：勘誤提醒 {n(op, 'note')} 題、詳解 {n(op, 'exp'):,} 題可能受影響；已看完 {len(I) - len(op)} 條。", '', '| 法規 | 條 | 修正日 | 勘誤 | 詳解 |', '|---|---|---|---:|---:|']
    for x in op[:30]:
        d = str(x['date']); t.append(f"| {x['law']} | {x['art'] or '整部'}{'（廢止）' if x['what'] == 'drop' else '（刪除）' if x['what'] == 'gone' else ''} | {d[:4]}-{d[4:6]}-{d[6:]} | {sum(q[2] == 'note' for q in x['qs'])} | {sum(q[2] == 'exp' for q in x['qs'])} |")
    if len(op) > 30: t.append(f'\n只列前 30 條，其餘 {len(op) - 30} 條在 `tools/law-impact.json`。')
    s = open(PAGE).read(); new = re.sub(r'(<!-- law -->\n).*?(<!-- /law -->)', lambda m: m[1] + '\n'.join(t) + '\n' + m[2], s, flags=re.S)
    if '<!-- law -->' not in s: return print('案子頁沒有 <!-- law --> 區段，沒更新')
    if new != s: open(PAGE, 'w').write(new)

def add(I, new):
    """同一條還沒看完的併成一筆（舊條文留最早的），看過的再修就另開一筆"""
    for x in new:
        o = next((y for y in I if y['law'] == x['law'] and y['art'] == x['art'] and not y.get('done')), None)
        if o and 'arts' in x: x['arts'] = list(dict.fromkeys(o.get('arts', []) + x['arts']))
        if o: x['old'] = o.get('old') or x.get('old', ''); x['found'] = o['found']; o.update(x)
        else: I.append(x)

def main():
    a = sys.argv[1:]; dry = '--dry' in a; a = [x for x in a if x != '--dry']; I = load_json(IMPACT, [])
    if a[:1] in (['--done'], ['--show']):
        if a[2:3] == ['整部']: a[2] = ''
        hit = [x for x in I if x['law'] == a[1] and x['art'] == (a[2] if len(a) > 2 else '') and (a[0] == '--show' or not x.get('done'))]
        if not hit: sys.exit('清單裡沒有這一條')
        for x in hit:
            if a[0] == '--done': x['done'] = tw(); x['result'] = ' '.join(a[3:]); continue
            if not x['art']: print(f"【{x['law']} 整部】{x['date']} {x['what']} 改到的條：{'、'.join(x.get('arts', []))}\n題：" + ' '.join(f'{q[0]}#{q[1]}({q[2]})' for q in x['qs'])); continue
            print(f"【{x['law']} {x['art']}】{x['date']} {x['what']}\n舊：{x.get('old') or '（沒存到，看沿革與立法理由）'}\n新：{law.load()[x['law']]['arts'].get(x['art'], '（沒有這一條）')}\n題：" + ' '.join(f'{q[0]}#{q[1]}({q[2]})' for q in x['qs']))
        if a[0] == '--done': save_impact(I); page(I); print('已劃掉')
        return
    L = law.load() if a else law.refresh()
    Q = questions()
    if a[:1] == ['--ref']:
        rx = names_rx(L); P = [dict(pid=q['pid'], n=q['n'], ref=guess(q, L, rx)) for q in Q if q['note'] and q['ref'] is None]
        c = collections.Counter('條' if any(' ' in r and r.split(' ')[0] in L for r in p['ref']) else '整部' if any(r in L for r in p['ref']) else '不在資料庫' if p['ref'] else '非法規' for p in P)
        print(len(P), '題', dict(c))
        if dry: return json.dump(P, sys.stdout, ensure_ascii=False)
        js = r'''const fs=require('fs');const P=JSON.parse(fs.readFileSync(0,'utf8')),B={};P.forEach(p=>(B[p.pid]=B[p.pid]||[]).push(p));
for(const pid in B){const f=process.cwd()+'/js/data/exam/'+pid+'.js';global.window={};require(f);const s=fs.readFileSync(f,'utf8'),p=window.APP_EXAM_PAPERS[pid];B[pid].forEach(x=>{p.qs.find(q=>q.n===x.n&&q.note).ref=x.ref});
fs.writeFileSync(f,s.split('window.APP_EXAM_PAPERS =')[0]+'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n'+`window.APP_EXAM_PAPERS['${pid}'] = `+JSON.stringify(p,null,1)+';\n')}console.log(Object.keys(B).length,'卷')'''
        return print(subprocess.run(['node', '-e', js], input=json.dumps(P), capture_output=True, text=True, check=True).stdout.strip())
    C = cites(Q, L); B = json.load(gzip.open(BASE, 'rt')) if os.path.exists(BASE) else {}
    laws = collections.defaultdict(set)
    for n, k in C: laws[n].add(k)
    new, whole = [], collections.defaultdict(list)
    def hit(n, k, what, date, old=''):
        qs = C.get((n, k), [])
        if k and C.get((n, '')): whole[n].append((k, int(date or 0)))   # 只記法規名的勘誤：每部併成一筆，不灑到每一條
        if qs: new.append(dict(law=n, art=k, what=what, date=int(date or 0), old=old, found=tw(), qs=qs))
    for n, ks in laws.items():
        l = L[n]
        if a[:1] == ['--since']:
            if l['drop']: continue
            for k, d in amended(l['hist'], int(a[1]), l['arts']).items(): hit(n, k, 'mod' if k in l['arts'] and '刪除' not in l['arts'][k][:5] else 'gone', d)
        elif n in B:
            o = B[n]
            if l['drop'] and not o['drop']: hit(n, '', 'drop', l['date']); [hit(n, k, 'drop', l['date'], o['arts'].get(k, '')) for k in ks if k]; continue
            for k, t in o['arts'].items():
                v = l['arts'].get(k)
                if v is None or norm(v) != norm(t): hit(n, k, 'gone' if v is None or '刪除' in v[:5] else 'mod', l['date'], t)
    for n, ks in whole.items():
        if not any(x['law'] == n and not x['art'] for x in new): new.append(dict(law=n, art='', what='mod', date=max(d for _, d in ks), old='', arts=[k for k, _ in ks], found=tw(), qs=C[n, '']))
    lost = [n for n in B if n not in L]      # 改名或併掉的法規，用名稱找不到
    qs = {(q[0], q[1], q[2]) for x in new for q in x['qs']}
    print(f"條文有變 {len(new)} 條（{len({x['law'] for x in new})} 部）：勘誤 {sum(q[2] == 'note' for q in qs)} 題、詳解 {sum(q[2] == 'exp' for q in qs)} 題" + (f"；改名或消失的法規 {len(lost)} 部：{'、'.join(lost[:8])}" if lost else ''))
    for x in sorted(new, key=lambda x: -len(x['qs']))[:40 if dry else 8]: print(f"  {x['law']} {x['art'] or '整部'} {x['what']} {x['date']} {len(x['qs'])} 題")
    if dry: return
    add(I, new); save_impact(I)
    with open(BASE, 'wb') as f, gzip.GzipFile(fileobj=f, mode='wb', mtime=0, filename='') as g:
        g.write(json.dumps({n: dict(date=L[n]['date'], drop=L[n]['drop'], arts={k: v for k, v in L[n]['arts'].items() if '' in laws[n] or k in laws[n]}) for n in sorted(laws)}, ensure_ascii=False).encode())
    page(I)
if __name__ == '__main__': main()
