#!/usr/bin/env node
/* quality-stat.js — 題庫品質數字：沒有詳解的題各是什麼情形、各考試跳過率、跳過超過 15% 的卷（0 token）。
   用法：node tools/quality-stat.js            印總表與各考試跳過率
         node tools/quality-stat.js --papers   再列跳過超過 15% 的卷
         node tools/quality-stat.js --page     把總表寫進案子頁 plans/kaohero/data-quality.md 的 <!-- stat --> 區段，存疑詳解（已上架）依原因、考試的表寫進 <!-- doubt --> 區段 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), { kindOf } = require('./skip-kind.js');
const skips = require('./exp-skips.json'), Q = require('./release-queue.json');
const held = new Set([...Q.queue, ...Q.preparing].flatMap(g => g.pids));
const T = { live: {}, held: {} }, ex = {}, hot = [];
for (const f of fs.readdirSync(path.join(ROOT, 'js/data/exam'))) {
  const pid = f.slice(0, -3); global.window = {};
  require(path.join(ROOT, 'js/data/exam', f));
  const P = window.APP_EXAM_PAPERS[pid], t = T[held.has(pid) ? 'held' : 'live'];
  const sk = new Map((skips[pid] || []).map(x => [x.n, kindOf(x)]));
  const add = k => { t[k] = (t[k] || 0) + 1; };
  const e = ex[pid.split('-')[0]] = ex[pid.split('-')[0]] || { n: 0, s: 0, k: {} };
  let s = 0;
  for (const q of P.qs) {
    add('n'); e.n++;
    if (q.note) add('note');
    if (q.exp) { add('exp'); continue; }
    if (q.void) { add('void'); continue; }
    if (q.alt && !q.note) { add('alt'); continue; }
    const k = sk.get(q.n);
    if (k && k !== 'defer') { s++; e.s++; e.k[k] = (e.k[k] || 0) + 1; }
    if (q.note) continue;
    add(k && k !== 'defer' ? 'skip' : 'todo');
  }
  if (s / P.qs.length > .15) hot.push([pid, s, P.qs.length]);
}
const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(5, 10).replace('-', '/');
const c = (t, k) => (t[k] || 0).toLocaleString('en-US');
const row = (name, k) => `| ${name} | ${c(T.live, k)} | ${c(T.held, k)} |`;
const table = [`| ${day} 題數 | 已上架 | 待上架 |`, '|---|---:|---:|', row('全部', 'n'), row('有詳解', 'exp'), row('有勘誤提醒', 'note'),
  row('送分題（不寫詳解）', 'void'), row('多答案題（不寫詳解）', 'alt'), row('空白：答案有爭議或依據不足', 'skip'), row('空白：還沒寫', 'todo')].join('\n');
console.log(table + '\n');
Object.entries(ex).sort((a, b) => b[1].s / b[1].n - a[1].s / a[1].n).forEach(([k, e]) =>
  console.log(k.padEnd(5), (e.s / e.n * 100).toFixed(1).padStart(5) + '%', `${e.s}／${e.n}`, JSON.stringify(e.k)));
hot.sort((a, b) => b[1] / b[2] - a[1] / a[2]);
console.log(`跳過超過 15% 的卷：${hot.length}`);
if (process.argv.includes('--papers')) hot.forEach(h => console.log(h[0], `${h[1]}／${h[2]}`));
/* 站上掛著存疑警語的題（只算已上架），判法同 exp-doubt-live.js */
function doubtTable() {
  global.window = {}; require(path.join(ROOT, 'js/data/exams.js'));
  const DL = require('./exp-doubt-live.js'), name = {}, exam = {};
  window.APP_CATS.forEach(c => c.exams.forEach(e => { name[e.id] = e.name; }));
  window.APP_EXAMS.forEach(e => { exam[e.id] = name[e.exam] || e.exam; });
  const live = window.APP_EXAMS.length && (p => exam[p]);
  window.APP_EXAM_PAPERS = {};
  const getq = (p, n) => {
    if (!live(p)) return null;
    if (!window.APP_EXAM_PAPERS[p]) { const f = path.join(ROOT, 'js/data/exam', p + '.js'); delete require.cache[f]; require(f); }
    return window.APP_EXAM_PAPERS[p].qs.find(q => q.n === n);
  };
  const m = DL.pick(ROOT, getq), sev = {}, why = {}, ex = {}, add = (o, k, s) => { (o[k] = o[k] || { 重: 0, 輕: 0 })[s]++; };
  for (const s in m) for (const p in m[s]) for (const n of m[s][p]) { sev[p + '#' + n] = s; add(ex, exam[p], s); }
  for (const x of DL.load(ROOT)) { const k = x.pid + '#' + x.n; if (sev[k] && (x.hand || DL.bothErr(x) || DL.oneErr(x))) { add(why, x.cat || '其他', sev[k]); delete sev[k]; } }
  const sum = o => Object.values(o).reduce((a, v) => a + v.重 + v.輕, 0);
  if (sum(why) !== sum(ex)) throw new Error(`原因合計 ${sum(why)} 跟考試合計 ${sum(ex)} 對不上，漏算：${Object.keys(sev).slice(0, 5).join(' ')}`);   // 2027-01-02 夜檢：漏掉手查留下的「事實」類
  const t = (h, o) => [`| ${h} | 重 | 輕 | 合計 |`, '|---|---:|---:|---:|', ...Object.entries(o).sort((a, b) => b[1].重 + b[1].輕 - a[1].重 - a[1].輕).map(([k, v]) => `| ${k} | ${v.重} | ${v.輕} | ${v.重 + v.輕} |`)].join('\n');
  return `${day}：重 ${DL.count(m.重)} 題、輕 ${DL.count(m.輕)} 題（只算已上架）\n\n${t('原因', why)}\n\n${t('考試', ex)}`;
}
if (process.argv.includes('--page')) {
  const f = path.join(process.env.KH_PLANS || path.join(process.env.HOME, 'TelegramClaude/plans'), 'kaohero/data-quality.md'), s = fs.readFileSync(f, 'utf8');
  const re = /<!-- stat -->[\s\S]*?<!-- \/stat -->/;
  if (!re.test(s)) throw new Error('案子頁沒有 <!-- stat --> 區段');
  const rd = /<!-- doubt -->[\s\S]*?<!-- \/doubt -->/;
  if (!rd.test(s)) throw new Error('案子頁沒有 <!-- doubt --> 區段');
  fs.writeFileSync(f, s.replace(re, () => `<!-- stat -->\n${table}\n<!-- /stat -->`).replace(rd, () => `<!-- doubt -->\n${doubtTable()}\n<!-- /doubt -->`));
  console.log('已更新案子頁');
}
