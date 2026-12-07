#!/usr/bin/env node
// 套用 tools/joinfix.py 的結果（只准多空格，其他字有差就不寫）。用法：node tools/set-join.js out.json [--write]
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), W = process.argv.includes('--write');
const ns = s => s.replace(/ /g, '');
let n = 0, bad = 0;
for (const pid in D) {
  const f = path.join(__dirname, '../js/data/exam', pid + '.js'), t = fs.readFileSync(f, 'utf8');
  const i = t.indexOf('= {') + 2, P = JSON.parse(t.slice(i).trim().replace(/;$/, ''));
  for (const q of P.qs) {
    const d = D[pid][q.n];
    if (!d) continue;
    for (const k in d) {
      const same = k === 'o' ? d.o.length === q.o.length && d.o.every((o, j) => ns(o) === ns(q.o[j])) : ns(d[k]) === ns(q[k] || '');
      if (same) { q[k] = d[k]; n++; } else { bad++; console.log('內容不同，略過', pid, q.n, k); }
    }
  }
  if (W) fs.writeFileSync(f, t.slice(0, i) + JSON.stringify(P, null, 1) + (/;\s*$/.test(t) ? ';\n' : '\n'));
}
console.log((W ? '已寫' : '試跑'), n, '處，略過', bad);
