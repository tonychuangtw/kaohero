#!/usr/bin/env node
/* note-pass.js — 把「看過、判定不該寫勘誤提醒」的題記下來（2026-12-11 夜檢）。

   用法：node tools/note-pass.js --why "原因" <pid>#<題號> [<pid>#<題號> …] [--undo]

   為什麼要有：note-targets.js 的候選是從 exp-skips.json 挑的，看過判定不寫的題不會離開候選，
   所以每批都再挑到同一批題（2026-09-24 空轉 180 批、2026-12 勘誤批次「看不到終點」就是這個）。
   這支在 exp-skips.json 那筆加上

     "nonote": { "at": "YYYY-MM-DD", "why": "原因" }

   note-targets 預設跳過這些題（要看全部帶 --all），exp-stats.js 的勘誤列會把它們算進「看過沒寫」。
   ⛔ 只記真的不該寫的（題幹毀損、官方答案其實成立、查不到可靠依據）；官方答案確實衝突的請寫勘誤。 */
const fs = require('fs'), path = require('path');
const F = path.join(__dirname, 'exp-skips.json');
const args = process.argv.slice(2);
const UNDO = args.includes('--undo');
const wi = args.indexOf('--why');
const why = wi >= 0 ? String(args[wi + 1] || '') : '';
const ids = args.filter(a => /^[a-z0-9-]+#\d+$/.test(a));
if (!ids.length || (!UNDO && why.length < 4)) {
  console.error('用法：node tools/note-pass.js --why "原因" <pid>#<題號> … [--undo]');
  process.exit(2);
}
const all = JSON.parse(fs.readFileSync(F, 'utf8'));
const at = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
let n = 0, miss = [];
for (const id of ids) {
  const [pid, num] = id.split('#');
  const e = (all[pid] || []).find(s => s.n === +num);
  if (!e) { miss.push(id); continue; }
  if (UNDO) delete e.nonote; else e.nonote = { at, why: why.slice(0, 120) };
  n++;
}
fs.writeFileSync(F, JSON.stringify(all, null, 1) + '\n');
console.log(`${UNDO ? '取消' : '記下'} ${n} 題${miss.length ? '；不在跳過清單裡：' + miss.join(' ') : ''}`);
