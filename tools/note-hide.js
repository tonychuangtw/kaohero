#!/usr/bin/env node
/* note-hide.js — 待上架卷裡沒有出處的勘誤（q.note，ref 與 src 都空）加上 q.nosrc=1：站上、靜態頁、匯出都不顯示那則勘誤，
   只寫「本題有爭議或依據不足，暫不提供詳解」（2026-12-24 夜檢 D5；勘誤原文留著給 note-src.py 補出處）。
   補好出處由 set-note.js 寫回、或改寫詳解由 set-exp.js 寫回時，會自動拿掉 nosrc。
   已上架的 499 則照舊顯示，等 Tony 說繼續再由 note-src.py 補。用法：node tools/note-hide.js [--write]（先拿提交鎖） */
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..');
const Q = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-queue.json'), 'utf8'));
const held = [...(Q.queue || []), ...(Q.preparing || [])].flatMap(g => g.pids);
let n = 0, c = 0;
for (const pid of held) {
  const f = path.join(ROOT, 'js/data/exam', pid + '.js'), s = fs.readFileSync(f, 'utf8'), w = {};
  new Function('window', s)(w);
  const p = w.APP_EXAM_PAPERS[pid], hit = p.qs.filter(q => q.note && !(q.ref || []).length && !q.src && !q.nosrc);
  if (!hit.length) continue;
  hit.forEach(q => { q.nosrc = 1; }); n += hit.length; c++;
  if (process.argv.includes('--write')) fs.writeFileSync(f, s.split('window.APP_EXAM_PAPERS =')[0] +
    `window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\nwindow.APP_EXAM_PAPERS['${pid}'] = ` + JSON.stringify(p, null, 1) + ';\n');
}
console.log(`${process.argv.includes('--write') ? '已標' : '試跑'}：${c} 卷 ${n} 則無出處勘誤不顯示`);
