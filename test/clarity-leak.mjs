process.env.TMPDIR = '/var/tmp';
/* clarity-leak.mjs — Clarity 不准送出敏感頁與遮蔽頁的文字（2026-12-23，seoaeo 派工 1223-0647-nf）。
   用真的 Clarity 程式（從 clarity.ms 下載）跑本機的站，把它要送出的內容攔下來看，不會真的送出去。
   為什麼要實跑：看程式碼有沒有 stop／data-clarity-mask 都對，實際卻照送——stop 下得太晚、事後才加遮蔽屬性都無效。
   用法：node test/clarity-leak.mjs（約 1 分，要連得到 clarity.ms）  離開碼 0 過／1 有漏／2 環境不足
   改 js/clarity.js、app.js 的 render()、或新增敏感頁後要跑。 */
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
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

/* 真的申論作答頁網址：從開放限時作答的科目推出來，題庫更新也不用改 */
const KEY = /ESSAY_WRITE = \{ '([^']+)'/.exec(readFileSync(ROOT + '/js/app.js', 'utf8'))[1];
globalThis.window = {};
(0, eval)(readFileSync(`${ROOT}/js/data/essay/${createHash('sha1').update(KEY).digest('hex').slice(0, 10)}.js`, 'utf8'));
const paper = globalThis.window.APP_ESSAY_PAPERS[KEY][0], u = new URL(paper.src);
const WRITE = `#/write/${encodeURIComponent(KEY)}/${['code', 'c', 's'].map(k => u.searchParams.get(k)).join('_')}/${paper.qs[0].n}`;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
/* 登入中的假使用者（12/24 派工 1224-0728-se）：暱稱、好友碼、信箱都不准送出去 */
const ME = '測暱自己甲', NICKS = [ME, '測暱榜上乙', '測暱排名丁', '測暱好友丙', '測暱新名己'], CODES = ['QWERTYUI', 'ASDFGHJK'], EMAIL = 'leaktest@example.com';
const PII = [...NICKS, ...CODES, EMAIL, 'leaktest'];
const API = {
  '/board': { rows: [{ nick: NICKS[1], score: 99 }, { nick: ME, score: 98, me: true }] },
  '/rank': { n: 2, mean: 60, my: { percentile: 50, rank: 2, score: 0 }, hist: [1, 0, 0, 0, 0, 0, 0, 0, 0, 1], top: [{ nick: NICKS[2], score: 95 }, { nick: ME, score: 0, me: true }] },
  '/friends': { me: { code: CODES[0], nick: ME }, friends: [{ nick: NICKS[3], code: CODES[1], mutual: true }] },
  '/me': {}, '/score': {},
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const SECRET = '測試祕密訂單編號甲乙丙丁';      // 模擬晚一步才畫上的訂單、使用者打的字
let bad = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };

/* Clarity 程式整支測試只下載一次、各分頁共用：每個分頁各抓一次，連跑幾次 clarity.ms 就改回錯誤頁
   （ERR_BLOCKED_BY_ORB），那個分頁整個沒錄，看起來像「沒漏」或「沒恢復錄製」（12/24） */
