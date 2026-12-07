#!/usr/bin/env node
// 題目文字的排版清理（0 token）：核種上標、韓文圈字母、括號內外多餘空格、折行留下的空格。
// 用法：node tools/textfix.js [--write] [--show 規則名] [pid…]；test/lint.js 用同一份規則擋沒清的卷。
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '../js/data/exam');
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', m: 'ᵐ' };
const ISO = '11C 13N 15O 18F 14C 32P 51Cr 57Co 58Co 60Co 67Ga 68Ga 64Cu 81mKr 82Rb 89Sr 89Zr 90Y 90Sr 99Mo 99mTc 99Tc 103Pd 111In 123I 124I 125I 131I 133Xe 127Xe 137Cs 153Sm 177Lu 186Re 188Re 192Ir 198Au 201Tl 223Ra 226Ra 225Ac 238U 235U 222Rn'.split(' ');
const isoRe = new RegExp('(?<![\\dA-Za-z.,⁰-⁹¹²³\\-])(' + ISO.join('|') + ')(?![a-z\\d])(?!°)', 'g');
const gap = /(?<=[一-鿿，、。；]) (?=[一-鿿])/g;
const width = t => [...t].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? 0.5 : 1), 0);

// 折行空格只認兩種：等距出現兩次以上，或剛好在標點後面。空格前是「？欄名」的是表格，不動
function unwrap(l) {
  const at = [...l.matchAll(gap)].map(m => m.index);
  if (!at.length || l.length < 45 || l.includes('｜')) return l;
  if (at.some(i => /[？：][^，。；、？：]{0,14}$/.test(l.slice(0, i)))) return l;
  const b = [0, ...at, l.length], seg = b.slice(1).map((x, i) => width(l.slice(b[i], x)));
  const last = seg.pop();
  if (seg.some(x => x < 32 || x > 56) || Math.max(...seg) - Math.min(...seg) > 6 || last > 56) return l;
  if (seg.length < 2 && !/[，、。；]/.test(l[at[0] - 1])) return l;
  return l.replace(gap, '');
}

// 列舉項黏在一起：「？甲、…乙、…丙、…」各自換行，「？①…②…③…」中間補空格。
// 只認緊接在 ？ ： 後面、依序出現、至少三項的；句子裡提到的「甲、乙、丙三人」不動
function marks(s, set, sep) {
  for (let a = s.indexOf(set[0] + sep); a >= 0; a = s.indexOf(set[0] + sep, a + 1)) {
    if (!/[？：]\s*$/.test(s.slice(0, a))) continue;
    const at = [a];
    for (const c of set.slice(1)) {
      const i = s.indexOf(c + sep, at[at.length - 1] + 1);
      if (i < 0) break;
      at.push(i);
    }
    if (at.length >= 3 && at.slice(1).every((x, i) => x - at[i] >= 3)) return at;
  }
  return [];
}
const insert = (s, at, ch) => at.reduceRight((t, i) => t.slice(0, i).replace(/ +$/, '') + ch + t.slice(i), s);
function listGan(s) {
  if (s.includes('｜')) return s;
  const at = marks(s, [...'甲乙丙丁戊己庚'], '、');
  if (!at.length || at.slice(1).some(i => /[、，（「及與和或於\n]/.test(s[i - 1]))) return s;
  return insert(s, at.filter(i => s[i - 1] !== '\n'), '\n');
}
function listNum(s) {
  if (s.includes('｜')) return s;
  return insert(s, marks(s, [...'①②③④⑤⑥⑦⑧⑨⑩'], '').slice(1).filter(i => /[^\s、，（「及與和或→>＞＜<＝=＋+\-－~～/①-⑳]/.test(s[i - 1])), ' ');
}

const MED = /^(rad|doc|mlt|pha|nur|vet|den|phs|mid|nut|rt)-/;
const RULES = [
  { k: '核種上標', ok: p => MED.test(p), fn: s => s.replace(isoRe, m => m.replace(/^\d+m?/, x => [...x].map(c => SUP[c]).join(''))) },
  { k: '韓文圈字母', ok: p => /^tou-/.test(p), fn: s => s.replace(/○\s?([ㄱㄴㄷㄹㅁ])/g, (m, c) => '㉠㉡㉢㉣㉤'['ㄱㄴㄷㄹㅁ'.indexOf(c)]) },
  { k: '括號空格', ok: () => true, fn: s => s.replace(/（ +(?=[A-Za-z])/g, '（').replace(/([A-Za-z.]) +）/g, '$1）').replace(/） +(?=[，。；：？、）])/g, '）') },
  { k: '句尾重複句號', ok: () => true, fn: s => s.replace(/([。？])\s+。\s*$/, '$1') },
  // tea 的空格是詞的分片，tou 有對話換人說話
  { k: '折行空格', ok: p => !/^(tea|tou)-/.test(p), fn: s => s.split('\n').map(unwrap).join('\n') },
  { k: '列舉換行', ok: () => true, q: 1, fn: listGan },
  { k: '列舉補空格', ok: () => true, q: 1, fn: listNum }
];

// 就地清理一卷，回傳改動 [{n, field, k, from, to}]
function fixPaper(pid, qs) {
  const log = [];
  const one = (n, field, v) => RULES.reduce((s, r) => {
    if (!s || !r.ok(pid) || (r.q && field !== 'q')) return s;
    const t = r.fn(s);
    if (t !== s) log.push({ n, field, k: r.k, from: s, to: t });
    return t;
  }, v);
  for (const q of qs) {
    q.q = one(q.n, 'q', q.q);
    if (q.psg) q.psg = one(q.n, 'psg', q.psg);
    q.o = q.o.map((x, i) => one(q.n, 'ABCDE'[i], x));
  }
  return log;
}
module.exports = { fixPaper };

if (require.main === module) {
  const av = process.argv.slice(2), write = av.includes('--write');
  const si = av.indexOf('--show'), show = si >= 0 ? av[si + 1] : null;
  const pids = av.filter((x, i) => !x.startsWith('--') && (si < 0 || i !== si + 1));
  const cnt = {}; let n = 0;
  for (const pid of pids.length ? pids : fs.readdirSync(DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3))) {
    const f = path.join(DIR, pid + '.js'), src = fs.readFileSync(f, 'utf8'), w = {};
    new Function('window', src)(w);
    const P = w.APP_EXAM_PAPERS[pid], log = fixPaper(pid, P.qs);
    if (!log.length) continue;
    n++;
    for (const x of log) {
      cnt[x.k] = (cnt[x.k] || 0) + 1;
      if (x.k === show) { let d = 0; while (d < x.from.length && x.from[d] === x.to[d]) d++; console.log(pid + ':' + x.n + x.field, x.from.slice(Math.max(0, d - 16), d + 12).replace(/\n/g, '⏎')); }
    }
    if (write) fs.writeFileSync(f, src.split('window.APP_EXAM_PAPERS =')[0] + 'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n' + `window.APP_EXAM_PAPERS['${pid}'] = ` + JSON.stringify(P, null, 1) + ';\n');
  }
  console.log(write ? '已寫' : '試跑', n, '卷', JSON.stringify(cnt));
}
