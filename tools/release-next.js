#!/usr/bin/env node
/* release-next.js — 每日小更新：看／放出待上架區（tools/release-queue.json）的下一組。
   用法：node tools/release-next.js            看下一組準備好了沒（不改檔）
         node tools/release-next.js --pop      下一組準備好就移到 done（之後要 build-index、build-pages）
         node tools/release-next.js --pop --force   詳解沒寫完也放
         node tools/release-next.js --peek 2   列出接下來幾組裡可以放的（不改檔）
         node tools/release-next.js --summary [--json]  每週存量摘要（daily-release.sh 週一附在通知；不改檔）
         node tools/release-next.js --law [--week|--year 113] [--json] [pid…]  這幾卷（不給＝整個佇列）有幾題引的法條修過、還沒查（law-impact.json）
         node tools/release-next.js --promote-ready  詳解寫完的 preparing 組移進佇列（exp-worker 叫的）；哪組先寫完就先移；組上有 hold 的不移
         node tools/release-next.js --blank <pid…>  這幾卷有幾題沒有詳解也沒有勘誤（上架通知用）
         node tools/release-next.js --upcoming-notes [天數，預設 7] [--json]  接下來幾天要上架的卷還有幾題空白、哪幾科最多（日報一行；先補這些科）
   上架順序在 tools/release-order.js：21 天內要考的 → 複查過的 → 考期近的 → 年度新的（2026-12-27 Tony #TDF4）。每次讀檔都排一次，入列時不用管位置。
   「準備好」＝那組每一卷都沒有「可寫但未寫」的題（判法同 exp-next.js：排除廢題、多答案、exp-skips 記過的題）。
   另外兩個關卡（2026-12-29 夜檢）：damaged＝組內還有轉檔毀損沒修的題（exp-skips 的 kind damaged）；
   sample＝新收的考試詳解還差幾題抽驗（tools/release-gate.json：每種考試要簽過幾題上架前抽驗單；鍵寫 cus-113 就只管那一年、只算那一年抽的題）；
   recheck＝抽驗錯 2 題以上的考試還有幾卷沒整卷複查（tools/release-recheck.json：{考試: 原因}，複查紀錄看 exp-review-log.jsonl）。
   被擋的組（詳解沒寫完、修法未核、抽驗沒簽、壞題沒修、新考試沒抽驗）會跳過，往後找第一個能放的（2026-12-28 夜檢；以前一組被擋就全站停更），跳過的列在 skipped。
   全部都被擋時印第一組與原因；讀不到抽驗紀錄（check.json）一律停放。
   輸出一行 JSON：{name, pids, ready, left, law, unsigned, damaged, sample, recheck, queued, skipped:[{同左幾欄}]}；--pop 成功時多 popped:true。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const QF = path.join(ROOT, 'tools/release-queue.json');
const args = process.argv.slice(2);
const Q = JSON.parse(fs.readFileSync(QF, 'utf8'));
global.window = {};   // 題庫檔 require 一次就快取，window 中途不能重設
const year = g => +(/^\d+/.exec(g.name) || [0])[0];
const { sort } = require('./release-order');
sort(Q.queue);
let skips = {};
try { skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8')); } catch {}

function remaining(g) {
  let left = 0;
  g.pids.forEach(pid => {
    const f = path.join(ROOT, 'js/data/exam', pid + '.js');
    if (!fs.existsSync(f)) { left += 999; return; }
    require(f);
    const p = window.APP_EXAM_PAPERS[pid];
    const sk = new Set((skips[pid] || []).map(s => s.n));
    left += p.qs.filter(q => !q.exp && !q.note && !q.void && !q.alt && !sk.has(q.n)).length;
  });
  return left;
}

function blanks(pids) {
  let blank = 0, total = 0;
  pids.forEach(pid => {
    require(path.join(ROOT, 'js/data/exam', pid + '.js'));
    const qs = window.APP_EXAM_PAPERS[pid].qs;
    total += qs.length;
    blank += qs.filter(q => !q.exp && !q.note && !q.void).length;
  });
  return { blank, total };
}

// 引的法條修過、還沒查的題：{pid, n, law, after, hit}。after＝考試那年或之後才施行；hit＝內文真的提到改動處
function lawHits(pids) {
  const LP = require('./law-pending'), { I, C } = lawHits.db || (lawHits.db = LP.load(ROOT));   // 核對過的（law-review.py --ok）要比修法時點晚才算
  const want = new Set(pids), m = new Map();
  for (const x of LP.active(I, ['on', 'ask'])) {
    const hit = new Set(x.hit || []);
    for (const [pid, n] of x.qs) {
      if (!want.has(pid) || LP.checked(C, pid + '#' + n, x)) continue;
      const k = pid + '#' + n, o = m.get(k) || { pid, n, law: `${x.law} ${x.art || '整部'}`, after: false, hit: false };
      if (hit.has(k) && !o.hit) { o.hit = true; o.law = `${x.law} ${x.art}`; }
      if (Math.floor((x.eff || x.date) / 10000) >= +pid.split('-')[1] + 1911) o.after = true;
      m.set(k, o);
    }
  }
  return [...m.values()].sort((a, b) => b.hit - a.hit || b.after - a.after);
}

if (args.includes('--ready-groups')) {
  const limit = +args[args.indexOf('--ready-groups') + 1] || 14;
  fs.writeSync(1, JSON.stringify(upcoming(limit)));
  process.exit(0);
}
if (args.includes('--week-pids')) {
  fs.writeSync(1, JSON.stringify(upcoming((+process.env.PER_DAY || 2) * 7).flatMap(g => g.pids)));
  process.exit(0);
}

if (args.includes('--law')) {
  let p = args.filter(a => !a.startsWith('--') && !/^\d+$/.test(a));
  const scoped = p.length > 0 || args.includes('--week') || args.includes('--year');   // 帶了範圍就不退回整個佇列（篩到空＝0 題）
  if (args.includes('--week')) p = upcoming((+process.env.PER_DAY || 2) * 7, true).flatMap(g => g.pids);
  if (args.includes('--year')) p = Q.queue.filter(g => year(g) >= +args[args.indexOf('--year') + 1]).flatMap(g => g.pids);
  const r = lawHits(scoped ? p : Q.queue.flatMap(g => g.pids));
  fs.writeSync(1, (args.includes('--json') ? JSON.stringify(r) : r.length) + '\n');   // console.log 接管線時 process.exit 會截斷大輸出
  process.exit(0);
}

// 還沒寫的詳解要多久：拿 exp-worker 紀錄最近 200 卷的實際秒數與牌價算（訂閱不另收費，金額只看用量大小）
function workLeft() {
  const left = fs.readdirSync(path.join(ROOT, 'js/data/exam')).filter(f => f.endsWith('.js'))
    .reduce((a, f) => a + remaining({ pids: [f.slice(0, -3)] }), 0);
  let t = '';
  try {
    const L = fs.readFileSync(process.env.EXP_LOG || path.join(require('os').homedir(), '.claude/exp-worker.log'), 'utf8');
    const r = [...L.matchAll(/寫 (\d+)／待 \d+ .*cost=\$([\d.]+) .*? (\d+)s$/gm)].slice(-200);
    const s = i => r.reduce((a, x) => a + +x[i], 0), q = s(1);
    if (q) t = `，照最近 ${r.length} 卷的速度，3 條同時寫約 ${Math.ceil(left * s(3) / q / 3600 / 3)} 小時，用量約等於 API 牌價 US$${Math.round(left * s(2) / q)}`;
  } catch {}
  return `還沒寫的詳解 ${left.toLocaleString()} 題${t}。`;
}

// 接下來 N 天要上架的空白題（沒詳解、沒勘誤、非送分）{pid:[題號]}；skip-recheck 先看這些（2026-12-13 夜檢）
if (args.includes('--upcoming-list')) {
  const days = +(args.find(a => /^\d+$/.test(a)) || 7), out = {};
  for (const g of upcoming((+process.env.PER_DAY || 2) * days)) for (const pid of g.pids) {
    const f = path.join(ROOT, 'js/data/exam', pid + '.js');
    if (!fs.existsSync(f)) continue;
    require(f);
    const ns = window.APP_EXAM_PAPERS[pid].qs.filter(q => !q.exp && !q.note && !q.void && !q.alt).map(q => q.n);
    if (ns.length) out[pid] = ns;
  }
  console.log(JSON.stringify(out));
  process.exit(0);
}

if (args.includes('--upcoming-notes')) {   // 2026-12-11 夜檢：上架前預警
  const days = +(args.find(a => /^\d+$/.test(a)) || 7), groups = upcoming((+process.env.PER_DAY || 2) * days);
  const bySubj = {}; let blank = 0, total = 0;
  for (const g of groups) for (const pid of g.pids) {
    const f = path.join(ROOT, 'js/data/exam', pid + '.js');
    if (!fs.existsSync(f)) continue;
    require(f);
    const p = window.APP_EXAM_PAPERS[pid], b = p.qs.filter(q => !q.exp && !q.note && !q.void && !q.alt).length;
    total += p.qs.length; blank += b;
    const k = (p.title || pid).replace(/^\d+\s*年(第[一二]次)?\s*/, '').trim();
    const o = bySubj[k] || (bySubj[k] = { subj: k, blank: 0, total: 0 });
    o.blank += b; o.total += p.qs.length;
  }
  const top = Object.values(bySubj).filter(o => o.blank).sort((a, b) => b.blank / b.total - a.blank / a.total || b.blank - a.blank).slice(0, 3);
  const r = { days, groups: groups.length, total, blank, top };
  if (args.includes('--json')) console.log(JSON.stringify(r));
  else console.log(`接下來 ${days} 天（${groups.length} 組、${total} 題）有 ${blank} 題空白（沒詳解也沒勘誤）`
    + (top.length ? '，空白比例最高：' + top.map(o => `${o.subj} ${o.blank}／${o.total}`).join('、') : ''));
  process.exit(0);
}

