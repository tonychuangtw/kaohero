#!/usr/bin/env node
/* exp-stats.js — 詳解的標準數字（0 token）。案子頁 explanations 與 PROGRESS.md 的數字一律抄這支，不另外算（2026-12-10 夜檢）。
   用法：node tools/exp-stats.js [--json]
   範圍＝js/data/exam/ 全部卷（含待上架區 release-queue.json 的 queue／preparing，含關務 cus-*），分「已上架／待上架」兩欄。
   待寫＝判法同 exp-next.js：沒有 exp、沒有勘誤 note、不是送分 void、不是多答案 alt、沒記在 exp-skips.json。
   待複核＝js/data/noexp.js 的 lawrev（build-index 產生，只有已上架卷）。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'js/data/exams.js'));
const live = new Set(window.APP_EXAMS.map(e => e.id));
const skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8'));
require(path.join(ROOT, 'js/data/noexp.js'));
const S = { live: {}, held: {} };
for (const k of ['卷', '題', '已寫', '勘誤', '跳過', '送分或多答案', '待寫', '待寫卷']) S.live[k] = S.held[k] = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'js/data/exam')).filter(f => f.endsWith('.js'))) {
  const pid = f.slice(0, -3); require(path.join(ROOT, 'js/data/exam', f));
  const p = window.APP_EXAM_PAPERS[pid], t = S[live.has(pid) ? 'live' : 'held'], sk = new Set((skips[pid] || []).map(s => s.n));
  t['卷']++; let left = 0;
  for (const q of p.qs) {
    t['題']++;
    if (q.exp) t['已寫']++;
    else if (q.note) t['勘誤']++;
    else if (q.void || q.alt) t['送分或多答案']++;
    else if (sk.has(q.n)) t['跳過']++;
    else left++;
  }
  t['待寫'] += left; if (left) t['待寫卷']++;
}
let rev = 0; for (const p in window.APP_NOEXP.lawrev || {}) rev += Object.keys(window.APP_NOEXP.lawrev[p]).length;
S.live['待複核'] = rev;
if (process.argv.includes('--json')) { console.log(JSON.stringify(S)); process.exit(0); }
const row = (n, t) => `${n}：${t['卷'].toLocaleString()} 卷 ${t['題'].toLocaleString()} 題；已寫詳解 ${t['已寫'].toLocaleString()}、勘誤 ${t['勘誤']}、跳過 ${t['跳過'].toLocaleString()}、送分或多答案 ${t['送分或多答案']}、待寫 ${t['待寫'].toLocaleString()} 題（${t['待寫卷']} 卷）`;
console.log(row('已上架', S.live) + `；詳解待複核 ${rev} 題`);
console.log(row('待上架', S.held));
console.log(`合計待寫 ${(S.live['待寫'] + S.held['待寫']).toLocaleString()} 題（${S.live['待寫卷'] + S.held['待寫卷']} 卷，含關務；exp-next.js 同一個判法）`);
