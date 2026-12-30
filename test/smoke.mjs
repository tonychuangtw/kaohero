process.env.TMPDIR = '/var/tmp';
/* 瀏覽器 smoke test：用 CDP 驅動 chrome-headless-shell 把站點實際走一遍。
   找不到 shell 就跳過（exit 0）。用法：node test/smoke.mjs */
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// 索引的實際卷數／題數（測試不寫死數字，加新考試不必改這支）
const IDX = (() => {
  globalThis.window = {};
  const src = readFileSync(resolve(ROOT, 'js/data/exams.js'), 'utf8');
  (0, eval)(src);
  const ex = globalThis.window.APP_EXAMS;
  return { n: ex.length, q: ex.reduce((a, b) => a + b.n, 0) };
})();
// Playwright 升級會換資料夾編號，所以用找的（2026-12-07：寫死 1234，升級後整支測試靜靜跳過）
const PW = process.env.HOME + '/.cache/ms-playwright';
const SHELL = process.env.CHROME_SHELL || (existsSync(PW) ? readdirSync(PW).sort().reverse() : [])
  .flatMap(d => ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux64/chrome', 'chrome-linux/chrome'].map(f => `${PW}/${d}/${f}`))
  .find(f => existsSync(f)) || PW + '/（沒有 Chromium）';
if (!existsSync(SHELL)) {
  console.log('⚠️  跳過瀏覽器 smoke test：找不到 ' + SHELL);
  process.exit(process.env.SMOKE_REQUIRED ? 1 : 0);
}
const fails = [];
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails.push(m); };
const PORT = 8931 + (process.pid % 300);
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '-b', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const chrome = spawn(SHELL, ['--headless', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=0', '--remote-allow-origins=*', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
// 中途丟例外或被砍掉也要把 Chrome 帶走，不然會留孤兒程序
process.on('exit', () => { chrome.kill(); srv.kill(); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
let wsUrl = '';
chrome.stderr.on('data', d => { const m = String(d).match(/ws:\/\/[^\s]+/); if (m && !wsUrl) wsUrl = m[0]; });
for (let i = 0; i < 100 && !wsUrl; i++) await sleep(100);
if (!wsUrl) { console.log('無法啟動 chrome-headless-shell'); srv.kill(); chrome.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl); await new Promise(r => ws.onopen = r);
let id = 0; const waits = new Map(); const logs = [];
/* 本機測試伺服器的 origin（127.0.0.1:89xx）不在 Google OAuth 的允許清單裡，
   GSI 一定會抱怨一句 "The given origin is not allowed for the given client ID"。
   那是測試環境的必然結果、不是站上的 bug（正式站 tonychuangtw.github.io 已登記），
   所以只忽略這一句，其他 console 錯誤照樣要抓。 */
const IGNORE = [/GSI_LOGGER.*origin is not allowed/i];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && waits.has(m.id)) { waits.get(m.id)(m); waits.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    const line = m.params.args.map(a => a.value ?? a.description).join(' ');
    if (!IGNORE.some(re => re.test(line))) logs.push(line);
  }
  if (m.method === 'Runtime.exceptionThrown')
    logs.push('EXCEPTION ' + (m.params.exceptionDetails?.exception?.description || ''));
};
const send = (method, params = {}, sessionId) => new Promise(r => {
  const i = ++id; waits.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId }));
});
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Runtime.enable', {}, sessionId); await send('Page.enable', {}, sessionId);
await send('Emulation.setDeviceMetricsOverride', { width: 430, height: 900, deviceScaleFactor: 2, mobile: true }, sessionId);
const ev = async (e) => {
  const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }, sessionId);
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text);
  return r.result?.result?.value;
};
const go = async (hash) => {
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html${hash || ''}` }, sessionId);
  for (let i = 0; i < 120; i++) { await sleep(100); if (await ev('document.readyState === "complete"')) break; }
  await sleep(350);
};
const hash = async (h) => { await ev(`location.hash='${h}'`); await sleep(320); };
/* 整頁重載（改完 localStorage 要讓 app.js 重讀一次 state 時用） */
const reload = async () => {
  await send('Page.reload', {}, sessionId);
  for (let i = 0; i < 120; i++) { await sleep(100); if (await ev('document.readyState === "complete"')) break; }
  await sleep(350);
};
/* 2026-09-11 起，上次沒做完的卷再進來會先問「接續 or 重來」。測試一律選重來，
   免得前面留下的半成品影響後面的斷言。 */
const BTN = (kw) => `[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('${kw}'))`;
// 中英文都要認：整頁重載後 resumeAsked 會清空，英文模式下也可能跳出這個詢問
// （2026-09-21 踩過：只比對中文字串，英文模式下按不到，後面所有作答斷言一起失敗）
const dismissResume = async () => {
  for (const kw of ['從第 1 題重新開始', 'Start over from question 1']) {
    if (await ev(`!!${BTN(kw)}`)) { await ev(`${BTN(kw)}.click()`); await sleep(300); return; }
  }
};

console.log('\n考古英雄 smoke test');
await go('');

// --- 資料 ---
// 卷數與題數不寫死：直接跟 js/data/exams.js 的實際內容比對（加新考試就不用改測試）
ok(await ev(`window.APP_EXAMS.length === ${IDX.n}`), `索引載入 ${IDX.n} 卷`);
ok(await ev(`window.APP_EXAMS.reduce((a,b)=>a+b.n,0) === ${IDX.q}`), `索引合計 ${IDX.q.toLocaleString('en-US')} 題`);
ok(await ev('window.APP_CATS.length >= 4'), '至少四個考試分類');

// --- 首頁 ---
// hero 2026-09-22 起直接寫在 index.html（#hero，main 外面），首頁才顯示
ok(await ev('!!document.querySelector("#hero") && getComputedStyle(document.querySelector("#herowrap")).display !== "none"'), '首頁有 hero 區塊');
ok(await ev('document.querySelectorAll("#main .card").length >= 6'), '首頁列出考試類別卡片');
// 數字會從 0 跑上來，比對 data-count（最終值）與副標，不比跑到一半的畫面
ok(await ev(`!!document.querySelector('#hero [data-count="${IDX.q}"]') && document.querySelector('#hero .sub').textContent.includes('${IDX.q.toLocaleString('en-US')}')`), 'hero 顯示總題數');
ok(await ev('document.querySelectorAll("#nav a").length === 7'), '導覽列七個項目');  // 09-08 移出「考取心得」、09-11 加入「錯題本」與「模擬考」
ok(await ev(`[...document.querySelectorAll('#nav a')].some(a=>a.getAttribute('href')==='#/mock')`),
   '導覽列有模擬考入口');
ok(await ev(`[...document.querySelectorAll('#nav a')].some(a=>a.getAttribute('href')==='#/wrong')`),
   '導覽列有錯題本入口');
ok(await ev('document.querySelectorAll(".ft a").length >= 5'), '頁尾有連結');

// --- 導覽到考試 → 科目 → 卷 ---
await hash('#/exams');
ok(await ev('document.querySelectorAll("#main .cards").length >= 4'), '題庫總覽列出各分類');
await hash('#/exam/doctor');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 6'), '醫師頁列出六個科目');
ok((await ev('document.getElementById("main").textContent')).includes('第二階段'), '醫師頁含第二階段');
await hash('#/subject/doctor/med3');
ok((await ev('document.querySelector(".pg-h").textContent')).includes('醫學（三）'), '進入醫學（三）科目頁');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 20'), '科目頁列出各年份卷別');

// --- 類科頁列出本站沒收的申論科目（2026-09-24，考社會行政的考生以為漏收）---
await hash('#/track/gao/' + encodeURIComponent('gao1-社會行政'));
await sleep(600);   // essay.js 是進類科頁才載
{
  const t = await ev('document.getElementById("main").textContent');
  ok(t.includes('申論與其他科目') && t.includes('社會學') && await ev('!!document.querySelector("#main a[href*=\'#/essay/\']")'), '類科頁列出申論科目並連到申論題庫（高考社會行政：社會學）');
  ok(t.includes('各類科共用同一份試卷'), '類科頁標出共用試卷的科目（行政法（一般行政組））');
}

// --- 申論題庫（2026-09-24）---
await hash('#/essays');
await sleep(800);
{
  const t = await ev('document.getElementById("main").textContent');
  ok(t.includes('申論題庫') && t.includes('高考三級') && await ev('document.querySelectorAll("#main .panel .it").length >= 10'), '申論題庫頁列出科目');
}
await hash('#/essay/' + encodeURIComponent('gao1-社會學'));
await sleep(800);
{
  const t = await ev('document.getElementById("main").textContent');
  ok(t.includes('社會學') && t.includes('第 1 題') && await ev('!!document.querySelector("#main .es-src[href^=\'https://wwwq.moex.gov.tw/\']")'), '申論科目頁有題目與原卷連結');
  ok(await ev('!!document.querySelector("#main details.es-ref")') && t.includes('非官方答案'), '申論題顯示參考架構（標明非官方答案）');
}

// --- 牙醫師（2026-09-06 新增）---
await hash('#/exam/dentist');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 6'), '牙醫師頁列出六個科目');
ok((await ev('document.getElementById("main").textContent')).includes('第二階段'), '牙醫師頁含第二階段');
await hash('#/subject/dentist/dent5');
ok((await ev('document.querySelector(".pg-h").textContent')).includes('牙醫學（五）'), '進入牙醫學（五）科目頁');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 20'), '牙醫學（五）列出各年份卷別');

// --- 中醫師（2026-09-06 新增）---
await hash('#/exam/cm');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 6'), '中醫師頁列出六個科目');
await hash('#/subject/cm/cmc4');
ok((await ev('document.querySelector(".pg-h").textContent')).includes('中醫臨床醫學（四）'), '進入中醫臨床醫學（四）科目頁');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 20'), '中醫臨床醫學（四）列出各年份卷別');

// --- 藥師（2026-09-06 新增）---
await hash('#/exam/pharm');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 6'), '藥師頁列出六個科目');
await hash('#/subject/pharm/ph1');
ok((await ev('document.querySelector(".pg-h").textContent')).includes('藥學（一）'), '進入藥學（一）科目頁');
ok(await ev('document.querySelectorAll("#main .panel .it").length >= 20'), '藥學（一）列出各年份卷別');

await hash('#/exam/lawyer');
ok(await ev('document.querySelectorAll("#main .panel .it").length === 4'), '律師頁列出四個科目');
const lawPid = await ev(`window.APP_EXAMS.filter(e=>e.exam==='lawyer')[0].id`);
await hash('#/paper/' + lawPid);
await dismissResume();
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
ok(await ev('document.querySelectorAll("#main .opt").length === 4'), '律師卷可以作答');

// --- 整卷測驗 ---
const pid = await ev(`window.APP_EXAMS.filter(e=>e.subj==='med3')[0].id`);
await hash('#/paper/' + pid);
await dismissResume();
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
ok(await ev('document.querySelectorAll("#main .opt").length === 4'), '整卷測驗載入並顯示四個選項');
ok((await ev('document.querySelector("#main .stem").textContent.trim().length')) > 5, '題幹有內容');
await ev(`document.querySelectorAll('#main .opt')[0].click()`); await sleep(250);
ok(await ev('document.querySelectorAll("#main .opt.correct").length === 1'), '作答後標出正解');
ok(await ev('!!localStorage.getItem("kaohero.v1")'), '作答紀錄寫入 localStorage');
await ev(`[...document.querySelectorAll('#main .btn')].find(b=>/下一題|看結果/.test(b.textContent)).click()`);
await sleep(250);
ok((await ev(`document.querySelector('#main .qmeta span').textContent`)).includes('第 2 /'), '可以進到第 2 題');
await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('結束')).click()`);
await sleep(300);
ok(await ev('!!document.querySelector("#main .big")'), '結束後顯示成績');
ok(await ev(`!!document.querySelector('#main .spon-strip')`), '整卷結算頁出現贊助提示');
ok(await ev(`document.querySelector('#main .spon-strip a.btn')?.href === (window.APP_SPONSOR||{}).buymeacoffee`),
   '贊助按鈕指向設定檔裡的連結');
