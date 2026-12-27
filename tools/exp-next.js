#!/usr/bin/env node
/* exp-next.js — 列出還有「可寫但未寫」詳解的卷，給 exp-worker.sh 挑下一卷用。
   用法：node tools/exp-next.js [--match <pid 正規式>] [--limit N]
   輸出：每行 "pid 待寫題數 標題"，已上架卷的空白題最前，再來七天內上架的卷、只剩 5 題以下的（合併寫），其餘最後；各段內依上架順序、其餘 pid 由新到舊（字串倒序：年份大的先）。
   排除：q.exp 已有、q.note 已寫勘誤、q.void 廢題、q.alt、以及 tools/exp-skips.json 記錄過「寫不出來」的題。
   為什麼要有 skips 檔：以前跳過的題只寫在 commit message 裡，worker 每輪都會再挑到同一卷、再問一次模型。
   記進檔案才不會無限重試（2026-09-14 每卷新 session 改制時加）。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const noteOk = require('./exp-rejudge')(ROOT);   // 名單內的勘誤題要重判（exp-rejudge.js）
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const match = new RegExp(opt('--match', '.'));
const limit = parseInt(opt('--limit', '0'), 10) || 0;
let skips = {};
try { skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8')); } catch {}
const rows = [];
for (const f of fs.readdirSync(path.join(ROOT, 'js/data/exam'))) {
  if (!f.endsWith('.js')) continue;
  const pid = f.replace(/\.js$/, '');
  if (!match.test(pid)) continue;
  global.window = {};
  require(path.join(ROOT, 'js/data/exam', f));
  const p = window.APP_EXAM_PAPERS[pid];
  if (!p) continue;
  const sk = new Set((skips[pid] || []).map(s => s.n));
  const n = p.qs.filter(q => !q.exp && noteOk(pid, q) && !q.void && !q.alt && !sk.has(q.n)).length;
  if (n) rows.push([pid, n, p.title]);
}
// 待上架區（tools/release-queue.json）的卷照上架順序先寫，一組寫完隔天早上就能放（2026-11-05 每日小更新）
const rank = {};
try {
  const release = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-queue.json'), 'utf8'));
  require('./release-order').sort(release.queue).concat(release.preparing || [])
    .forEach((g, i) => g.pids.forEach(pid => { rank[pid] = i; }));
} catch {}
const rk = pid => (pid in rank ? rank[pid] : 1e9);
// 只剩幾題的卷由 exp-worker 合併成一次寫（exp-mix.js），不再吃虧；多半是站上看得到的卷，排在大卷前面（2026-12-07）
const SMALL = 6, SOON = 7;
// 已上架卷（不在待上架區）的空白題最先補：站上看得到卻沒詳解（2026-12-09 Tony #2A「全照建議」）
const tier = r => (!(r[0] in rank) ? 0 : rk(r[0]) < SOON ? 1 : r[1] < SMALL ? 2 : 3);
rows.sort((a, b) => tier(a) - tier(b) || rk(a[0]) - rk(b[0]) || (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));
(limit ? rows.slice(0, limit) : rows).forEach(r => console.log(r.join(' ')));
console.error(`剩 ${rows.length} 卷、${rows.reduce((a, b) => a + b[1], 0)} 題`);
