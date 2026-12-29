/* H1 收錄範圍檢查（2026-12-17 夜檢）：test.js 會叫；單獨跑 node test/index-check.js [根目錄]
   防的是：重產時帶錯開關、每天自動上架誤擋藥師頁、收錄標記又變回連 Bing 一起擋。 */
const fs = require('fs'), path = require('path');
const KEEP = require('../tools/index-keep.js');
const FIX = '。修法：確認 tools/index-keep.js 後，不帶環境變數跑 node tools/build-pages.js --write && node tools/build-essay-pages.js --write';

module.exports = function (ROOT, EXAMS) {
  const bad = [];
  const say = (list, m) => { if (list.length) bad.push(`${list.length} 頁${m}（${list.slice(0, 3).join(' ')}）${FIX}`); };
  const read = loc => { try { return fs.readFileSync(path.join(ROOT, loc, 'index.html'), 'utf8'); } catch (e) { return null; } };
  const tags = h => h.slice(0, h.indexOf('</head>')).match(/<meta[^>]+name="(?:robots|googlebot)"[^>]*>/gi) || [];
  const blocked = h => tags(h).some(t => /noindex|none/i.test(t));
  const kept = id => !KEEP.EXAMS.length || KEEP.EXAMS.includes(id);

  const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>https:\/\/kaohero\.com([^<]*)<\/loc>/g)].map(m => m[1]);
  const inMap = new Set(locs);
  // 該收的：首頁、兩個總覽、保留考試的考試頁＋模考頁＋每一卷
  const want = new Set(['/', '/exam/', '/mock/', '/exam/explanations/', '/exam/pharm/disputed/']);
  EXAMS.filter(e => kept(e.exam)).forEach(e => ['/exam/' + e.exam + '/', '/mock/' + e.exam + '/', '/exam/' + e.id + '/'].forEach(x => want.add(x)));
  require(path.join(ROOT, 'tools/answer-pages.js')).locs().filter(a => kept(a.exam) || KEEP.ANSWERS.includes(a.id)).forEach(a => want.add(a.loc));
  say([...want].filter(x => !inMap.has(x)), '該給 Google 收卻不在 sitemap.xml');
  say([...inMap].filter(x => !want.has(x)), '不在保留範圍卻列在 sitemap.xml');
  if (locs.length !== inMap.size) bad.push('sitemap.xml 有重複網址' + FIX);
  say([...want].filter(x => read(x) === null), '列在收錄範圍但沒有檔案');
  say([...want].filter(x => { const h = read(x); return h && blocked(h); }), '該給 Google 收卻帶著 noindex');

  // 其餘的：磁碟上每一個靜態頁都要有 googlebot noindex，而且不准用會擋到全部搜尋引擎的 robots noindex
  const dirs = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).filter(x => x.isDirectory()).map(x => `/${d}/${x.name}/`);
  let rest = [...dirs('exam'), ...dirs('mock'), ...dirs('answer')].filter(x => !want.has(x));
  if (!KEEP.ESSAY) rest = rest.concat('/essay/', dirs('essay'));
  const pages = rest.map(x => [x, read(x)]).filter(x => x[1] !== null);
  say(pages.filter(([, h]) => !h.includes(KEEP.NOINDEX)).map(x => x[0]), '不給 Google 收卻沒有 googlebot noindex');
  say(pages.filter(([, h]) => tags(h).some(t => /"robots"/i.test(t) && /noindex|none/i.test(t))).map(x => x[0]), '用了 robots noindex，會連 Bing 與 AI 搜尋一起擋');
  const hd = path.join(ROOT, '_headers');
  for (const f of ['hit.js', 'clarity.js']) if (fs.existsSync(hd) && !new RegExp('^/js/' + f.replace('.', '\\.') + '\\n\\s+Cache-Control: private, no-cache$', 'm').test(fs.readFileSync(hd, 'utf8')))
    bad.push(`_headers 的 /js/${f} 要寫「Cache-Control: private, no-cache」，別的寫法在 kaohero.com 會被蓋成快取 4 小時`);
  if (fs.existsSync(hd) && /x-robots-tag/i.test(fs.readFileSync(hd, 'utf8'))) bad.push('_headers 有 X-Robots-Tag，會擋到全部搜尋引擎');
  return { bad, kept: want.size, rest: pages.length };
};

if (require.main === module) {
  const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
  global.window = {};
  require(path.join(ROOT, 'js/data/exams.js'));
  const r = module.exports(ROOT, window.APP_EXAMS);
  r.bad.forEach(x => console.log('✗ ' + x));
  console.log(`給 Google 收 ${r.kept} 頁、不給 ${r.rest} 頁，${r.bad.length} 個問題`);
  process.exit(r.bad.length ? 1 : 0);
}
