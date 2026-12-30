process.env.TMPDIR = '/var/tmp';
/* clarity-mask.mjs — 會顯示暱稱、好友碼、信箱、頭像字母的地方，都要有 Clarity 遮蔽（2026-12-28，派工 1228-0642-t9）。
   用假登入、假後端把站走一遍，畫面每次變動都找有沒有個資；沒有 data-clarity-mask、那頁又在錄，就失敗並印出是哪個元素。
   順便驗自家測試（?nohit）不載 Clarity。不連 clarity.ms、不連外，約 10 秒。真的送出去的內容由 clarity-leak.mjs 驗（要連外，手動跑）。
   用法：node test/clarity-mask.mjs   離開碼 0 過／1 有漏／2 環境不足。js/ 有改時 test/test.js 會自動跑。
   新的地方會顯示暱稱：那一頁沒走到就加進下面的路線，並在 SPOTS 補一筆。 */
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(process.env.CLARITY_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const req = createRequire(import.meta.url), HOME = process.env.HOME;
let chromium;
for (const p of ['playwright-core', HOME + '/TelegramClaude/muming-clinic/node_modules/playwright-core'])
  try { chromium = req(p).chromium; break; } catch { /* 下一個 */ }
const PW = HOME + '/.cache/ms-playwright';
const exe = process.env.CHROMIUM || (existsSync(PW) ? readdirSync(PW) : []).filter(d => /^chromium-\d+$/.test(d)).sort().reverse()
  .map(d => `${PW}/${d}/chrome-linux64/chrome`).find(f => existsSync(f));
if (!chromium || !exe) { console.log('找不到 playwright-core 或 chromium'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
const ME = '測暱自己甲', NEW = '測暱新名己', BOARD = '測暱榜上乙', RANK = '測暱排名丁', PAL = '測暱好友丙', CODE = 'QWERTYUI', PALCODE = 'ASDFGHJK', EMAIL = 'leaktest@example.com';
const LETTER = '龘';                     // 頭像字母＝名字第一個字；挑站上不會用到的字，才認得出是頭像
const PII = [ME, NEW, BOARD, RANK, PAL, CODE, PALCODE, EMAIL, LETTER];
const API = {
  '/board': { rows: [{ nick: BOARD, score: 99 }, { nick: ME, score: 98, me: true }] },
  '/rank': { n: 2, mean: 60, my: { percentile: 50, rank: 2, score: 0 }, hist: [1, 0, 0, 0, 0, 0, 0, 0, 0, 1], top: [{ nick: RANK, score: 95 }, { nick: ME, score: 0, me: true }] },
  '/friends': { me: { code: CODE, nick: ME }, friends: [{ nick: PAL, code: PALCODE, mutual: true }] },
};
/* 一定要真的看到的地方：[說明, 頁, 選擇器, 個資]。沒看到也算失敗，免得什麼都沒驗到就過 */
const SPOTS = [
  ['右上角頭像字母', '', '.sync-chip', LETTER], ['右上角頭像的信箱（title）', '', '.sync-chip', EMAIL],
  ['模擬考頁「更改暱稱」按鈕', 'mock', 'button', ME], ['模擬考頁英雄榜，別人', 'mock', '.bd-nk', BOARD], ['模擬考頁英雄榜，自己', 'mock', '.bd-nk', ME],
  ['設定暱稱視窗的輸入框', 'mock', '.dlg-input', ME], ['改完後的「更改暱稱」按鈕', 'mock', 'button', NEW],
  ['對話框的訊息文字', 'mock', '.dlg-msg', EMAIL],
  ['成績頁排名榜', 'quiz', '.bd-nk', RANK], ['成績頁英雄榜', 'quiz', '.bd-nk', BOARD],
  ['好友頁自己的好友碼', 'friends', 'p', CODE], ['好友頁自己的暱稱', 'friends', 'p', ME],
  ['好友頁朋友的暱稱', 'friends', '#main *', PAL], ['好友頁朋友的好友碼', 'friends', '#main *', PALCODE],
];

/* 在頁面裡跑：跟 Clarity 一樣用 MutationObserver 看，節點插進來那一刻沒遮就算漏，事後才補屬性不算數 */
function watch(PII) {
  window.__hits = {};
  const show = e => { const c = [...e.classList].join('.'); return '<' + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (c ? '.' + c : '') + '>'; };
  const recording = () => { const q = (window.clarity && window.clarity.q) || [], c = [...q].map(a => a[0]).filter(x => x === 'stop' || x === 'start').pop();
    return !!window.clarity && c !== 'stop'; };          // clarity.js 自己決定錄不錄，這裡只讀它最後下的指令
  const see = (e, how, v) => {
    if (!v) return;
    for (const p of PII) if (String(v).includes(p)) {
      const page = location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home', masked = !!e.closest('[data-clarity-mask="true"]'), rec = recording();
      const path = []; for (let x = e; x && x !== document.body && path.length < 4; x = x.parentElement) path.unshift(show(x));
      const k = [page, path.join(' > '), how, p, masked, rec].join('|');
      if (!window.__hits[k]) window.__hits[k] = { page, path: path.join(' > '), how, pii: p, masked, rec, spots: window.__spots.map((s, i) => (!s[0] || s[0] === page) && s[2] === p && e.matches(s[1]) ? i : -1).filter(i => i >= 0) };
    }
  };
  const el = e => { for (const a of e.attributes) see(e, a.name, a.value); if (e.value !== undefined) see(e, 'value', e.value);
    for (const c of e.childNodes) if (c.nodeType === 3) see(e, '文字', c.data); };
  const tree = n => { if (n.nodeType === 3) { if (n.parentElement) see(n.parentElement, '文字', n.data); return; }
    if (n.nodeType !== 1 || !n.isConnected || n.closest('script,style')) return; el(n); n.querySelectorAll('*').forEach(e => { if (!/^(SCRIPT|STYLE)$/.test(e.tagName)) el(e); }); };
  window.__scan = () => tree(document.body);
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'childList') m.addedNodes.forEach(tree); else if (m.type === 'attributes') el(m.target); else tree(m.target); }))
    .observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label', 'alt', 'placeholder', 'value'] });
}

