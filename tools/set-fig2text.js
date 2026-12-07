#!/usr/bin/env node
// 把 fig2text.py 的結果寫回題庫：整題圖片改成文字，正解與詳解不動。keep 的題圖片留著。
// 用法：node tools/set-fig2text.js out.json [--write]；同時印出放回詳解佇列用的 {pid:[題號]} 檔（out.json.todo）
const fs = require('fs'), path = require('path');
const [file] = process.argv.slice(2), W = process.argv.includes('--write');
const dir = path.join(__dirname, '../js/data/exam');
const by = {}, todo = {};
for (const x of JSON.parse(fs.readFileSync(file))) (by[x.pid] = by[x.pid] || []).push(x);
let n = 0, kept = 0;
for (const pid in by) {
  const f = path.join(dir, pid + '.js'), src = fs.readFileSync(f, 'utf8');
  const i = src.indexOf('{', src.indexOf(`['${pid}'] =`));
  const j = src.lastIndexOf('}');
  const P = JSON.parse(src.slice(i, j + 1));
  for (const x of by[pid]) {
    const q = P.qs.find(q => q.n === x.n);
    if (!q || !(q.needfig || x.how === 'circ')) continue;
    q.q = x.q; q.o = x.o; delete q.needfig;
    if (x.keep || x.how === 'circ') kept++; else delete q.fig;
    if (!q.exp) (todo[pid] = todo[pid] || []).push(x.n);
    n++;
  }
  if (W) fs.writeFileSync(f, src.slice(0, i) + JSON.stringify(P, null, 1) + src.slice(j + 1));
}
fs.writeFileSync(file + '.todo', JSON.stringify(todo));
console.log(`${Object.keys(by).length} 卷 ${n} 題改成文字，其中 ${kept} 題圖片留著；沒有詳解 ${Object.values(todo).flat().length} 題${W ? '' : '（試跑，沒寫檔）'}`);
