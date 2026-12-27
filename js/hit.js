/* 匿名流量計數（2026-12-13 推廣企劃 D1）
   每頁送一次、SPA 換路由再送一次；window.khHit('事件名') 記事件（交卷、匯出…）。
   不用 cookie、不存 localStorage（自家測試的 ?nohit 記號只在 sessionStorage）；後端不存 IP（每日換鹽的雜湊）。只在正式網域送，
   本機測試與 smoke 不會灌數字。後端 /api/kgh/hit（claude-shared/.../backend/kaohero.js）。 */
(function () {
  var H = location.hostname;
  var live = /(^|\.)kaohero\.com$/.test(H);
  // 自家逛站測試：網址帶 ?nohit 開一次，這個分頁就不送計數，關掉分頁就恢復（2026-12-26 夜檢；兩次逛站被算成藥師訪客）
  try { if (/[?&]nohit\b/i.test(location.search)) sessionStorage.setItem('kh-nohit', '1'); if (sessionStorage.getItem('kh-nohit')) live = false; } catch (e) {}
  var A = ((window.KH_CONFIG && window.KH_CONFIG.API_BASE) || 'https://api.kaohero.com') + '/api/kgh/hit';
  function send(o) {
    if (!live) return;
    try {
      var b = JSON.stringify(o);
      if (navigator.sendBeacon && navigator.sendBeacon(A, new Blob([b], { type: 'text/plain' }))) return;
      fetch(A, { method: 'POST', body: b, keepalive: true, headers: { 'content-type': 'text/plain' } });
    } catch (e) {}
  }
  function route(h0) {
    // paper／mock／exam／sprint 多記第二段（卷號、考試代碼），才數得出藥師等單一考試的站內作答（2026-12-18 夜檢）；其他頁只記頁型
    // 第一次送出改用開頁時的網址（index.html 開頭存的 KH_H0）：#/mock/pharm/… 在 hit.js 載入前已被 app.js 換成 #/mock（2026-12-19 夜檢）
    var s = (h0 != null ? h0 : (location.hash || '')).replace(/^#\/?/, '').split('?')[0].split('/');
    var h = s[0] + (/^(paper|mock|exam|sprint)$/.test(s[0]) && s[1] ? '/' + s[1] : '');
    return location.pathname + (h ? '#/' + h : '');
  }
  var last = '', first = true;
  function pv() {
    var p = route(first ? window.KH_H0 : null);
    if (p === last) return;
    last = p;
    send(first ? { p: p, r: document.referrer } : { p: p });
    first = false;
  }
  window.khHit = function (ev) { send({ p: route(), e: String(ev || '') }); };
  pv();
  // 對外連結帶 ?utm_source=名稱 時多記一筆事件 utm:<名稱>，看哪個管道帶人來（Telegram、LINE 等 App 開的連結沒有來源網域，2026-12-27 夜檢）
  try { new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_source$/i.test(k) && /^[\w.-]{1,30}$/.test(v)) window.khHit('utm:' + v.toLowerCase()); }); } catch (e) {}
  window.addEventListener('hashchange', pv);
})();