if (args.includes('--blank')) {
  console.log(blanks(args.filter(a => !a.startsWith('--'))).blank);
  process.exit(0);
}

if (args.includes('--summary')) {
  const perDay = +process.env.PER_DAY || 2;
  const states = Q.queue.map(state), available = states.filter(x => x.ready), ready = available.length;
  const held = states.filter(x => !x.ready);
  // 檔案數：上次部署的數字＋每卷 2 檔（靜態頁＋題庫 .js；12/11 起待上架的 .js 全不上 Pages，release-hidden-assets.js）。
  // Pages 一次部署上限 2 萬，cf-deploy 到 19,500 就停（2026-12-13 夜檢：原本 queue 只算 1 檔、少估約 2 千）
  let now = 0;
  try { now = +(fs.readFileSync(path.join(require('os').homedir(), '.claude/cf-deploy.log'), 'utf8').match(/（(\d+) 檔）/g) || ['0']).pop().replace(/\D/g, ''); } catch {}
  const n = gs => gs.reduce((a, g) => a + g.pids.length, 0);
  const STOP = 19500, WARN = 17000, files = now + 2 * n(Q.queue) + 2 * n((Q.preparing || []).filter(g => !g.hold));
  const filesWithHold = files + 2 * n((Q.preparing || []).filter(g => g.hold));
  // 警告看「現在」到 17,000，或全部放完後離停止線不到 1,500（2026-12-27 夜檢：原本拿放完的估計數比 17,000，還有四個月就每週喊搬）
  const tight = now >= WARN || STOP - files < 1500, end = lastDay(Math.ceil(ready / perDay)),
    endAll = lastDay(Math.ceil((Q.queue.length + (Q.preparing || []).length) / perDay));   // 準備中的也算進去（2026-12-29 夜檢）
  if (args.includes('--json')) { console.log(JSON.stringify({ queued: Q.queue.length, ready, blocked: held.length, filesWithHold, nocheck: !!unsigned.nocheck, preparing: (Q.preparing || []).length, perDay, end, endAll, now, files, stop: STOP, tight })); process.exit(0); }
  const high = [...Q.queue, ...(Q.preparing || [])].flatMap(g => g.pids)
    .map(pid => { const b = blanks([pid]); return { pid, k: (skips[pid] || []).length, total: b.total }; })
    .filter(x => x.k / x.total > 0.15).sort((a, b) => b.k / b.total - a.k / a.total);
  const week = available.slice(0, perDay * 7).map(g => g.name);
  console.log(`📦 待上架 ${Q.queue.length} 組，現在能放的 ${ready} 組，每天 ${perDay} 組約可放 ${Math.ceil(ready / perDay)} 天（台北 ${end} 放完）；準備區另有 ${(Q.preparing || []).length} 組，全部解除後估計放完日為台北 ${endAll}。`);
  if (unsigned.nocheck) console.log('⚠️ 讀不到抽驗紀錄，暫停放行。');
  if (held.length) console.log('先擋著的 ' + held.length + ' 組（原因可重疊）：' +
    Object.entries({ left:'未寫完', law:'修法', unsigned:'未簽', damaged:'壞題', sample:'待抽驗', recheck:'待整卷複查' })
      .map(([k,label]) => label + ' ' + held.filter(x => x[k]).length).join('、'));
  console.log('這週會放：' + (week.join('、') || '沒有'));
  if (now) console.log(`現在部署 ${now} 檔，含 hold 估計 ${filesWithHold} 檔，不含 hold 估計 ${files} 檔，離 cf-deploy 停止線 ${STOP} 還剩 ${STOP - files} 檔` + (tight ? '，⚠️ 該把題庫 .js 搬到 R2 了。' : '。'));
  if (high.length) console.log(`跳過超過 15% 題目的卷有 ${high.length} 份，最高的是 ` +
    high.slice(0, 5).map(x => `${x.pid}（${x.k}／${x.total}）`).join('、') + '。');
  console.log(workLeft());
  const lw = lawHits(upcoming(perDay * 7, true).flatMap(g => g.pids)), top = lw.filter(x => x.hit);
  const all = lawHits(Q.queue.flatMap(g => g.pids)).filter(x => x.hit);
  console.log(`整個佇列內文提到修法處、還沒核對的剩 ${all.length} 題（擋著 ${held.filter(x => x.law).length} 組）。`);
  if (lw.length) console.log(`這週要放的卷有 ${lw.length} 題引的法條修過、還沒查，內文真的提到改動處的 ${top.length} 題` +
    (top.length ? '：' + top.slice(0, 10).map(x => `${x.pid} 第 ${x.n} 題（${x.law}${x.after ? '，考後才修' : ''}）`).join('、') + (top.length > 10 ? '…' : '') : '') + '。');
  process.exit(0);
}

