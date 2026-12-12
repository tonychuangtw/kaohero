#!/usr/bin/env python3
"""note-ref.py — 勘誤提醒的 q.ref 條號逐條對全國法規資料庫（0 token，2026-12-11 夜檢）。

  python3 tools/note-ref.py            有對不上的就印出來並回離開碼 1
  python3 tools/note-ref.py --list     印全部 ref 的統計

為什麼要有：勘誤最怕條號是掰的（2026-09-18 已知某些模型會掰條號，詳解引錯條號等於教錯）。
這支把 q.ref 的每個「法規名 條號」拿去 tools/law.py 的整包資料查，查不到就報。
不在全國法規資料庫裡的依據（會計準則公報、管理手冊、國際公約、IFRS…）寫在 OK 清單裡放行；
新的這類依據要加進 OK 清單，⛔ 不要為了讓檢查過關就把真的錯的條號刪掉。
"""
import json, os, re, sys, importlib.util
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('law', os.path.join(ROOT, 'tools/law.py'))
law = importlib.util.module_from_spec(spec); spec.loader.exec_module(law)
# 全國法規資料庫查不到、但是正當依據的來源（整部放行，條號不查）
OK = ('準則公報', '報導準則', '管理手冊', '公約', '解釋', '釋字', '函釋', '會計準則', '公報', '要點', '範本', '指引', 'SOLAS', '標明方法')   # 12/12：國際海上人命安全公約、屠宰衛生檢查合格標誌及標明方法（農業部公告）

def notes():
    """用 node 讀題庫（js 檔是 window.APP_EXAM_PAPERS 的賦值，不是 JSON）→ [[pid, 題號, ref…]]"""
    import subprocess
    js = """const fs=require('fs'),path=require('path');global.window={};const out=[];
for(const f of fs.readdirSync('js/data/exam').filter(f=>f.endsWith('.js'))){
  const src=fs.readFileSync('js/data/exam/'+f,'utf8'); if(!src.includes('note:')&&!src.includes('"note"'))continue;
  require(path.resolve('js/data/exam/'+f)); const p=window.APP_EXAM_PAPERS[f.slice(0,-3)]; if(!p)continue;
  p.qs.forEach(q=>{ if(q.note) out.push([f.slice(0,-3),q.n,q.ref||[]]); });}
console.log(JSON.stringify(out));"""
    r = subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, timeout=900)
    if r.returncode:
        sys.exit('讀題庫失敗：' + r.stderr[-400:])
    return json.loads(r.stdout)

def main():
    laws = law.load()
    rows, bad, n_ref = notes(), [], 0
    for pid, n, refs in rows:
        for ref in refs:
            n_ref += 1
            parts = ref.split()
            nm = parts[0]
            if any(k in ref for k in OK):
                continue
            L = laws.get(nm)
            if not L:
                bad.append(f'{pid} #{n}　{ref}　查無此法（法規改名了就補 law.py 的 ALIAS；不是法規的依據補 note-ref.py 的 OK）')
                continue
            for art in parts[1:]:
                if art not in L['arts']:
                    bad.append(f'{pid} #{n}　{ref}　查無第 {art} 條（條號是不是記錯了？用 python3 tools/law.py {nm} <條> 對一次）')
    print(f'勘誤 {len(rows)} 題、ref {n_ref} 筆；對不上的 {len(bad)} 筆')
    for b in bad:
        print(' ', b)
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