async function grab(url, must) {
  for (let i = 0; i < 4; i++) {
    try { const a = await fetch(url), t = await a.text(); if (a.ok && t.includes(must)) return t; } catch { /* 重試 */ }
    await wait(2000 * (i + 1));
  }
  console.log('下載不到 Clarity 程式，沒有驗：' + url); process.exit(2);
}
const TAG = await grab('https://www.clarity.ms/tag/zw1ibhp08r', 'scripts.clarity.ms');
const LIB_URL = /https:\/\/scripts\.clarity\.ms\/[^"]+/.exec(TAG)[0], LIB = await grab(LIB_URL, 'clarity');

const browser = await chromium.launch({ executablePath: exe, args: ['--disable-blink-features=AutomationControlled'] }); /* webdriver 要是 false，不然 clarity.js 當成自動化、整支不載 */
async function open(hash, slowTag = 0, login = false) {
  const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width: 1200, height: 800 } });
  const page = await ctx.newPage(), body = [];
  if (login) await page.addInitScript(([nick, e]) => {
    if (localStorage.getItem('khsync.sess')) return;
    const b = btoa(JSON.stringify({ e, s: '1', x: Date.now() + 9e6 }));
    localStorage.setItem('khsync.sess', 'sess.' + b + '.x'); localStorage.setItem('khsync.owner', e);
    localStorage.setItem('kaohero.v1', JSON.stringify({ stats: {}, wrong: [], nick }));
  }, [ME, EMAIL]);
  await page.route('**/*', async r => {
    const q = r.request(), x = new URL(q.url());
    if (x.hostname === 'kaohero.com') {
      let f = resolve(ROOT, '.' + decodeURIComponent(x.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f += '/index.html';
      return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    }
    if (/(^|\.)clarity\.ms$/.test(x.hostname)) {
      if (x.pathname.includes('collect')) {
        const d = q.postDataBuffer(); if (d) body.push((d[0] === 0x1f ? gunzipSync(d) : d).toString());
        return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': 'https://kaohero.com', 'access-control-allow-credentials': 'true' } });
      }
      const js = body => r.fulfill({ status: 200, contentType: 'application/javascript', body });
      if (x.pathname.startsWith('/tag/')) { if (slowTag) await wait(slowTag); return js(TAG); }
      return x.href === LIB_URL ? js(LIB) : r.abort();
    }
    const api = login && x.hostname === 'api.kaohero.com' && API[x.pathname.replace('/api/kgh', '')];
    if (api) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(api), headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    return r.abort();                    // 後端、Google 登入、統計都不碰
  });
  await page.goto('https://kaohero.com/' + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => window.clarity || /^#\/(account|plans|admin|friends)/.test(location.hash), null, { timeout: 15000 });
  const act = async () => { await page.mouse.move(200, 300); await page.mouse.wheel(0, 500); await wait(300); await page.mouse.wheel(0, -500); };
  const o = { page, body, act, all: () => body.join(''), close: () => ctx.close(),
    to: h => page.evaluate(v => { location.hash = v; }, h),
    lines: () => page.evaluate(() => document.getElementById('main').innerText.split('\n').map(t => t.trim()).filter(t => t.length > 5)),
    put: t => page.evaluate(v => { const p = document.createElement('p'); p.textContent = v; document.getElementById('main').appendChild(p); }, t) };
  return o;
}
const inBody = (o, ls, before = '') => ls.filter(t => o.all().includes(t.slice(0, 12)) && !before.includes(t.slice(0, 12)));
async function rec(o) { await wait(800); await o.act(); for (let i = 0; i < 60 && !o.body.length; i++) await wait(200); return o.body.length > 0; }

/* 送出內容裡的點擊事件（類型 9，帶被點元素的文字） */
const clicks = o => o.body.flatMap(b => { try { return JSON.parse(b).a || []; } catch { return []; } }).filter(e => Array.isArray(e) && e[1] === 9).map(e => JSON.stringify(e));
/* 等到點擊真的送出來再驗：固定等幾秒，機器忙時會還沒送，「沒漏」就變成什麼都沒驗到 */
const sent = async (o, n) => { for (let i = 0; i < 100 && clicks(o).length < n; i++) await wait(200); await wait(1500); };
const pii = t => PII.filter(v => t.includes(v));
const has = (o, v) => o.page.waitForFunction(t => document.getElementById('main').innerText.includes(t), v, { timeout: 10000 }).then(() => true, () => false);

const T = [];
for (const h of ['#/account', '#/plans', '#/admin']) T.push(async () => {
  const o = await open('#/');
  const on = await rec(o), before = o.all();
  await o.to(h); await wait(1200);
  const n = o.body.length, ls = await o.lines(); await o.put(SECRET); await o.act(); await wait(3000);
  ok(on && ls.length && !inBody(o, ls, before).length && o.body.length === n, `首頁 → ${h}：畫面 ${ls.length} 行，送出 ${inBody(o, ls, before).length} 行、之後又送 ${o.body.length - n} 次（都要 0）`);
  await o.to('#/exams'); await wait(800); await o.act(); await wait(3500);
  const l2 = await o.lines();
  ok(!o.all().includes(SECRET) && !inBody(o, ls, before + l2.join('')).length, `${h} → 題庫總覽：離開時沒把上一頁的字帶出去`);
  ok(inBody(o, l2, before).length > 0, `${h} → 題庫總覽：一般頁恢復錄製（送出 ${inBody(o, l2, before).length} 行）`);
  await o.close();
});
T.push(async () => {
  const o = await open('#/account'); await wait(800); const ls = await o.lines(); await o.put(SECRET);
  ok(!o.body.length, '直接開 #/account：完全沒送');
  await o.to('#/exams'); await wait(1000); await o.act(); await wait(4000);
  const l2 = await o.lines();
  ok(o.body.length && !o.all().includes(SECRET) && !inBody(o, ls, l2.join('')).length, '直接開 #/account → 題庫總覽：開始錄、沒帶出帳戶頁的字');
  await o.close();
});
T.push(async () => {                      // 標籤還在下載就切進帳戶頁
  const o = await open('#/', 2500); await wait(300); await o.to('#/account'); await wait(500); const ls = await o.lines(); await o.put(SECRET);
  await wait(3500); await o.act(); await wait(3000);
  ok(!o.all().includes(SECRET) && !inBody(o, ls).length, `Clarity 還沒載完就切進 #/account：沒送出帳戶頁的字（送出 ${inBody(o, ls).length} 行）`);
  await o.close();
});
for (const h of ['#/export', WRITE]) T.push(async () => {
  const name = h.split('/')[1], o = await open('#/exams');
  const on = await rec(o), before = o.all();
  await o.to(h); await wait(2500);
  const ls = await o.lines(); await o.put(SECRET);
  const ta = await o.page.$('#main textarea'); if (ta) await ta.fill(SECRET);
  if (name === 'write') ok(!!ta, '#/write 是真的作答頁（有作答框）：' + decodeURIComponent(h));
  await o.act(); await wait(3000);
  const lk = inBody(o, ls, before);
  ok(on && ls.length && !lk.length && !o.all().includes(SECRET), `站內切進 #/${name}：畫面 ${ls.length} 行，送出 ${lk.length} 行（要 0）${lk.length ? '，例：' + lk[0].slice(0, 20) : ''}`);
  await o.to('#/about'); await wait(1000); await o.act(); await wait(3000);
  const l2 = await o.lines();
  ok(inBody(o, l2, before).length > 0 && !o.all().includes(SECRET), `#/${name} → 一般頁：照常錄（送出 ${inBody(o, l2, before).length} 行）`);
  await o.close();
});
T.push(async () => {                      // 模考頁：真人榜列、更改暱稱按鈕、對話框、提示
  const o = await open('#/mock', 0, true);
  const seen = await has(o, NICKS[1]) && await has(o, '目前：' + ME); await rec(o);
  ok(seen, '#/mock：畫面上真的有真人暱稱與「更改暱稱」按鈕');
  await o.page.locator('#main .chips button', { hasText: '半卷' }).last().click(); await has(o, NICKS[1]);
  await o.page.locator('#main .bd-nk', { hasText: NICKS[1] }).click();
  await o.page.locator('#main button', { hasText: '更改暱稱' }).click();
  const inp = o.page.locator('.dlg-input'), old = await inp.inputValue(); await inp.click(); await wait(500);   // 點輸入框：點擊文字會取框裡的值
  await inp.fill(NICKS[4]); await wait(500); await o.page.locator('.dlg-ok').click();
  const tip = await o.page.waitForFunction(() => [...document.querySelectorAll('.toast.on')].map(t => t.textContent).join('') || null, null, { timeout: 5000 }).then(h => h.jsonValue(), () => '');
  const re = await has(o, '目前：' + NICKS[4]); await sent(o, 5);
  const c = clicks(o), all = o.all();
  ok(re && !pii(all).length, `#/mock：送出內容沒有暱稱（漏 ${pii(all).join('、') || '無'}）`);
  ok(old === ME && tip && !pii(tip).length, `設定視窗帶入舊暱稱、點過輸入框；提示「${tip}」不帶暱稱`);
  ok(c.length >= 5 && !pii(c.join('')).length, `#/mock：${c.length} 次點擊的文字都不帶暱稱（漏 ${pii(c.join('')).join('、') || '無'}）`);
  ok(c.some(e => e.includes('半卷')) && all.includes('名英雄榜') && all.includes('及格基準線」是分數'), '#/mock：其他按鈕的點擊文字與頁面文字照錄');
  await o.close();
});
T.push(async () => {                      // 排名賽交卷後的成績頁：排名榜＋英雄榜
  const o = await open('#/mock', 0, true); await rec(o);
  await o.page.locator('#main button', { hasText: '20 題速刷' }).click();
  await o.page.locator('#main button', { hasText: '本週排名賽' }).click();
  await o.page.waitForFunction(() => location.hash === '#/quiz', null, { timeout: 15000 });
  await o.page.locator('#main button', { hasText: '交卷' }).first().click(); await o.page.locator('.dlg-ok').click();
  const seen = await has(o, NICKS[2]) && await has(o, NICKS[1]); await wait(800);
  for (const n of [NICKS[2], NICKS[1]]) await o.page.locator('#main .bd-nk', { hasText: n }).click();
  await sent(o, 5);
  const c = clicks(o), all = o.all();
  ok(seen && !pii(all).length, `模考成績頁：排名榜、英雄榜都有真人，送出內容沒有暱稱（漏 ${pii(all).join('、') || '無'}）`);
  ok(c.length >= 5 && !pii(c.join('')).length && all.includes('橫軸是分數'), `模考成績頁：共送出 ${o.body.length} 批、${c.length} 次點擊的文字不帶暱稱、其他文字照錄`);
  await o.close();
});
T.push(async () => {                      // 好友頁照帳戶頁：停錄，離開恢復
  const o = await open('#/', 0, true), on = await rec(o);
  await o.to('#/friends'); const seen = await has(o, NICKS[3]) && await has(o, CODES[0]);
  await wait(1200); const n = o.body.length;
  await o.page.locator('#main', { hasText: CODES[0] }).click(); await o.act(); await wait(3000);
  ok(on && seen && o.body.length === n && !pii(o.all()).length, `首頁 → #/friends：之後又送 ${o.body.length - n} 次（要 0）、漏 ${pii(o.all()).join('、') || '無'}`);
  const before = o.all(); await o.to('#/exams'); await wait(800); await o.act(); await wait(3500);
  ok(!pii(o.all()).length && inBody(o, await o.lines(), before).length > 0, '#/friends → 題庫總覽：恢復錄製、沒帶出好友資料');
  await o.close();
  const d = await open('#/friends', 0, true); await has(d, NICKS[3]); await wait(1500);
  ok(!d.body.length, '直接開 #/friends：完全沒送'); await d.close();
});
T.push(async () => {                      // 頁首登入鈕（title 有信箱）與換帳號對話框
  const o = await open('#/exams', 0, true); await rec(o);
  await o.page.locator('.sync-chip').click(); await o.page.locator('.dlg-btn').first().click();
  await o.page.evaluate(e => { window.KHDialog.confirm('要改用 ' + e + ' 登入嗎？'); }, EMAIL); await wait(500); await o.page.locator('.dlg-msg').last().click();
  await sent(o, 3);
  ok(clicks(o).length >= 3 && !pii(o.all()).length, `頁首登入鈕與換帳號對話框：點擊 ${clicks(o).length} 次，沒送出信箱（漏 ${pii(o.all()).join('、') || '無'}）`);
  await o.close();
});
try { let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < T.length) await T[i++](); })); }
catch (e) { ok(false, String(e.message).split('\n')[0]); }
finally { await browser.close(); }
console.log(bad ? `clarity-leak：${bad} 項沒過` : 'clarity-leak：全過');
process.exit(bad ? 1 : 0);
