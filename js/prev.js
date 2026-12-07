/* prev.js — 「承上題」「依序回答下列三題」這類題，單獨抽出來會看不懂（2026-12-07）。
   KHPrev(該卷全部題目, 這一題) 回傳要先看的前面幾題（依題號），沒有就回空陣列。
   站上作答、模考、匯出，以及寫詳解的 tools/exp-dump.js、exp-mix.js 共用這一份。 */
(function (root) {
  var CN = { '兩': 2, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6 };
  var NUM = /(?:^|[^一-龥])承\s*第?\s*(\d+)(?:\s*[及、和與]\s*第?\s*(\d+))?\s*題/;
  var UP = /承上(?:一)?[題圖表]|^.{0,4}(?:承上(?=[，,、：:述列小 ]|$)|呈上題|續上題|接上題)|(?:^|依|據|於|同|欲.{0,6})(?:上|前)一?題/;
  var SPAN = /(?:回答|作答)[^。？]{0,6}?(\d+)\s*題?\s*[至到~～〜、\-－–]\s*第?\s*(\d+)\s*題/;
  var CNT = /(?:回答|作答)\s*(?:下列|以下|下面)\s*([兩二三四五六2-6])\s*個?小?問?題/;

  // 這一題是題組的第一題時，回傳題組最後一題的題號
  function groupEnd(q) {
    var m = SPAN.exec(q.q);
    if (m && +m[1] === q.n && +m[2] > q.n && +m[2] - q.n < 8) return +m[2];
    m = CNT.exec(q.q);
    return m ? q.n + (CN[m[1]] || +m[1]) - 1 : 0;
  }
  root.KHPrev = function (qs, q) {
    if (!q || !qs || q.psg) return [];
    var by = {}, need = {}, todo = [q], i;
    for (i = 0; i < qs.length; i++) by[qs[i].n] = qs[i];
    function add(n) { if (by[n] && n < q.n && !need[n]) { need[n] = 1; todo.push(by[n]); } }
    while (todo.length) {
      var x = todo.pop(), m = NUM.exec(x.q);
      if (m) { add(+m[1]); if (m[2]) add(+m[2]); } else if (/承上[兩二]題/.test(x.q)) { add(x.n - 2); add(x.n - 1); }
      else if (UP.test(x.q)) add(x.n - 1);
      for (i = 1; i < 8; i++) { var h = by[x.n - i]; if (h && groupEnd(h) >= x.n) { add(h.n); break; } }
    }
    return Object.keys(need).map(Number).sort(function (a, b) { return a - b; }).map(function (n) { return by[n]; });
  };
  if (typeof module !== 'undefined') module.exports = root.KHPrev;
})(typeof window !== 'undefined' ? window : {});
