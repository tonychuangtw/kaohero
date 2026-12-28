/* clarity.js — Microsoft Clarity 熱點圖／操作錄影（2026-12-20 seoaeo 線派工，試點兩週）
   專案 ID zw1ibhp08r。只在正式網域跑，預覽站與本機不送（資料才乾淨）。
   敏感頁不錄：#/account、#/plans、#/admin、#/friends（登入信箱、付款、後台、好友碼與暱稱）——進這些頁呼叫 clarity('stop')，
   離開再 start；首次就落在敏感頁時連標籤都不載。榜單與「更改暱稱」按鈕在插進畫面前就加 data-clarity-mask（事後加無效；點擊文字也跟著遮）。
   使用者自撰內容（申論作答、錯題匯出）與上面四頁由 app.js
   換上帶 data-clarity-mask="true" 的新 #main 遮住文字。專案後台遮蔽模式是「平衡」（輸入欄與敏感文字預設遮住）。
   隱私權說明在「使用說明與版本紀錄 → 資料存在哪裡」那一段。
   要停掉試點：把這支從 index.html 的 loader 清單與 tools/static-shell.js 拿掉即可。 */
(function () {
  var ID = 'zw1ibhp08r';
  var HOSTS = { 'kaohero.com': 1, 'www.kaohero.com': 1 };
  if (!HOSTS[location.hostname]) return;
  /* 自家測試不錄（2026-12-28）：網址帶 ?nohit，或這個分頁開過 ?nohit（sessionStorage 的 kh-nohit，跟 hit.js 同一個記號）。
     自己判斷、自己記，不靠 hit.js 先載；讀不到 sessionStorage 也照網址判斷。直接 return，之後站內換頁也不會再載 */
  var off = /[?&]nohit\b/i.test(location.search);
  try { if (off) sessionStorage.setItem('kh-nohit', '1'); else off = !!sessionStorage.getItem('kh-nohit'); } catch (e) { }
  /* 自動化瀏覽器（Playwright、無頭 Chrome、每日巡檢）沒帶 ?nohit 也不錄（12/29）；只擋這一次，不寫進分頁記號 */
  if (off || navigator.webdriver) return;

  var SENS = { account: 1, plans: 1, admin: 1, friends: 1 };
  function page() {
    var h = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0];
    return h.split('/').filter(Boolean)[0] || 'home';
  }
  function sensitive() { return !!SENS[page()]; }

  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      /* 接在 head 尾端，不用官方的 insertBefore(第一個 script)：那會排到 inapp-escape.js 前面，每日巡檢擋（12/21） */
      (l.head || l.documentElement).appendChild(t);
    })(window, document, 'clarity', 'script', ID);
  }

  function apply() {
    if (sensitive()) { if (loaded && window.clarity) try { window.clarity('stop') } catch (e) { } return; }
    if (!loaded) { load(); return; }
    if (window.clarity) try { window.clarity('start') } catch (e) { }
  }

  apply();
  /* 要搶在 app.js 畫出新頁之前停（2026-12-23 實測會漏字，test/clarity-leak.mjs 守著）：popstate 比 hashchange 先到，
     只聽 hashchange 的話，帳戶頁剛畫好的字會先送出去一次。離開時也在這裡 start；改成畫完新頁才 start，Clarity 之後就不錄了。 */
  window.addEventListener('popstate', apply, true);
  window.addEventListener('hashchange', apply, true);
})();