// Called by the worker under the same lock as daily-release.sh.
if (args.includes('--promote-ready')) {
  const names = [];
  Q.preparing = (Q.preparing || []).filter(g => {
    if (g.hold || remaining(g)) return true;   // hold＝詳解寫完也先留著的原因（例：題本還沒搬 R2，怕超過部署檔數）；放行就刪掉那欄
    Q.queue.push(g); names.push(g.name); return false;
  });
  sort(Q.queue);
  if (names.length) {
    const temp = QF + '.tmp-' + process.pid;
    fs.writeFileSync(temp, JSON.stringify(Q, null, 1) + '\n');
    fs.renameSync(temp, QF);
    console.log(names.join('、'));
  }
  process.exit(0);
}

// --peek N：列出今天會放的組（不改檔）
if (args.includes('--peek')) {
  const names = [];
  for (const x of Q.queue) {
    if (names.length >= (+args[args.indexOf('--peek') + 1] || 1)) break;
    const s = state(x); if (s.nocheck) break; if (!s.ready) continue;
    names.push(x.name + '（' + x.pids.length + ' 卷）');
  }
  console.log(names.join('、'));
  process.exit(0);
}

// 空白題補寫的抽驗還沒簽（或簽了 bad）的卷不放（2026-12-23 夜檢）。紀錄在 exp-review.py 的 check.json：list＝開過的單，pool＝還沒湊滿開單的
function unsigned(pids) {
  const S = process.env.REVIEW_STATE || path.join(require('os').homedir(), '.cache/kaohero/review');
  // 讀不到抽驗紀錄＝不知道簽了沒，整組先停放並通知（2026-12-24 夜檢；以前當成都簽了，會直接上架）
  let c; try { c = JSON.parse(fs.readFileSync(path.join(S, 'check.json'), 'utf8')); if (!Array.isArray(c.list)) throw 0; } catch { unsigned.nocheck = true; return pids.slice(); }
  const keys = [...(c.list || []).filter(x => x.status !== 'ok').flatMap(x => x.papers), ...(c.pool || []).map(x => x.join('/'))].filter(k => k.startsWith('blank/'));
  const bad = new Set();
  for (const k of keys) try { for (const r of JSON.parse(fs.readFileSync(path.join(S, k + '.json'), 'utf8')).rows) if (r.take) bad.add(r.p.pid); } catch { }
  // 上架前抽驗錯 2 題以上、加抽的單還沒簽：那幾組先不放（2026-12-27 夜檢）
  for (const x of c.list) if (x.status !== 'ok') (x.hold || []).forEach(p => bad.add(p));
  return pids.filter(p => bad.has(p));
}

