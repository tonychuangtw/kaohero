#!/usr/bin/env node
/* asset-hash.js — index.html 與 js/app.js 裡 js／css 的 ?v= 一律用檔案內容雜湊，改了檔不用手動換號（2026-12-15 夜檢）。
   用法：node tools/asset-hash.js --write   改完 js／css 跑一次；--check（預設）有過期就離開碼 1，test/test.js 會跑。
   不動的：js/inapp-escape.js（共用正本規定用日期版號）、資料檔 js/data/（exams.js 由 build-index.js 寫同一種雜湊；衝刺卷題號 sprint.js 例外，由這支管）。
   靜態頁的 paper.css 由 static-shell.js 用 ver() 直接算，改了要全量重產靜態頁；hit.js 靜態頁不帶版本號（2026-12-19）。 */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const ver = f => require('crypto').createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 10);

function run(write) {
  const stale = [];
  // app.js 先改（它裡面也帶版號），index.html 才算得到 app.js 的新雜湊
  for (const host of ['js/app.js', 'index.html']) {
    const p = path.join(ROOT, host), s = fs.readFileSync(p, 'utf8');
    const t = s.replace(/((?:js\/data\/sprint|(?:js|css)\/[a-z0-9_.-]+)\.(?:js|css))\?v=([0-9a-z.]+)/g, (m, f, v) => {
      if (f === 'js/inapp-escape.js' || !fs.existsSync(path.join(ROOT, f))) return m;
      const w = ver(f);
      if (v !== w) stale.push(host + ' → ' + f);
      return f + '?v=' + w;
    });
    if (write && t !== s) fs.writeFileSync(p, t);
  }
  return stale;
}
module.exports = { ver, run };

if (require.main === module) {
  const write = process.argv.includes('--write'), stale = run(write);
  if (!stale.length) console.log('js／css 版號都跟內容一致');
  else if (write) console.log('已更新：' + stale.join('、'));
  else { console.error('版號過期：' + stale.join('、') + '\n修：node tools/asset-hash.js --write'); process.exit(1); }
}
