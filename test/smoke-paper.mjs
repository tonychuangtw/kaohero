/* 整卷作答與付費方案頁的流程檢查（2026-12-25 客人逛站回報的幾項）：node test/smoke-paper.mjs
   約 10 秒，跟 smoke.mjs 分開、可以同時跑。離開碼 1＝有失敗、2＝找不到瀏覽器 */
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
const PID = 'pha-115-2-ph1', PNAME = '115 年第二次　藥學（一）';

const browser = await chromium.launch({ executablePath: exe });
try {
  // iPhone Duo 外屏橫的（最矮的視口）與一般桌機
  for (const [w, h] of [[594, 368], [1200, 800]]) {
    console.log(`寬 ${w} 高 ${h}`);
    const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width: w, height: h } });
    const page = await ctx.newPage(), errs = [];
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => errs.push(e.message));
    await page.route('**/*', r => {
      const x = new URL(r.request().url());
      if (x.hostname !== 'kaohero.com') return r.abort();
      let f = resolve(ROOT, '.' + decodeURIComponent(x.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f += '/index.html';
      return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
    });
    const btn = t => page.locator('#main .btn', { hasText: t }).first(), meta = page.locator('.qmeta').first();
    const at = n => page.waitForFunction(k => { const e = document.querySelector('.qmeta'); return e && e.textContent.includes('第 ' + k + ' / '); }, n).then(() => true, () => false);

    await page.goto('https://kaohero.com/#/paper/' + PID);
    ok(await at(1) && (await meta.textContent()).includes(PNAME), '整卷作答時題目上方寫哪一份卷');
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), '加了卷名沒有橫向溢出');
    await btn('跳過這一題').click();
    ok(await at(2), '沒作答也能跳到下一題');
    await btn('上一題').click();
    ok(await at(1) && await page.locator('#main .opt:not([disabled])').count() === 4, '跳過的題能按「上一題」回來作答');
    ok(await btn('上一題').count() === 0, '第 1 題沒有「上一題」');
    await btn('跳過這一題').click(); await at(2);
    await page.locator('#main .opt').first().click();
    await btn('下一題').waitFor();
    ok(await btn('跳過這一題').count() === 0, '作答後不再出現「跳過這一題」');
    const wrong = await page.evaluate(() => JSON.parse(localStorage.getItem('kaohero.v1')).wrong.map(x => x.k || JSON.stringify(x)).join());
    ok(!/#1\b|"n":1[,}]/.test(wrong), '跳過的題不會進錯題本');
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    ok(await page.evaluate(() => scrollY > 0), '（前提）按結束前頁面有往下捲');
    await btn('結束並看成績').click();
    await btn('再做一次').waitFor();
    ok(await page.evaluate(() => scrollY === 0), '結束後直接回到最上面看分數');
    // 登入狀態晚到的重畫不能把人拉回頂端
    await page.evaluate(() => { scrollTo(0, 200); window.dispatchEvent(new Event('kh-pay')); });
    ok(await page.evaluate(() => scrollY > 0), '結果頁重畫不會把捲動位置拉走');
    await page.evaluate(() => { location.hash = '#/'; });
    await btn('再做一次').click();
    ok(await at(1), '「再做一次」從第 1 題重新開始');

    await page.evaluate(() => { location.hash = '#/plans'; });
    await page.locator('.mk-sel option').first().waitFor({ state: 'attached' });
    const t = await page.locator('.mk-sel option').evaluateAll(a => a.map(o => o.textContent.split('　已練')[0]));
    const n = await page.evaluate(() => new Set(window.APP_EXAMS.map(e => e.subj)).size);
    ok(t.length === n && new Set(t).size === n, `付費方案頁 ${t.length} 個科目沒有同名`);
    // 兩次複查都判詳解有錯的題，作答後要在詳解上方看得到警語（2026-12-26）；挑題號最小的那題，少按幾次跳過
    const NX = JSON.parse(readFileSync(ROOT + '/js/data/noexp.js', 'utf8').match(/window\.APP_NOEXP = ([\s\S]*);\s*$/)[1]), dbt = NX.dbt || {};
    const dp = Object.entries(dbt).sort((x, y) => x[1][0] - y[1][0])[0];
    if (dp) {
      await page.evaluate(p => { location.hash = '#/paper/' + p; }, dp[0]);
      await at(1);
      for (let i = 1; i < dp[1][0]; i++) { await btn('跳過這一題').click(); await at(i + 1); }
      await page.locator('#main .opt').first().click();
      ok(await page.locator('.fb-law.fb-dbt + .fb-fold').waitFor().then(() => page.locator('.fb-dbt', { hasText: NX.msg.dbt }).waitFor()).then(() => true, () => false), `存疑的詳解上方有警語（${dp[0]}#${dp[1][0]}）`);
      // 判定有誤的詳解預設收合、看得到正解；點開才看得到原詳解（2026-12-27）
      const xp = page.locator('.fb-dbt + details.fb-fold .fb-exp');
      ok(await xp.count() === 1 && !await xp.isVisible() && await page.locator('.fb-dbt .fb-key', { hasText: '標準答案' }).isVisible(), '有誤的詳解先收合，只露出正解與警語');
      if (process.env.SHOT) await page.locator('.fb-dbt').scrollIntoViewIfNeeded().then(() => page.screenshot({ path: process.env.SHOT + '-' + w + '.png' }));
      await page.locator('.fb-fold summary').click(); ok(await xp.isVisible(), '點開看得到原詳解');
    }
    ok(!errs.length, '沒有程式錯誤' + (errs[0] ? '：' + errs[0] : ''));
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(bad ? `\n✗ ${bad} 項失敗` : '\n全部通過');
process.exit(bad ? 1 : 0);