// 轉檔毀損、還沒對原卷修好的題（2026-12-29 夜檢：以前照放，考生看到的是壞題）
function damaged(pids) {
  let count = 0;
  for (const p of pids) {
    const bad = (skips[p] || []).filter(s => s.kind === 'damaged');
    if (!bad.length) continue;
    const file = path.join(ROOT, 'js/data/exam', p + '.js');
    if (fs.existsSync(file)) require(file);
    const qs = window.APP_EXAM_PAPERS?.[p]?.qs || [];
    count += bad.filter(s => { const q = qs.find(x => x.n === s.n); return !q?.exp && !q?.note; }).length;
  }
  return count;
}

// 實際放行順序。週檢另保留擋在遞補組前面的修法題。
function upcoming(limit, includeLaw = false) {
  const groups = [];
  let count = 0;
  for (const g of Q.queue) {
    const st = state(g);
    if (st.ready || (includeLaw && st.law)) groups.push(g);
    if (st.ready && ++count >= limit) break;
  }
  return groups;
}


// 新收的考試第一次上架前要抽驗過幾題（release-gate.json：{"ins":40}）。只算「上架前」單（check pre）簽過的，手改單是挑錯的題、不算抽樣。回還差幾題，0＝可以放
function sampleLeft(pids) {
  const gate = sampleLeft.gate || (sampleLeft.gate = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-gate.json'), 'utf8')); } catch { return {}; } })());
  const S = process.env.REVIEW_STATE || path.join(require('os').homedir(), '.cache/kaohero/review');
  let list = []; try { list = JSON.parse(fs.readFileSync(path.join(S, 'check.json'), 'utf8')).list || []; } catch { }   // 讀不到由 unsigned() 擋
  const items = list.filter(x => x.status === 'ok' && (x.papers || [])[0] === 'pre').flatMap(x => x.items || []);
  const keys = new Set(pids.flatMap(p => { const [e, y] = p.split('-'); return [e, e + '-' + y]; }));
  return Math.max(0, ...[...keys].filter(k => gate[k]).map(k => gate[k] - new Set(items.filter(i => i.startsWith(k + '-'))).size));
}

// 抽驗錯 2 題以上的考試，每一卷都複查過才放（release-recheck.json：{"ins":"原因"}）。回還沒複查的卷數
function recheckLeft(pids) {
  const R = recheckLeft.list || (recheckLeft.list = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-recheck.json'), 'utf8')); } catch { return {}; } })());
  const need = pids.filter(p => R[p.split('-')[0]]);
  if (!need.length) return 0;
  const done = recheckLeft.done || (recheckLeft.done = require('./release-order.js').reviewed());
  return need.filter(p => !done.has(p)).length;
}

// 這一組能不能放。內文真的提到修法改動處、還沒核的題（hit）大於 0 就不放（2026-12-19 夜檢）；只引到條號沒碰改動處的不擋
function state(g) {
  const left = remaining(g), law = left === 0 ? lawHits(g.pids).filter(x => x.hit).length : 0, uns = unsigned(g.pids).length;
  const dam = damaged(g.pids), sample = sampleLeft(g.pids), recheck = recheckLeft(g.pids);
  const o = { name: g.name, pids: g.pids, ready: left === 0 && law === 0 && !uns && !dam && !sample && !recheck, left, law, unsigned: uns, damaged: dam, sample, recheck };
  if (unsigned.nocheck) o.nocheck = true;
  return o;
}

if (!Q.queue.length) { console.log(JSON.stringify({ queued: 0 })); process.exit(0); }
const force = args.includes('--force'), skipped = [];
let at = 0, out = state(Q.queue[0]);
const first = out;
while (!out.ready && !out.nocheck && !force && ++at < Q.queue.length) {
  skipped.push({ name: out.name, left: out.left, law: out.law, unsigned: out.unsigned, damaged: out.damaged, sample: out.sample, recheck: out.recheck, pids: out.pids });
  out = state(Q.queue[at]);
}
if (!out.ready && !force) { out = first; skipped.length = 0; }   // 沒有一組能放：講第一組的原因
out.queued = Q.queue.length; out.skipped = skipped;
if (args.includes('--pop') && (out.ready || force)) {
  const g = Q.queue.splice(at, 1)[0];
  Q.done.push({ name: g.name, n: g.pids.length,
    day: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10) });
  fs.writeFileSync(QF, JSON.stringify(Q, null, 1) + '\n');
  out.popped = true;
}
console.log(JSON.stringify(out));

// 每天 07:00 上架：今天 07:00 前跑算今天是第 1 天，之後算明天起（台北時間；案子頁的放完日照這個寫，2026-12-13 夜檢）
function lastDay(days) {
  if (!days) return '—';
  const tp = new Date(Date.now() + 8 * 3600e3);
  const start = tp.getUTCHours() < 7 ? 0 : 1;
  const d = new Date(Date.UTC(tp.getUTCFullYear(), tp.getUTCMonth(), tp.getUTCDate() + start + days - 1));
  return `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}`;
}
