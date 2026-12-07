#!/usr/bin/env node
// 寫回 tools/optcut.py 的結果。node tools/set-optcut.js out.json [--write] [--drop-exp]
// 切點錯時寫的詳解多半對不上選項：--drop-exp 把那些題的 exp 刪掉，讓 worker 重寫。
const L = require('./bank-lib.js');
const A = process.argv.slice(2), J = JSON.parse(require('fs').readFileSync(A[0], 'utf8'));
const ns = o => o.join('').replace(/\s/g, '');
let n = 0;
for (const p in J) for (const k in J[p]) {
  const q = L.get(p).b[k];
  if (ns(q.o) !== ns(J[p][k])) throw new Error(`${p}#${k} 文字已變，重跑 optcut.py`);
  q.o = J[p][k]; n++;
  if (q.exp) { console.log('有舊詳解', p, k); if (A.includes('--drop-exp')) delete q.exp; }
}
console.log(n, '題'); L.save(A.includes('--write'));
