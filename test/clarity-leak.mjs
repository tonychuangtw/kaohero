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
const wait = ms => new Promise(r => setTimeout(r, ms));
const SECRET = '測試祕密訂單編號甲乙丙丁';      // 模擬晚一步才畫上的訂單、使用者打的字
let bad = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };

const browser = await chromium.launch({ executablePath: exe });
async function open(hash, slowTag = 0) {
  const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width: 1200, height: 800 } });
  const page = await ctx.newPage(), body = [];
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
      if (slowTag && x.pathname.startsWith('/tag/')) await wait(slowTag);
      return r.continue();
    }
    return r.abort();                    // 後端、Google 登入、統計都不碰
  });
  await page.goto('https://kaohero.com/' + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => window.clarity || /^#\/(account|plans|admin)/.test(location.hash), null, { timeout: 15000 });
  const act = async () => { await page.mouse.move(200, 300); await page.mouse.wheel(0, 500); await wait(300); await page.mouse.wheel(0, -500); };
  const o = { page, body, act, all: () => body.join(''), close: () => ctx.close(),
    to: h => page.evaluate(v => { location.hash = v; }, h),
    lines: () => page.evaluate(() => document.getElementById('main').innerText.split('\n').map(t => t.trim()).filter(t => t.length > 5)),
    put: t => page.evaluate(v => { const p = document.createElement('p'); p.textContent = v; document.getElementById('main').appendChild(p); }, t) };
  return o;
}
const inBody = (o, ls, before = '') => ls.filter(t => o.all().includes(t.slice(0, 12)) && !before.includes(t.slice(0, 12)));
async function rec(o) { await wait(800); await o.act(); for (let i = 0; i < 60 && !o.body.length; i++) await wait(200); return o.body.length > 0; }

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
try { let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < T.length) await T[i++](); })); }
catch (e) { ok(false, String(e.message).split('\n')[0]); }
finally { await browser.close(); }
console.log(bad ? `clarity-leak：${bad} 項沒過` : 'clarity-leak：全過');
process.exit(bad ? 1 : 0);
