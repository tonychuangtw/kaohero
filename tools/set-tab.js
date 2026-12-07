#!/usr/bin/env node
/* 套用 tools/tabfix.py 的結果：題幹表格逐列換行、欄用「｜」隔開；另可掛裁好的圖。
   node tools/set-tab.js <out.json> [--figs <裁圖目錄>] [--write]
   只收 how=same（字序與原卷相同、只多換行與｜），題庫文字已變動的題略過。
   out.json 要先人工挑過：電路圖標籤、分式、換行條列也會被 tabfix 當成表格。 */
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), W = args.includes('--write');
const fi = args.indexOf('--figs'), figDir = fi >= 0 ? args[fi + 1] : null;
const root = path.join(__dirname, '..');
const map = require('./pid-pdf.json');
const bare = s => s.replace(/[\s｜]/g, '');
global.window = {};
const by = {};
JSON.parse(fs.readFileSync(args[0], 'utf8')).forEach(x => (by[x.pid] = by[x.pid] || []).push(x));
let done = 0, figs = 0;
const skip = [];
for (const pid of Object.keys(by)) {
  const file = path.join(root, 'js/data/exam', pid + '.js');
  const src = fs.readFileSync(file, 'utf8');
  require(file);
  const P = window.APP_EXAM_PAPERS[pid];
  const at = src.indexOf(JSON.stringify(P, null, 1));
  if (at < 0) { skip.push(pid + ' 檔案格式不同'); continue; }
  const old = JSON.stringify(P, null, 1);
  for (const x of by[pid]) {
    const q = P.qs.find(z => z.n === x.n);
    if (x.how !== 'same' || !q || q.q !== x.old || bare(x.q) !== bare(x.old)) { skip.push(pid + ' #' + x.n); continue; }
    q.q = x.q; done++;
    if (figDir && !q.fig && map[pid]) {
      const name = (map[pid][2] || map[pid][1]) + '_' + x.n + '.webp', from = path.join(figDir, name);
      if (fs.existsSync(from)) {
        if (W) fs.copyFileSync(from, path.join(root, 'img/q', name));
        q.fig = 'img/q/' + name; figs++;
      }
    }
  }
  if (W) fs.writeFileSync(file, src.replace(old, () => JSON.stringify(P, null, 1)));
}
console.log((W ? '已寫' : '試跑') + '：改題幹 ' + done + ' 題、掛圖 ' + figs + ' 題、略過 ' + skip.length, skip.slice(0, 20).join('、'));
