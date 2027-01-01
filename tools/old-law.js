/* 「依舊法出題」標示（#B57H，2027-01-01 Tony 選 A）：考完後法條改過、答案照當時規定的題。
   build-index（noexp.js 的 oldlaw）、build-pages（靜態頁）、test.js 共用這一份判斷。
   只看正解理由（✅ 行）或勘誤；只有錯誤選項提到舊規定、只改條次、改了但本題答案不變的都不標。
   判錯就記到 tools/old-law.json：yes 一定標、no 一定不標（'pid#n'）。 */
const fs = require('fs'), path = require('path');
const OLD = /命題當時|考試當時|出題當時|出題時|命題時|本題年度|當時(的)?(規定|條文|法規|[^，。；]{0,12}法)|當年|舊法|舊制|修正前|修法前|舊條文/;
const NOW = /現行|現在|現已|現為|其後|後來|修正後|修法後|修正施行|嗣後|施行後，?(已|改)|已宣告|已(於[^，。；]{0,14})?(刪除|廢止|廢除|修正|改為|提高|延長)|起(改|修)/;
const CHANGED = /改為|改由|改採|改以|改定|改稱|改成|改依|改自|改在|提高|調高|調降|降為|延長|縮短|放寬|擴大|增列|增為|增設|新增|刪除|廢止|廢除|取消|不再|已無|已不|沒有這|應依修正前|應改用|為[^，。；]{0,12}(元|日|年|月|人|％|%|倍|分之)|修正為|修正施行|全文修正|大幅|違憲失效|所變更|已納入/;
const SAME = /不影響(本題|答案|作答)|(結論|答案|內容|規定|期限|比率|要件|門檻)(都|均|仍)?(相同|一致|不變|未變)|新舊法比較|比較新舊|最有利於行為人/;
const LAW = /第 ?\d+ ?條|法|條文|釋字|條例|細則|辦法|規則|規程|準則|標準|憲|規定|要點|手冊|附表/;
const MED = /^(doc|den|tcm|pha|nur|mlt|pt|ot|nut|rad|rt|mid|psy|cps|vet|opt|aud|slp|mw)[a-z]*-/;
let man; const manual = () => { if (!man) { const f = path.join(__dirname, 'old-law.json'); const j = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; man = { yes: new Set(j.yes || []), no: new Set(j.no || []) }; } return man; };
function auto(pid, q) {
  const t = q.exp ? q.exp.split('\n')[0] : (q.note && !q.nosrc ? q.note : '');
  if (!t || !OLD.test(t) || !NOW.test(t) || !CHANGED.test(t) || SAME.test(t) || !LAW.test(t)) return false;
  if (MED.test(pid) && !/(法|條例|辦法|標準|規則|細則)》?(（[^）]*）)?第|法規|附表|法修正|修正施行|修法/.test(t)) return false;
  return true;
}
module.exports = (pid, q) => { const k = pid + '#' + q.n, m = manual(); return m.no.has(k) ? false : m.yes.has(k) ? true : auto(pid, q); };
module.exports.auto = auto;
