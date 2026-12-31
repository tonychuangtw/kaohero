/* 續頁頁首的類科代號（「33160－33360」，一個或多個）黏在選項尾、題幹尾或夾在文章中間：fixQ 回要改的欄位，沒事回 null。
   單獨跑：node tools/pagecode.js [--write] [pid…]。代號是 5 位、尾數 0，且一定有「－」「、」連著兩個以上才動。 */
const ONE = '[1-6]\\d{3}0', SEP = '\\s*[－\\-–‒−~～、]\\s*';
const RUN = `(?:${ONE}${SEP})?${ONE}(?:(?:${SEP}|\\s*)${ONE})*`;
const TAIL = new RegExp(`(?<=[一-鿿A-Za-z.”？。）)])\\s*(?=[\\d、－\\-–‒−~～\\s]*\\d${SEP}\\d)${RUN}$`);
const MID = new RegExp(`(?<=[.”?!])\\s*(?=[\\d、－\\-–‒−~～\\s]*\\d${SEP}\\d)${RUN}(?=\\s+[“A-Z]|\\s*$)`, 'g');
const civil = id => /^(gao|loc|jud|pol|cus|rai|chu|acc|rea|dip|cbr|ins|geo|arc|cpa|pat|plt|ups)-/.test(id);
function fixQ(q, id) {
  if (!civil(id)) return null;
  const r = {}, o = q.o.map(s => s.replace(TAIL, ''));
  if (o.some((s, i) => s !== q.o[i])) r.o = o;
  if (q.psg) { const p = q.psg.replace(MID, ''); if (p !== q.psg) r.psg = p; }
  return Object.keys(r).length ? r : null;
}
module.exports = { fixQ };
if (require.main === module) {
  const fs = require('fs'), L = require('./bank-lib.js'), a = process.argv.slice(2), W = a.includes('--write');
  let ids = a.filter(x => x !== '--write');
  if (!ids.length) ids = fs.readdirSync('js/data/exam').map(f => f.slice(0, -3)).filter(civil);
  for (const id of ids) {
    let hit = 0;
    for (const q of L.get(id).P.qs) { const r = fixQ(q, id); if (r) { hit++; Object.assign(q, r); console.log(id, q.n, (r.o || []).slice(-1)[0] || '文章'); } }
    if (!hit) delete L.all[id];
  }
  L.save(W);
}
