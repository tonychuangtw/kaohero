/* law-pending.js — 「引的法條修過、還沒核對」的共用判斷（release-next.js、build-index.js、law-review.py 都用這份）。
   核對紀錄 tools/law-checked.json 只記題號與核對日期 d；某題對某筆修法算核對過＝d ≥ 那筆的 found／eff／date 三者最晚的那天。
   所以同一題日後再修法（新的一筆 found 比 d 晚）會重新標出來，不用改紀錄格式（2026-12-10 夜檢 12/09）。
   修正被宣告失效、不必核對的條文：law-impact.json 該筆 state:'void'，或列在 VOID。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
// 被宣告失效、全國法規仍顯示的條文，正本在 law-void.json（law.py 也讀它）。這裡只收「那次修正整個失效、舊文繼續有效」的憲法訴訟法；
// 立法院職權行使法那幾條是部分失效，仍要逐題核對，所以不排除
const VOID = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'law-void.json'), 'utf8')).filter(v => v.law === '憲法訴訟法').map(v => v.law + ' ' + v.art));
const day = v => +String(v || '').replace(/\D/g, '').slice(0, 8) || 0;
const need = x => Math.max(day(x.found), day(x.eff), day(x.date));
function load(root = ROOT) {
  let I = [], C = {};
  try { I = JSON.parse(fs.readFileSync(path.join(root, 'tools/law-impact.json'), 'utf8')); } catch {}
  try { C = JSON.parse(fs.readFileSync(path.join(root, 'tools/law-checked.json'), 'utf8')); } catch {}
  return { I, C };
}
const isVoid = x => x.state === 'void' || VOID.has(x.law + ' ' + x.art);
// states：要看的 state（未寫 state 當 on）
function active(I, states) { return I.filter(x => !x.done && !isVoid(x) && x.what !== 'renamed' && states.includes(x.state || 'on')); }
// KH_LAW_RECHECK=1：已核對的也當沒核過（抽查已核對的題用：KH_LAW_RECHECK=1 python3 tools/law-review.py <pid…>）
function checked(C, key, x) { if (process.env.KH_LAW_RECHECK) return false; const c = C[key]; return !!c && day(c.d) >= need(x); }
module.exports = { load, active, checked, isVoid, need, day, VOID };
