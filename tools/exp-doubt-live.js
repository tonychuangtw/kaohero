/* exp-doubt-live.js — 「詳解可能有錯、還在查證」要掛在站上的題（2026-12-25 夜檢 12/24）。
   條件：exp-review-doubts.json 裡標「重」、兩次盲評都判舊詳解錯，而且那個錯句現在還在詳解裡（改寫過的自動不算）。
   build-index 用它產 noexp.js 的 dbt；exp-stats 用 count() 報題數。手查 40 題抽樣 40 題都真的有錯，所以重級整批掛；輕級 12/26 手查 20 題，14 題確有錯，也整批掛（措辭較保留）。
   警語的種類與先後就是 MSG 的順序，一題只掛排最前面的一種；各處都讀 noexp.js 的 msg，要加種類只改這裡、build-index 與 i18n。 */
const MSG = {   // 站上唯一的措辭（build-index 寫進 noexp.js 的 msg；作答頁、靜態頁、匯出、Anki 都讀那裡；英文在 js/i18n.js）
  dbt: '⚠ 複查判定這題的詳解有誤，待改寫；正解以考選部公告為準。',
  adbt: '⚠ 這題的官方答案有疑義，目前還找不到可以引用的出處；詳解仍照官方答案說明。',
  dlt: '⚠ 複查發現這題詳解的部分內容或出處可能不準確，待查證改寫；正解以考選部公告為準。',
};
const fs = require('fs'), path = require('path');
const nz = s => String(s || '').replace(/\s/g, '');
const bothErr = x => (x.judge || []).length === 2 && x.judge.every(j => j.old === 'err');
const oneErr = x => x.sev === '重' && !bothErr(x) && (x.judge || []).some(j => j.old === 'err');   // 重級但只有一次判錯：先掛輕級警語，查明沒錯就拿掉（2026-12-28 夜檢）
const still = (x, q) => { const e = nz(q && q.exp); return !!e && nz(x.wrong && String(x.wrong).replace(/[／…；]/g, '\n').split('\n').map(nz).filter(s => s.length > 3).find(s => e.includes(s.slice(0, 12)))) !== ''; };
const load = root => { try { return JSON.parse(fs.readFileSync(path.join(root, 'tools/exp-review-doubts.json'), 'utf8')); } catch (e) { return []; } };
/* getq(pid, n) → 題目物件；沒有這卷回 null（待上架卷不傳就不算） */
function pick(root, getq) {
  const out = { 重: {}, 輕: {} };
  for (const x of load(root)) {
    const s = x.hand ? '輕' : bothErr(x) ? x.sev : oneErr(x) ? '輕' : '';   // hand＝手查只找到間接依據，警語留著（hand-fix.py）
    if (!out[s]) continue;
    const q = getq(x.pid, x.n); if (!q || q.void || !still(x, q)) continue;
    const t = out[s]; (t[x.pid] = t[x.pid] || new Set()).add(x.n);
  }
  for (const s in out) for (const p in out[s]) out[s][p] = [...out[s][p]].sort((a, b) => a - b);
  return out;
}
/* 官方答案本身有疑義、還沒找到出處的題（doubts 的「正解存疑」）；詳解已撤或已標送分的不算 */
function pickAns(root, getq) {
  const t = {};
  for (const x of load(root)) {
    if (x.cat !== '正解存疑') continue;
    const q = getq(x.pid, x.n); if (!q || q.void || !q.exp) continue;
    (t[x.pid] = t[x.pid] || new Set()).add(x.n);
  }
  for (const p in t) t[p] = [...t[p]].sort((a, b) => a - b);
  return t;
}
/* 重級裡只有一次盲評判錯的（另一次說沒錯或不確定）：站上掛輕級警語（pick 的「輕」已含），併進每日手查（2026-12-27、12-28 夜檢） */
function once(root, getq) {
  const t = {};
  for (const x of load(root)) {
    if (!oneErr(x)) continue;
    const q = getq(x.pid, x.n); if (!q || q.void || !still(x, q)) continue;
    (t[x.pid] = t[x.pid] || []).push(x.n);
  }
  return t;
}
/* 匯出用：回這題的 {warn, doubt}（沒有就空物件）。pick-json（挑題）與 export-json（整卷）共用 */
function marker(root) {
  const o = global.window; global.window = {}; delete require.cache[require.resolve(path.join(root, 'js/data/noexp.js'))]; require(path.join(root, 'js/data/noexp.js'));
  const NX = global.window.APP_NOEXP || {}; global.window = o;
  return (pid, q) => { const k = q.exp && Object.keys(NX.msg || {}).find(k => ((NX[k] || {})[pid] || []).includes(q.n)); return k ? { warn: NX.msg[k], doubt: k } : {}; };
}
const count = m => Object.values(m).reduce((a, v) => a + v.length, 0);
module.exports = { MSG, pick, pickAns, once, marker, count, still, bothErr, oneErr, load };
