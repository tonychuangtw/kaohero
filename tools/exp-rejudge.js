// exp-rejudge.js — 已有勘誤（q.note）但要重新判斷能不能寫詳解的題（2026-12-21 夜檢 12/20）
// #5WBU 放寬準則後把 723 題放回詳解佇列，但 exp-next／exp-dump／exp-mix 一律排除有 q.note 的題，
// 其中 504 題本來就有勘誤，worker 根本沒挑到。名單 tools/exp-rejudge.json（{pid:[題號]}）裡的題照樣挑；
// 寫成詳解時 set-exp.js 會移除勘誤，又跳過的照舊記進 exp-skips.json（勘誤保留），下一輪就不會再挑。
const fs = require('fs'), path = require('path');
module.exports = function load(root) {
  let m = {};
  try { m = JSON.parse(fs.readFileSync(path.join(root, 'tools/exp-rejudge.json'), 'utf8')); } catch {}
  const s = new Set();
  for (const pid in m) for (const n of m[pid]) s.add(pid + '#' + n);
  return (pid, q) => !q.note || s.has(pid + '#' + q.n);   // true＝勘誤不擋
};
