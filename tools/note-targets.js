#!/usr/bin/env node
/* note-targets.js — 列出「該寫勘誤提醒」的題，並把題目內容一起倒出來給模型看。

   用法：node tools/note-targets.js [--out <檔>] [--limit N] [--skip N] [--list] [--only-live] [--all] [--count]
     --list  只印 pid #題號 與當初跳過的理由（不含題目全文）
     --only-live  只挑已上架的卷（2026-12-11 夜檢：待上架的題混在一起，看不出站上還缺多少）
     --week  只挑已上架＋未來 7 天要上架的卷（daily-release 每天報這個數，2026-12-28 夜檢）
     --all   連「看過判定不寫勘誤」的題（note-pass.js 記的 nonote）也挑；預設跳過
     --count 只印數量：待看（其中缺原文未查，note-pass --unverified 記的，排在同卷後面）、看過沒寫

   挑的是 exp-skips.json 裡還沒有詳解也沒有勘誤的題，只排除缺圖、轉檔毀損（damaged）與延後（defer）。
   以前用關鍵字挑，6,700 多題只挑得到 1,100 題（2026-12-08 改排除法）。法規類（law）排最前面。
     --live  已上架的排前面，再來照上架順序；同一順位內才照分類
     --kind law,dispute  只挑這幾類（分類見 skip-kind.js）

   ⚠ 當初記下來的理由是模型寫的，裡面的法條條號不一定可靠
     （2026-09-18 已知 DeepSeek 會掰條號），所以輸出裡標成「當初的判斷（要自己重新確認）」，
     prompt 也要求重新查證後再寫。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const LAB = ['A', 'B', 'C', 'D'];
const { kindOf } = require('./skip-kind');
const KIND = opt('--kind', 'law,dispute,basis').split(',');
const skips = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exp-skips.json'), 'utf8'));
const ONLYLIVE = args.includes('--only-live');
const ALL = args.includes('--all');
global.window = {};
require(path.join(ROOT, 'js/data/exams.js'));
const liveSet = new Set(window.APP_EXAMS.map(e => e.id));
if (args.includes('--week')) {
  const ids = require('child_process').execFileSync(process.execPath, [path.join(ROOT, 'tools/release-next.js'), '--week-pids'], { encoding: 'utf8' });
  JSON.parse(ids).forEach(p => liveSet.add(p));
}
const rows = [];
let passed = 0;
for (const pid of Object.keys(skips).sort()) {
  if ((ONLYLIVE || args.includes('--week')) && !liveSet.has(pid)) continue;
  const hits = skips[pid].filter(s => {
    if (!KIND.includes(kindOf(s))) return false;
    if (s.nonote) { passed++; return ALL; }
    return true;
  });
  if (!hits.length) continue;
  const f = path.join(ROOT, 'js/data/exam', pid + '.js');
  if (!fs.existsSync(f)) continue;
  global.window = {};
  require(f);
  const p = window.APP_EXAM_PAPERS[pid];
  hits.forEach(h => {
    const q = p.qs.find(q => q.n === h.n);
    if (!q || q.exp || q.note) return;
    rows.push({ kind: kindOf(h), pid, n: h.n, title: p.title, subj: p.subjName, roc: p.roc,
                q: q.q, o: q.o, ans: LAB[q.a], unv: !!h.unverified,
                why: h.reason + (h.unverified ? `【缺原文未查：${h.unverified.why}】` : '') });
  });
}
const rank = {};
if (args.includes('--live')) {
  const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-queue.json'), 'utf8'));
  require('./release-order').sort([...R.queue]).concat(R.preparing || []).forEach((g, i) => g.pids.forEach(p => { rank[p] = i + 1; }));
}
rows.sort((a, b) => (rank[a.pid] || 0) - (rank[b.pid] || 0) || a.unv - b.unv || KIND.indexOf(a.kind) - KIND.indexOf(b.kind));
if (args.includes('--count')) {
  console.log(`勘誤候選：待看 ${rows.length} 題（其中缺原文未查 ${rows.filter(r => r.unv).length}）、看過判定不寫 ${passed} 題${ONLYLIVE ? '（只算已上架）' : ''}`);
  process.exit(0);
}
const skip = parseInt(opt('--skip', '0'), 10), limit = parseInt(opt('--limit', '0'), 10);
const use = rows.slice(skip, limit ? skip + limit : undefined);
let out;
if (args.includes('--list')) {
  out = use.map(r => `${r.pid} #${r.n}　${r.why}`).join('\n');
} else {
  out = use.map(r => [
    `### ${r.pid} #${r.n}　${r.roc} 年　${r.subj}`,
    r.q,
    ...r.o.map((o, i) => `  ${LAB[i]}) ${o}`),
    `官方公布答案：${r.ans}`,
    `當初跳過的判斷（要自己重新確認，條號可能是錯的）：${r.why}`,
  ].join('\n')).join('\n\n');
}
const dest = opt('--out', '');
if (dest) { fs.writeFileSync(dest, out + '\n'); console.log(`${use.length} 題（全部 ${rows.length}）→ ${dest}`); }
else console.log(out);