const browser = await chromium.launch({ executablePath: exe, args: ['--disable-blink-features=AutomationControlled'] }); /* webdriver 要是 false，不然 clarity.js 當成自動化、整支不載 */
let bad = 0; const errs = [], hits = [], toasts = [];
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };
async function run(body) {
  const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width: 1200, height: 800 } });
  try {
    const page = await ctx.newPage(); page.setDefaultTimeout(15000);
    page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(([nick, e, g, spots]) => {
      window.__spots = spots;
      if (localStorage.getItem('khsync.sess')) return;
      localStorage.setItem('khsync.sess', 'sess.' + btoa(JSON.stringify({ e, s: '1', x: Date.now() + 9e6 })) + '.x'); localStorage.setItem('khsync.owner', e);
      localStorage.setItem('khsync.profile', JSON.stringify({ name: g + '某', given_name: g }));
      localStorage.setItem('kaohero.v1', JSON.stringify({ stats: {}, wrong: [{ pid: 'pha-115-2-ph1', n: 80, s: 0, box: 1, due: '2026-12-01' }], nick }));
    }, [ME, EMAIL, LETTER, SPOTS.map(s => s.slice(1))]);
    await page.addInitScript(watch, PII);
    await page.route('**/*', r => {
      const x = new URL(r.request().url()), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (x.hostname === 'api.kaohero.com') return r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: H })
        : r.fulfill({ headers: H, contentType: 'application/json', body: JSON.stringify(API[x.pathname.replace('/api/kgh', '')] || {}) });
      if (x.hostname !== 'kaohero.com') return r.abort();          // Clarity 本體不載：只看 clarity.js 對它下了什麼指令
      let f = resolve(ROOT, '.' + decodeURIComponent(x.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f += '/index.html';
      return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    });
    const main = page.locator('#main');
    const has = t => page.waitForFunction(v => document.getElementById('main').innerText.includes(v), t);
    const go = async h => { await page.evaluate(v => { location.hash = v; }, h); await page.waitForTimeout(350); await page.evaluate(() => window.__scan()); };
    await page.goto('https://kaohero.com/#/'); await page.locator('.sync-chip').waitFor();
    await body({ page, main, has, go });
    hits.push(...Object.values(await page.evaluate(() => { window.__scan(); return window.__hits; })));
  } catch (e) { ok(false, '流程沒走完：' + String(e.message).split('\n')[0]); }
  finally { await ctx.close(); }
}
/* 自家測試（?nohit）不載 Clarity（2026-12-28，派工 1228-0927-nw）：站內切頁、同分頁再開靜態頁都不准有送往 clarity.ms 的請求 */
async function nohit(name, start, want, { noHit = false, noStore = false, bot = false } = {}) {
  const ctx = await browser.newContext({ locale: 'zh-TW' }); let n = 0;
  try {
    const page = await ctx.newPage(); page.setDefaultTimeout(15000);
    if (bot) await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => true }));
    if (noStore) await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('擋掉'); } }));
    await page.route('**/*', r => {
      const x = new URL(r.request().url());
      if (/(^|\.)clarity\.ms$/.test(x.hostname)) n++;
      if (x.hostname !== 'kaohero.com' || (noHit && x.pathname === '/js/hit.js')) return r.abort();
      let f = resolve(ROOT, '.' + decodeURIComponent(x.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f += '/index.html';
      return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    });
    const loaded = () => page.waitForFunction(() => performance.getEntriesByType('resource').some(e => /\/js\/clarity\.js/.test(e.name) && e.responseEnd) && document.readyState === 'complete');
    await page.goto('https://kaohero.com' + start); await loaded(); await page.waitForTimeout(300);
    if (start.startsWith('/?') || start === '/') for (const h of ['#/exams', '#/mock', '#/account', '#/about']) { await page.evaluate(v => { location.hash = v; }, h); await page.waitForTimeout(250); }
    const a = n;
    await page.goto('https://kaohero.com/exam/pharm/'); await loaded(); await page.waitForTimeout(300);      // 網址沒帶 ?nohit，靠分頁記號
    if (noStore) ok(a === 0, `?nohit ${name}：送往 clarity.ms ${a} 次（要 0）`);                  // 記不住就只看帶 ?nohit 的那一頁
    else ok(want ? a > 0 && n > a : n === 0, `?nohit ${name}：送往 clarity.ms ${n} 次（要${want ? '兩頁都有' : ' 0'}）`);
  } catch (e) { ok(false, `?nohit ${name} 沒走完：` + String(e.message).split('\n')[0]); }
  finally { await ctx.close(); }
}
try {
  await Promise.all([
    nohit('首頁起，切 4 頁再開靜態頁', '/?nohit', false),
    nohit('靜態頁起，hit.js 沒載到', '/exam/pharm/?a=1&NoHit', false, { noHit: true }),
    nohit('瀏覽器不給用 sessionStorage', '/?nohit', false, { noStore: true }),
    nohit('自動化瀏覽器，不帶 ?nohit', '/', false, { bot: true }),
    nohit('對照：不帶 ?nohit 照錄', '/', true),
    run(async ({ page, main, has }) => {          // 模擬考頁：英雄榜、更改暱稱、視窗、提示
      await page.evaluate(() => { location.hash = '#/mock'; }); await has(BOARD); await has('目前：' + ME);
      await main.locator('button', { hasText: '更改暱稱' }).click();
      const inp = page.locator('.dlg-input'); await inp.waitFor(); await page.evaluate(() => window.__scan());
      await inp.fill(NEW); await page.locator('.dlg-ok').click();
      toasts.push(await page.waitForFunction(() => [...document.querySelectorAll('.toast.on')].map(t => t.textContent).join('') || null).then(h => h.jsonValue()));
      await has('目前：' + NEW);
      await page.evaluate(m => { window.KHDialog.info('帳號 ' + m); }, EMAIL); await page.locator('.dlg-msg', { hasText: EMAIL }).waitFor();
    }),
    run(async ({ page, main, has }) => {          // 本週排名賽交卷後的成績頁
      await page.evaluate(() => { location.hash = '#/mock'; }); await has(BOARD);
      await main.locator('button', { hasText: '20 題速刷' }).click();
      await main.locator('button', { hasText: '本週排名賽' }).click();
      await page.waitForFunction(() => location.hash === '#/quiz');
      await main.locator('button', { hasText: '交卷' }).first().click(); await page.locator('.dlg-ok').click();
      await has(RANK); await has(BOARD);
    }),
    run(async ({ has, go }) => {                  // 好友頁，再把其他頁走一遍：別頁多畫了暱稱也抓得到
      await go('#/friends'); await has(PAL); await has(CODE);
      for (const h of ['#/account', '#/plans', '#/export', '#/wrong', '#/stats', '#/exams', '#/essays', '#/paper/pha-115-2-ph1', '#/sprint/pharm', '#/stories', '#/support', '#/guide', '#/about', '#/admin', '#/']) await go(h);
    }),
  ]);
} finally { await browser.close(); }

