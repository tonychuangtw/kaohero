#!/usr/bin/env node
/* exp-stats.js — 詳解的標準數字（0 token）。案子頁 explanations 與 PROGRESS.md 的數字一律抄這支，不另外算（2026-12-10 夜檢）。
   用法：node tools/exp-stats.js [--json] [--notes] [--summary-line] [--status-line] [--plan] [--late]
     --status-line   還沒複查的卷數與各考試存疑題數（案子頁 <!-- exp-now --> 區段）
     --summary-line  印案子頁 explanations 的 summary 那行（blockers-check.py 拿它比對頁上的，2026-12-21 夜檢）
     --plan   每日手改的進度表：照考期排，各考科還剩幾題、每天 20 題預估哪天清完、考期，趕不到考前 3 天標 ⚠（2026-12-28 夜檢）
     --late   只印趕不上的那幾科（沒有就什麼都不印），hand-fix.py 每次寫完會叫
     --notes  勘誤的餘量表：各種考試還有幾題候選（已上架／待上架分開），給「勘誤要做到哪裡」的停止線用
   範圍＝js/data/exam/ 全部卷（含待上架區 release-queue.json 的 queue／preparing，含關務 cus-*），分「已上架／待上架」兩欄。
   待寫＝判法同 exp-next.js：沒有 exp、沒有勘誤 note、不是送分 void、不是多答案 alt、沒記在 exp-skips.json。
   待複核＝js/data/noexp.js 的 lawrev（build-index 產生，只有已上架卷）。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'js/data/exams.js'));
const live = new Set(window.APP_EXAMS.map(e => e.id));
const skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8'));
require(path.join(ROOT, 'js/data/noexp.js'));
const noteOk = require('./exp-rejudge')(ROOT);   // 名單內的勘誤題 worker 會重判（exp-rejudge.js），另計「重判中」
const S = { live: {}, held: {} };
for (const k of ['卷', '題', '已寫', '勘誤', '跳過', '送分或多答案', '待寫', '待寫卷', '重判中']) S.live[k] = S.held[k] = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'js/data/exam')).filter(f => f.endsWith('.js'))) {
  const pid = f.slice(0, -3); require(path.join(ROOT, 'js/data/exam', f));
  const p = window.APP_EXAM_PAPERS[pid], t = S[live.has(pid) ? 'live' : 'held'], sk = new Set((skips[pid] || []).map(s => s.n));
  t['卷']++; let left = 0;
  for (const q of p.qs) {
    t['題']++;
    if (q.exp) t['已寫']++;
    else if (q.note) { t['勘誤']++; if (noteOk(pid, q) && !sk.has(q.n)) t['重判中']++; }
    else if (q.void || q.alt) t['送分或多答案']++;
    else if (sk.has(q.n)) t['跳過']++;
    else left++;
  }
  t['待寫'] += left; if (left) t['待寫卷']++;
}
/* 勘誤：已寫＝q.note；待看＝note-targets 的候選（law／dispute／basis、沒 exp 沒 note、沒記 nonote）；
   看過沒寫＝note-pass.js 記的 nonote（2026-12-11 夜檢） */
const { kindOf } = require('./skip-kind');
const NK = ['law', 'dispute', 'basis'];
const noteStat = { live: { 待看: 0, 看過沒寫: 0, 未查: 0 }, held: { 待看: 0, 看過沒寫: 0, 未查: 0 } };
const byExam = {};
for (const pid of Object.keys(skips)) {
  if (!fs.existsSync(path.join(ROOT, 'js/data/exam', pid + '.js'))) continue;
  const p = window.APP_EXAM_PAPERS[pid]; if (!p) continue;
  const g = live.has(pid) ? 'live' : 'held', ex = pid.split('-')[0];
  for (const s of skips[pid]) {
    if (!NK.includes(kindOf(s))) continue;
    const q = p.qs.find(q => q.n === s.n);
    if (!q || q.exp || q.note) continue;
    noteStat[g][s.nonote ? '看過沒寫' : '待看']++;
    if (s.unverified) noteStat[g]['未查']++;   // 缺原文、還沒查證的：算在待看裡，另外數
    if (!s.nonote) { byExam[ex] = byExam[ex] || { live: 0, held: 0 }; byExam[ex][g]++; }
  }
}
S.live['勘誤待看'] = noteStat.live['待看']; S.live['勘誤看過沒寫'] = noteStat.live['看過沒寫'];
S.held['勘誤待看'] = noteStat.held['待看']; S.held['勘誤看過沒寫'] = noteStat.held['看過沒寫'];
S.live['勘誤缺原文'] = noteStat.live['未查']; S.held['勘誤缺原文'] = noteStat.held['未查'];
let rev = 0; for (const p in window.APP_NOEXP.lawrev || {}) rev += Object.keys(window.APP_NOEXP.lawrev[p]).length;
S.live['待複核'] = rev;
/* 存疑＝判詳解有錯、錯句還在，站上都有警語：重＝重級且兩次盲評都判錯；輕＝輕級，加上重級只有一次判錯的（2026-12-28 夜檢） */
const DL = require('./exp-doubt-live'), dq = DL.pick(ROOT, (p, n) => live.has(p) && window.APP_EXAM_PAPERS[p] ? window.APP_EXAM_PAPERS[p].qs.find(q => q.n === n) : null);
S.live['存疑重'] = DL.count(dq['重']); S.live['存疑輕'] = DL.count(dq['輕']);
S.live['重一次判錯'] = DL.count(DL.once(ROOT, (p, n) => live.has(p) && window.APP_EXAM_PAPERS[p] ? window.APP_EXAM_PAPERS[p].qs.find(q => q.n === n) : null));
/* 還沒複查的卷數、各考試的存疑題數（案子頁抄這裡，2026-12-28 夜檢：頁上寫 1,792／2,146，實際 1,825／2,113）。
   已上架看 exams.js 的 rv；待上架看 git 內逐卷複查紀錄 */
