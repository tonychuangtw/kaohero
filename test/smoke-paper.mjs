process.env.TMPDIR = '/var/tmp';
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
const PID = 'pha-115-2-ph1', PNAME = '115 年第二次　藥學（一）';

const browser = await chromium.launch({ executablePath: exe });
try {
  // iPhone Duo 外屏直、外屏橫（最矮的視口）、展開橫與一般桌機；四種同時跑，各自收集結果再一起印
  await Promise.all([[382, 700], [594, 368], [951, 620], [1200, 800]].map(async ([w, h]) => {
    const log = [`寬 ${w} 高 ${h}`], ok = (c, m) => { log.push((c ? '  ✓ ' : '  ✗ ') + m); if (!c) bad++; };
    try {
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
    // 成績頁的錯題列：點了原地展開題目、選項、正解、詳解（2026-12-30 Clarity 錄影看到箭頭點了沒反應）
    const flat = async m => ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), m + '沒有橫向溢出');
    const shot = async (loc, s) => { if (process.env.SHOT) { await loc.evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 90)); await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.SHOT}-${w}-${s}.png` }); } };
    const Q = await page.evaluate(p => { const q = window.APP_EXAM_PAPERS[p].qs[0]; return { q: q.q, a: q.a, exp: !!q.exp, ok: [q.a].concat(q.alt || []) }; }, PID);
    const pick = [0, 1, 2, 3].find(k => !Q.ok.includes(k));
    await page.locator('#main .opt').nth(pick).click();
    await btn('結束並看成績').click(); await btn('再做一次').waitFor();
    const row = page.locator('#main .itx').first(), head = row.locator('.it'), body = row.locator('.itx-b');
    ok(await head.getAttribute('aria-expanded') === 'false' && await body.count() === 0, '練習成績頁：錯題列一開始是收合的');
    await head.click();
    ok(await body.isVisible() && (await body.locator('.stem').textContent()) === Q.q && await body.locator('.opt').count() === 4, '點了看得到題目與四個選項');
    ok(await body.locator('.opt.correct').count() === Q.ok.length && await body.locator('.opt.wrong').count() === 1, '正解與自己選錯的選項有標出來');
    ok(await body.locator('.fb.no').isVisible() && (!Q.exp || await body.locator('.fb-exp').waitFor().then(() => true, () => false)), '看得到詳解');
    await flat('展開後'); await shot(row, 'row');
    await page.evaluate(() => window.dispatchEvent(new Event('kh-pay')));
    ok(await body.isVisible(), '頁面重畫後展開的題不會自己收起來');
    await head.click(); ok(!await body.isVisible() && await head.getAttribute('aria-expanded') === 'false', '再點一次收起來');

    // 模考成績頁：一題答錯、其餘沒作答
    await page.evaluate(() => { location.hash = '#/mock/pharm/ph1'; });
    await btn('開始模擬考').click(); await page.locator('#main .opt').first().waitFor();
    await page.locator('#main .opt').first().click();
    await btn('交卷').click(); await page.locator('button', { hasText: /^(確定|好|是)/ }).last().click();
    await btn('再考一次').waitFor();
    const last = page.locator('#main .itx').last();
    await last.locator('.it').click();
    ok(await last.locator('.itx-b .stem').isVisible() && await last.locator('.opt.correct').count() >= 1 && await last.locator('.opt.wrong').count() === 0, '模考成績頁：沒作答的題點了看得到題目與正解');
    ok((await last.locator('.fb').textContent()).startsWith('未作答') || (await last.locator('.fb').textContent()).startsWith('⭕'), '沒作答的題寫「未作答」，不寫答錯');
    await flat('模考成績頁展開後'); await shot(last, 'mock');

    // 有箭頭的列一定要點得動；統計頁的科目列、卷別列整列可點
    const fake = () => page.evaluate(() => [...document.querySelectorAll('.it')].filter(e => !!e.querySelector('.go') !== (e.tagName !== 'DIV')).length);
    ok(await fake() === 0, '模考成績頁沒有假箭頭');
    await page.evaluate(() => { location.hash = '#/stats'; });
    await page.locator('a.it[href^="#/subject/"]').first().waitFor();
    ok(await page.locator('a.it[href="#/paper/' + PID + '"]').count() === 1 && await fake() === 0, '統計頁的科目與卷別整列可點');
    await page.evaluate(() => { location.hash = '#/mock'; }); await btn('開始模擬考').waitFor();
    ok(await page.locator('div.it.flat').count() >= 1 && await fake() === 0, '模考紀錄列沒有假箭頭');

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
    // 模考介紹頁：點科目名稱（不是右邊的按鈕）也要能進去
    await page.goto('https://kaohero.com/mock/pharm/');
    await page.locator('.kmk li').first().click({ position: { x: 24, y: 24 } });
    ok(await page.waitForURL(/#\/mock\/pharm\/ph1/).then(() => true, () => false), '模考介紹頁的科目列整列可點');
    ok(!errs.length, '沒有程式錯誤' + (errs[0] ? '：' + errs[0] : ''));
    await ctx.close();
    } catch (e) { ok(false, '中途停住：' + e.message.split('\n')[0]); }
    console.log(log.join('\n'));
  }));
} finally { await browser.close(); }
console.log(bad ? `\n✗ ${bad} 項失敗` : '\n全部通過');
process.exit(bad ? 1 : 0);
