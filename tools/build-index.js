/* 重建 js/data/exams.js（題庫索引）
   來源＝tools/index-spec.json（分類／考試／科目，手動維護）＋ js/data/exam/*.js（每一卷）
   用法：node tools/build-index.js [--write]
   ⚠ 這支不依賴 scratchpad 的轉檔腳本；加完新卷或補完詳解都可以直接重跑。*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/index-spec.json'), 'utf8'));

global.window = {};
const dir = path.join(ROOT, 'js/data/exam');
fs.readdirSync(dir).filter(f => f.endsWith('.js')).forEach(f => {
  delete require.cache[require.resolve(path.join(dir, f))];
  require(path.join(dir, f));
});
const papers = window.APP_EXAM_PAPERS || {};

// 待上架區：tools/release-queue.json 的 queue 裡的卷先不進索引（題本檔已在、詳解照寫），
// daily-release.sh 每天放一組出來（2026-11-05 每日小更新）。KH_NOHOLD=1 時全部列入，給上架前測試用。
const HELD = new Set();
if (!process.env.KH_NOHOLD) {
  try {
    const release = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-queue.json'), 'utf8'));
    release.queue.concat(release.preparing || [])
      .forEach(g => g.pids.forEach(id => HELD.add(id)));
  } catch (e) {}
}

// 分類 → 考試 的排序權重，讓同一個考試的卷子排在一起、年份由新到舊
const catOrder = {}; spec.cats.forEach((c, i) => catOrder[c.id] = i);
const examOrder = {}; spec.cats.forEach(c => c.exams.forEach((x, i) => examOrder[x.id] = i));
const subjOrder = Object.keys(spec.subjects);

const exams = Object.values(papers).filter(p => !HELD.has(p.id)).map(p => ({
  id: p.id, cat: p.cat, exam: p.exam, stage: p.stage, roc: p.roc, nth: p.nth,
  subj: p.subj, subjName: p.subjName, label: p.title,
  n: p.qs.length,
  exp: p.qs.filter(q => q.exp && q.exp.trim()).length,
  mins: p.mins,
})).sort((a, b) =>
  (catOrder[a.cat] - catOrder[b.cat]) || (examOrder[a.exam] - examOrder[b.exam]) ||
  (b.roc - a.roc) || (a.nth - b.nth) ||
  (subjOrder.indexOf(a.subj) - subjOrder.indexOf(b.subj)));

// 還沒有任何一卷上架的考試（新考試第一天之前）不列出來，免得前端出現空的考試
const has = new Set(exams.map(e => e.exam));
const cats = spec.cats.map(c => Object.assign({}, c, { exams: c.exams.filter(x => has.has(x.id)) }))
  .filter(c => c.exams.length);

const out = '/* 考古英雄 — 題庫索引與考試分類（node tools/build-index.js 產生，勿手改；'
  + '分類與科目改 tools/index-spec.json） */\n'
  + 'window.APP_CATS = ' + JSON.stringify(cats, null, 1) + ';\n'
  + 'window.APP_SUBJECTS = ' + JSON.stringify(spec.subjects, null, 1) + ';\n'
  + 'window.APP_EXAMS = ' + JSON.stringify(exams, null, 1) + ';\n';

// 跳過詳解的題（只列已上架的卷）：作答頁與靜態頁拿來講明「為什麼沒有詳解」，不再寫「會分批補上」（2026-12-08）
const { kindOf } = require('./skip-kind');
const skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8'));
const sk = { dispute: {}, damaged: {} };
exams.forEach(e => (skips[e.id] || []).forEach(s => {
  const q = papers[e.id].qs.find(x => x.n === s.n), k = kindOf(s);
  if (!q || q.exp || q.note || q.void || k === 'defer') return;
  const t = sk[k === 'damaged' ? 'damaged' : 'dispute'];
  (t[e.id] = t[e.id] || []).push(s.n);
}));

// 詳解待複核（2026-12-09 Tony #3A）：引的法條修過且已施行、詳解內文提到改動處、還沒逐題核對（law-checked.json）的已上架題。
// 憲法訴訟法 30 的修正已被 114 年憲判字第 1 號宣告失效，不標。改寫或核對後（law-review.py --ok）重跑 build-index 就會拿掉。
sk.lawrev = {};
{
  let I = [], ok = {};
  try { I = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/law-impact.json'), 'utf8')); } catch {}
  try { ok = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/law-checked.json'), 'utf8')); } catch {}
  const live = new Set(exams.map(e => e.id)), SKIP = new Set(['憲法訴訟法 30']);
  for (const x of I) {
    if (x.done || (x.state || 'on') !== 'on' || x.what === 'renamed' || SKIP.has(x.law + ' ' + x.art)) continue;
    for (const k of x.hit || []) {
      const [pid, n] = k.split('#');
      if (!live.has(pid) || ok[k]) continue;
      const q = papers[pid].qs.find(y => y.n === +n);
      if (!q || !q.exp) continue;
      const t = sk.lawrev[pid] = sk.lawrev[pid] || {};
      t[n] = t[n] ? t[n] + '、' + x.law + ' ' + x.art : x.law + ' ' + x.art;
    }
  }
}

if (process.argv.includes('--write')) {
  fs.writeFileSync(path.join(ROOT, 'js/data/noexp.js'), '/* 沒有詳解的原因（node tools/build-index.js 產生，勿手改） */\n'
    + 'window.APP_NOEXP = ' + JSON.stringify(sk).replace(/\],/g, '],\n') + ';\n');
  fs.writeFileSync(path.join(ROOT, 'js/data/exams.js'), out);
  console.log('已寫入 js/data/exams.js：' + exams.length + ' 卷、'
    + exams.reduce((s, e) => s + e.n, 0) + ' 題、已有詳解 ' + exams.reduce((s, e) => s + e.exp, 0) + ' 題');
} else {
  console.log('（未加 --write，只試算）' + exams.length + ' 卷、'
    + exams.reduce((s, e) => s + e.n, 0) + ' 題、已有詳解 ' + exams.reduce((s, e) => s + e.exp, 0) + ' 題');
}
