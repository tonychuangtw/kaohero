#!/usr/bin/env node
/* exp-review-dump.js — 給 exp-review.py 用：把題目整理成 JSON（題目文字不含正解與詳解，分開放，複查才能先盲解）。
   node tools/exp-review-dump.js <pid>                 整卷有詳解的題
   node tools/exp-review-dump.js --items <items.json>  指定題 [{pid,n}]（空白題用；附上當初的跳過理由）
   node tools/exp-review-dump.js --blank [pid 正規式]   列出待上架卷的空白題 [{pid,n,kind}]，照上架順序；題目毀損（damaged）的不列，
                                                      暫不上架（hold）的卷也不列，要就在最後加 --hold */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), L = 'ABCD', X = path.join(ROOT, 'js/data/exam');
const KHPrev = require('../js/prev.js'), prevLines = require('./prev-lines.js');
const load = pid => { global.window = {}; const f = path.join(X, pid + '.js'); delete require.cache[f]; require(f); return window.APP_EXAM_PAPERS[pid]; };
let skips = {}; try { skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8')); } catch {}
const skip = (pid, n) => (skips[pid] || []).find(s => s.n === n);
const a = process.argv.slice(2);
if (a[0] === '--blank') {
  const re = new RegExp((a[1] || '.').replace(/^--hold$/, '.')), rq = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-queue.json'), 'utf8'));
  const pids = [...rq.queue, ...rq.preparing.filter(g => !g.hold || a.includes('--hold'))].flatMap(g => g.pids || g.papers || g), out = [];
  for (const pid of pids) if (re.test(pid)) for (const q of load(pid).qs) {
    if (q.exp || q.note || q.void || q.alt) continue;
    const kind = (skip(pid, q.n) || {}).kind || 'none';
    if (kind === 'damaged') continue;   // 題目毀損的要先修題，不能憑殘缺的題幹寫（2026-12-23 夜檢 vet-109-2-vet6#37）
    out.push({ pid, n: q.n, kind });
  }
  fs.writeFileSync(1, JSON.stringify(out)); process.exit(0);
}
if (a[0] === '--order') {   // 複查順序：藥師 → 1 月要考的（醫事各科、初等考）→ 引條號多的 → 其餘 → 待上架；同一段近年的先
  global.window = {}; require('../js/data/exams.js'); const on = new Map(window.APP_EXAMS.map(e => [e.id, e])), out = [];
  for (const f of fs.readdirSync(X)) {
    const pid = f.replace(/\.js$/, ''), e = on.get(pid), ex = load(pid).qs.filter(q => q.exp), m = pid.match(/^[a-z]+-(\d+)-(\d+)/) || [0, 0, 0];
    if (!ex.length) continue;
    const law = ex.filter(q => /第\s*\d+(-\d+)?\s*條/.test(q.exp)).length / ex.length;
    out.push({ pid, stage: !e ? 'held' : /^pha-/.test(pid) ? 'pha' : e.cat === 'medical' || /^chu-/.test(pid) ? 'jan' : law >= .3 ? 'law' : 'rest', y: +m[1] * 10 + Math.min(9, +m[2]) });
  }
  out.sort((p, q) => q.y - p.y || (p.pid < q.pid ? -1 : 1)); fs.writeFileSync(1, JSON.stringify(out)); process.exit(0);
}
const items = a[0] === '--items' ? JSON.parse(fs.readFileSync(a[1], 'utf8')) : load(a[0]).qs.filter(q => q.exp && !q.void && !q.alt).map(q => ({ pid: a[0], n: q.n }));
const papers = {}, out = []; let last = null;
for (const { pid, n } of items) {
  const p = papers[pid] = papers[pid] || load(pid), q = p.qs.find(z => z.n === n), b = [], figs = [];
  if (q.psg && q.psg !== last) b.push('【文章】' + q.psg);
  last = q.psg || null;
  for (const x of KHPrev(p.qs, q)) { b.push(...prevLines(x, ROOT)); if (x.fig) figs.push(path.join(ROOT, x.fig)); }
  b.push(q.q, ...(q.needfig ? ['  （選項在圖裡）'] : q.o.map((o, i) => `  ${L[i]}) ${o}`)));
  if (q.fig) { b.push('  圖檔：' + path.join(ROOT, q.fig)); figs.push(path.join(ROOT, q.fig)); }
  const s = skip(pid, n) || {};
  out.push({ pid, n, title: p.title, block: b.join('\n'), ans: L[q.a], exp: q.exp || '', figs, kind: s.kind || '', reason: s.reason || '' });
}
// 靈敏度測試：REVIEW_PLANT＝{pid:{題號:塞了錯的詳解}}，只換讀出來的內容，不動題庫
if (process.env.REVIEW_PLANT) { const m = JSON.parse(fs.readFileSync(process.env.REVIEW_PLANT, 'utf8')); for (const x of out) if ((m[x.pid] || {})[x.n]) x.exp = m[x.pid][x.n]; }
fs.writeFileSync(1, JSON.stringify(out));