for (const [i, s] of SPOTS.entries()) ok(hits.some(h => h.spots.includes(i)), `有走到：${s[0]}` + (hits.some(h => h.spots.includes(i)) ? '' : '（畫面上沒看到，等於沒驗；改版搬走了就更新 SPOTS）'));
ok(toasts[0] && !PII.some(p => toasts[0].includes(p)), `設好暱稱後的提示「${toasts[0] || '沒出現'}」不帶暱稱`);
const leak = [...new Map(hits.filter(h => h.rec && !h.masked).map(h => [[h.path, h.how, h.pii].join('|'), h])).values()];   // 同一個元素在好幾頁都有（頁首），只印一次
for (const h of leak) ok(false, `沒遮：#/${h.page === 'home' ? '' : h.page} 的 ${h.path}（${h.how}）會讓 Clarity 錄到「${h.pii}」`);
if (leak.length) console.log("    怎麼修：在元素插進畫面前 setAttribute('data-clarity-mask', 'true')；提示框共用一個節點遮不了，文字就不要寫個資。改完再跑 node test/clarity-leak.mjs");
else ok(hits.some(h => h.rec), `${hits.length} 處個資都有遮，或那一頁不錄`);
ok(!errs.length, '沒有程式錯誤' + (errs[0] ? '：' + errs[0] : ''));
console.log(bad ? `clarity-mask：${bad} 項沒過` : 'clarity-mask：全過');
process.exit(bad ? 1 : 0);