ok(await ev(`document.querySelector('#main .spon-strip a.btn')?.getBoundingClientRect().height >= 44`),
   '贊助按鈕觸控目標 ≥44px');

// --- 做一半離開，再進來要能接續（2026-09-11） ---
// 結算頁的 hash 就是 #/paper/<pid>，再導一次還是看到成績；用「再做一次」重新開卷
await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('再做一次')).click()`);
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
await ev(`document.querySelectorAll('#main .opt')[0].click()`); await sleep(250);
await ev(`[...document.querySelectorAll('#main .btn')].find(b=>/下一題|看結果/.test(b.textContent)).click()`);
await sleep(250);
ok(await ev(`(JSON.parse(localStorage.getItem('kaohero.v1')||'{}').drafts||{})['${pid}']?.i === 1`),
   '離開前作答進度寫進 localStorage');
await hash('#/'); await sleep(200);
ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('接續：'))`),
   '首頁出現接續未完成測驗的按鈕');
// 真的重新載入文件（Page.navigate 只換 hash 不會重載），模擬隔天再打開：quiz 只活在記憶體
await hash('#/paper/' + pid);
await ev('location.reload()');
for (let i = 0; i < 120; i++) { await sleep(100); if (await ev('document.readyState === "complete"')) break; }
await sleep(400);
ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('接續作答'))`),
   '重新開啟後再進同一卷會先問接續或重來');
await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('接續作答')).click()`);
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
ok((await ev(`document.querySelector('#main .qmeta span').textContent`)).includes('第 2 /'),
   '接續後回到上次停下的題號');
