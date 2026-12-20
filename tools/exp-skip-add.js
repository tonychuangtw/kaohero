#!/usr/bin/env node
/* exp-skip-add.js — 把模型回報「寫不出來」的題記進 tools/exp-skips.json（exp-next／exp-dump 會排除）。
   用法：node tools/exp-skip-add.js <pid> <skip.json>   skip.json 格式 [{"n":題號,"kind":"law|dispute|basis|damaged","reason":"…"}]（分類見 skip-kind.js）
   只收本卷真的存在、目前沒有 exp 的題號；重複的以新理由覆蓋。印出實際新增的筆數。
   跳過次數記在 tools/exp-skip-log.json（skip-log.js）；同一題被跳過 2 次以上就在那筆加 lock:true＝人工確認，
   exp-skip-drop 不帶 --force 不會再放回佇列（2026-12-11 夜檢：acc-115-1-k004 同幾題跳過→放回→又跳過，白跑三輪）。
   nonote（看過不寫勘誤）不會被新的跳過蓋掉；測試 test/skip-nonote-test.sh。 */
const fs = require('fs'), path = require('path');
const { entry } = require('./skip-kind');
const skipLog = require('./skip-log');
const ROOT = path.resolve(__dirname, '..');
const [pid, file] = process.argv.slice(2);
if (!pid || !file) { console.error('用法：node tools/exp-skip-add.js <pid> <skip.json>'); process.exit(2); }
const F = path.join(ROOT, 'tools/exp-skips.json');
let all = {}; try { all = JSON.parse(fs.readFileSync(F, 'utf8')); } catch {}
let list = []; try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { list = []; }
if (!Array.isArray(list)) list = [];
global.window = {}; require(path.join(ROOT, 'js/data/exam', pid + '.js'));
const p = window.APP_EXAM_PAPERS[pid];
const cur = new Map((all[pid] || []).map(s => [s.n, s]));
let added = 0;
for (const s of list) {
  const n = parseInt(s.n, 10);
  const q = p && p.qs.find(z => z.n === n);
  if (!q || q.exp) continue;
  const e = entry(s, new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10));
  const times = skipLog.logSkip(pid, n);
  if (times >= 2) { e.lock = true; console.error(`🔒 ${pid}#${n} 已被跳過 ${times} 次，標為人工確認：請人工核完直接寫詳解或勘誤，不要再放回佇列`); }
  // 之前判過「看過不寫勘誤」的照樣留著：同一筆被覆蓋、或放回佇列後又被跳過都接回（2026-12-21 夜檢 12/20）
  const nn = (cur.get(n) || {}).nonote || skipLog.nonoteOf(pid, n);
  if (nn) e.nonote = nn;
  cur.set(n, e);
  added++;
}
if (cur.size) all[pid] = [...cur.values()].sort((a, b) => a.n - b.n); else delete all[pid];
const sorted = {}; Object.keys(all).sort().forEach(k => sorted[k] = all[k]);
fs.writeFileSync(F, JSON.stringify(sorted, null, 1) + '\n');
console.log(added);
