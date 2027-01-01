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

// 詳解複查日期 rv（exp-review.py 做完一卷就在 exp-review-log.jsonl 記一行，取最後一次）；沒有 rv＝還沒複查，
// 作答頁與靜態頁卷首標「詳解尚未複查」（2026-12-27 Tony #TDF4 A）
const RV = {};
try {
  fs.readFileSync(path.join(ROOT, 'tools/exp-review-log.jsonl'), 'utf8').split('\n').filter(l => l.includes('"review"'))
    .map(l => JSON.parse(l)).filter(r => r.mode === 'review').forEach(r => { const d = r.at.slice(0, 10); if (!(RV[r.pid] > d)) RV[r.pid] = d; });
} catch (e) { if (e.code !== 'ENOENT') throw e; }

const exams = Object.values(papers).filter(p => !HELD.has(p.id)).map(p => ({
  id: p.id, cat: p.cat, exam: p.exam, stage: p.stage, roc: p.roc, nth: p.nth,
  subj: p.subj, subjName: p.subjName, label: p.title,
  n: p.qs.length,
  exp: p.qs.filter(q => q.exp && q.exp.trim()).length,
  mins: p.mins,
  rv: RV[p.id],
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
// 失效的修正與「核對日期要晚於修法」的判斷在 tools/law-pending.js。改寫或核對後（law-review.py --ok）重跑 build-index 就會拿掉。
sk.lawrev = {};
{
  const LP = require('./law-pending'), { I, C } = LP.load(ROOT), live = new Set(exams.map(e => e.id));
  for (const x of LP.active(I, ['on'])) {   // 失效的修正（憲法訴訟法 30）由 law-pending 排除
    for (const k of x.hit || []) {
      const [pid, n] = k.split('#');
      if (!live.has(pid) || LP.checked(C, k, x)) continue;
      const q = papers[pid].qs.find(y => y.n === +n);
      if (!q || (!q.exp && !q.note)) continue;   // 只有勘誤的題也算（2026-12-19 夜檢：公投法、娛樂稅法的勘誤題原本漏掉）
      const t = sk.lawrev[pid] = sk.lawrev[pid] || {};
      t[n] = t[n] ? t[n] + '、' + x.law + ' ' + x.art : x.law + ' ' + x.art;
    }
  }
  // 條文直連用的 pcode（只帶有用到的法規，幾 KB；tools/law-pcode.py 產生；2026-12-13 夜檢）
  let pc = {};
  try { pc = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/law-pcode.json'), 'utf8')); } catch (e) {}
  sk.lawpc = {};
  for (const p in sk.lawrev) for (const n in sk.lawrev[p]) sk.lawrev[p][n].split('、').forEach(s => {
    const nm = s.replace(/ [\d-]+$/, '');
    if (pc[nm]) sk.lawpc[nm] = pc[nm];
  });
}

// 詳解可能有錯、還在查證（2026-12-25 夜檢）：兩次盲評都判錯、標「重」、錯句還在的已上架題，條件在 tools/exp-doubt-live.js
{
  const live = new Set(exams.map(e => e.id));
  const D = require('./exp-doubt-live'), getq = (p, n) => live.has(p) && papers[p] ? papers[p].qs.find(q => q.n === n) : null;
  const pk = D.pick(ROOT, getq);
  sk.dbt = pk['重'];
  // 官方答案本身有疑義的題、輕級（部分內容可能不準確）（2026-12-26 夜檢）；同一題中好幾種只掛排前面的
  sk.adbt = D.pickAns(ROOT, getq);
  sk.dlt = pk['輕'];
  const drop = (a, ...bs) => { for (const p in a) { a[p] = a[p].filter(n => !bs.some(b => (b[p] || []).includes(n))); if (!a[p].length) delete a[p]; } };
  drop(sk.adbt, sk.dbt); drop(sk.dlt, sk.dbt, sk.adbt);
  sk.msg = D.MSG;
}

// 依舊法出題（2027-01-01 Tony #B57H A）：考完後法條改過、答案照當時規定的題，題目旁掛標籤；判斷在 tools/old-law.js
sk.oldlaw = {};
{
  const old = require('./old-law');
  exams.forEach(e => { const l = papers[e.id].qs.filter(q => old(e.id, q)).map(q => q.n); if (l.length) sk.oldlaw[e.id] = l; });
}

if (process.argv.includes('--write')) {
  // 待複核標示改了的卷，靜態頁跟著重產（12/11 noexp 變了靜態頁沒跟上，test.js 現在會擋）
  let old = {}, oldRv = {};
  try { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'js/data/exams.js'), 'utf8'))(w); w.APP_EXAMS.forEach(e => { oldRv[e.id] = e.rv; }); } catch (e) {}
  try { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'js/data/noexp.js'), 'utf8'))(w); old = w.APP_NOEXP || {}; } catch (e) {}
  const marks = ['lawrev', 'dbt', 'adbt', 'dlt', 'oldlaw'], sig = (o, p) => JSON.stringify(marks.map(k => [(o[k] || {})[p] || 0, k !== 'lawrev' && (o[k] || {})[p] ? (o.msg || {})[k] || 0 : 0]));   // 措辭改了也算有變
  const rvDiff = p => p in oldRv && oldRv[p] !== RV[p];   // 複查日期變了，靜態頁卷首也要跟著改
  const revChanged = [...new Set([].concat(...marks.map(k => Object.keys(old[k] || {}).concat(Object.keys(sk[k]))), Object.keys(oldRv).filter(rvDiff)))]
    .filter(p => (sig(old, p) !== sig(sk, p) || rvDiff(p)) && fs.existsSync(path.join(ROOT, 'exam', p, 'index.html')));
  // 寫完 noexp.js 之後同步重產、看回傳碼，失敗就整支 exit 1（2026-12-13 夜檢：舊版在 exit 時跑、stdio ignore，失敗照樣回 0）
  const regenPages = () => {
    if (!revChanged.length) return;
    const r = require('child_process').spawnSync('node', [path.join(__dirname, 'build-pages.js'), '--write', '--only', revChanged.join(',')], { encoding: 'utf8', maxBuffer: 64 << 20 });
    if (r.status !== 0) { console.error('🔴 待複核標示有變，重產靜態頁失敗（' + revChanged.slice(0, 8).join(' ') + '）：' + (r.stderr || r.stdout).trim().split('\n').slice(-3).join(' / ') + '；標示檔與靜態頁已退回原樣'); bak.forEach(([f, b]) => fs.writeFileSync(f, b)); process.exit(1); }
    console.log('待複核標示有變，已重產 ' + revChanged.length + ' 卷靜態頁：' + revChanged.slice(0, 8).join(' ') + (revChanged.length > 8 ? ' …' : ''));
  };
  // 重產失敗要整個退回：標示檔是新的、靜態頁還是舊的，兩邊會講不同的話（2026-12-26 夜檢）
  const bak = ['js/data/noexp.js', 'js/data/exams.js', 'index.html', ...revChanged.map(p => 'exam/' + p + '/index.html')].map(f => path.join(ROOT, f)).filter(f => fs.existsSync(f)).map(f => [f, fs.readFileSync(f)]);
  const noexp = '/* 沒有詳解的原因（node tools/build-index.js 產生，勿手改） */\n'
    + 'window.APP_NOEXP = ' + JSON.stringify(sk).replace(/\],/g, '],\n') + ';\n';
  fs.writeFileSync(path.join(ROOT, 'js/data/noexp.js'), noexp);
  // noexp.js 的快取版本號＝內容雜湊，寫進 exams.js，app.js 照它載入（2026-12-13 夜檢：舊版寫死 ?v=20261209a，標示改了使用者還讀舊快取）
  const noexpV = require('crypto').createHash('sha1').update(noexp).digest('hex').slice(0, 10);
  const examsJs = out + 'window.APP_NOEXP_V = ' + JSON.stringify(noexpV) + ';\n';
  fs.writeFileSync(path.join(ROOT, 'js/data/exams.js'), examsJs);
  // index.html 載入 exams.js 的版本號也用內容雜湊（2026-12-14 夜檢：寫死 ?v=20261208b，快取 4 小時內拿到舊的 APP_NOEXP_V）；test.js 會擋寫死
  {
    const ih = path.join(ROOT, 'index.html'), v = require('crypto').createHash('sha1').update(examsJs).digest('hex').slice(0, 10);
    const h = fs.readFileSync(ih, 'utf8'), h2 = h.replace(/js\/data\/exams\.js\?v=[^'"]*/, 'js/data/exams.js?v=' + v);
    if (h2 !== h) fs.writeFileSync(ih, h2);
  }
  // 首頁與 llms.txt 的卷數、題數（tools/home-stats.js）：上架或下架讓它過期才重寫，worker 每卷只多幾題詳解不動它（容許 2%）
  {
    const cp = require('child_process'), hs = path.join(__dirname, 'home-stats.js');
    if (cp.spawnSync('node', [hs, '--check'], { encoding: 'utf8' }).status === 1) cp.spawnSync('node', [hs, '--write'], { stdio: 'inherit' });
  }
  regenPages();
  console.log('已寫入 js/data/exams.js：' + exams.length + ' 卷、'
    + exams.reduce((s, e) => s + e.n, 0) + ' 題、已有詳解 ' + exams.reduce((s, e) => s + e.exp, 0) + ' 題');
} else {
  console.log('（未加 --write，只試算）' + exams.length + ' 卷、'
    + exams.reduce((s, e) => s + e.n, 0) + ' 題、已有詳解 ' + exams.reduce((s, e) => s + e.exp, 0) + ' 題');
}
