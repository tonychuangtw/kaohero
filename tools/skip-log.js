/* skip-log.js — 「跳過／放回」的次數帳本（2026-12-11 夜檢）。

   為什麼要有：記帳士 acc-115-1-k004 的同幾題被 worker 跳過、人工放回佇列、又被跳過，判了三次才改寫勘誤，
   來回白跑三輪額度。exp-skips.json 只留最後一次的理由，看不出這題已經來回幾次，所以另記一本帳：

     tools/exp-skip-log.json  { "<pid>#<題號>": { "skips": ["YYYY-MM-DDTHH:MM", …], "drops": [ … ] } }（一題一行，沒有的欄位省略）
     12/11 夜檢改記到分鐘（台北）：只記日期時，同一天跳過→放回→再跳過只算一次，會繞過 2 次上鎖。舊資料的純日期照讀

   用法（exp-skip-add.js／exp-skip-drop.js 已接）：
     logSkip(pid, n)  記一次跳過；回傳這題累計被跳過幾次
     logDrop(pid, n)  記一次放回佇列
     count(pid, n)    累計跳過次數
     churn(days)      列出「跳過又放回」超過一次的題（預設看 7 天內），test.js 會擋

   規則（§31 把重複犯的錯做成檢查）：
   - 跳過 2 次以上的題，exp-skip-add 會在 exp-skips.json 那筆加 lock:true＝人工確認，
     exp-skip-drop 不帶 --force 不放回去（放回去 worker 只會再跳一次）。
   - 這本帳只記時刻，不記理由；理由在 exp-skips.json。 */
const fs = require('fs'), path = require('path');
const F = path.join(__dirname, 'exp-skip-log.json');
const now = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16);
const load = () => { try { return JSON.parse(fs.readFileSync(F, 'utf8')); } catch { return {}; } };
const save = all => {
  const lines = Object.keys(all).sort().map(k => {
    const e = {}; for (const f of ['skips', 'drops']) if ((all[k][f] || []).length) e[f] = all[k][f];
    if (all[k].nonote) e.nonote = all[k].nonote;
    return JSON.stringify(k) + ':' + JSON.stringify(e);
  });
  fs.writeFileSync(F, '{\n' + lines.join(',\n') + '\n}\n');
};
function bump(pid, n, field, at) {
  const all = load(), k = `${pid}#${n}`;
  const e = all[k] = all[k] || { skips: [], drops: [] };
  e[field] = e[field] || [];
  const d = at || now();
  if (e[field][e[field].length - 1] !== d) e[field].push(d);
  save(all);
  return (e.skips || []).length;
}
const logSkip = (pid, n, at) => bump(pid, n, 'skips', at);
const logDrop = (pid, n, at) => bump(pid, n, 'drops', at);
/* 看過不寫勘誤的判定（exp-skips.json 的 nonote）放回佇列時暫存在這裡，再被跳過時 exp-skip-add 接回去
   （2026-12-21 夜檢 12/20：#5WBU 放寬後放回重寫 723 題，又被跳過的 84 題 nonote 全被蓋掉，同一批人工重看一次） */
function keepNonote(pid, n, v) { const all = load(), k = `${pid}#${n}`; all[k] = all[k] || {}; all[k].nonote = v; save(all); }
const nonoteOf = (pid, n) => (load()[`${pid}#${n}`] || {}).nonote || null;
const count = (pid, n) => ((load()[`${pid}#${n}`] || {}).skips || []).length;
/* 跳過又放回超過一次：days 天內有 ≥2 次跳過、而且中間有放回 */
function churn(days = 7) {
  const all = load(), out = [], lim = Date.now() + 8 * 3600e3 - days * 864e5;
  const recent = a => (a || []).filter(d => Date.parse(d.length === 10 ? d + 'T00:00:00Z' : d + ':00Z') >= lim);
  for (const k of Object.keys(all)) {
    const s = recent(all[k].skips), d = recent(all[k].drops);
    if (s.length >= 2 && d.length >= 1) out.push(k);
  }
  return out;
}
module.exports = { logSkip, logDrop, count, churn, keepNonote, nonoteOf, FILE: F };