await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('結束')).click()`);
await sleep(300);
ok(await ev(`!(JSON.parse(localStorage.getItem('kaohero.v1')||'{}').drafts||{})['${pid}']`),
   '看過成績後未完成紀錄被清掉');

// --- 送分題 ---
const vp = await ev(`(async()=>{ for (const e of window.APP_EXAMS) {
   const t = await fetch('js/data/exam/'+e.id+'.js').then(r=>r.text()).catch(()=>'');
   if (t.indexOf('"void"') >= 0) {
     await new Promise(r=>{const s=document.createElement('script');s.src='js/data/exam/'+e.id+'.js';s.onload=r;s.onerror=r;document.head.appendChild(s);});
     return e.id; } } return '';})()`);
ok(!!vp, '找得到含送分題的卷別：' + vp);
ok(await ev(`window.APP_EXAM_PAPERS['${vp}'].qs.filter(q=>q.void).every(q=>typeof q.a==='number')`),
   '送分題仍保有可作答的結構');

// --- 圖片題 ---
ok(await ev(`window.APP_EXAMS.length>0`), '索引可用');
const figPaper = await ev(`(async()=>{ for (const e of window.APP_EXAMS) {
   if(!window.APP_EXAM_PAPERS[e.id]) continue;
   const p=window.APP_EXAM_PAPERS[e.id]; if(p.qs.some(q=>q.fig)) return e.id; } return '';})()`);
if (figPaper) {
  const src = await ev(`window.APP_EXAM_PAPERS['${figPaper}'].qs.find(q=>q.fig).fig`);
  ok(await ev(`fetch('${src}').then(r=>r.ok).catch(()=>false)`), '圖片題的圖檔存在：' + src);
}

// --- 詳解 ---
await ev(`new Promise(r=>{const s=document.createElement('script');s.src='js/data/exam/doc-115-2-med1.js';s.onload=r;s.onerror=r;document.head.appendChild(s);})`);
const expN = await ev(`window.APP_EXAM_PAPERS['doc-115-2-med1'].qs.filter(q=>q.exp).length`);
ok(expN > 0, `已寫詳解 ${expN} 題`);
ok(await ev(`window.APP_EXAMS.filter(e=>e.exp>0).length > 0`), '索引記錄了各卷的詳解題數');
ok(await ev(`window.APP_EXAMS.every(e=>typeof e.exp==='number' && e.exp<=e.n)`), '詳解題數不超過該卷題數');
ok(await ev(`window.APP_EXAM_PAPERS['doc-115-2-med1'].qs.filter(q=>q.exp).every(q=>q.exp.indexOf('📚')>=0)`),
   '每則詳解都附出處');
await hash('#/paper/doc-115-2-med1');
await dismissResume();
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
await ev(`document.querySelectorAll('#main .opt')[0].click()`); await sleep(250);
ok((await ev(`document.querySelector('#main .fb')?.textContent || ''`)).includes('📚'), '作答後看得到詳解與出處');

// --- 錯題本／統計 ---
await hash('#/wrong');
ok(!!(await ev('document.querySelector(".pg-h")')), '錯題本頁可開啟');
await hash('#/stats');
ok((await ev('document.getElementById("main").textContent')).includes('正確率'), '弱點統計頁可開啟');

// --- 間隔重複複習排程（2026-09-21）---
// 直接操作 localStorage 造出三種狀態：今天到期、未到期、已在第 3 關
{
  const d = (n) => `(function(){var x=new Date();x.setDate(x.getDate()+${n});
    return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2);})()`;
  await ev(`(function(){
    var o = JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
    o.wrong = [
      {pid:'doc-115-2-med1',n:1,box:1,due:${d(-1)}},
      {pid:'doc-115-2-med1',n:5,box:2,due:${d(5)}},
      {pid:'chu-102-1-e001',n:8,box:3,due:${d(0)}}
    ];
    localStorage.setItem('kaohero.v1', JSON.stringify(o));
  })()`);
  await reload();
  await hash('#/wrong');
  const txt = () => ev(`document.getElementById('main').textContent`);
  ok((await txt()).includes('今日複習'), '錯題本顯示今日複習');
  ok((await txt()).includes('今日複習　2'), `到期的兩題才算今日複習（實得：${(await txt()).slice(0, 60)}）`);
  ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('開始今日複習'))`),
     '有「開始今日複習」按鈕');
  ok((await txt()).includes('今天到期'), '科目列標出今天到期幾題');

  // 開始今日複習：只出到期的兩題，且先出還沒答對過的（box 小的）
  await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('開始今日複習')).click()`);
  for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
  ok((await txt()).includes('/ 2 題'), '今日複習只出到期的題');

  // 作答一題後排程要更新（答對往後排、答錯打回第一關、明天再考）
  await ev(`document.querySelectorAll('#main .opt')[0].click()`); await sleep(300);
  const after = await ev(`JSON.parse(localStorage.getItem('kaohero.v1')).wrong.map(w=>w.pid+'#'+w.n+':box'+w.box+':'+w.due).join(' | ')`);
  ok(/box[123]/.test(after), `作答後排程有更新（${after}）`);
  ok(await ev(`JSON.parse(localStorage.getItem('kaohero.v1')).wrong.every(w=>w.due && w.box)`),
     '每一題都帶 box 與 due');

  // 三關畢業：第 3 關的題答對就移出錯題本；答錯則打回第一關、明天再考
  for (const [box, label] of [[3, '第 3 關答對就畢業'], [2, '第 2 關答對只是往後排']]) {
    await ev(`(function(){
      var o = JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
      o.wrong = [{pid:'doc-115-2-med1',n:1,box:${box},due:${d(0)}}];
      localStorage.setItem('kaohero.v1', JSON.stringify(o));
    })()`);
    await reload();
    await hash('#/wrong');
    await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('開始今日複習')).click()`);
    for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
    // 直接點正解（答案索引從題庫拿，不靠猜）
    await ev(`(function(){
      var q = window.APP_EXAM_PAPERS['doc-115-2-med1'].qs.filter(function(x){return x.n===1})[0];
      document.querySelectorAll('#main .opt')[q.a].click();
    })()`);
    await sleep(350);
    const left = await ev(`JSON.parse(localStorage.getItem('kaohero.v1')).wrong.map(w=>w.box).join(',')`);
    ok(box === 3 ? left === '' : left === '3', `${label}（剩下 box：${JSON.stringify(left)}）`);
  }
  {
    // 答錯：打回第一關，到期日是明天
    await ev(`(function(){
      var o = JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
      o.wrong = [{pid:'doc-115-2-med1',n:1,box:3,due:${d(0)}}];
      localStorage.setItem('kaohero.v1', JSON.stringify(o));
    })()`);
    await reload();
    await hash('#/wrong');
    await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('開始今日複習')).click()`);
    for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
    await ev(`(function(){
      var q = window.APP_EXAM_PAPERS['doc-115-2-med1'].qs.filter(function(x){return x.n===1})[0];
      var wrongIdx = q.a === 0 ? 1 : 0;
      document.querySelectorAll('#main .opt')[wrongIdx].click();
    })()`);
    await sleep(350);
    const w = await ev(`JSON.parse(localStorage.getItem('kaohero.v1')).wrong[0]`);
    const tomorrow = await ev(d(1));
    ok(w && w.box === 1 && w.due === tomorrow, `答錯打回第一關、排到明天（${JSON.stringify(w)}）`);
  }

  // 舊資料（只有 s、沒有 box/due）載入時要自動補上排程
  await ev(`(function(){
    var o = JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
    o.wrong = [{pid:'doc-115-2-med1',n:1,s:0},{pid:'doc-115-2-med1',n:5,s:1}];
    localStorage.setItem('kaohero.v1', JSON.stringify(o));
  })()`);
  await reload();
  await hash('#/wrong');
  const mig = await ev(`JSON.parse(localStorage.getItem('kaohero.v1')).wrong.map(w=>w.box+'/'+(w.due||'-')).join(',')`);
  ok(/^1\/\d{4}-\d{2}-\d{2},2\/\d{4}-\d{2}-\d{2}$/.test(mig), `舊資料自動補上 box 與 due（${mig}）`);
  ok((await txt()).includes('今日複習'), '舊資料遷移後今天就可以複習');
}

// --- 付費方案／我的帳戶／付費牆（2026-09-21）---
// 後端在測試環境裡不一定連得到，所以直接餵假的 KHPay 狀態：
// 這裡要驗的是「牆開起來會不會擋對地方」，不是後端有沒有活著。
{
  await hash('#/plans'); await sleep(400);
  const txt = () => ev(`document.getElementById('main').textContent`);
  ok((await txt()).includes('付費方案'), '方案頁可開啟');
  ok((await txt()).includes('永遠免費'), '方案頁講清楚免費層包含什麼');
  await hash('#/account'); await sleep(400);
  ok((await txt()).includes('我的帳戶'), '我的帳戶頁可開啟');

  // 綠界導回來的網址帶 query：路由要照樣認得 #/account
  await ev(`location.hash='#/account?paid=1&order=KHTEST123'`); await sleep(400);
  ok((await txt()).includes('付款確認中') && !(await txt()).includes('已為你開通'), '網址寫 paid=1 但沒登入：只寫確認中，不寫已開通');
  ok((await txt()).includes('KHTEST123'), '完成頁帶出訂單編號');
  await ev(`location.hash='#/account?paid=0'`); await sleep(400);
  ok((await txt()).includes('沒有付款成功'), '付款失敗導回頁顯示未成功');

  // 付費牆關著（預設）：三個入口都不該被擋
  await ev(`(function(){
    var o=JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
    o.wrong=[{pid:'doc-115-2-med1',n:1,box:1,due:'2020-01-01'}];
    localStorage.setItem('kaohero.v1',JSON.stringify(o));
  })()`);
  await reload();
  await hash('#/wrong'); await sleep(200);
  ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('開始今日複習'))`),
     '付費牆關著時今日複習照常');
  await hash('#/export'); await sleep(300);
  ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('列印'))`),
     '付費牆關著時匯出照常');

  // 把牆打開（未購買）：今日複習與匯出要被擋，錯題本其他功能不能受影響
  await ev(`window.KHPay.can=function(){return false};window.KHPay.canAny=function(){return false};`);
  await hash('#/wrong'); await sleep(250);
  ok(await ev(`!!document.querySelector('#main .pay-lock')`), '牆開起來時今日複習被擋');
  ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('複習全部錯題'))`),
     '被擋時「複習全部錯題」仍然可用（那是免費的）');
  ok(await ev(`document.querySelectorAll('#main .panel .it').length > 0`), '被擋時依科目／依考卷清單照畫');
  await hash('#/export'); await sleep(300);
  ok(await ev(`!!document.querySelector('#main .pay-lock')`), '牆開起來時匯出被擋');
  ok(await ev(`![...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('列印'))`),
     '被擋時不會留下可按的匯出鈕');
  ok(await ev(`[...document.querySelectorAll('#main .pay-lock .btn')].some(b=>b.getAttribute('href')==='#/plans')`),
     '擋下來時給得出「看方案」的入口');
  // 登入狀態變了，權益要跟著變、開著的頁要自己重畫（2026-12-15 夜檢）：假後端＋假登入，走真的 pay.js
  await reload();
  await hash('#/wrong'); await sleep(250);
  await ev(`(function(){
    var real=window.fetch, J=function(o){return Promise.resolve(new Response(JSON.stringify(o),{status:200}))};
    window.__in=false;
    window.fetch=function(u,o){u=String(u);
      if(u.indexOf('/pay/plans')>0) return J({paywall:true,live:true,plans:[]});
      if(u.indexOf('/pay/entitlement')>0) return J({paywall:true,items:[{scope:'all',expires_at:Date.now()+9e8}]});
      return real.call(window,u,o)};
    window.KHSync.signedIn=function(){return window.__in?{sub:'s1',email:'t@example.com'}:null};
    window.KHPay.refresh();
  })()`); await sleep(400);
  ok(await ev(`!!document.querySelector('#main .pay-lock')`), '牆打開的消息到了，開著的錯題本自己換成鎖');
  await ev(`window.__in=true;window.dispatchEvent(new CustomEvent('kh-auth'))`); await sleep(400);
  ok(await ev(`window.KHPay.canAny()&&!document.querySelector('#main .pay-lock')`), '登入後抓到權益，鎖自己消失');
  await ev(`window.__in=false;window.dispatchEvent(new CustomEvent('kh-auth'))`); await sleep(400);
  ok(await ev(`!window.KHPay.canAny()&&!!document.querySelector('#main .pay-lock')`), '登出後權益清掉，鎖回來');
  // 付款導回頁：後端說 paid 才寫已開通（2026-12-22 夜檢）
  await ev(`(function(){
    var f=window.fetch, J=function(o){return Promise.resolve(new Response(JSON.stringify(o),{status:200}))};
    window.__st='pending';
    window.fetch=function(u,o){
      if(String(u).indexOf('/pay/orders')>0) return J({orders:[{id:'KHSMOKE1',plan:'all180',scope:'all',amount:1980,status:window.__st,created_at:Date.now()}]});
      return f.call(window,u,o)};
    location.hash='#/account?paid=1&order=KHSMOKE1';
  })()`); await sleep(400);
  ok((await txt()).includes('登入後就會顯示確認結果'), '付款導回、登入狀態還沒到：請他登入');
  await ev(`window.__in=true;window.dispatchEvent(new CustomEvent('kh-auth'))`); await sleep(700);
  ok((await txt()).includes('請勿重複付款') && (await txt()).includes('訂單紀錄') && !(await txt()).includes('已為你開通'), '登入狀態晚到：帳戶頁自己重畫，訂單未付款時只寫確認中');
  await ev(`window.__st='paid'`); await sleep(4000);
  ok((await txt()).includes('已為你開通') && (await txt()).includes('KHSMOKE1') && (await txt()).includes('已付款'), '後端確認付款後，自己換成已開通');
  // 牆開著但沒有正式金鑰：方案頁付款鈕停用
  await ev(`(function(){
    var f=window.fetch;
    window.fetch=function(u,o){
      if(String(u).indexOf('/pay/plans')>0) return Promise.resolve(new Response(JSON.stringify({paywall:true,live:false,plans:[{code:'all180',name:'全站 180 天',days:180,amount:1980}]}),{status:200}));
      return f.call(window,u,o)};
    location.hash='#/plans'; window.KHPay.refresh();
  })()`); await sleep(500);
  ok(await ev(`[...document.querySelectorAll('#main button,#main .btn')].some(b=>b.disabled&&b.textContent.includes('付款功能準備中'))`), '牆開著但測試金鑰：付款鈕停用');
  // 還原
  await reload();
  await ev(`(function(){
    var o=JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
    o.wrong=[]; localStorage.setItem('kaohero.v1',JSON.stringify(o));
  })()`);
  await reload();
}

