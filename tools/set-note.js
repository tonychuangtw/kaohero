#!/usr/bin/env node
/* set-note.js — 寫「勘誤提醒」（q.note）到題庫。

   用法：node tools/set-note.js <patch.json> [--write] [--replace-exp]
     --replace-exp  已有詳解的題改成勘誤（詳解一起拿掉）；手改走 tools/hand-fix.py，它會帶
     寫入時會把這些題從重判名單 tools/exp-rejudge.json 拿掉（2026-12-25 夜檢：手寫好的勘誤還留在名單，下次會被重寫蓋掉）
   patch：[{pid, n, note, ref, checked, basis, src}]
     ref＝依據的法條，例 ["民法 1223", "鐵路法"]（修法影響清單 tools/law-watch.py 用）；跟法規無關的題填 []
     checked＝查證日 YYYY-MM-DD：那天對過現行條文或教科書才填。兩個都必填（2026-12-09），沒查就不要寫
     basis＝依據類型，法規／指引／教科書／研究／題目矛盾 五選一（2026-12-15 夜檢；日後要複查時才知道該回頭查什麼）。
     src＝出處，ref 空的必填（2026-12-23 夜檢：231 則有 214 則查不到依據從哪來）：《書名》章節、網址、算式（要有 ＝），
       或題目矛盾時引題目原句「…」。寫不出來就不要標勘誤，改記跳過；不要編
       ref 非空時一律填「法規」；ref 空的不准填「法規」。查不到可靠依據就不要寫勘誤，不要為了填這欄編一個出處

   這是給「寫不出正常詳解」的題用的第二條路（2026-09-23 Tony「全都做」的第二項）：
   官方公布的答案與現行法規或教科書衝突、或修法後變成兩個選項都對。
   這種題不能照 ✅／❌ 三行的格式硬寫（會寫出誤導內容），但也不該在站上留一片空白——
   考生自己算出「答案好像是別的」時，最需要有人告訴他官方答案是什麼、現在的法條又是什麼。

   格式規則（本檔會擋）：
   - 第一個字是 ⚠
   - 要寫到「官方」與「答案」（必須明講官方公布的答案是哪一個）
   - 40～400 字，最多 4 行
   - 不可以出現 ✅／❌／📚（那是詳解的格式，兩種混在一起前端會分不清）
   - 內文寫到的「官方答案 (X)」字母要跟這題的正解一致（2026-12-11 夜檢）
   - 不准留沒譯完的英文常用詞（occupying、however…），題目或選項裡本來就有的英文不算（2026-12-11 夜檢：dtt-114-2-dtt1#5）
   - 具體的小數百分比要有依據：ref 不是空的，或內文指出教科書／指引／條號，或當場列出算式（2026-12-11 夜檢：44.5% 沒有出處）

   寫完記得：node tools/build-index.js --write && node test/test.js
   ⚠ note 不算「自撰詳解」，首頁與卷卡片的詳解數不會因此增加（那個數字只數 q.exp）。 */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const WRITE = process.argv.includes('--write'), REPLACE = process.argv.includes('--replace-exp');
