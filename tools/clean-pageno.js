#!/usr/bin/env node
/* clean-pageno.js — 拿掉黏在題幹／選項／文章裡的頁尾「頁次：8－4」（2026-12-07，全站 3,171 處）。
   總頁數是一位數時，目前頁也只取一位：「頁次：4－4800 元」是「頁次：4－4」＋「800 元」。
   用法：node tools/clean-pageno.js [--write]；印出改到的 pid。 */
const fs = require('fs'), path = require('path');
const DIR = path.resolve(__dirname, '../js/data/exam'), WRITE = process.argv.includes('--write');
const RX = /\s*頁次\s*：\s*(?:[1-9]\s*[－\-–−]\s*[1-9]|[1-9]\d\s*[－\-–−]\s*(?:1\d|[1-9]))\s*/g;
let n = 0; const pids = [];
for (const f of fs.readdirSync(DIR)) {
  const fp = path.join(DIR, f), src = fs.readFileSync(fp, 'utf8');
  if (!src.includes('頁次')) continue;
  global.window = {}; require(fp);
  const pid = Object.keys(window.APP_EXAM_PAPERS)[0], p = window.APP_EXAM_PAPERS[pid];
  let c = 0; const fix = t => typeof t === 'string' ? t.replace(RX, () => (c++, '')) : t;
  p.qs.forEach(q => { q.q = fix(q.q); if (q.psg) q.psg = fix(q.psg); if (q.o) q.o = q.o.map(fix); });
  if (!c) continue;
  n += c; pids.push(pid);
  if (WRITE) fs.writeFileSync(fp, src.slice(0, src.indexOf(`window.APP_EXAM_PAPERS['${pid}']`)) +
    `window.APP_EXAM_PAPERS['${pid}'] = ` + JSON.stringify(p, null, 1) + ';\n');
}
console.log(pids.join('\n')); console.error(`${WRITE ? '已寫入' : '試跑'}：${n} 處、${pids.length} 卷`);