// --- 錯題匯出（2026-09-21）---
// 塞一份固定的錯題本再進匯出頁：一題純文字（doc-115-2-med1 #1，有詳解）、
// 一題有圖（chu-102-1-e001 #8），涵蓋兩條排版路徑。
// ⚠️ 改 localStorage 之後一定要整頁重載：app.js 的 state 是開頁時讀一次就留在記憶體，
// 換 hash 只是同頁路由，不會重讀 localStorage（2026-09-21 踩過，症狀是匯出頁說「錯題本是空的」）。
await ev(`(function(){
  var o = JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
  o.wrong = [{pid:'doc-115-2-med1',n:1,s:0},{pid:'chu-107-1-e029',n:5,s:1}];
  localStorage.setItem('kaohero.v1', JSON.stringify(o));
})()`);
await reload();
await hash('#/export');
ok((await ev('document.getElementById("main").textContent')).includes('錯題匯出'), '錯題匯出頁可開啟');
ok(await ev(`document.querySelectorAll('#main .px-chip').length >= 2`), '匯出頁列出科目篩選');
ok(await ev(`document.querySelectorAll('#main .px-ck').length === 3`), '匯出頁有三個選項開關');
ok(await ev(`document.querySelector('#main .px-chip').getBoundingClientRect().height >= 44`),
   '科目篩選觸控目標 ≥44px');
ok(await ev(`document.querySelector('#main .px-ck').getBoundingClientRect().height >= 44`),
   '選項開關觸控目標 ≥44px');

const anki = await ev(`new Promise(function(r){ KHExport.ankiText(function(t){ r(t); }); })`);
// 詳解有誤的題匯出要先印警語（2026-12-26 夜檢）
{
  const X = await ev(`new Promise(function(r){ var o=JSON.parse(localStorage.getItem('kaohero.v1')||'{}'); var d=window.APP_NOEXP.dbt, p=Object.keys(d)[0]; r(JSON.stringify([p, d[p][0], window.APP_NOEXP.msg.dbt])); })`).then(JSON.parse);
  const keep = await ev(`localStorage.getItem('kaohero.v1')`);
  await ev(`(function(){var o=JSON.parse(localStorage.getItem('kaohero.v1'));o.wrong=[{pid:${JSON.stringify(X[0])},n:${X[1]},s:0}];localStorage.setItem('kaohero.v1',JSON.stringify(o));})()`);
  await reload(); await hash('#/export'); await sleep(300);
  const t = await ev(`new Promise(function(r){ KHExport.ankiText(function(t){ r(t); }); })`);
  // 2026-12-27 起判定有誤（dbt）的詳解不印，只留正解與警語
  ok(t.includes(X[2]) && !t.includes('✅') && !t.includes('📚'), `判定有誤的題匯出只印警語、不印詳解（${X[0]}#${X[1]}）`);
  await ev(`localStorage.setItem('kaohero.v1', ${JSON.stringify(keep)})`); await reload(); await hash('#/export'); await sleep(300);
}
ok(anki.split('\n')[0] === '#separator:tab', 'Anki 檔第一行是 #separator:tab');
ok(anki.includes('#tags column:3'), 'Anki 檔標明標籤在第 3 欄');
ok(anki.includes('#deck:考英雄::錯題本'), 'Anki 檔指定牌組');
{
  const rows = anki.split('\n').filter(l => l && l[0] !== '#');
  ok(rows.length === 2, `Anki 檔兩題兩列（實得 ${rows.length}）`);
  ok(rows.every(r => r.split('\t').length === 3), 'Anki 每列剛好三欄');
  ok(rows.some(r => r.includes('疑核')), 'Anki 卡片帶題目原文');
  ok(rows.some(r => r.includes('✅')), 'Anki 卡片帶詳解');
  ok(rows.some(r => /<img src="http[^"]+(img\/q\/|img\.kaohero\.com\/q\/)/.test(r)), '圖片題用絕對網址');
  ok(rows.every(r => r.indexOf('民國') > 0), '每張卡都有年度標籤');
}

const phtml = await ev(`new Promise(function(r){ KHExport.printHtml(function(h){ r(h); }); })`);
ok(phtml.includes('px-cover') && phtml.includes('我的錯題本'), '列印版有封面');
ok(phtml.includes('px-key'), '列印版標出正解選項');
ok((phtml.match(/px-item/g) || []).length === 2, '列印版兩題');
ok(/img\/q\/|img\.kaohero\.com\/q\//.test(phtml), '列印版帶題目圖');

// 取消「含正解與詳解」就變成純測驗卷（答案不能印出來）
await ev(`[...document.querySelectorAll('#main .px-ck input')][1].click()`); await sleep(150);
const plain = await ev(`new Promise(function(r){ KHExport.printHtml(function(h){ r(h); }); })`);
ok(!plain.includes('px-key') && !plain.includes('正解：'), '取消詳解後列印版不含答案');
await ev(`[...document.querySelectorAll('#main .px-ck input')][1].click()`); await sleep(150);

// 只匯出「還沒答對過」的題：兩題裡只剩 s=0 那一題
await ev(`[...document.querySelectorAll('#main .px-ck input')][0].click()`); await sleep(150);
const hard = await ev(`new Promise(function(r){ KHExport.ankiText(function(t,items){ r(items.length); }); })`);
ok(hard === 1, `只含還沒答對過的題時剩 1 題（實得 ${hard}）`);
await ev(`[...document.querySelectorAll('#main .px-ck input')][0].click()`); await sleep(150);

// .apkg 走後端；測試環境連不到就要自動退回純文字匯入檔（不能讓使用者按了沒反應）
ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('Anki 牌組'))`),
   '有「下載 Anki 牌組」按鈕');
ok(await ev(`!!document.querySelector('#main .px-link')`), '有純文字匯入檔的備用入口');
{
  // 攔截下載與 fetch：模擬後端 503，檢查退回 .txt
  await ev(`(function(){
    window.__dl = [];
    var real = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function(){ if (this.download) { window.__dl.push(this.download); return; } return real.apply(this, arguments); };
    window.fetch = function(){ return Promise.resolve({ ok:false, status:503, json:function(){ return Promise.resolve({error:'unavailable',reason:'genanki'}); } }); };
  })()`);
  await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('Anki 牌組')).click()`);
  for (let i = 0; i < 60 && !(await ev(`window.__dl.length`)); i++) await sleep(100);
  const dl = await ev(`window.__dl`);
  ok(Array.isArray(dl) && dl.length === 1 && /^kaohero-wrong-\d{8}\.txt$/.test(dl[0]),
     `後端不可用時退回純文字匯入檔（實得 ${JSON.stringify(dl)}）`);
  ok((await ev(`document.querySelector('.toast')?.textContent || ''`)).includes('純文字'),
     '退回時有告知使用者');
  // 後端正常時要下載 .apkg
  await ev(`(function(){
    window.__dl = [];
    window.fetch = function(){ return Promise.resolve({ ok:true, status:200,
      headers:{ get:function(){ return '2'; } },
      blob:function(){ return Promise.resolve(new Blob(['x'],{type:'application/octet-stream'})); } }); };
  })()`);
  await ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.includes('Anki 牌組')).click()`);
  for (let i = 0; i < 60 && !(await ev(`window.__dl.length`)); i++) await sleep(100);
  const dl2 = await ev(`window.__dl`);
  ok(Array.isArray(dl2) && dl2.length === 1 && /^kaohero-wrong-\d{8}\.apkg$/.test(dl2[0]),
     `後端正常時下載 .apkg（實得 ${JSON.stringify(dl2)}）`);
}
await reload();
await hash('#/wrong');
ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.getAttribute('href')==='#/export')`),
   '錯題本有匯出入口');
await ev(`(function(){
  var o = JSON.parse(localStorage.getItem('kaohero.v1')||'{}');
  o.wrong = []; localStorage.setItem('kaohero.v1', JSON.stringify(o));
})()`);
await reload();

// --- 內容頁 ---
for (const [h, kw] of [['#/guide', '準備方式'], ['#/stories', '考取心得'],
                       ['#/sponsor', '贊助'], ['#/support', '客服'], ['#/about', '版本紀錄']]) {
  await hash(h);
  ok((await ev('document.getElementById("main").textContent')).includes(kw), h + ' 內容頁可開啟');
}
await hash('#/no-such-page');
ok((await ev('document.getElementById("main").textContent')).includes('找不到'), '未知網址顯示找不到頁面');

// --- 顯示設定：字級／配色／語言 ---
await hash('#/');
ok(await ev('!!document.getElementById("gear")'), '頁首有顯示設定按鈕');
await ev(`document.getElementById('gear').click()`); await sleep(200);
ok(await ev(`document.getElementById('prefs').classList.contains('open')`), '設定面板可展開');
ok(await ev(`document.querySelectorAll('#prefs .chips').length === 3`), '面板有字級／配色／語言三組');

// 字級
const base = await ev(`parseFloat(getComputedStyle(document.body).fontSize)`);
await ev(`[...document.querySelectorAll('#prefs .chips')][0].lastChild.click()`); await sleep(200);
const big = await ev(`parseFloat(getComputedStyle(document.body).fontSize)`);
ok(big > base + 1, `字級可放大（${base}px → ${big}px）`);
ok(await ev(`document.documentElement.getAttribute('data-fs') === 'xl'`), '字級設定寫進 data-fs');

// 配色
await ev(`[...document.querySelectorAll('#prefs .chips')][1].children[2].click()`); await sleep(200);
ok(await ev(`document.documentElement.getAttribute('data-theme') === 'dark'`), '可切換到深色');
const darkBg = await ev(`getComputedStyle(document.body).backgroundColor`);
await ev(`[...document.querySelectorAll('#prefs .chips')][1].children[3].click()`); await sleep(200);
ok(await ev(`getComputedStyle(document.body).backgroundColor !== '${darkBg}'`), '護眼米配色與深色不同');

