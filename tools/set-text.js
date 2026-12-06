#!/usr/bin/env node
/* set-text.js — 把 tools/supfix.py 的結果寫回題庫（只換題幹與選項文字）。
   用法：node tools/set-text.js <out.json> [--write]
   輸入：{ "<pid>": { "<題號>": { q, o:[…] } } }
   寫完記得：node tools/build-index.js --write && node test/test.js；已上架的卷再 node tools/build-pages.js --write */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write');
const src = process.argv[2];
if (!src) { console.log('用法：node tools/set-text.js <out.json> [--write]'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(src, 'utf8'));
const errs = [], out = [];
let done = 0;
for (const pid of Object.keys(data)) {
  const f = path.join(ROOT, 'js/data/exam', pid + '.js');
  if (!fs.existsSync(f)) { errs.push(pid + '：沒有這一卷'); continue; }
  global.window = {};
  delete require.cache[require.resolve(f)];
  require(f);
  const paper = window.APP_EXAM_PAPERS[pid];
  let touched = 0;
  for (const [n, r] of Object.entries(data[pid])) {
    const q = paper.qs.find(x => x.n === +n);
    if (!q) { errs.push(`${pid} #${n}：卷裡沒有這一題`); continue; }
    if (q.needfig) { errs.push(`${pid} #${n}：題目在圖上，不該有文字`); continue; }
    if (!r.q || r.o.length !== q.o.length || r.o.some((o, i) => !o && q.o[i])) { errs.push(`${pid} #${n}：題幹或選項變空、選項數不合`); continue; }
    if (r.q === q.q && r.o.every((o, i) => o === q.o[i])) continue;
    q.q = r.q; q.o = r.o; done++; touched++;
  }
  if (touched) out.push([f, pid, paper]);
}
if (WRITE && !errs.length) {
  for (const [f, pid, paper] of out) {
    const head = fs.readFileSync(f, 'utf8').split('window.APP_EXAM_PAPERS =')[0];
    fs.writeFileSync(f, head + 'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n' +
      `window.APP_EXAM_PAPERS['${pid}'] = ` + JSON.stringify(paper, null, 1) + ';\n', 'utf8');
  }
}
errs.slice(0, 20).forEach(e => console.log('  ✗ ' + e));
console.log(`${WRITE && !errs.length ? '已寫入' : '試跑'}：${out.length} 卷 ${done} 題${errs.length ? `、問題 ${errs.length} 筆（整批沒寫）` : ''}`);
process.exit(errs.length ? 1 : 0);
