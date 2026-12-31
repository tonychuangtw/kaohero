/* release-order.js — 待上架區的順序（2026-12-27 Tony #TDF4 A，取代 #NQO7「年度由新到舊」）：
   ⓪ 21 天內要考的最先（2027-01-01 夜檢：105 年放射師排第 29 組，考完才會上）→ ① 整組都複查過的先上
   → ② 下一次考期近的先上（tools/exam-dates.json）→ ③ 年度由新到舊 → ④ 佇列裡的先後。
   release-next、note-targets、note-src、exp-review 都用這一支，不要各自再排一次。
   用法：node tools/release-order.js [N]   印接下來 N 組 [{name,pids}]（0＝全部） */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const J = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch { return d; } };
const taipei = () => process.env.ORDER_TODAY || new Date(Date.now() + 288e5).toISOString().slice(0, 10);
const FAR = '9999-12-31';
const year = g => +(/^\d+/.exec(g.name) || [0])[0];

function reviewed() {
  const s = new Set();
  try {
    for (const l of fs.readFileSync(path.join(ROOT, 'tools/exp-review-log.jsonl'), 'utf8').split('\n')) {
      if (!l.includes('"review"')) continue;
      const r = JSON.parse(l); if (r.mode === 'review') s.add(r.pid);
    }
  } catch {}
  return s;
}
const next = (g, D, today) => (D[(g.pids[0] || '').split('-')[0]] || []).filter(d => d >= today).sort()[0] || FAR;

const SOON = 21;   // 天
const soon = (d, today) => d !== FAR && (Date.parse(d) - Date.parse(today)) / 864e5 <= SOON;

function sort(list, opt = {}) {
  const D = opt.dates || J('tools/exam-dates.json', { dates: {} }).dates, R = opt.reviewed || reviewed(), today = opt.today || taipei();
  const k = new Map(list.map(g => { const d = next(g, D, today); return [g, [soon(d, today) ? 0 : 1, g.pids.every(p => R.has(p)) ? 0 : 1, d, -year(g)]]; }));
  return list.sort((a, b) => { const x = k.get(a), y = k.get(b); return x[0] - y[0] || x[1] - y[1] || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0) || x[3] - y[3]; });
}
module.exports = { sort, next, year, reviewed };

if (require.main === module) {
  const q = sort(J('tools/release-queue.json', { queue: [] }).queue), n = +process.argv[2] || q.length;
  fs.writeSync(1, JSON.stringify(q.slice(0, n)) + '\n');
}