// 語言
await ev(`[...document.querySelectorAll('#prefs .chips')][2].lastChild.click()`); await sleep(300);
ok(await ev(`document.documentElement.lang === 'en'`), '切英文後 html lang=en');
ok((await ev(`document.getElementById('nav').textContent`)).includes('Question banks'), '導覽列變成英文');
ok((await ev(`document.getElementById('main').textContent`)).includes('Others give you a letter'), '首頁文案變成英文');
ok((await ev(`document.querySelector('.ft').textContent`)).includes('About Kaohero'), '頁尾也變成英文');
// 題目內容不翻譯
await hash('#/paper/doc-115-2-med1');
await dismissResume();
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
ok(/[\u4e00-\u9fff]/.test(await ev(`document.querySelector('#main .stem').textContent`)), '英文模式下題幹仍是中文原文');
ok((await ev(`document.getElementById('main').textContent`)).includes('Q 1 /'), '英文模式的題號是英文格式');
// 設定會存起來
ok(await ev(`JSON.parse(localStorage.getItem('kaohero.prefs')).lang === 'en'`), '設定寫入 localStorage');
await go('');
ok(await ev(`document.documentElement.lang === 'en' && document.documentElement.getAttribute('data-fs') === 'xl'`),
   '重新載入後設定保留');
// 切回中文，免得影響後續
await ev(`document.getElementById('gear').click()`); await sleep(150);
await ev(`[...document.querySelectorAll('#prefs .chips')][2].firstChild.click()`); await sleep(250);
ok((await ev(`document.getElementById('nav').textContent`)).includes('考試題庫'), '可以切回中文');


// ---- 登入／同步／回報／後台（2026-09-08）----
await go('');
ok(await ev(`!!document.querySelector('.hd-in .sync-ui')`), '頁首有同步元件掛載點');
ok(await ev(`!!document.querySelector('.sync-login')`), '未登入時顯示登入鈕');
ok(await ev(`document.querySelector('.sync-login').getBoundingClientRect().height >= 40`),
   '登入鈕觸控目標 ≥40px');
// 同步用的 key 一律不可用 kaohero. 開頭，否則會被整包推上雲端
ok(await ev(`['khsync.token','khsync.sess','khsync.owner','khsync.ts']
     .every(k => k.indexOf('kaohero.') !== 0)`), '同步自身的 key 不在同步範圍內');
ok(await ev(`window.KH_CONFIG && !!window.KH_CONFIG.API_BASE && window.KH_CONFIG.APP === 'kaohero'`),
   'API 位址集中在 js/config.js');

// 答完一題之後有「回報這題」，點下去會開對話框
await hash('#/paper/doc-115-2-med1');
await dismissResume();
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
await ev(`document.querySelector('#main .opt').click()`); await sleep(200);
ok(await ev(`!!document.querySelector('.rp-link')`), '答題後出現回報入口');
await ev(`document.querySelector('.rp-link').click()`); await sleep(200);
ok(await ev(`!!document.querySelector('.rp-box')`), '回報對話框可開啟');
ok((await ev(`document.querySelector('.rp-sub').textContent`)).includes('doc-115-2-med1'),
   '回報對話框帶著卷代碼');
ok(await ev(`document.querySelectorAll('.rp-kind').length === 4`), '回報有四種類型可選');
// 沒寫內容不可送出
await ev(`document.querySelector('.rp-go').click()`); await sleep(150);
ok((await ev(`document.querySelector('.rp-msg').textContent`)).length > 0, '空白回報會被擋下');
await ev(`document.querySelector('.rp-box .rp-btn').click()`); await sleep(150);
ok(await ev(`!document.querySelector('.rp-box')`), '回報對話框可關閉');

// 後台未登入時只給提示，不會炸掉
await hash('#/admin'); await sleep(250);
ok((await ev(`document.getElementById('main').textContent`)).includes('站務後台'), '#/admin 可開啟');
ok((await ev(`document.getElementById('main').textContent`)).includes('登入'), '未登入的後台顯示登入提示');

// ---- 手機版面：不可橫向溢出（Tony 2026-09-08「手機也都要可以順順看」，之後要上架 App）----
// 這個瀏覽器全程跑在 430×900 的手機模擬下；這裡再壓到 360px（常見 Android 寬度）掃一遍。
await send('Emulation.setDeviceMetricsOverride',
  { width: 360, height: 780, deviceScaleFactor: 2, mobile: true }, sessionId);
for (const [h, name] of [['#/', '首頁'], ['#/exams', '題庫總覽'], ['#/wrong', '錯題本'],
                         ['#/export', '錯題匯出'], ['#/plans', '付費方案'], ['#/account', '我的帳戶'],
                         ['#/stats', '弱點統計'], ['#/about', '使用說明'], ['#/admin', '站務後台']]) {
  await hash(h); await sleep(120);
  const over = await ev(`document.documentElement.scrollWidth - window.innerWidth`);
  ok(over <= 1, `360px 寬時 ${name} 不橫向溢出（多出 ${over}px）`);
}
// 作答畫面與回報對話框也要塞得下
await hash('#/paper/doc-115-2-med1');
await dismissResume();
for (let i = 0; i < 60 && !(await ev('!!document.querySelector("#main .opt")')); i++) await sleep(100);
ok(await ev(`document.documentElement.scrollWidth - window.innerWidth <= 1`), '360px 寬時作答畫面不橫向溢出');
ok(await ev(`document.querySelector('#main .opt').getBoundingClientRect().height >= 44`),
   '選項按鈕觸控目標 ≥44px');
await ev(`document.querySelector('#main .opt').click()`); await sleep(200);
await ev(`document.querySelector('.rp-link').click()`); await sleep(200);
ok(await ev(`document.querySelector('.rp-box').getBoundingClientRect().width <= window.innerWidth`),
   '回報對話框不超出畫面寬度');
ok(await ev(`document.querySelector('.rp-go').getBoundingClientRect().height >= 44`),
   '回報送出鈕觸控目標 ≥44px');
await ev(`document.querySelector('.rp-box .rp-btn').click()`); await sleep(120);
await send('Emulation.setDeviceMetricsOverride',
  { width: 430, height: 900, deviceScaleFactor: 2, mobile: true }, sessionId);

// ---- 站內對話框（2026-09-08 Tony：原生 confirm 框「太難看」）----
// --- 模擬考（2026-09-11）---
await go('#/mock');
ok(await ev(`document.querySelectorAll('#main .mk-sel').length === 3`), '模擬考設定頁有三層範圍選單');
ok((await ev(`document.querySelector('#main').textContent`)).includes('正式規格'), '顯示該科的正式題數與時間');
ok(await ev(`document.querySelectorAll('#main .chips')[0].children.length === 3`), '模考有全真／半卷／20 題三種規格');
/* 基準線不占名額（2026-09-11 Tony：「不含那兩個標準線要 50 人」；09-20 起只剩一條）。 */
ok(await ev(`document.querySelectorAll('#main .bd-row').length === 51`), '模考設定頁就看得到英雄榜');
ok(await ev(`document.querySelectorAll('#main .bd-row.mark').length === 1`), '榜上只有一條及格基準線');
ok(await ev(`document.querySelectorAll('#main .bd-row:not(.mark)').length === 50`),
   '扣掉基準線後榜上剛好 50 人');
ok((await ev(`[...document.querySelectorAll('#main .sec-h, #main h2, #main h3')]
   .map(x=>x.textContent).join(' | ')`)).includes('前 50 名英雄榜'),
   '榜單標題寫明是前 50 名');
/* 種子名次的三條規則（2026-09-20 Tony：「加入規則讓它定時會跳動」）：
   同一期內完全固定、跨期分數會動但人大致還是那批、真人越多種子越少。 */
const boardNow = async () => await ev(
  `[...document.querySelectorAll('#main .bd-row:not(.mark)')]
     .map(x=>x.querySelector('.bd-nk').textContent+':'+x.querySelector('.bd-sc').textContent).join('|')`);
const seedTop = await ev(`document.querySelector('#main .bd-row .bd-nk').textContent`);
const epoch0 = await boardNow();
await ev(`location.reload()`);
for (let i = 0; i < 120; i++) { await sleep(100); if (await ev('document.readyState === "complete"')) break; }
await sleep(500);
ok((await ev(`document.querySelector('#main .bd-row .bd-nk').textContent`)) === seedTop,
   '榜單內容穩定，重新載入不會換一批人');
ok((await boardNow()) === epoch0, '同一期內榜單完全固定');
const atEpoch = async (d) => {
  await ev(`localStorage.setItem('kaohero.boardEpoch', String(Math.floor(Date.now()/(24*3600*1000)) + ${d}))`);
  await ev(`location.reload()`);
  for (let i = 0; i < 120; i++) { await sleep(100); if (await ev('document.readyState === "complete"')) break; }
  await sleep(400);
  return await boardNow();
};
const epoch1 = await atEpoch(1);
ok(epoch1 !== epoch0, '換一期之後榜單會跳動');
const names = x => new Set(x.split('|').map(y => y.split(':')[0]));
const keep = [...names(epoch0)].filter(n => names(epoch1).has(n)).length;
ok(keep >= 40, '跨一期時大部分還是同一批人（留下 ' + keep + ' / 50）');
const far = await atEpoch(120);
ok([...names(epoch0)].filter(n => names(far).has(n)).length < 50, '隔很久之後名單會換血');
await ev(`localStorage.removeItem('kaohero.boardEpoch')`);
await ev(`location.reload()`);
for (let i = 0; i < 120; i++) { await sleep(100); if (await ev('document.readyState === "complete"')) break; }
await sleep(400);
await ev(`${BTN('開始模擬考')}.click()`);
for (let i = 0; i < 120 && !(await ev('!!document.querySelector("#main .mk-clock")')); i++) await sleep(100);
ok(await ev(`!!document.querySelector('#main .mk-clock')`), '模擬考開始後出現倒數計時');
const mkTotal = await ev(`document.querySelectorAll('#main .mk-n').length`);
ok(mkTotal > 10, '模擬考產生答題卡（' + mkTotal + ' 題）');
await ev(`document.querySelectorAll('#main .opt')[0].click()`); await sleep(250);
ok(await ev(`!document.querySelector('#main .fb')`), '作答中不揭曉答案');
ok(await ev(`document.querySelectorAll('#main .opt.correct, #main .opt.wrong').length === 0`),
   '作答中不標出對錯');
