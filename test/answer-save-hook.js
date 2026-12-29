// 給 answer-save-test.py、smoke-answer.mjs 用：拿正式的 build-pages 產一次考試的答案頁，不寫正式檔。
// node -r ./test/answer-save-hook.js tools/build-pages.js，環境變數 OUT＝輸出目錄、ID＝哪一次考試；AFTER=<另一次考試 id>＝借它的答案當「公布後」
const fs = require('fs'), M = require('module'), { OUT, ID, AFTER } = process.env, name = AFTER ? 'after' : 'before';
const rf = fs.readFileSync;
fs.readFileSync = function (f, ...a) {
  if (String(f).endsWith('/answers/' + ID + '.json')) { if (!AFTER) throw new Error('假裝還沒公布'); f = String(f).replace(ID + '.json', AFTER + '.json'); }
  return rf.call(fs, f, ...a);
};
const ol = M._load;
M._load = function (r, p, m) {
  const x = ol(r, p, m); if (r !== './answer-pages.js') return x;
  return Object.assign(c => {
    const t = x(c).find(z => z.id === ID);
    fs.writeFileSync(`${OUT}/${name}.html`, [].concat(t.html()).join('\n')); if (t.ics) fs.writeFileSync(`${OUT}/remind.ics`, t.ics);
    process.exit(0);
  }, x);
};
