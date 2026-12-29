/* 給 Google 收錄的範圍（H1 收錄瘦身，2026-12-16 Tony 回「好」）。兩支靜態頁產生器與 test/index-check.js 都讀這裡。
   EXAMS：哪些考試的頁給 Google 收（考試頁、模考頁、卷頁）；空陣列＝全部都收。ESSAY：申論頁收不收。
   其餘的頁只放 googlebot 專用的 noindex：Tony 核准的是「先不給 Google」，Bing 與走 Bing 索引的 ChatGPT 搜尋照常收。
   改這裡之後兩支都要全量重產；ESSAY 改 true 時 robots.txt 要補回 Sitemap: https://kaohero.com/sitemap-essay.xml。
   環境變數 KH_INDEX_KEEP／KH_INDEX_ESSAY 只給試跑用，拿它重產會被 test.js 擋下。 */
module.exports = {
  EXAMS: ['pharm'],
  // 考試本身不給 Google 收、但考後答案頁要放行的（2026-12-29 Tony #EBI3 選 A：考後會有人搜答案）
  ANSWERS: ['mlt-116-1', 'pt-116-1'],
  ESSAY: false,
  NOINDEX: '<meta name="googlebot" content="noindex,follow">',
};
