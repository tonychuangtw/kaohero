/* exp-doubt-live.js — 「詳解可能有錯、還在查證」要掛在站上的題（2026-12-25 夜檢 12/24）。
   條件：exp-review-doubts.json 裡標「重」、兩次盲評都判舊詳解錯，而且那個錯句現在還在詳解裡（改寫過的自動不算）。
   build-index 用它產 noexp.js 的 dbt；exp-stats 用 count() 報題數。手查 40 題抽樣 40 題都真的有錯，所以重級整批掛；輕級只計數不掛。 */
const fs = require('fs'), path = require('path');
const nz = s => String(s || '').replace(/\s/g, '');
const bothErr = x => (x.judge || []).length === 2 && x.judge.every(j => j.old === 'err');
const still = (x, q) => { const e = nz(q && q.exp); return !!e && nz(x.wrong && String(x.wrong).replace(/[／…；]/g, '\n').split('\n').map(nz).filter(s => s.length > 3).find(s => e.includes(s.slice(0, 12)))) !== ''; };
const load = root => { try { return JSON.parse(fs.readFileSync(path.join(root, 'tools/exp-review-doubts.json'), 'utf8')); } catch (e) { return []; } };
/* getq(pid, n) → 題目物件；沒有這卷回 null（待上架卷不傳就不算） */
function pick(root, getq) {
  const out = { 重: {}, 輕: {} };
  for (const x of load(root)) {
    if (!bothErr(x) || !out[x.sev]) continue;
    const q = getq(x.pid, x.n); if (!q || q.void || !still(x, q)) continue;
    const t = out[x.sev]; (t[x.pid] = t[x.pid] || new Set()).add(x.n);
  }
  for (const s in out) for (const p in out[s]) out[s][p] = [...out[s][p]].sort((a, b) => a - b);
  return out;
}
const count = m => Object.values(m).reduce((a, v) => a + v.length, 0);
module.exports = { pick, count, still, bothErr, load };
