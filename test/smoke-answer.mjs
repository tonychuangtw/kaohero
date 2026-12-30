process.env.TMPDIR = '/var/tmp';
// 考後答案頁「先存作答」實跑（三種 Duo 尺寸）：存 → 複製 → 公布後帶入對分 → 清除；不能存的瀏覽器要提示。約 15 秒
// 用法：node test/smoke-answer.mjs [截圖目錄]　三種考試的公布前後頁由 answer-save-hook.js 現產，不連外、不動正式檔
import { createServer } from 'node:http'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.KH_PLAYWRIGHT || path.join(os.homedir(), 'TelegramClaude/muming-clinic/node_modules/playwright-core'));
const ROOT = path.resolve(import.meta.dirname, '..'), SHOT = process.argv[2]; if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'kh-ans-')), IDS = ['pha-116-1', 'mlt-116-1', 'pt-116-1'];
process.once('exit', () => fs.rmSync(T, { recursive: true, force: true }));
let phase = 'before', bad = 0; const ok = (n, v, got) => { if (!v) { bad++; console.log('✗', n, '→', got); } };
for (const ID of IDS) for (const AFTER of ['', ID.replace('116-1', '115-2')]) {
  fs.mkdirSync(`${T}/${ID}`, { recursive: true });
  execFileSync('node', ['-r', './test/answer-save-hook.js', 'tools/build-pages.js'], { cwd: ROOT, env: { ...process.env, OUT: `${T}/${ID}`, ID, AFTER } });
}
const srv = createServer((q, r) => {
  const u = new URL(q.url, 'http://x').pathname, m = u.match(/^\/answer\/([\w-]+)\/$/);
  const f = m ? `${T}/${m[1]}/${phase}.html` : path.join(ROOT, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': { '.css': 'text/css', '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml' }[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
}).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
const U = `http://127.0.0.1:${srv.address().port}`;
const exe = fs.globSync(process.env.HOME + '/.cache/ms-playwright/chromium-*/chrome-linux64/chrome').sort().pop();
const b = await chromium.launch({ executablePath: exe });
const mk = n => Array.from({ length: n }, (_, i) => 'ABCD'[i % 4]).join('');
try {
  const S = [[382, 669], [594, 368], [951, 620]], P = [];
  for (let i = 0; i < 3; i++) for (const [w, h] of S) {
    const c = await b.newContext({ viewport: { width: w, height: h }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(), er = [], ev = [];
    await p.addInitScript(() => { window.__ev = []; Object.defineProperty(window, 'khHit', { get: () => e => window.__ev.push(e), set() {} }); });
    await p.route(x => x.hostname !== '127.0.0.1', r => r.abort()); p.on('pageerror', e => er.push(e.message)); p.on('dialog', d => d.accept());
    P.push({ c, p, er, w, id: IDS[i], url: `${U}/answer/${IDS[i]}/` });
  }
  const of = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const tx = p => p.evaluate(() => [...document.querySelectorAll('.sc output')].map(o => o.textContent));
  await Promise.all(P.map(async x => {
    const { p, w } = x, n = x.id + ' ' + w; await p.goto(x.url); const A = p.locator('.sc textarea');
    ok(n + ' 公布前不溢出', await of(p) === 0, await of(p));
    await A.nth(0).fill(mk(80)); await A.nth(1).fill('abcda bc'); const o = await tx(p);
    ok(n + ' 存了幾題', o[0].startsWith('已存 80／80') && o[1].startsWith('已存 7／'), o.join('|'));
    ok(n + ' 存檔事件', (await p.evaluate(() => __ev.join())) === 'answer_save,answer_save', await p.evaluate(() => __ev.join()));
    if (SHOT) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${SHOT}/before-${x.id}-${w}.png`, fullPage: w === 382 }); }
  }));
  { const p = P[0].p; await p.bringToFront(); await p.click('#ac'); await p.waitForTimeout(200); const v = await p.evaluate(() => navigator.clipboard.readText()); ok('複製全部作答', /^藥學（一）：ABCD[\s\S]*\n藥學（二）：/.test(v), v.slice(0, 60)); }
  phase = 'after';
  await Promise.all(P.map(async x => {
    const { p, w } = x, n = x.id + ' ' + w; await p.goto(x.url); const o = await tx(p);
    ok(n + ' 公布後不溢出', await of(p) === 0, await of(p));
    ok(n + ' 自動帶入對分', /^已帶入你先前存的作答。答對 \d+／80 題/.test(o[0]) && o[1].includes('已輸入 7／') && o[2] === '', o.join('|'));
    const e = await p.evaluate(() => __ev.join()); ok(n + ' 帶回事件', e === 'answer_score,answer_back,answer_score,answer_back', e);
    if (SHOT) { await p.evaluate(() => document.querySelector('.sc').previousElementSibling.scrollIntoView()); await p.screenshot({ path: `${SHOT}/after-${x.id}-${w}.png` }); }
    await p.click('#ax'); await p.reload(); ok(n + ' 清除', (await tx(p)).join('') === '' && await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('kh-ans')).length) === 0, await tx(p));
    ok(n + ' 沒有錯誤', !x.er.length, x.er.join());
  }));
  phase = 'before'; const p = await b.newPage(); await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('x'); } }));
  await p.goto(U + '/answer/pha-116-1/'); await p.locator('.sc textarea').first().fill('ABC'); const o = (await tx(p))[0]; ok('不能存的瀏覽器有提示', o.includes('這個瀏覽器不能存'), o);
} finally { await b.close(); srv.close(); }
console.log('smoke-answer：' + (bad ? bad + ' 項沒過' : '全部通過')); process.exit(bad ? 1 : 0);
