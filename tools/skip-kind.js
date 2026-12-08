/* skip-kind.js — 跳過詳解的原因分類，exp-skip-add／exp-skip-bulk／note-targets／build-index 共用（2026-12-08）。
   law     官方答案與現行法規不符（修法、廢止、改制）
   dispute 官方答案與教科書或計算結果衝突，或不只一個選項成立
   basis   依據不足：題幹條件不夠、查不到可靠依據
   damaged 缺圖、缺文章、轉檔毀損、圖看不清楚（要修題，不寫勘誤）
   defer   只是延後，之後要放回佇列（reason 以 DEFER 開頭）
   模型漏填或填錯 kind 時用理由推，不丟掉那筆記錄：丟了 worker 會一直重挑同一題。 */
const KINDS = ['law', 'dispute', 'basis', 'damaged', 'defer'];
const DAMAGED = /毀損|亂碼|轉檔|缺公式|未隨|圖檔讀不到|解析度不足|[此有]解析度下|(缺|沒有|未附|未提供|未保留|看不到|無)(附?圖|圖檔|圖片|圖表|附表|本文|文章|題組)|(圖|圖檔|圖片|表格|附表|本文|文章|題組)[^，。；]{0,8}(未提供|未附|缺漏|缺失|遺失|不清|未保留)/;
const LAW = /現行(法|規定|條文|制度|標準|辦法)|修正|修法|已廢止|廢止|改制|已更名|舊法|已刪除|已過時|取代/;
const DISPUTE = /衝突|不符|皆|均(可|有|成立|錯|正確|屬|符合)|都(有|成立|可|錯|對|符合|是)|並存|唯一|兩解|不唯一|爭議|排除|難認|也(成立|正確|符合|屬|有誤|錯)|答案有誤/;
function guess(reason) {
  const r = String(reason || '');
  if (/^DEFER/.test(r)) return 'defer';
  if (DAMAGED.test(r)) return 'damaged';
  if (LAW.test(r)) return 'law';
  return DISPUTE.test(r) ? 'dispute' : 'basis';
}
const kindOf = s => (/^DEFER/.test(s.reason || '') ? 'defer' : KINDS.includes(s.kind) ? s.kind : guess(s.reason));
/* 寫進 exp-skips.json 的一筆 */
function entry(s, at) {
  if (!KINDS.includes(s.kind) && !/^DEFER/.test(s.reason || '')) console.error(`⚠ #${s.n} 沒填 kind，依理由歸為 ${guess(s.reason)}`);
  return { n: parseInt(s.n, 10), kind: kindOf(s), reason: String(s.reason || '').slice(0, 120), at };
}
module.exports = { KINDS, guess, kindOf, entry };
