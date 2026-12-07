#!/usr/bin/env node
/* exp-reuse.js — 同一題出現在多份卷時，已寫好的詳解直接套用，不再叫模型寫一次（2026-12-07）。
   用法：node tools/exp-reuse.js [--pid <卷>] [--out patch.json] [--count]
     --pid   只看這一卷（exp-worker 每卷開始前用；來源只找同年度的卷，快）；不帶＝全站
     --out   寫成 set-exp.js 吃的 patch；--count 另列「兩份都還沒寫」的重複題數
   比對：題幹、選項（順序也要一樣）、正解、文章、有沒有圖都相同，只忽略空白。有圖的題一律不套用（圖可能不同）。
   exp-skips.json 記過跳過的題不套用（可能是這份卷的答案有爭議）。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), D = path.join(ROOT, 'js/data/exam');
const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : ''; };
const one = opt('--pid'), out = opt('--out');
let skips = {}; try { skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8')); } catch {}
const N = s => String(s || '').replace(/\s+/g, '');
const key = q => [N(q.psg), N(q.q), ...q.o.map(N), q.a].join('\u0001');
const year = one && one.split('-')[1];
const have = new Map(), todo = [];
for (const f of fs.readdirSync(D)) {
  if (!f.endsWith('.js')) continue;
  const pid = f.slice(0, -3);
  if (one && pid.split('-')[1] !== year) continue;
  global.window = {}; require(path.join(D, f));
  const P = window.APP_EXAM_PAPERS[pid]; if (!P) continue;
  const sk = new Set((skips[pid] || []).map(s => s.n));
  for (const q of P.qs) {
    if (q.void || q.alt || q.fig || q.needfig || N(q.q).length + N(q.o.join('')).length < 12) continue;
    if (q.exp) have.set(key(q), q.exp);
    else if (!sk.has(q.n) && (!one || pid === one)) todo.push([pid, q.n, key(q)]);
  }
}
const patch = todo.filter(t => have.has(t[2])).map(([pid, n, k]) => ({ pid, n, exp: have.get(k) }));
if (out) fs.writeFileSync(out, JSON.stringify(patch, null, 1));
if (argv.includes('--count')) {
  const c = new Map(); todo.filter(t => !have.has(t[2])).forEach(t => c.set(t[2], (c.get(t[2]) || 0) + 1));
  console.error('兩份都沒寫、可少寫 ' + [...c.values()].reduce((a, b) => a + b - 1, 0) + ' 題');
}
console.log(patch.length);
