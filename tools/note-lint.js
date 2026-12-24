/* note-lint.js — 勘誤提醒（q.note）的內容檢查，set-note.js 寫入前與 test/lint.js 掃全站共用（2026-12-11 夜檢）。

   三條都是真的出過的錯：
   - 官方答案字母：內文寫「官方答案 (X)」卻跟這題的正解不一樣（寫錯等於教錯）
   - 沒譯完的英文：dtt-114-2-dtt1#5 的「斜纖維群（occupying 約 2/3）」。只擋英文常用詞，
     術語、藥名、縮寫不在清單裡；題目或選項本來就有那個英文字的（外語卷、克漏字）放行，
     刻意引用某個英文字時加「」引號也放行（外語科的解題提示會這樣寫）
   - 具體的小數百分比沒有依據：psy-114-1-psya004#4 的「約 44.5%」。ref 不是空的、
     內文指出教科書／指引／條號，或當場列出算式（＝≈÷×）都算有依據

   用法：const { noteIssues } = require('./note-lint'); noteIssues(q, ref) → 問題字串陣列（空＝沒問題） */
const EN = /\b(occupy|occupies|occupying|occupied|about|above|although|because|been|being|between|both|but|could|during|either|else|enough|however|instead|likely|might|must|neither|nevertheless|often|otherwise|rather|should|since|sometimes|still|such|therefore|though|thus|until|whereas|whether|while|whole|would)\b/gi;
const SRC = /教科書|課本|指引|準則|共識|學會|手冊|文獻|指南|報告|第\s*[\d一二三四五六七八九十]+\s*條|[＝=≈÷×]/;
function noteIssues(q, ref) {
  const t = (q.note || '').trim();
  if (!t) return [];
  const out = [];
  const L = ['A', 'B', 'C', 'D'][q.a];
  const am = t.match(/官方[^。\n]{0,12}?答案[^。\n]{0,8}?[（(]([A-D])[）)]/);
  if (am && am[1] !== L) out.push(`勘誤寫官方答案 (${am[1]})，但這題的正解是 (${L}) → 改成正解的字母`);
  const inQ = [q.q, ...(q.o || []), q.psg || ''].join('\n');
  const body = t.replace(/「[^」]*」/g, '');
  const eng = [...new Set((body.match(EN) || []).map(w => w.toLowerCase()))]
    .filter(w => !new RegExp('\\b' + w + '\\b', 'i').test(inQ));
  if (eng.length) out.push(`勘誤有沒譯完的英文「${eng.join('、')}」→ 改寫成中文（題目或選項裡本來就有的英文不算）`);
  const refs = Array.isArray(ref) ? ref : (Array.isArray(q.ref) ? q.ref : []);
  if (/\d+\.\d+\s*%/.test(t) && !refs.length && !SRC.test(t))
    out.push('勘誤寫了小數百分比卻沒有依據 → 填 ref、寫明教科書／指引／條號，或把算式列出來');
  return out;
}
// 出處裡的網址全是維基這類誰都能改的網站、又沒有《書名》＝沒有可靠出處（2026-12-25 夜檢）
const WIKI = /wiki(pedia|wand|books|versity|media)|baike\.|zhihu|fandom\.com/i;
const onlyWiki = src => { const u = String(src || '').match(/https?:\/\/[^\s；，、）)]+/g) || []; return u.length > 0 && u.every(x => WIKI.test(x)) && !/《[^》]+》/.test(src); };
module.exports = { noteIssues, onlyWiki, WIKI, EN, SRC };