ok(await ev(`!!document.querySelector('#main .opt.picked')`), '選過的選項有標記');
ok(await ev(`!document.querySelector('#main .opt[disabled]')`), '模擬考可以改答案');
ok(await ev(`document.querySelectorAll('#main .mk-n.ok').length === 1`), '答題卡標出已作答的題');
await ev(`${BTN('🚩 標記待檢查')}.click()`); await sleep(200);
ok(await ev(`document.querySelectorAll('#main .mk-n.fl').length === 1`), '可以標記待檢查');
ok(await ev(`document.querySelector('#main .mk-n').getBoundingClientRect().height >= 44`),
   '答題卡按鈕觸控目標 ≥44px');
await ev(`${BTN('交卷')}.click()`); await sleep(300);
ok(await ev(`!!document.querySelector('.dlg-back .dlg')`), '有未作答時交卷會先確認');
await ev(`document.querySelector('.dlg-ok').click()`); await sleep(400);
ok((await ev(`document.querySelector('#main .big')?.textContent || ''`)).includes('分'), '交卷後顯示分數');
ok((await ev(`document.querySelector('#main').textContent`)).includes('及格標準'), '成績與及格標準對照');
ok(await ev(`(JSON.parse(localStorage.getItem('kaohero.v1')||'{}').mocks||[]).length === 1`),
   '模擬考成績寫入紀錄');
ok(await ev(`!document.querySelector('#main .mk-clock')`), '交卷後倒數停止');
// --- 交卷後才登入：成績補送一次、英雄榜重畫（2026-12-26 夜檢）---
{
  const need = () => ev(`document.querySelector('#main').textContent.includes('要讓自己的成績上榜')`);
  ok(await need(), '沒登入的成績頁提示登入才上榜');
  await ev(`(()=>{window.__o={X:XMLHttpRequest,K:window.KHSync};window.__q=[];
    window.XMLHttpRequest=function(){this.setRequestHeader=()=>{};this.open=(m,u)=>{this.k=m+' '+u.replace(/^.*\\/api\\/kgh/,'').split('?')[0]};
      this.send=()=>{window.__q.push(this.k);setTimeout(()=>{this.status=200;this.responseText=this.k.includes('/board')?'{"rows":[{"nick":"真人甲","score":100}]}':'{}';this.onload&&this.onload()},10)}};
    window.KHSync={signedIn:()=>({email:'x@y.z'}),token:()=>'t'};
    for(let i=0;i<2;i++)window.dispatchEvent(new CustomEvent('kh-auth',{detail:{email:'x@y.z'}}));
    window.__early=window.__q.includes('POST /score');
    for(let i=0;i<2;i++)window.dispatchEvent(new CustomEvent('kh-synced'))})()`);
  await sleep(500);
  ok(!(await need()), '登入後成績頁重畫，不再叫人登入');
  ok(await ev(`window.__early === false`), '同步合併完之前不送成績');
  ok(await ev(`window.__q.filter(x=>x==='POST /score').length === 1`), '交卷後才登入，成績補送剛好一次：' + await ev(`window.__q.join(',')`));
  ok(await ev(`document.querySelector('#main .bd-list').textContent.includes('真人甲')`), '登入後英雄榜換成後端的榜');
  await ev(`(()=>{window.XMLHttpRequest=window.__o.X;window.KHSync=window.__o.K;window.dispatchEvent(new CustomEvent('kh-auth',{detail:null}))})()`);
  await sleep(200); ok(await need(), '登出後成績頁也跟著變回未登入');
}

// --- 模考後的弱點診斷與補弱題單（2026-09-21）---
ok((await ev(`document.querySelector('#main').textContent`)).includes('弱點診斷'), '結算頁有弱點診斷');
ok(await ev(`document.querySelectorAll('#main .dg-p').length === 3`), '診斷有前半段／後半段／未作答三格');
ok((await ev(`document.querySelector('#main .dg-fine')?.textContent || ''`)).includes('自動歸類'),
   '有講清楚主題是自動歸類的');
{
  // 這份模考只答了 1 題（其餘未作答＝算錯），所以一定有弱主題可以列
  const rows = await ev(`document.querySelectorAll('#main .dg-row').length`);
  ok(rows >= 1 && rows <= 6, `診斷列出 1~6 個弱主題（實得 ${rows}）`);
  ok(await ev(`[...document.querySelectorAll('#main .dg-row .dg-n')].every(x=>/錯 \\d+ \\/ \\d+/.test(x.textContent))`),
     '每個主題都標出錯幾題／共幾題');
  ok(await ev(`[...document.querySelectorAll('#main .btn')].some(b=>b.textContent.includes('練同主題的其他題'))`),
     '有補弱題單按鈕');
  // 主題歸類本身（KHDiag.topicOf）：兩種章節寫法與純書名都要處理對
  const t1 = await ev(`KHDiag.topicOf({exp:'✅ x\\n📚 出處：Snell《Clinical Neuroanatomy》第 8 版，第 11 章 Cranial Nerve Nuclei；Moore。'})`);
  ok(t1 === 'Cranial Nerve Nuclei', `章在名字前：${t1}`);
  const t2 = await ev(`KHDiag.topicOf({exp:'📚 出處：Snell《Clinical Neuroanatomy》第 8 版，視丘章；Kandel 第 6 版。'})`);
  ok(t2 === '視丘', `章在名字後：${t2}`);
  const t3 = await ev(`KHDiag.topicOf({exp:"📚 出處：Moore's Clinically Oriented Anatomy, 8th ed., Ch.8 Head（Nasal cavity）。"})`);
  ok(t3 === 'Head', `英文 Ch.N：${t3}`);
  const t4 = await ev(`KHDiag.topicOf({exp:'📚 出處：成語辨正（嘆為觀止、剛愎自用、斷章取義）'})`);
  ok(t4 === '成語辨正', `括號裡的「斷章取義」不會被當成章節：${t4}`);
  const t5 = await ev(`KHDiag.topicOf({exp:'📚 出處：Guyton & Hall《Textbook of Medical Physiology》第 14 版。'})`);
  ok(t5 === null, `只有書名就不當主題：${t5}`);
  const t6 = await ev(`KHDiag.topicOf({exp:'✅ 沒有出處行'})`);
  ok(t6 === null, '沒有出處行就不歸類');
  const t7 = await ev(`KHDiag.topicOf({exp:'📚 出處：餐旅英語會話：餐廳點餐與沙拉醬料'})`);
  ok(t7 === '餐旅英語會話', `外語科「大類：細目」取大類：${t7}`);
  const t8 = await ev(`KHDiag.topicOf({exp:'📚 出處：日語文法／N3文法「〜てばかりいる」'})`);
  ok(t8 === '日語文法', `外語科「大類／細目」取大類：${t8}`);
  const t9 = await ev(`KHDiag.topicOf({exp:'📚 出處：行政訴訟法第 6 條、第 2 條'})`);
  ok(t9 === '行政訴訟法', `法規題聚合到法規名稱：${t9}`);
}
ok(await ev(`document.querySelectorAll('#main .bd-row:not(.mark)').length >= 50`), '結算頁的英雄榜有 50 人');
ok(await ev(`document.querySelectorAll('#main .bd-row.mark').length === 1`), '榜上有一條基準線且另外標色');
ok(await ev(`!!document.querySelector('#main .bd-row.me')`), '自己的成績有出現在榜上');
ok(await ev(`[...document.querySelectorAll('#main .bd-row:not(.me) .bd-sc')].map(x=>parseInt(x.textContent)).every((v,i,a)=>i===0||a[i-1]>=v)`),
   '榜單依分數由高到低排序');
ok(await ev(`[...document.querySelectorAll('#main .chips')].some(c=>c.textContent.includes('只看好友'))`),
   '榜單有全站／只看好友兩種範圍');
ok((await ev(`document.querySelector('#main').textContent`)).includes('請先登入'),
   '未登入時榜單提示要登入才能上榜');
await hash('#/friends'); await sleep(300);
ok((await ev(`document.querySelector('#main').textContent`)).includes('好友碼'), '好友頁可開啟');
ok((await ev(`document.querySelector('#main').textContent`)).includes('請先登入'),
   '未登入的好友頁提示要登入');

/* 2026-09-11 回歸：sync.js 排在 app.js 之後，第一次 render 時 window.KHSync 還不存在，
   好友頁一律畫成「請先登入」。修法是收到 kh-auth 再重畫一次，這裡驗那條路走得通。 */
await ev(`window.KHSync = { signedIn: function () { return { email: 'x@y.z' }; },
  token: function () { return 'sess.e30.sig'; }, apiBase: 'http://127.0.0.1:1' };
  window.dispatchEvent(new CustomEvent('kh-auth', { detail: { email: 'x@y.z' } }));`);
await sleep(300);
ok(!(await ev(`document.querySelector('#main').textContent`)).includes('請先登入'),
   'sync.js 晚載入時，收到 kh-auth 會把好友頁重畫成已登入');
ok(await ev(`(JSON.parse(localStorage.getItem('kaohero.v1')||'{}').wrong||[]).length < 5`),
   '未作答的題不會被塞進錯題本');