const reviewed = require('./release-order').reviewed();
S.live['未複查卷'] = window.APP_EXAMS.filter(e => !e.rv).length;
S.held['未複查卷'] = Object.keys(window.APP_EXAM_PAPERS).filter(p => !live.has(p) && !reviewed.has(p)).length;
const EXN = {}; window.APP_CATS.forEach(c => c.exams.forEach(e => { EXN[e.id] = e.name; }));
const EXM = {}; window.APP_EXAMS.forEach(e => { EXM[e.id] = e.exam; });
const DBY = {}; for (const s of ['重', '輕']) for (const p in dq[s]) { const k = EXM[p]; (DBY[k] = DBY[k] || { 重: 0, 輕: 0 })[s] += dq[s][p].length; }
S.live['存疑分科'] = DBY;
const fmt = n => n.toLocaleString('en-US');
if (process.argv.includes('--plan') || process.argv.includes('--late')) {
  /* 順序＝考期近的先；同一天照存疑題數少的先清。考期在 21 天內的考科連輕級一起清（輕級抽 20 題有 14 題真錯；12/28 只有初等考，2027-01-02 夜檢改成照考期），其他只算重級＋重級一次判錯 */
  const DAY = 864e5, PER = +process.env.HAND_PER || 20, D = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exam-dates.json'), 'utf8')).dates;
  const today = process.env.HAND_TODAY || new Date(Date.now() + 288e5).toISOString().slice(0, 10), md = d => +d.slice(5, 7) + '/' + +d.slice(8);
  const next = k => (D[k] || []).find(d => d >= today) || '';
  const on = DL.once(ROOT, (p, n) => live.has(p) && window.APP_EXAM_PAPERS[p] ? window.APP_EXAM_PAPERS[p].qs.find(q => q.n === n) : null);
  const T = {}, add = (o, k) => { for (const p in o) { const e = p.split('-')[0]; (T[e] = T[e] || { 重: 0, 輕: 0, 一次: 0 })[k] += o[p].length === undefined ? o[p].size : o[p].length; } };
  add(dq['重'], '重'); add(dq['輕'], '輕'); add(on, '一次');
  const near = d => !!d && Date.parse(d) - Date.parse(today) <= 21 * DAY;
  const rows = Object.entries(T).map(([e, v]) => ({ e, d: next(e), all: near(next(e)), ...v, left: v.重 + (near(next(e)) ? v.輕 : v.一次) })).filter(r => r.left)
    .sort((a, b) => (a.d || '9').localeCompare(b.d || '9') || a.left - b.left);
  const before = Math.max(0, (Date.parse('2027-01-03') - Date.parse(today)) / DAY - 1);
  const later = +process.env.HAND_PER || 30;
  const pace = before && PER !== later ? '1/2 前含當天每天 20 題、1/3 起每天 30 題' : '每天 ' + later + ' 題';
  let sum = 0; const out = [];
  for (const r of rows) {
    sum += r.left;
    r.end = new Date(Date.parse(today) + (Math.min(before, Math.ceil(sum / PER)) + Math.ceil(Math.max(0, sum - before * PER) / later)) * DAY).toISOString().slice(0, 10);   // 明天起算，每天 PER 題
    r.late = !!r.d && Date.parse(r.end) > Date.parse(r.d) - 3 * DAY;
    out.push(`${r.late ? '⚠ ' : ''}${r.e} 剩 ${r.left} 題（重 ${r.重}${r.all ? `、輕 ${r.輕}` : r.一次 ? `、一次判錯 ${r.一次}` : ''}），照${pace} ${md(r.end)} 清完，${r.d ? '考期 ' + md(r.d) : '考期未定'}`);
  }
  const late = out.filter(s => s.startsWith('⚠'));
  if (process.argv.includes('--plan')) console.log(out.join('\n') || '沒有要手改的題');
  else if (late.length) console.log('趕不上考前 3 天清完：' + late.map(s => s.slice(2)).join('；'));
  process.exit(0);
}
if (process.argv.includes('--summary-line')) {
  const L = S.live, H = S.held;
  console.log(`已上架 ${fmt(L['卷'])} 卷 ${fmt(L['題'])} 題（詳解 ${fmt(L['已寫'])}、勘誤 ${fmt(L['勘誤'])}${L['重判中'] ? `（其中 ${fmt(L['重判中'])} 題重判中）` : ''}、跳過 ${fmt(L['跳過'])}、送分或多答案 ${fmt(L['送分或多答案'])}，待寫 ${fmt(L['待寫'])}、詳解待複核 ${fmt(rev)}、詳解存疑 ${fmt(S.live['存疑重'] + S.live['存疑輕'])}（重 ${fmt(S.live['存疑重'])}）、勘誤待看 ${fmt(L['勘誤待看'])}）、待上架 ${fmt(H['卷'])} 卷 ${fmt(H['題'])} 題（待寫 ${fmt(H['待寫'])}，勘誤待看 ${fmt(H['勘誤待看'])}）`);
  process.exit(0);
}
if (process.argv.includes('--status-line')) {   // 案子頁 explanations、data-quality 的 <!-- exp-now --> 區段；plan-sync.py 換、blockers-check.py 比
  const top = Object.entries(DBY).sort((a, b) => b[1].重 - a[1].重 || b[1].輕 - a[1].輕).map(([k, v]) => `${EXN[k] || k} ${v.重}／${v.輕}`);
  console.log(`還沒複查：已上架 ${fmt(S.live['未複查卷'])} 卷、待上架 ${fmt(S.held['未複查卷'] || 0)} 卷。站上掛存疑警語 ${fmt(S.live['存疑重'] + S.live['存疑輕'])} 題（重 ${fmt(S.live['存疑重'])}、輕 ${fmt(S.live['存疑輕'])}，輕裡有 ${S.live['重一次判錯']} 題是重級但只有一次判錯）。各考試重／輕：${top.join('、')}。`);
  process.exit(0);
}
if (process.argv.includes('--json')) { console.log(JSON.stringify(S)); process.exit(0); }
const row = (n, t) => `${n}：${t['卷'].toLocaleString()} 卷 ${t['題'].toLocaleString()} 題；已寫詳解 ${t['已寫'].toLocaleString()}、勘誤 ${t['勘誤']}（待看 ${t['勘誤待看'].toLocaleString()}，其中缺原文未查 ${t['勘誤缺原文'] || 0}；看過沒寫 ${t['勘誤看過沒寫']}）、跳過 ${t['跳過'].toLocaleString()}、送分或多答案 ${t['送分或多答案']}、待寫 ${t['待寫'].toLocaleString()} 題（${t['待寫卷']} 卷）`;
console.log(row('已上架', S.live) + `；詳解待複核 ${rev} 題；詳解存疑（站上都有警語）重 ${S.live['存疑重']}、輕 ${S.live['存疑輕']} 題（其中 ${S.live['重一次判錯']} 題是重級但只有一次判錯，優先手查）`);
console.log(row('待上架', S.held));
if (process.argv.includes('--notes')) {
  console.log('\n勘誤候選餘量（node tools/note-targets.js --only-live 依這個順序挑）：');
  Object.entries(byExam).sort((a, b) => (b[1].live + b[1].held) - (a[1].live + a[1].held))
    .forEach(([ex, v]) => console.log(`  ${ex.padEnd(5)} 已上架 ${String(v.live).padStart(4)}　待上架 ${String(v.held).padStart(5)}`));
  console.log(`  合計　 已上架 ${noteStat.live['待看']}　待上架 ${noteStat.held['待看']}`);
}
console.log(`合計待寫 ${(S.live['待寫'] + S.held['待寫']).toLocaleString()} 題（${S.live['待寫卷'] + S.held['待寫卷']} 卷，含關務；exp-next.js 同一個判法）`);