const src = process.argv[2];
if (!src) { console.log('用法：node tools/set-note.js <patch.json> [--write]'); process.exit(1); }
const patch = JSON.parse(fs.readFileSync(src, 'utf8'));
const byPid = {};
patch.forEach(p => (byPid[p.pid] = byPid[p.pid] || []).push(p));
const { noteIssues } = require('./note-lint');
const BASIS = ['法規', '指引', '教科書', '研究', '題目矛盾'];
const srcOk = (s, basis) => s.length >= 6 && s.length <= 300 && (/https?:\/\/\S+\.\S+/.test(s) || /《[^》]+》\s*[^\s。；，][^\n]*[^\s。；，]/.test(s) || /\d[^\n]*[=＝≈]\s*[^\s]/.test(s) || (basis === '題目矛盾' && /「[^」]{2,}」/.test(s)));
// 誰都能改的網站不能單獨當出處（2026-12-25 夜檢：46 則勘誤只引維基百科）
const { onlyWiki } = require('./note-lint');
const errs = [], warns = [];
let done = 0, papers = 0;
const pending = [];
for (const pid of Object.keys(byPid)) {
  const f = path.join(ROOT, 'js/data/exam', pid + '.js');
  if (!fs.existsSync(f)) { errs.push(pid + '：沒有這一卷'); continue; }
  global.window = {};
  delete require.cache[require.resolve(f)];
  require(f);
  const paper = window.APP_EXAM_PAPERS[pid];
  let touched = 0;
  byPid[pid].forEach(p => {
    const q = paper.qs.find(q => q.n === p.n);
    if (!q) { errs.push(`${pid} #${p.n}：卷裡沒有這一題`); return; }
    const t = (p.note || '').trim();
    if (t[0] !== '⚠') { errs.push(`${pid} #${p.n}：開頭要是 ⚠`); return; }
    if (!/官方/.test(t) || !/答案/.test(t)) { errs.push(`${pid} #${p.n}：要明講官方公布的答案是哪一個`); return; }
    if (t.length < 40 || t.length > 400) { errs.push(`${pid} #${p.n}：長度 ${t.length}，要 40～400 字`); return; }
    if (t.split('\n').length > 4) { errs.push(`${pid} #${p.n}：最多 4 行`); return; }
    if (/[✅❌📚]/.test(t)) { errs.push(`${pid} #${p.n}：勘誤提醒不要用 ✅／❌／📚`); return; }
    if (q.exp && REPLACE) delete q.exp;
    if (q.exp) { errs.push(`${pid} #${p.n}：這題已經有詳解了，不要再加勘誤提醒`); return; }
    const bad = noteIssues({ ...q, note: t }, p.ref);
    if (bad.length) { bad.forEach(b => errs.push(`${pid} #${p.n}：${b}`)); return; }
    if (!Array.isArray(p.ref) || p.ref.some(r => !/^[^\s\d]\S*( \d+(-\d+)?)?$/.test(r))) { errs.push(`${pid} #${p.n}：ref 要是陣列，每項寫「法規全名 條號」，例 ["民法 1223"]；跟法規無關填 []`); return; }
    if (!p.ref.length && /第\s*[\d一二三四五六七八九十百]+(-\d+)?\s*條/.test(t)) { errs.push(`${pid} #${p.n}：內文引了條號，ref 不能是空的`); return; }
    if (!BASIS.includes(p.basis)) { errs.push(`${pid} #${p.n}：basis 要填依據類型（${BASIS.join('／')}）`); return; }
    if (p.ref.length && p.basis !== '法規') { errs.push(`${pid} #${p.n}：ref 有條號，basis 要填「法規」`); return; }
    if (!p.ref.length && p.basis === '法規') { errs.push(`${pid} #${p.n}：basis 填「法規」就要在 ref 寫出法規名與條號`); return; }
    const from = String(p.src || '').trim();
    if (!p.ref.length && !srcOk(from, p.basis)) { errs.push(`${pid} #${p.n}：ref 空的要填 src（《書名》章節、網址、算式，題目矛盾可引題目原句「…」）；寫不出來就不要標勘誤，改記跳過`); return; }
    if (!p.ref.length && onlyWiki(from)) { errs.push(`${pid} #${p.n}：出處只有維基百科這類誰都能改的網站，換成教科書、指引、仿單、主管機關或期刊；找不到就不要標勘誤`); return; }
    const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    if (!/^20\d\d-\d\d-\d\d$/.test(p.checked || '') || isNaN(Date.parse(p.checked)) || p.checked > today) { errs.push(`${pid} #${p.n}：checked 要填查證日 YYYY-MM-DD，不能是未來`); return; }
    q.note = t; q.ref = p.ref; q.checked = p.checked; q.basis = p.basis; if (from) q.src = from; else delete q.src; delete q.nosrc; done++; touched++;
  });
  if (touched) pending.push([pid, f, paper]);
  // 單卷勘誤超過 5 則、且這次寫的有 ref 空著 → 提醒先抽看（2026-12-14 夜檢：#YKUA 醫事三科一卷標了 10 幾則，有的官方答案其實成立）。只提醒不擋
  const nn = paper.qs.filter(q => q.note).length;   // 上面已在記憶體裡寫上這次的 note
  if (touched && nn > 5 && byPid[pid].some(p => !(p.ref || []).length)) warns.push(`${pid}：這卷勘誤 ${nn} 則、這次有 ref 空著的。一卷這麼多題標勘誤不尋常，先挑幾題確認官方答案真的有問題（成立就改寫詳解，不要標勘誤）`);
}
// 全部檢查過才寫：有任何一筆問題就整批不寫（2026-12-10 第 85 批：舊版遇錯後只寫了錯誤前的卷，後面的卷靜默漏寫）
if (WRITE && !errs.length) for (const [pid, f, paper] of pending) {
  const head = fs.readFileSync(f, 'utf8').split('window.APP_EXAM_PAPERS =')[0];
  fs.writeFileSync(f, head + 'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n' +
    `window.APP_EXAM_PAPERS['${pid}'] = ` + JSON.stringify(paper, null, 1) + ';\n', 'utf8');
  papers++;
}
if (WRITE && !errs.length) {
  const R = path.join(ROOT, 'tools/exp-rejudge.json');
  let m = {}; try { m = JSON.parse(fs.readFileSync(R, 'utf8')); } catch {}
  let gone = 0;
  patch.forEach(p => { if ((m[p.pid] || []).includes(p.n)) { m[p.pid] = m[p.pid].filter(n => n !== p.n); if (!m[p.pid].length) delete m[p.pid]; gone++; } });
  if (gone) { fs.writeFileSync(R, '{\n' + Object.keys(m).map(k => `${JSON.stringify(k)}:${JSON.stringify(m[k])}`).join(',\n') + '\n}\n'); console.log(`重判名單拿掉 ${gone} 題`); }
}
warns.forEach(w => console.log('  ⚠ ' + w));
if (errs.length) errs.slice(0, 20).forEach(e => console.log('  ✗ ' + e));
if (WRITE && errs.length) console.log('有問題，整批都沒寫入；修好再跑');
console.log(`${WRITE && !errs.length ? '已寫入' : '試跑'}：${done} 題勘誤提醒、${papers} 卷改寫${errs.length ? `、問題 ${errs.length} 筆` : ''}`);
process.exit(errs.length ? 1 : 0);