await go('');
ok(await ev(`!!window.KHDialog && typeof KHDialog.confirm === 'function'`), 'KHDialog 已載入');
// window.alert 已換成站內 toast，不會再跳系統框
ok(await ev(`window.alert.toString().indexOf('toast') > 0`), 'alert 已換成站內浮出提示');
// void：Runtime.evaluate 帶 awaitPromise，直接丟 Promise 進去會等到有人按鈕才回，測試會卡死
await ev(`void window.KHDialog.confirm('測試訊息')`); await sleep(220);
ok(await ev(`!!document.querySelector('.dlg-back .dlg')`), '確認框可開啟');
ok((await ev(`document.querySelector('.dlg-msg').textContent`)) === '測試訊息', '確認框顯示訊息');
ok(await ev(`document.querySelectorAll('.dlg-btns .dlg-btn').length === 2`), '確認框有取消與確定');
ok(await ev(`document.querySelector('.dlg-ok').getBoundingClientRect().height >= 44`),
   '對話框按鈕觸控目標 ≥44px');
ok(await ev(`document.querySelector('.dlg').getBoundingClientRect().width <= window.innerWidth`),
   '對話框不超出畫面寬度');
await ev(`document.querySelector('.dlg-btns .dlg-btn').click()`); await sleep(300);
ok(await ev(`!document.querySelector('.dlg-back')`), '確認框可關閉');
// 單鍵告知框只有一顆按鈕
await ev(`void window.KHDialog.info('只有一顆鈕')`); await sleep(220);
ok(await ev(`document.querySelectorAll('.dlg-btns .dlg-btn').length === 1`), '告知框只有一顆按鈕');
await ev(`document.querySelector('.dlg-ok').click()`); await sleep(300);

/* 輸入框的彈窗要看得到輸入的地方（2026-09-11 Tony 回報暱稱框被手機鍵盤蓋住）。
   headless 叫不出真鍵盤，這裡驗兩件事：輸入框整個落在可視範圍內，
   以及彈窗會跟著 visualViewport 調整位置（bottom 有被程式接手）。 */
await ev(`void window.KHDialog.prompt('輸入暱稱', { value: '' })`); await sleep(260);
ok(await ev(`!!document.querySelector('.dlg-input')`), '輸入框彈窗有輸入欄位');
ok(await ev(`(function(){var r=document.querySelector('.dlg-input').getBoundingClientRect();
   return r.top >= 0 && r.bottom <= window.innerHeight && r.height > 0})()`),
   '暱稱輸入欄完整落在畫面內');
ok(await ev(`(function(){var vv=window.visualViewport; if(!vv) return true;
   var kb=Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop));
   var bk=document.querySelector('.dlg-back');
   return kb ? bk.style.bottom === kb+'px' : bk.style.bottom === ''})()`),
   '彈窗位置跟著可視視窗（鍵盤）調整');
await ev(`document.querySelector('.dlg-btns .dlg-btn').click()`); await sleep(300);

/* 手機標題列：右側控制項要貼齊右邊界（2026-09-11 Tony 回報「最上面標題那邊好像偏左了」）。
   nav 在手機是 display:none，靠它的 margin-left:auto 撐空白會失效，整排會擠在左邊。 */
await send('Emulation.setDeviceMetricsOverride',
  { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, sessionId);
await sleep(260);
ok(await ev(`(function(){
   var kids=[...document.querySelector('.hd-in').children].filter(function(e){
     return getComputedStyle(e).display !== 'none' });
   var last=kids[kids.length-1].getBoundingClientRect().right;
   var box=document.querySelector('.hd-in').getBoundingClientRect();
   var pad=parseFloat(getComputedStyle(document.querySelector('.hd-in')).paddingRight);
   return Math.abs(last - (box.right - pad)) <= 1})()`),
   '手機標題列右側控制項貼齊右邊界');
await send('Emulation.setDeviceMetricsOverride',
  { width: 430, height: 900, deviceScaleFactor: 2, mobile: true }, sessionId);
await sleep(200);

// --- 本週排名賽（2026-09-23）---
// 沒登入也能考，只是成績不會上傳；這裡驗的是「固定題組抽得出來、而且真的固定」。
await send('Emulation.clearDeviceMetricsOverride', {}, sessionId);
{
  await hash('#/mock'); await sleep(500);
  const txt = () => ev(`document.getElementById('main').textContent`);
  ok((await txt()).includes('本週排名賽'), '模擬考頁有排名賽入口');
  const sid = await ev(`window.KHRank ? 'yes' : 'no'`);
  ok(sid === 'yes', 'rank.js 有載進來');
  // 直接用 KHRank.pick 驗題組固定（走 UI 要等抽題與計時器，太慢也太脆）
  const same = await ev(`(async()=>{
    const A={EXAMS:window.APP_EXAMS,papers:{},loadMany:(ids,cb)=>{
      let left=ids.length; if(!left) return cb();
      ids.forEach(id=>{const s=document.createElement('script');s.src='js/data/exam/'+id+'.js';
        s.onload=s.onerror=()=>{A.papers[id]=window.APP_EXAM_PAPERS&&window.APP_EXAM_PAPERS[id];
          if(!--left)cb();};document.head.appendChild(s);});}};
    const sid=window.APP_EXAMS[0].subj;
    const sig=l=>l.map(x=>x.pid+'#'+x.q.n).join(',');
    const a=await new Promise(r=>window.KHRank.pick(A,sid,'quick',20,(e,u)=>r(u)));
    const b=await new Promise(r=>window.KHRank.pick(A,sid,'quick',20,(e,u)=>r(u)));
    return a&&b&&sig(a)===sig(b)&&a.length===20;
  })()`);
  ok(same === true, '同一週同一科抽兩次，題組完全一樣');

  // 成績單上的排名區塊：登入後才畫得出來，這裡餵假資料驗版面不會壞
  const rk = await ev(`(()=>{
    const main=document.getElementById('main');
    const stub={T:x=>x,btn:()=>document.createElement('button'),
      sectionHead:t=>{const d=document.createElement('div');d.className='sec-h';
        const h=document.createElement('h2');h.textContent=t;d.appendChild(h);return d;},
      signedIn:()=>true};
    window.KHRank.render(main,stub,{setid:'2026W39',data:{
      n:42,mean:63,best:95,hist:[0,1,2,4,8,10,7,5,3,2],
      my:{score:78,total:80,secs:1200,rank:9,percentile:81},
      top:[{nick:'甲',score:95,me:false},{nick:'我',score:78,me:true}]}});
    const t=main.textContent;
    return [t.includes('贏過 81%'), t.includes('42'), main.querySelectorAll('.rk-bar').length,
            main.querySelectorAll('.rk-bar.me').length].join('|');
  })()`);
  ok(rk === 'true|true|10|1', `排名區塊畫得出來，分布 10 格、自己那格標色（實得 ${rk}）`);
}

// --- 承上題：單獨抽出來時要附前面的題目（js/prev.js，2026-12-07）---
{
  await ev(`(()=>{const k='kaohero.v1',s=JSON.parse(localStorage.getItem(k)||'{}');
    s.wrong=[{pid:'den-107-1-dent4',n:56,s:0,box:1,due:0}];localStorage.setItem(k,JSON.stringify(s))})()`);
  await go('#/wrong'); await reload();
  await ev(`[...document.querySelectorAll('#main button,#main .btn')].find(b=>/複習|練|Review/.test(b.textContent)).click()`);
  for (let i = 0; i < 30 && !(await ev(`!!document.querySelector('.prevq')`)); i++) await sleep(100);
  ok(await ev(`(()=>{const d=document.querySelector('.prevq');return !!d&&d.open&&d.textContent.includes('15歲女學生')&&!!d.querySelector('img')})()`),
    '錯題複習的「承上題」有附前一題的題目與圖');
  // 頁首不能折行、不能溢出（2026-12-07：寬 951 時導覽被擠成「首／頁」）
  for (const [lang, fs] of [['zh', 'm'], ['en', 'm'], ['zh', 'xl']]) {
    await ev(`(()=>{const k='kaohero.prefs',s=JSON.parse(localStorage.getItem(k)||'{}');s.lang='${lang}';s.fs='${fs}';localStorage.setItem(k,JSON.stringify(s))})()`);
    await go('#/exams'); await reload();
    for (const w of [382, 594, 820, 951, 1080, 1200]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: 700, deviceScaleFactor: 1, mobile: false }, sessionId);
      await sleep(300);
      const r = await ev(`(()=>{const b=document.querySelector('.hd-in');return [b.offsetHeight,b.scrollWidth-b.clientWidth,document.documentElement.lang,getComputedStyle(document.getElementById('nav')).display].join()})()`);
      ok(+r.split(',')[0] <= 70 && +r.split(',')[1] <= 0, `頁首 ${lang} 字級 ${fs} 寬 ${w} 沒折行也沒溢出（高,溢出,語言,導覽＝${r}）`);
    }
  }
  await ev(`(()=>{const k='kaohero.prefs',s=JSON.parse(localStorage.getItem(k)||'{}');s.lang='zh';s.fs='m';localStorage.setItem(k,JSON.stringify(s))})()`);
  await go('#/wrong'); await reload();
  await ev(`[...document.querySelectorAll('#main button,#main .btn')].find(b=>/複習|練|Review/.test(b.textContent)).click()`);
  await sleep(1200);
  for (const [w, h] of [[382, 800], [594, 368], [951, 620]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }, sessionId);
    await sleep(400);
    ok(await ev('document.documentElement.scrollWidth <= document.documentElement.clientWidth'), `前題框在寬 ${w} 沒有橫向溢出`);
    if (process.env.SHOT) {
      const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }, sessionId);
      writeFileSync(`${process.env.SHOT}/prev-${w}.png`, Buffer.from(r.result.data, 'base64'));
    }
  }
}

