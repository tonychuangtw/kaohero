process.env.TMPDIR = '/var/tmp';
/* 模考交卷後才登入的完整流程（2026-12-27）：node test/smoke-login.mjs，約 10 秒，假後端、假 Google 登入。
   順序要是：讀雲端 → 合併（這次的紀錄也在）→ 才送成績；送失敗會自動再送，不會只送一次就算了。
   離開碼 1＝有失敗、2＝找不到瀏覽器 */
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), HOME = process.env.HOME;
const req = createRequire(import.meta.url);
let chromium;
for (const p of ['playwright-core', HOME + '/TelegramClaude/muming-clinic/node_modules/playwright-core'])
  try { chromium = req(p).chromium; break; } catch { /* 下一個 */ }
const PW = HOME + '/.cache/ms-playwright';
const exe = process.env.CHROMIUM || (existsSync(PW) ? readdirSync(PW) : []).filter(d => /^chromium-\d+$/.test(d)).sort().reverse()
  .map(d => `${PW}/${d}/chrome-linux64/chrome`).find(f => existsSync(f));
if (!chromium || !exe) { console.log('找不到 playwright-core 或 chromium'); process.exit(2); }

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
let bad = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const EXP = Math.floor(Date.now() / 1000) + 3600;
const JWT = 'x.' + b64({ email: 'b@example.com', name: '乙', exp: EXP }) + '.x';
const SESS = 'x.' + b64({ email: 'b@example.com', exp: EXP + 86400 }) + '.x';
const GSI = `window.google={accounts:{id:{initialize(o){window.__cb=o.callback},renderButton(){},prompt(){},disableAutoSelect(){}}}};`;
const OLD = { sid: 'ph1', spec: 'full', title: '雲端舊紀錄', ok: 50, total: 80, secs: 100, date: '2026-12-01' };
const CLOUD = { stats: { 'zz-cloud': { n: 9, ok: 5 } }, wrong: [{ pid: 'pha-115-2-ph1', n: 80, s: 0, box: 1, due: '2026-12-01' }], last: null, drafts: {}, mocks: [OLD], nick: '雲端暱稱' };

