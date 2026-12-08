#!/usr/bin/env node
/* release-next.js — 每日小更新：看／放出待上架區（tools/release-queue.json）的下一組。
   用法：node tools/release-next.js            看下一組準備好了沒（不改檔）
         node tools/release-next.js --pop      下一組準備好就移到 done（之後要 build-index、build-pages）
         node tools/release-next.js --pop --force   詳解沒寫完也放
         node tools/release-next.js --peek 2   列出接下來幾組裡可以放的（不改檔）
         node tools/release-next.js --summary  每週存量摘要（daily-release.sh 週一附在通知；不改檔）
         node tools/release-next.js --blank <pid…>  這幾卷有幾題沒有詳解也沒有勘誤（上架通知用）
   上架順序：年度由新到舊，同年照佇列裡的先後（2026-12-08 Tony #NQO7）。每次讀檔都排一次，入列時不用管位置。
   「準備好」＝那組每一卷都沒有「可寫但未寫」的題（判法同 exp-next.js：排除廢題、多答案、exp-skips 記過的題）。
   輸出一行 JSON：{name, pids, ready, left, queued}；--pop 成功時多 popped:true。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const QF = path.join(ROOT, 'tools/release-queue.json');
const args = process.argv.slice(2);
const Q = JSON.parse(fs.readFileSync(QF, 'utf8'));
global.window = {};   // 題庫檔 require 一次就快取，window 中途不能重設
const year = g => +(/^\d+/.exec(g.name) || [0])[0];
const byYear = list => list.sort((a, b) => year(b) - year(a));   // Array.sort 是穩定排序
byYear(Q.queue);
let skips = {};
try { skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8')); } catch {}

function remaining(g) {
  let left = 0;
  g.pids.forEach(pid => {
    const f = path.join(ROOT, 'js/data/exam', pid + '.js');
    if (!fs.existsSync(f)) { left += 999; return; }
    require(f);
    const p = window.APP_EXAM_PAPERS[pid];
    const sk = new Set((skips[pid] || []).map(s => s.n));
    left += p.qs.filter(q => !q.exp && !q.void && !q.alt && !sk.has(q.n)).length;
  });
  return left;
}

function blanks(pids) {
  let blank = 0, total = 0;
  pids.forEach(pid => {
    require(path.join(ROOT, 'js/data/exam', pid + '.js'));
    const qs = window.APP_EXAM_PAPERS[pid].qs;
    total += qs.length;
    blank += qs.filter(q => !q.exp && !q.note && !q.void).length;
  });
  return { blank, total };
}

if (args.includes('--blank')) {
  console.log(blanks(args.filter(a => !a.startsWith('--'))).blank);
  process.exit(0);
}

if (args.includes('--summary')) {
  const perDay = +process.env.PER_DAY || 2;
  let ready = 0;
  while (ready < Q.queue.length && remaining(Q.queue[ready]) === 0) ready++;
  // 檔案數：上次部署的數字＋每卷一個靜態頁＋還沒上傳的題庫檔（Pages 一次部署上限 2 萬，cf-deploy 到 19,500 就停）
  let now = 0;
  try { now = +(fs.readFileSync(path.join(require('os').homedir(), '.claude/cf-deploy.log'), 'utf8').match(/（(\d+) 檔）/g) || ['0']).pop().replace(/\D/g, ''); } catch {}
  const n = gs => gs.reduce((a, g) => a + g.pids.length, 0);
  const files = now + n(Q.queue) + n(Q.queue.filter(g => g.holdAssets)) + 2 * n(Q.preparing || []);
  const high = [...Q.queue, ...(Q.preparing || [])].flatMap(g => g.pids)
    .map(pid => { const b = blanks([pid]); return { pid, k: (skips[pid] || []).length, total: b.total }; })
    .filter(x => x.k / x.total > 0.15).sort((a, b) => b.k / b.total - a.k / a.total);
  const week = Q.queue.slice(0, Math.min(ready, perDay * 7)).map(g => g.name);
  console.log(`📦 待上架 ${Q.queue.length} 組，詳解寫完可連續放的 ${ready} 組，每天 ${perDay} 組約可放 ${Math.ceil(ready / perDay)} 天；詳解還沒寫完的另有 ${(Q.preparing || []).length} 組。`);
  console.log('這週會放：' + (week.join('、') || '沒有'));
  if (now) console.log(`全部放完估計 ${files} 個檔` + (files > 18500 ? '，⚠️ 接近 2 萬的部署上限，要先把東西搬走。' : '，離部署上限 2 萬還夠。'));
  if (high.length) console.log(`跳過超過 15% 題目的卷有 ${high.length} 份，最高的是 ` +
    high.slice(0, 5).map(x => `${x.pid}（${x.k}／${x.total}）`).join('、') + '。');
  process.exit(0);
}

// Called by the worker under the same lock as daily-release.sh.
if (args.includes('--promote-ready')) {
  const names = [];
  while (Q.preparing?.length && remaining(Q.preparing[0]) === 0) {
    const group = Q.preparing.shift();
    Q.queue.push(group);
    names.push(group.name);
  }
  byYear(Q.queue);
  if (names.length) {
    const temp = QF + '.tmp-' + process.pid;
    fs.writeFileSync(temp, JSON.stringify(Q, null, 1) + '\n');
    fs.renameSync(temp, QF);
    console.log(names.join('、'));
  }
  process.exit(0);
}

// --peek N：列出今天會放的組（不改檔）
if (args.includes('--peek')) {
  const names = [];
  for (const x of Q.queue.slice(0, +args[args.indexOf('--peek') + 1] || 1)) {
    if (remaining(x)) break;
    names.push(x.name + '（' + x.pids.length + ' 卷）');
  }
  console.log(names.join('、'));
  process.exit(0);
}

const g = Q.queue[0];
if (!g) { console.log(JSON.stringify({ queued: 0 })); process.exit(0); }

const left = remaining(g);
const out = { name: g.name, pids: g.pids, ready: left === 0, left, queued: Q.queue.length };
if (args.includes('--pop') && (out.ready || args.includes('--force'))) {
  Q.queue.shift();
  Q.done.push({ name: g.name, n: g.pids.length,
    day: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10) });
  fs.writeFileSync(QF, JSON.stringify(Q, null, 1) + '\n');
  out.popped = true;
}
console.log(JSON.stringify(out));
