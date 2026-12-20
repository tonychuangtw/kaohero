#!/usr/bin/env node
/* exp-mix.js — 每卷只剩幾題的，合成一份「假卷」一次寫（exp-worker.sh 用，2026-12-07）。
   假卷叫 mix、題號從 1 重編，所以 exp-prompt.md 與三種引擎（含 exp-codex.py 的題號檢查）都不必改。
   node tools/exp-mix.js dump <map.json> <pid…>   印題目；map.json 記 [{pid,n}]，第 k 筆＝假卷第 k 題
   node tools/exp-mix.js back <map.json> <目錄>   把目錄裡的 patch.json／skip.json 換回真的 pid 與題號；
     格式不過的題丟掉（不拖累整批）。stdout 印沒寫成的卷，exp-worker 之後改成單卷寫 */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), FIG = process.env.EXP_FIG_ROOT || ROOT, L = 'ABCD';
const noteOk = require('./exp-rejudge')(ROOT);   // 名單內的勘誤題要重判（exp-rejudge.js）
const { isForeignProse } = require('./exp-lang.js');
const KHPrev = require('../js/prev.js'), prevLines = require('./prev-lines.js');
const [cmd, mapf, ...rest] = process.argv.slice(2);
const read = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const show = (tag, q, out) => { out.push(`${tag} ${q.q}`); q.o.forEach((o, i) => out.push(`  ${L[i]}) ${o}`)); out.push(`  ANS=${L[q.a]}`); };

if (cmd === 'dump') {
  const skips = read(path.join(ROOT, 'tools/exp-skips.json'), {}), map = [], body = [];
  let ex = null;
  for (const pid of rest) {
    global.window = {}; require(path.join(ROOT, 'js/data/exam', pid + '.js'));
    const p = window.APP_EXAM_PAPERS[pid], sk = new Set((skips[pid] || []).map(s => s.n));
    ex = ex || p.qs.find(q => q.exp && !q.fig && !isForeignProse(q.exp));
    let last = null;
    for (const q of p.qs.filter(q => !q.exp && noteOk(pid, q) && !q.void && !q.alt && !sk.has(q.n))) {
      map.push({ pid, n: q.n });
      body.push('', `（出自：${p.title}）`);
      if (q.psg && q.psg !== last) { body.push('【文章】' + q.psg); last = q.psg; }
      for (const x of KHPrev(p.qs, q)) body.push(...prevLines(x, FIG));
      show('#' + map.length, q, body);
      if (q.fig) body.push(`  圖檔：${path.join(FIG, q.fig)}`);
    }
  }
  const out = [`卷：mix　多份卷的零星題合併，各題互不相關　待寫 ${map.length} 題`];
  if (ex) { out.push('', '=== 風格範例（已寫好的一題，只看格式）==='); show('範例', ex, out); out.push('--- exp ---', ex.exp, '--- end ---'); }
  out.push('', '=== 待寫題目 ===', ...body);
  fs.writeFileSync(mapf, JSON.stringify(map));
  console.log(out.join('\n'));
} else if (cmd === 'back') {
  const dir = rest[0], map = read(mapf, []), done = new Set(), tmp = path.join(dir, 'one.json');
  const conv = f => { const a = read(path.join(dir, f), []); return (Array.isArray(a) ? a : []).map(x => { const k = parseInt(x.n, 10), m = map[k - 1]; return m && { ...x, ...m, k }; }).filter(Boolean); };
  const patch = conv('patch.json').filter(x => {
    if (done.has(x.k)) return false;
    fs.writeFileSync(tmp, JSON.stringify([{ pid: x.pid, n: x.n, exp: x.exp }]));
    const r = spawnSync('node', [path.join(__dirname, 'set-exp.js'), tmp], { encoding: 'utf8' });
    if (r.status) { console.error(r.stdout.trim().split('\n')[0]); return false; }
    done.add(x.k); return true;
  });
  const skip = conv('skip.json').filter(x => x.reason && !done.has(x.k) && done.add(x.k));
  fs.writeFileSync(path.join(dir, 'patch.json'), JSON.stringify(patch.map(({ pid, n, exp }) => ({ pid, n, exp }))));
  fs.writeFileSync(path.join(dir, 'skip.json'), JSON.stringify(skip.map(({ pid, n, kind, reason }) => ({ pid, n, kind, reason }))));
  console.log([...new Set(map.filter((m, i) => !done.has(i + 1)).map(m => m.pid))].join('\n'));
} else { console.error('用法見檔頭'); process.exit(2); }
