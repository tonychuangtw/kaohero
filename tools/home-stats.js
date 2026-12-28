#!/usr/bin/env node
/* 首頁 index.html 與 llms.txt 的卷數、題數、詳解數、分類清單由這支照 js/data/exams.js 產生，不再手改（2026-12-13 夜檢 seo）。
 *
 *   node tools/home-stats.js            試算，列出哪裡會變
 *   node tools/home-stats.js --write    寫回（內容有變才把 JSON-LD 的 dateModified 改成今天，台北時間）
 *   node tools/home-stats.js --check    過期就印原因、離開碼 1（test/test.js 會叫）
 *
 * 檔案裡用 <!--kh:鍵-->…<!--/kh:鍵--> 標出要換的地方，同一個鍵可出現多次；首屏 hero 的大數字照 span 文字找。
 * 鍵：papers 卷數、qs 題數、exps 已寫詳解、years 年份跨度、catn 分類數（國字）、gao 高普考卷數、
 *     scope 收錄範圍一句、cats 分類清單 <ul> 內容、llmscope／llmspages 給 llms.txt 用；
 *     ans／llmsans 考後答案頁的連結，照 tools/answers/watch.json，新的考期在前（2026-12-27 夜檢：首頁沒有連結，Google 兩個答案頁都沒來過）。
 * build-pages.js 全量執行時會順便 --write（daily-release 上架就會跑到）。
 * 詳解數在兩次全量之間會變（worker 每卷都寫），--check 容許頁面上的數字比實際少 2% 以內，卷數、題數、分類要完全一致。
 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write'), CHECK = process.argv.includes('--check');

function stats() {
  const sandbox = { window: {} };
  new Function('window', fs.readFileSync(path.join(ROOT, 'js/data/exams.js'), 'utf8'))(sandbox.window);
  const { APP_CATS: CATS, APP_EXAMS: EX } = sandbox.window;
  const sum = (a, k) => a.reduce((s, e) => s + e[k], 0);
  const roc = a => { const r = a.map(e => e.roc); return [Math.min(...r), Math.max(...r)]; };
  const cats = CATS.map(c => {
    const es = EX.filter(e => e.cat === c.id);
    const exams = c.exams.map(x => ({ x, es: es.filter(e => e.exam === x.id) })).filter(o => o.es.length);
    return { c, es, exams, n: es.length, q: sum(es, 'n'), yr: es.length ? roc(es) : null };
  }).filter(o => o.n).sort((a, b) => b.n - a.n);
  return { cats, papers: EX.length, qs: sum(EX, 'n'), exps: sum(EX, 'exp'), yr: roc(EX),
    gao: EX.filter(e => e.exam === 'gao').length };
}

// 分類與考試在首頁上的叫法（exams.js 的名稱是給站內導覽用的，有的太長或帶括號）
const CATLABEL = { medical: '醫事人員考試', civil: '公職考試', law: '律師一試', teacher: '教師資格考', tourism: '導遊領隊考試',
  social: '社會工作師', pro: '不動產經紀人與記帳士', fire: '消防設備人員' };
const SHORT = { lawyer: '律師一試', teacher: '教師資格考', tour: '導遊領隊', jud: '司法特考', nsi: '國安特考', imm: '移民特考' };
const NOTE = { tour: '（113 年起停辦）', lawyer: '，綜合法學科目', teacher: '，教育原理與制度、課程教學與評量' };
const ZH = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const fmt = n => n.toLocaleString('en-US');
const yrs = y => y[0] === y[1] ? '民國 ' + y[0] + ' 年' : '民國 ' + y[0] + ' 至 ' + y[1] + ' 年';
const label = o => CATLABEL[o.c.id] || o.c.name;
const xname = x => SHORT[x.id] || x.name;
const multi = o => o.exams.length > 1;
// 分類名已經把每個考試都講到（不動產經紀人與記帳士）就不再加括號
const paren = o => multi(o) && !o.exams.every(e => label(o).includes(xname(e.x)));
// 首頁分類清單的連結字保留搜尋關鍵字
const LINK = { gao: '高普考考古題' };
const CATHTML = { medical: '醫事人員國考考古題' };

function scope(S) {
  return '目前收錄' + S.cats.map(o => paren(o) ? label(o) + '（' + o.exams.map(e => xname(e.x)).join('、') + '）' : label(o)).join('、') +
    '，共 ' + fmt(S.papers) + ' 卷、' + fmt(S.qs) + ' 題。';
}
function catsHtml(S) {
  return '\n' + S.cats.map(o => {
    const head = multi(o) ? '<strong>' + (CATHTML[o.c.id] || label(o)) + '</strong>' : '<strong><a href="/exam/' + o.exams[0].x.id + '/">' + label(o) + '</a></strong>';
    const body = multi(o) ? '：' + yrs(o.yr) + ' ' + o.exams.map(e => '<a href="/exam/' + e.x.id + '/">' + (LINK[e.x.id] || xname(e.x)) + '</a>').join('、') + '。'
      : '：' + yrs(o.yr) + (NOTE[o.exams[0].x.id] || '') + '。';
    return '<li>' + head + '（' + fmt(o.n) + ' 卷、' + fmt(o.q) + ' 題）' + body + '</li>';
  }).join('\n') + '\n';
}
function llmScope(S) {
  return '收錄範圍：' + S.cats.map(o => (paren(o) ? label(o) + '（' + o.exams.map(e => xname(e.x)).join('、') + '，' : label(o) + '（') +
    fmt(o.n) + ' 卷／' + fmt(o.q) + ' 題）').join('、') + '。';
}
function llmPages(S) {
  const u = id => 'https://kaohero.com/exam/' + id + '/';
  return '\n' + S.cats.map(o => '- ' + o.exams.map(e => '[' + xname(e.x) + '](' + u(e.x.id) + ')').join('、') + '：' +
    (multi(o) ? label(o) + '各考試，' : '') + '依年度列出每一卷。').join('\n') + '\n';
}

/* 考後答案頁：watch.json 每一筆都列，新考期在前。加一筆新考期後這裡會變，test.js 的 --check 會提醒重跑 */
function answers() {
  const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/answers/watch.json'), 'utf8'));
  const name = {}; for (const c of CATS_()) c.exams.forEach(x => { name[x.id] = xname(x); });
  return Object.keys(W).filter(k => W[k] && W[k].exam).map(k => ({ id: k, w: W[k], t: W[k].roc + ' 年第' + (ZH[W[k].nth] || W[k].nth) + '次' + name[W[k].exam] + '答案' }))
    .sort((a, b) => b.w.roc - a.w.roc || b.w.nth - a.w.nth);
}
function CATS_() { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'js/data/exams.js'), 'utf8'))(w); return w.APP_CATS; }
const ansHtml = () => '\n' + answers().map(a => '<li><a href="/answer/' + a.id + '/">' + a.t + '</a>：考選部公布後放上標準答案，輸入自己的作答就能線上對分。</li>').join('\n') + '\n';
const ansLlm = () => '\n' + answers().map(a => '- [' + a.t + '](https://kaohero.com/answer/' + a.id + '/)：考選部公布後放上標準答案、可線上對分；公布前先列考期與歷次送分題數。').join('\n') + '\n';