// --- 多答案給分的題：詳解後面要講明另一個選項也給分（2026-12-07）---
{
  await ev(`(()=>{const k='kaohero.v1',s=JSON.parse(localStorage.getItem(k)||'{}');
    s.wrong=[{pid:'pha-112-1-ph6',n:1,s:0,box:1,due:0}];localStorage.setItem(k,JSON.stringify(s))})()`);
  await go('#/wrong'); await reload();
  await ev(`[...document.querySelectorAll('#main button,#main .btn')].find(b=>/複習|練|Review/.test(b.textContent)).click()`);
  for (let i = 0; i < 30 && !(await ev(`!!document.querySelector('.opt')`)); i++) await sleep(100);
  await ev(`document.querySelectorAll('.opt')[2].click()`);
  await sleep(500);
  ok(await ev(`(document.querySelector('.fb-exp')||{textContent:''}).textContent.includes('以 A 為正解來說明；考選部公告選 C 也給分')`),
    '多答案題的詳解有講明另一個選項也給分');
  if (process.env.SHOT) {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }, sessionId);
    writeFileSync(`${process.env.SHOT}/alt.png`, Buffer.from(r.result.data, 'base64'));
  }
}

// --- 沒有詳解的題要講原因；申論題可以回報（2026-12-08）---
const shot = async (name) => {
  if (!process.env.SHOT) return;
  const r = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
  writeFileSync(`${process.env.SHOT}/${name}.png`, Buffer.from(r.result.data, 'base64'));
};
{
  const N = {}; new Function('window', readFileSync(resolve(ROOT, 'js/data/noexp.js'), 'utf8'))(N);
  for (const [k, want] of [['dispute', '有爭議或依據不足'], ['damaged', '不清楚或不完整']]) {
    const hit = Object.entries(N.APP_NOEXP[k])[0];
    if (!hit) continue;
    await ev(`(()=>{const k='kaohero.v1',s=JSON.parse(localStorage.getItem(k)||'{}');
      s.wrong=[{pid:'${hit[0]}',n:${hit[1][0]},s:0,box:1,due:0}];localStorage.setItem(k,JSON.stringify(s))})()`);
    await go('#/wrong'); await reload();
    await ev(`[...document.querySelectorAll('#main button,#main .btn')].find(b=>/複習|練|Review/.test(b.textContent)).click()`);
    for (let i = 0; i < 30 && !(await ev(`!!document.querySelector('.opt')`)); i++) await sleep(100);
    await ev(`document.querySelectorAll('.opt')[0].click()`);
    await sleep(700);
    const t = await ev(`document.querySelector('#main').textContent`);
    ok(t.includes(want) && !t.includes('會分批補上'), `沒有詳解的題講明原因（${hit[0]} #${hit[1][0]}：${want}）`);
    await ev(`(document.querySelector('.fb')||document.querySelector('#main')).scrollIntoView({block:'center'})`);
    await shot('noexp-' + k);
  }
  await go('#/essay/' + encodeURIComponent('gao1-社會學'));
  for (let i = 0; i < 40 && !(await ev(`!!document.querySelector('.es-q .rp-link, .es-q .rp-wrap *')`)); i++) await sleep(100);
  ok(await ev(`document.querySelectorAll('.es-q').length > 0 && document.querySelectorAll('.es-q').length === document.querySelectorAll('.es-q .rp-wrap').length`), '申論每題都有回報鈕');
  for (const [w, h] of [[382, 760], [594, 368], [951, 620]]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }, sessionId);
    await ev(`document.querySelector('.es-q .rp-wrap').scrollIntoView({block:'center'})`); await sleep(300);
    ok(await ev('document.documentElement.scrollWidth <= document.documentElement.clientWidth'), `申論頁在寬 ${w} 沒有橫向溢出`);
    await shot('essay-' + w);
    await ev(`document.querySelector('.es-q .rp-wrap').firstElementChild.click()`); await sleep(400);
    ok(await ev(`document.body.textContent.includes('參考架構寫錯或看不懂')`), `申論回報視窗打得開（寬 ${w}）`);
    await shot('essay-report-' + w);
    await ev(`(document.querySelector('.rp-x,.rp-close,[class*=rp-] .ghost')||{click(){}}).click()`); await reload(); await sleep(600);
  }
}

// --- 申論限時作答（2026-12-08）---
{
  const size = (w, h) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true }, sessionId);
  const wait = async (sel) => { for (let i = 0; i < 60 && !(await ev(`!!document.querySelector('${sel}')`)); i++) await sleep(100); };
  const type = (i, t) => ev(`(()=>{const a=document.querySelectorAll('.ew-in')[${i}];a.value=${JSON.stringify(t)};a.dispatchEvent(new Event('input'))})()`);
  const press = (t) => ev(`[...document.querySelectorAll('#main .btn')].find(b=>b.textContent.trim()==='${t}').click()`);
  const used = () => ev(`(()=>{const a=JSON.parse(localStorage.getItem('kaohero.essay')||'{}');return Object.values(a)[0].used})()`);
  const flat = (n) => ev('document.documentElement.scrollWidth <= document.documentElement.clientWidth').then((y) => ok(y, n));
  const SZ = [[382, 760], [594, 368], [951, 620]];
  await size(382, 760);
  await ev(`localStorage.removeItem('kaohero.essay')`);
  await go('#/essay/' + encodeURIComponent('gao1-社會學')); await wait('.ew-go a');
  await ev(`document.querySelector('.ew-go').scrollIntoView({block:'center'})`); await sleep(300); await shot('write-entry');
  const one = await ev(`document.querySelector('.ew-one').getAttribute('href')`);
  await ev(`document.querySelector('.ew-go a').click()`); await wait('.ew-in');
  const nq = await ev(`document.querySelectorAll('.ew-in').length`);
  ok(nq > 1, `整份限時作答每題一個輸入框（${nq}）`);
  await type(0, '第一次人口轉型是由高出生、高死亡轉為低出生、低死亡，人口最後趨於穩定。\n\n第二次人口轉型的原因：\n一、個人主義興起，傳統家庭規範的約束力下降。');
  for (const [w, h] of SZ) {
    await size(w, h); await ev(`document.querySelector('.ew-in').scrollIntoView({block:'center'})`); await sleep(300);
    await flat(`限時作答在寬 ${w} 沒有橫向溢出`);
    await shot('write-' + w);
  }
  await size(382, 760);
  const full = await ev('location.hash');
  await reload(); await wait('.ew-in');
  ok(await ev(`document.querySelector('.ew-in').value.includes('個人主義')`), '重新整理後草稿還在');
  await go(one); await wait('.ew-in'); await sleep(1600);
  const a = await ev(`document.querySelector('.mk-clock').textContent`); await sleep(1600);
  ok(await ev(`document.querySelectorAll('.ew-in').length===1 && !document.querySelector('.ew-in').value`), '單題作答與整份的草稿分開');
  ok(a !== await ev(`document.querySelector('.mk-clock').textContent`), '從一份作答換到另一份，計時照走');
  await go('#/exams'); const u = await used(); await sleep(1500);
  ok(u === await used(), '離開作答頁就停錶');
  await go(full); await wait('.ew-in');
  await press('暫停'); const p1 = await ev(`document.querySelector('.mk-clock').textContent`); await sleep(1500);
  ok(p1 === await ev(`document.querySelector('.mk-clock').textContent`) && await ev(`document.querySelector('.ew-in').disabled`), '暫停時停錶也不能打字');
  await press('繼續'); await press('交卷'); await sleep(400);
  ok(await ev(`document.body.textContent.includes('還有 ${nq - 1} 題沒作答')`), '有題沒寫，交卷前會問');
  await ev(`[...document.querySelectorAll('button')].filter(b=>!b.closest('#main')&&/確定|交卷/.test(b.textContent)).pop().click()`);
  await wait('.ew-c');
  ok(await ev(`document.querySelectorAll('.ew-c').length >= ${nq * 3}`), '交卷後列出答題架構的要點');
  await ev(`[0,2].forEach(i=>document.querySelectorAll('.ew-c input')[i].click())`);
  ok(await ev(`/寫到 2／/.test(document.querySelector('#main').textContent)`), '勾選後更新點數');
  for (const [w, h] of SZ) {
    await size(w, h); await ev(`document.querySelector('.ew-a').scrollIntoView({block:'start'});scrollBy(0,-90)`); await sleep(300);
    await flat(`交卷對照頁在寬 ${w} 沒有橫向溢出`);
    await shot('write-done-' + w);
  }
  await ev(`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:t=>{window.__cp=t;return Promise.resolve()}}})`);
  await press('複製作答'); await sleep(200);
  ok(/^【申論作答】gao1-社會學 \d+ 年 第 \d+ 題（原卷 \d+_\w+_\w+）\n第一次人口轉型/.test(await ev('window.__cp')), '複製作答帶題目代號');
  await ev(`[...document.querySelectorAll('#main .btn')].pop().scrollIntoView({block:'end'})`); await sleep(200); await shot('write-copy');
  await reload(); await wait('.ew-c');
  ok(await ev(`document.querySelectorAll('.ew-c input:checked').length===2`), '重新整理後勾選還在');
}

ok(logs.length === 0, 'console 沒有錯誤' + (logs.length ? '：' + logs.slice(0, 2).join(' | ') : ''));
ws.close(); chrome.kill(); srv.kill();
console.log(fails.length ? `\n✗ ${fails.length} 項失敗` : '\n全部通過');
process.exit(fails.length ? 1 : 0);