const browser = await chromium.launch({ executablePath: exe });
async function run(name, opt, body) {
  console.log(name);
  const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width: 1200, height: 800 } });
  try {
    const page = await ctx.newPage(), errs = [], log = [], S = { fail: opt.fail || 0, blob: opt.cloud === undefined ? CLOUD : opt.cloud, ts: 5000 };
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => errs.push(e.message));
    await page.route('**/*', async r => {
      const q = r.request(), x = new URL(q.url());
      if (x.hostname === 'accounts.google.com') return r.fulfill({ body: GSI, contentType: 'text/javascript' });
      if (x.hostname === 'api.kaohero.com') {
        const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
        if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
        const J = (o, status = 200) => r.fulfill({ status, headers: H, contentType: 'application/json', body: JSON.stringify(o) });
        const p = q.method() + ' ' + x.pathname; let b = null; try { b = q.postDataJSON(); } catch { /* 不是 JSON */ }
        if (/progress|score|rank/.test(p)) log.push({ p, b });
        if (p === 'POST /api/session') return J({ token: SESS });
        if (p === 'GET /api/progress') { await new Promise(z => setTimeout(z, 300)); return J(S.blob ? { blob: { 'kaohero.v1': JSON.stringify(S.blob) }, updatedAt: S.ts } : {}); }
        if (p === 'PUT /api/progress') { S.put = b; return J({ updatedAt: ++S.ts }); }
        if (p === 'POST /api/kgh/score') return S.fail-- > 0 ? J({}, 502) : J({ ok: true, nick: 'n' });
        if (p === 'GET /api/kgh/board') return J({ rows: [], my: null });
        return J({});
      }
      if (x.hostname !== 'kaohero.com') return r.abort();
      let f = resolve(ROOT, '.' + decodeURIComponent(x.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f += '/index.html';
      return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    });
    if (opt.local) await page.addInitScript(o => { for (const k in o) if (!localStorage.getItem('seeded')) localStorage.setItem(k, o[k]); localStorage.setItem('seeded', '1'); }, opt.local);
    // 走真的入口：模考設定頁選 20 題 → 作答 2 題 → 交卷
    await page.goto('https://kaohero.com/#/mock/pharm/ph1');
    await page.locator('#main .mk-spec, #main button', { hasText: '20 題' }).first().click();
    await page.locator('#main .btn', { hasText: '開始' }).first().click();
    await page.locator('.mk-clock').waitFor();
    await page.locator('#main .opt').first().click();
    await page.locator('#main .btn', { hasText: '交卷' }).first().click();
    const yes = page.locator('.dlg button, .modal button, dialog button', { hasText: /交卷|確定|是/ }).last();
    if (await yes.waitFor({ timeout: 3000 }).then(() => true, () => false)) await yes.click();
    await page.locator('#main .btn', { hasText: '再考一次' }).waitFor();
    ok(!log.some(l => /score/.test(l.p)), '（前提）還沒登入不會送成績');
    const main = () => page.evaluate(() => JSON.parse(localStorage.getItem('kaohero.v1')));
    const login = () => page.evaluate(c => window.__cb({ credential: c }), JWT);
    const until = async (f, ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await f()) return true; await page.waitForTimeout(100); } return false; };
    await body({ page, log, S, main, login, until });
    ok(!errs.length, '沒有程式錯誤' + (errs[0] ? '：' + errs[0] : ''));
  } finally { await ctx.close(); }
}
const at = (log, re) => log.findIndex(l => re.test(l.p));
try {
  await run('雲端有舊紀錄，成績頁才登入', {}, async ({ page, log, S, main, login, until }) => {
    await login();
    ok(await until(() => at(log, /POST .*score/) >= 0), '登入後補送成績');
    ok(at(log, /GET .*progress/) < at(log, /POST .*score/), '先讀雲端、再送成績');
    ok(await until(() => S.put), '合併結果有推上雲端');
    const m = JSON.parse((S.put.blob || S.put)['kaohero.v1']), l = await main();
    ok(m.mocks.length === 2 && m.mocks[1].title === '雲端舊紀錄' && m.stats['zz-cloud'] && Object.keys(m.stats).length > 1, '雲端的與這次的模考、統計都在');
    ok(l.mocks.length === 2 && l.nick === '雲端暱稱', '本機也是合併後的');
    ok(log.find(x => /POST .*score/.test(x.p)).b.nick === '雲端暱稱', '成績帶雲端的暱稱');
    ok(await page.locator('#main .btn', { hasText: '再考一次' }).isVisible(), '成績頁沒有被重新整理掉');
    await page.waitForTimeout(500);
    ok(log.filter(x => /POST .*score/.test(x.p)).length === 1, '只送一次');
    await page.evaluate(() => { location.hash = '#/'; });
    ok(await until(async () => (await main()).mocks.length === 2 && !!(await main()).stats['zz-cloud']), '離開成績頁後合併結果還在');
  });
  await run('送成績第一次失敗', { fail: 1 }, async ({ page, log, login, until }) => {
    await login();
    ok(await until(() => log.filter(x => /POST .*score/.test(x.p)).length === 2, 12000), '5 秒後自動再送');
    await page.waitForTimeout(500);
    ok(await page.locator('#main .btn', { hasText: '再送一次' }).count() === 0, '送成功就不顯示「再送一次」');
  });
  await run('這台原本是別人的紀錄', { cloud: null, local: { 'khsync.owner': 'a@example.com', 'kaohero.v1': JSON.stringify({ stats: { 'zz-a': { n: 3, ok: 1 } }, wrong: [], drafts: {}, mocks: [], nick: '甲' }) } },
    async ({ page, log, S, main, login, until }) => {
      await login();
      await page.locator('.dlg button, .modal button, dialog button').last().waitFor();
      await page.locator('.dlg button, .modal button, dialog button', { hasText: /確定|登入|好|是/ }).last().click();
      ok(await until(() => at(log, /POST .*score/) >= 0), '換帳號後仍送成績');
      ok(log.find(x => /POST .*score/.test(x.p)).b.nick !== '甲', '不帶上一個人的暱稱');
      await page.locator('#main .btn', { hasText: '再考一次' }).click();
      await page.locator('.mk-clock').waitFor();
      ok(!JSON.stringify(await main() || {}).includes('zz-a') && !JSON.stringify(S.put || {}).includes('zz-a'), '上一個人的紀錄不會混進來');
    });
} finally { await browser.close(); }
console.log(bad ? `\n✗ ${bad} 項失敗` : '\n全部通過');
process.exit(bad ? 1 : 0);