function values(S) {
  return { papers: fmt(S.papers), qs: fmt(S.qs), exps: fmt(S.exps), years: S.yr[0] + '–' + S.yr[1], catn: ZH[S.cats.length] || String(S.cats.length),
    gao: fmt(S.gao), scope: scope(S), cats: catsHtml(S), llmscope: llmScope(S), llmspages: llmPages(S), ans: ansHtml(), llmsans: ansLlm() };
}

function render(src, V, file) {
  const seen = new Set();
  let out = src.replace(/<!--kh:(\w+)-->([\s\S]*?)<!--\/kh:\1-->/g, (m, k) => {
    if (!(k in V)) throw new Error(file + ' 有不認得的標記 kh:' + k);
    seen.add(k); return '<!--kh:' + k + '-->' + V[k] + '<!--/kh:' + k + '-->';
  });
  if (file === 'index.html') {
    // 首屏大數字：沒放標記（hero 是 LCP，不在 <b> 裡塞註解）
    for (const [k, lab] of [['qs', '題（持續增加）'], ['papers', '卷完整考古卷'], ['exps', '題自撰詳解']]) {
      const re = new RegExp('data-count="\\d+">[\\d,]+</b><span>' + lab + '</span>');
      if (!re.test(out)) throw new Error('index.html 找不到首屏「' + lab + '」');
      out = out.replace(re, 'data-count="' + V[k].replace(/,/g, '') + '">' + V[k] + '</b><span>' + lab + '</span>');
    }
    out = out.replace(/<b>\d+–\d+<\/b><span>民國年份跨度/, '<b>' + V.years + '</b><span>民國年份跨度');
    // JSON-LD 裡不能放註解：FAQ「收錄哪些」整句換掉；og 圖說的「NN 萬題」
    const re = /("name":"收錄哪些國家考試？","acceptedAnswer":\{"@type":"Answer","text":")[^"]*(")/;
    if (!re.test(out)) throw new Error('index.html 找不到 JSON-LD 的「收錄哪些國家考試？」');
    out = out.replace(re, (m, a, b) => a + V.scope + b);
    const wan = Math.floor(+V.qs.replace(/,/g, '') / 10000);
    out = out.replace(/(免費線上模擬考，)\d+( 萬題)/, (m, a, b) => a + wan + b);
    // 搜尋結果與分享卡的描述（標籤屬性裡不能放標記，2026-12-15 夜檢：停在 22 萬題沒人發現）
    for (const k of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
      const d = new RegExp('(<meta ' + k + ' content="[^"]*?)\\d+( 萬題)');
      if (!d.test(out)) throw new Error('index.html 的 ' + k + ' 少了「NN 萬題」');
      out = out.replace(d, (m, a, b) => a + wan + b);
      if (new RegExp('<meta ' + k + ' content="[^"]*全部免費').test(out)) throw new Error('index.html 的 ' + k + ' 不要寫「全部免費」，寫「題目與詳解免費」');
    }
    for (const k of ['papers', 'qs', 'exps', 'scope', 'cats', 'catn', 'gao', 'ans']) if (!seen.has(k)) throw new Error('index.html 少了標記 kh:' + k);
  } else for (const k of ['papers', 'qs', 'exps', 'llmscope', 'llmspages', 'llmsans']) if (!seen.has(k)) throw new Error(file + ' 少了標記 kh:' + k);
  return out;
}
const VIS = /最後更新：<time datetime="[\d-]+">[\d-]+<\/time>/;   // 頁尾看得到的日期，跟 JSON-LD 的 dateModified 一起換（2026-12-28 夜檢：停在 10/10）
const noDate = s => s.replace(/"dateModified":"[\d-]+"/, '"dateModified":""');
const syncVis = s => { const d = (s.match(/"dateModified":"([\d-]+)"/) || [])[1]; return d ? s.replace(VIS, '最後更新：<time datetime="' + d + '">' + d + '</time>') : s; };
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

function run() {
  const S = stats(), V = values(S), bad = [];
  for (const file of ['index.html', 'llms.txt']) {
    const p = path.join(ROOT, file), src = fs.readFileSync(p, 'utf8');
    let out = syncVis(render(src, V, file));
    if (file === 'index.html' && !VIS.test(src)) throw new Error('index.html 找不到「最後更新：<time …>」');
    if (CHECK && noDate(out) !== noDate(src)) {
      // 詳解數只差一點（兩次全量之間 worker 又寫了幾卷）不算過期
      const m = src.match(/<!--kh:exps-->([\d,]+)<!--\/kh:exps-->/), shown = m ? +m[1].replace(/,/g, '') : -1;
      if (shown <= S.exps && shown >= S.exps * 0.98 && noDate(render(src, Object.assign({}, V, { exps: m[1] }), file)) === noDate(src)) continue;
      bad.push(file);
      continue;
    }
    if (noDate(out) !== noDate(src)) {
      out = out.replace(/"dateModified":"[\d-]+"/, '"dateModified":"' + today() + '"');
      out = syncVis(out);
      if (WRITE) fs.writeFileSync(p, out);
      console.log((WRITE ? '已更新 ' : '會更新 ') + file + '：' + V.papers + ' 卷、' + V.qs + ' 題、詳解 ' + V.exps + '、' + S.cats.length + ' 類');
    }
  }
  if (bad.length) {
    console.log('首頁數字過期：' + bad.join('、') + ' 跟 js/data/exams.js 對不上（實際 ' + V.papers + ' 卷、' + V.qs + ' 題）。修法：node tools/home-stats.js --write');
    process.exit(1);
  }
}
if (require.main === module) run();
module.exports = { stats, values };
