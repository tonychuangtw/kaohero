process.env.TMPDIR = '/var/tmp';
/* 衝刺卷整條流程（2026-12-28 夜檢）：node test/smoke-sprint.mjs [截圖目錄]
   開卷 → 作答 → 重整 → 接續 → 做完 → 分享，並確認進頁記的是 #/sprint/pharm、做完送出一次 sprint_done。
   網域假裝成 kaohero.com、檔案讀本機，計數攔下來看、不會真的送到後端。約 20 秒。離開碼 1＝有失敗、2＝找不到瀏覽器 */
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), HOME = process.env.HOME, SHOT = process.argv[2];
const req = createRequire(import.meta.url);
let chromium;
for (const p of ['playwright-core', HOME + '/TelegramClaude/muming-clinic/node_modules/playwright-core'])
  try { chromium = req(p).chromium; break; } catch { /* 下一個 */ }
const PW = HOME + '/.cache/ms-playwright';
const exe = process.env.CHROMIUM || (existsSync(PW) ? readdirSync(PW) : []).filter(d => /^chromium-\d+$/.test(d)).sort().reverse()
  .map(d => `${PW}/${d}/chrome-linux64/chrome`).find(f => existsSync(f));
if (!chromium || !exe) { console.log('找不到 playwright-core 或 chromium'); process.exit(2); }
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
if (SHOT) mkdirSync(SHOT, { recursive: true });
let bad = 0;
const browser = await chromium.launch({ executablePath: exe });
async function flow(w, h, name) {
  const ok = (c, m) => { console.log(`${c ? '  ✓' : '  ✗'} ${w}×${h} ${m}`); if (!c) bad++; };
  const ctx = await browser.newContext({ locale: 'zh-TW', viewport: { width: w, height: h }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage(), errs = [], hits = [];
  page.setDefaultTimeout(15000); page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { navigator.sendBeacon = () => false; try { delete Navigator.prototype.share; } catch (e) {} });   // 走 fetch 才攔得到內容；拿掉 share 走複製連結
  await page.route('**/*', r => {
    const x = new URL(r.request().url());
    if (x.pathname === '/api/kgh/hit') { try { hits.push(JSON.parse(r.request().postData())); } catch { /* 空的 */ } return r.fulfill({ status: 204, body: '', headers: { 'access-control-allow-origin': '*' } }); }
    if (x.hostname !== 'kaohero.com') return r.abort();
    let f = resolve(ROOT, '.' + decodeURIComponent(x.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f += '/index.html';
    return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
  });
  const btn = t => page.locator('#main .btn', { hasText: t }).first();
  const at = n => page.waitForFunction(k => { const e = document.querySelector('.qmeta'); return e && e.textContent.includes('第 ' + k + ' / '); }, n).then(() => true, () => false);
  const flat = async m => ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), m + '沒有橫向溢出');
  const shot = async s => { if (!SHOT) return; await page.waitForTimeout(700);   /* 等換頁淡入跑完 */ await page.screenshot({ path: `${SHOT}/${name}-${s}.png` }); };
  const answer = async (a, b) => { for (let i = a; i <= b; i++) { if (!await at(i)) return false; await page.locator('#main .opt').first().click(); if (i < 50) await btn('下一題').click(); } return true; };
  await page.goto('https://kaohero.com/?utm_source=sprint#/sprint/pharm');
  await btn('開始作答').waitFor(); await flat('開卷頁'); await shot('1-start');
  await btn('開始作答').click();
  ok(await answer(1, 3), '答完前 3 題'); await at(4); await flat('作答頁'); await shot('2-quiz');
  ok(!hits.some(x => x.e === 'sprint_done'), '還沒做完不送 sprint_done');
  await page.reload();
  await page.goto('https://kaohero.com/#/sprint/pharm'); await btn('接續作答').waitFor();
  ok((await btn('接續作答').textContent()).includes('3 / 50'), '重整後看得到「接續作答（3 / 50）」'); await shot('3-resume');
  await btn('接續作答').click(); ok(await at(4), '接續從第 4 題開始');
  ok(await answer(4, 50), '答到第 50 題');
  await page.waitForTimeout(200);
  const done = hits.filter(x => x.e === 'sprint_done');
  ok(done.length === 1, `做完送出一次 sprint_done（${JSON.stringify(done)}；traffic.py 只認事件名，頁面是作答頁 #/quiz）`);
  ok(hits.some(x => !x.e && x.p === '/#/sprint/pharm') && !hits.some(x => x.p === '/#/sprint'), '進頁記的是 #/sprint/pharm');
  ok(hits.some(x => x.e === 'utm:sprint'), '分享連結進來記得到 utm:sprint');
  await btn('看結果').click(); await btn('把這份卷傳給同學').waitFor(); await flat('結算頁'); ok(await page.evaluate(() => scrollY === 0), '結算頁從最上面開始看'); await shot('4-result');
  ok(await page.locator('.sp-list li').count() === 6, '結算列出六科');
  await btn('把這份卷傳給同學').click();
  ok(await page.evaluate(() => navigator.clipboard.readText()) === 'https://kaohero.com/?utm_source=sprint#/sprint/pharm', '分享複製到正確連結');
  ok(await page.evaluate(() => !JSON.parse(localStorage.getItem('kaohero.sprint') || '{}').pharm), '做完清掉進度');
  ok(!errs.length, '沒有程式錯誤 ' + errs.join('；')); await ctx.close();
}
try { await Promise.all([flow(382, 700, 'cover'), flow(594, 368, 'cover-land'), flow(951, 620, 'open-land')]); }
catch (e) { bad++; console.log('  ✗ 流程中斷：' + e.message.split('\n')[0]); }
finally { await browser.close(); }
console.log(bad ? `🔴 ${bad} 項沒過` : '全部通過'); process.exit(bad ? 1 : 0);
