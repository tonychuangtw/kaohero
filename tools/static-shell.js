/* static-shell.js — 靜態頁（exam/、mock/、essay/）共用的頁首（2026-11-05 Tony：「這UI為什麼沒和全站一致」）。
   樣式在 css/paper.css，配色、字型、頁首照 css/v2.css 抄（預設金榜深色，使用者在站內選的主題與字級也照用）；
   靜態頁不載 app.js，所以手機不做漢堡選單，導覽改成可橫捲的一列。CSS 版本號＝內容雜湊，自動算；改了 paper.css 要全量重產三種頁（hit.js 不帶版本號，改了不用重產）。 */
const { ver } = require('./asset-hash.js');
const CSS = '/css/paper.css?v=' + ver('css/paper.css');
/* 匿名流量計數（推廣企劃 D1），放在每個靜態頁 </body> 前 */
const HIT = '<script src="/js/hit.js" defer></script>';  // 不帶 ?v=，靠 _headers 的 private, no-cache更新（2026-12-19 夜檢）
/* Microsoft Clarity 熱點圖試點（2026-12-20 seoaeo 線派工）：腳本自己認網域、敏感頁不錄，說明見 js/clarity.js。
   同樣不帶 ?v=（靠 _headers 的 private, no-cache），改內容不用重產頁；加／拿掉這一行才要全量重產 */
const CLARITY = '<script src="/js/clarity.js" defer></script>';

const NAV = [['/', '首頁'], ['/exam/', '考試題庫'], ['/mock/', '模擬考'], ['/essay/', '申論題庫'],
             ['/#/wrong', '錯題本'], ['/#/guide', '準備方式'], ['/#/support', '客服中心']];

/* 跟 index.html 同一份方章 logo */
const LOGO = '<svg class="mk" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><defs><linearGradient id="lgmk" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="var(--lg1)"/><stop offset="1" stop-color="var(--lg2)"/></linearGradient></defs>' +
  '<rect x="1" y="1" width="38" height="38" rx="11" fill="url(#lgmk)"/>' +
  '<text x="20" y="20" text-anchor="middle" dominant-baseline="central" font-size="26" font-weight="800" fill="var(--lg3)">考</text></svg>';

/* head 裡：讀站內的顯示偏好（kaohero.prefs），第一格就是使用者選的配色與字級 */
const PREFS = '<script>(function(r){try{var o=JSON.parse(localStorage.getItem("kaohero.prefs")||"{}");' +
  'if(o.fs)r.setAttribute("data-fs",o.fs);if(o.theme&&o.theme!=="auto")r.setAttribute("data-theme",o.theme);}catch(e){}})(document.documentElement)</scr' + 'ipt>';

function head() {
  return '<link rel="icon" href="/img/logo.png" type="image/png">\n<link rel="stylesheet" href="' + CSS + '">\n' + PREFS;
}

/* cur＝目前所在的區（'/exam/'、'/mock/'、'/essay/'），那一顆亮起來 */
function header(cur) {
  return '<header class="hd"><div class="hd-in"><a class="logo" href="/" aria-label="考英雄">' + LOGO +
    '<span class="tx" aria-hidden="true">英雄</span></a><nav class="knav" aria-label="主選單">' +
    NAV.map(([h, t]) => '<a href="' + h + '"' + (h === cur ? ' class="on" aria-current="page"' : '') + '>' + t + '</a>').join('') +
    '</nav></div></header>';
}

/* 公開的 Anki 牌組（tools/exam-facts.json 的 anki；沒有就不顯示）。考試頁與考後答案頁共用 */
function ankiHtml(exam) {
  const d = (require('./exam-facts.json')[exam] || {}).anki || [];
  if (!d.length) return [];
  return ['<h2 id="anki">免費 Anki 牌組</h2><p>歷屆試題做成 Anki 卡片，附正解與詳解，免費下載：' +
    d.map(a => '<a href="' + a.url + '" target="_blank" rel="noopener">' + a.t + '（' + a.n.toLocaleString('en-US') + ' 張）</a>').join('　') + '</p>'];
}
module.exports = { CSS, HIT, CLARITY, head, header, ankiHtml };

/* 寫靜態頁、決定「最後更新」（2026-12-15 夜檢，build-pages.js 與 build-essay-pages.js 共用）。
   只比標題、描述、正文的文字：一樣就沿用頁上的舊日期，但版型有變照樣寫檔。
   以前比整份 HTML，加一支 script、換樣式版號就把六千多頁的 lastmod 蓋成當天，Google 會認定不可信。
   回傳 { html, day }，要不要寫檔由呼叫端決定（old 傳舊檔內容，沒有就 null）。 */
function pageCore(html) {
  const g = re => (html.match(re) || ['', ''])[1];
  const main = g(/<main[^>]*>([\s\S]*?)<\/main>/)
    .replace(/<p class="krev">[\s\S]*?<\/p>/g, '')               // 複查日那行不是題目內容，只有它變不換「最後更新」（2026-12-28 夜檢）
    .replace(/<time[^>]*>[^<]*<\/time>/g, '')
    .replace(/(src|href)="([^"?]*)\?[^"]*"/g, '$1="$2"')          // 圖片版號不算
    .replace(/<img[^>]*src="([^"]*)"[^>]*>/g, ' [img $1] ')       // 補圖、換圖算內容
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, '');
  return [g(/<title>([^<]*)/), g(/<meta name="description" content="([^"]*)"/), main].join('\n');
}
const pageDay = html => (html.match(/<time datetime="(\d{4}-\d{2}-\d{2})"/) || html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/) || [])[1];
function setDay(html, day) {
  return html.replace(/<time datetime="\d{4}-\d{2}-\d{2}">\d{4}-\d{2}-\d{2}<\/time>/g, '<time datetime="' + day + '">' + day + '</time>')
    .replace(/"dateModified":"\d{4}-\d{2}-\d{2}"/g, '"dateModified":"' + day + '"');
}
function keepDay(old, html, today) {
  const was = old && pageDay(old);
  const day = was && pageCore(old) === pageCore(html) ? was : today;
  return { html: setDay(html, day), day };
}
Object.assign(module.exports, { pageCore, pageDay, setDay, keepDay });
