/* 轉檔毛病檢查：test.js 每卷呼叫。每條都是站上真的出過的錯，訊息直接寫怎麼修。
   單獨看全站（含待上架）：node test/lint.js [--all 列出每一筆] */
// 看過原卷、確定沒錯的題：<pid>#<題號>
const OK_SAME = new Set(('tou-104-1-d016#41 tou-103-1-d007#22 soc-107-2-s005#19 tou-103-1-l006#21 tou-109-1-l007#7 ' +
  'phs-112-1-phs005#9 rai-108-1-raia011#2 loc-109-1-c023#20 tou-109-1-d007#49 mid-113-2-mid2#41 acc-106-1-k002#17 loc-113-1-b023#30 ' +
  'ins-114-1-ins001#17 ins-114-1-ins005#17 dip-102-2-dipa012#14 dip-105-1-dipa026#5 dip-109-1-dipa025#10').split(' '));
const ns = s => (s || '').replace(/\s+/g, '');
// 外語卷會拿「Sometimes／Some times」當選項，空格不能忽略
const key = (s, id) => /^tou-|^\w+-\d+-1-[a-z]+00[26]#/.test(id) ? s.trim() : ns(s);
const { fixPaper } = require('../tools/textfix.js');
const { fixQ } = require('../tools/chemfix.js');
const hedge = require('../tools/exp-hedge.js');
let RJ; const rejudge = () => RJ || (RJ = new Set(Object.entries(require('../tools/exp-rejudge.json')).flatMap(([p, L]) => L.map(n => p + '#' + n))));
// 看過原卷、圈號本來就會重複的題（配對題、順序題）
const OK_CIRC = new Set(['gao-111-1-p020#18', 'loc-104-1-b020#16', 'opt-114-2-opt3#1', 'rad-115-2-rad3#55']);
// 看過原卷、原卷就沒有把底線印出來的題
const OK_LINE = new Set(['dip-115-1-dipa023#15', 'dip-115-1-dipa023#16', 'dip-115-1-dipa023#17']);
const RULES = [
  ['等號後缺分數', q => !q.needfig && /[=＝] ?[，。；]|[=＝] ?(為何|為多少|時[，：])|[當為] ?[=＝＞] ?時/.test(q.q), '分數在轉檔時掉了，對原卷補成 a/b（tools/fracmiss.py 可整站掃）'],
  ['指數沒寫成次方', q => /(?<![A-Za-z])e[-−][\d.]+[a-z]?t\b/.test(q.q + '\n' + q.o.join('\n')), '「5e-2000t」→ 寫成 5e^(-2000t)'],
  ['科學記號沒上標', (q, id) => !/^opt-/.test(id) && /[×x] ?10[3-9](?!\d|[,.]\d)/.test(q.q + '\n' + q.o.join('\n')), '「1.6×109」→ 對原卷改成 1.6×10⁹（驗光的軸度 ×105 不算）'],
  ['選項只剩「僅」', q => q.o.some(o => o.trim() === '僅'), '圈號掉了 → 看原卷補「僅①②」，舊詳解可能寫錯要一起看'],
  ['代換題的格號在底線裡', q => /^依短文選出第/.test(q.q) && new RegExp('【[^】]*[（(]' + q.n + '[）)]】').test(q.psg || ''), '原卷底線包住格號 → 看原卷分清是填空還是代換／讀音題，題幹照實寫'],
  ['圖片題題幹黏殘字', q => !!q.needfig && (/[？：][^？：]*(?:[A-D]\.|＿＿＿|\?$)[^？：]*$/.test(q.q) || /A\. ?B\. ?C\. ?D\./.test(q.q)), '選項是圖的題，題幹「？」後面黏著圖上的字或 A. B. C. D. → 切到問號，用 tools/set-img2t.js 的 ^'],
  ['角度符號變菱形', q => /◊/.test(q.q + q.o.join('')), '「◊」是轉檔壞掉的「∠」→ 對原卷換回來'],
  ['根號不見', q => /\d [23] ?(sin|cos|∠|安培|伏特)/.test(q.q + '\n' + q.o.join('\n')), '「100 2 sin」原卷是 100√2 sin → 看原卷補 √'],
  ['化學式沒下標', q => !!fixQ(q), 'CO2、PaO2、Ca2+ 這類沒有上下標 → node tools/chemfix.js --write <pid>'],
  ['下標跑掉', q => /(PaCO|PaO|FiO|SpO|SaO|HCO)(?![A-Za-z0-9₀-₉²³])|cm ?H O/.test([q.q, ...q.o, q.psg || ''].join('\n')),
    'PaO₂、HCO₃⁻、cm H₂O 的數字不見了，多半跑到行尾或下一行開頭 → 看原卷，用 tools/set-img2t.js 改'],
  ['排版沒清', (q, id) => fixPaper(id.split('#')[0], [{ n: q.n, q: q.q, o: q.o.slice(), psg: q.psg }]).length > 0,
    '核種沒上標、括號內多空格、韓文圈字母拆開或折行留空格 → node tools/textfix.js --write <pid>'],
  ['相容字', q => /[⺀-⿟豈-﫿｢｣]/.test(q.q + q.o.join('') + (q.psg || '') + (q.exp || '')),
    '有相容區漢字或半形引號，搜尋會找不到 → python3 tools/clean_compat.py --write'],
  ['圈號重複', (q, id) => !OK_CIRC.has(id) && q.o.some(o => /^[①-⑳、，\s]+$/.test(o) && new Set(o.replace(/[、，\s]/g, '')).size < o.replace(/[、，\s]/g, '').length),
    '同一個選項裡圈號出現兩次（①②③②），多半是 ④⑤ 被轉成別的號 → 裁原卷對過再改；原卷真的這樣印就加進 OK_CIRC'],
  ['選項相同', (q, id) => !q.fig && !OK_SAME.has(id) && new Set(q.o.map(s => key(s, id))).size < q.o.length,
    '兩個選項一模一樣 → 多半是符號或上標掉了，看原卷補字或裁圖掛 fig'],
  ['圈號全同', q => !q.fig && /①[^②-⑳]*①[^②-⑳]*①/.test(q.q) && !/[②-⑳]/.test(q.q),
    '圈號全變成① → PDF 字碼表壞了，用字形編號還原（CLAUDE.md「字形還原」）'],
  ['題組引言黏選項', q => /(請依下文|請依據下文|依下文回答|回答第\s*\d+\s*題至第)/.test(q.o[q.o.length - 1] || ''),
    '最後一個選項黏到下一題組的引言 → 切掉，文章掛到後面各題的 psg'],
  ['頁首黏選項', q => /(代號：\s*\d{4,5}|頁次：\s*\d|全[一二三四]張|\d\s*年\s*公\s*務\s*人\s*員\s*特\s*種\s*考\s*試[^，。]*(人\s*員|試)[、\s]*$)/.test(q.o.join('\n')),
    '選項黏到頁首／頁次 → 切掉'],
  ['類科代號黏住', (q, id) => !!require('../tools/pagecode.js').fixQ(q, id.split('#')[0]),
    '續頁頁首的類科代號（33160－33360）黏在選項尾或夾在文章裡 → node tools/pagecode.js --write <pid>'],
  ['教檢頁尾記號', (q, id) => /^tea-/.test(id) && /[★▲◆◇\uf0b2▼▽\uf0a4≡◎●○△≥]\s*$|第貳部分、|非選擇題\s*[（(]占/.test(q.o[q.o.length - 1] + '\n' + (q.psg || '')),
    '頁尾的科目記號或「第貳部分、」黏在選項／文章尾 → 刪掉'],
  ['分節標題黏選項', q => /[甲乙丙丁]、[^，。、]{2,10}法部分$/.test(q.o[q.o.length - 1]),
    '下一節的標題「乙、刑事訴訟法部分」黏在選項尾 → 刪掉'],
  ['矩陣括號殘片', q => !q.fig && /[⎡-⎭⎛-⎠]/.test(q.q + q.o.join('')),
    '矩陣或分段函數的大括號被拆成碎片 → 對原卷改寫成一行文字，太複雜就裁圖掛 fig'],
  ['如圖沒圖', q => !q.fig && /(如下圖|下圖所示|附圖所示|如附圖|如圖所示|如虛線所示|平面圖如下|下圖為)/.test(q.q),
    '題幹說看圖卻沒有 fig → tools/figfill.py 從原卷裁'],
  ['畫底線沒圖', (q, id) => !q.fig && !OK_LINE.has(id) && !/【/.test(q.q + q.o.join('') + (q.psg || '')) && /(밑줄 친|下線部|畫底線|劃底線|畫線部分|劃線部分)/.test(q.q) && !/[「‘㉠-㉤]|＿{3}|접촉|전염/.test(q.q),
    '文字看不出底線畫在哪（題幹有引出那個詞的不算） → 裁原卷掛 fig'],
  ['克漏字沒標格', q => { const m = /^依短文選出第 (\d+) 格/.exec(q.q); return !!m && !!q.psg && !new RegExp('[（(【\\[〔_＿]\\s*' + m[1] + '(?!\\d)|(?<!\\d)' + m[1] + '\\s*[）)】\\]〕.．_＿]|[①-⑳]|＿').test(q.psg); },
    '文章裡看不出第幾格 → tools/underfix.py 或手動把題號改成（41）'],
  ['亂碼', q => /[Æ\ufffd]/.test(q.q + q.o.join('') + (q.psg || '')),
    'Æ 是箭頭 →，� 是讀不到的字 → 對原卷改正'],
  ['缺字', q => /下 (何|那|有關|敘述)/.test(q.q),
    '「下 何者」少了「列」→ 原卷用 Gulim 字型、字碼壞了，整卷都要查（CLAUDE.md「字形還原」）'],
  ['圖中殘字', q => q.fig && /[？?：]\s*[^一-鿿？｜]*(A\.\s*B\.[^一-鿿]*C\.|Ω[^一-鿿]*Ω|VCC|VDD)[^一-鿿？]*$/.test(q.q),
    '題幹「？」後面黏到圖裡的字（電路標示、A. B. C. D.）→ 圖是整題裁切，切到「？」為止'],
  ['字字有空格', q => /([一-鿿，。、？：；「」（）] ){7,}[一-鿿]/.test([q.q, ...q.o, q.psg || ''].join('\n').replace(/[①-⑳甲乙丙丁戊月是否] /g, '')),
    '原卷左右對齊，每個字中間都多了空格 → 去掉中文字之間的空格（表格的空格改成「｜」）'],
  ['泰文掉聲調', q => /[ก-ฮ][่-๋]? [ัิ-ฺ็-๎]|[ก-๎][ÉÊËÌÍ]|[\uf700-\uf71a]/.test([q.q, ...q.o, q.psg || ''].join('\n')),
    '泰文聲調符號變亂碼或前面夾空格 → tools/thai-extract.py 抽原卷，再跑 tools/thai-fix.js'],
  ['單位沒上標', q => /\d ?(?:[ckm]m|m)[23](?![0-9a-zA-Z])|\/ ?[ckm]?m[23](?![0-9a-zA-Z])|[×x] ?10[-−]\d/.test([q.q, ...q.o].join('\n')),
    'cm2、×10-4 沒上標 → 改成 cm²、×10⁻⁴（tools/supfix.py 對原卷還原）'],
  ['選項尾直線', q => q.o.some(s => /^[^|]*\|\s*$/.test(s)),
    '選項尾巴多一條「|」（原卷的表格線） → 刪掉'],
  ['填空線重複', q => /_{3,}/.test(q.q) && /＿{3}/.test(q.q),
    '題幹同時有 ___ 和 ＿＿＿ → 對原卷留一個'],
  ['空括號', (q, id) => !q.fig && id !== 'soc-107-1-s007#3' && /(?<!括號|括弧)(?<=[一-鿿])[（(]\s*[）)][一-鿿]/.test(q.q + '\n' + q.o.join('\n')),
    '括號裡的符號掉了 → 對原卷補字（填空題改用 ＿＿＿）'],
  ['怪字', (q, id) => { const s = q.q + '\n' + q.o.join('\n') + '\n' + (q.psg || ''); const ru = (s.match(/[Ѐ-ӿ]/g) || []).length;
    return /[\u0080-\u009fഀ-෿]/.test(s) || (ru > 0 && ru <= 6 && !/^tou-.*d012/.test(id)); },
    '有看不見的控制字元、錫蘭文碼位或混進來的俄文字母（Φ、κ、ö、≤ 掉成的）→ 對原卷改回'],
  ['帽子跑位', q => /[A-Za-zα-ω]\s?ˆ/.test(q.q + '\n' + q.o.join('\n')), '估計值的帽子掉到字母後面 → 改成 ŷ、β̂（組合字元 U+0302）'],
  ['選項黏下一題指數', q => q.o.some(o => /[^\d\s\/]\s*\d\/\d(\s+\d\/\d)+\s*$/.test(o)), '選項尾多出「1/2 1/2」是下一題算式的指數 → 切掉，並看下一題的次方有沒有還原'],
  ['選項尾標點', q => { const t = q.o.filter(s => /[，、]\s*$/.test(s)).length; return t > 0 && t < q.o.length; },
    '選項停在「，」「、」：這個標點多半是下一題題幹的，或後半句掉了 → 裁原卷對過再搬（清單格式見 tools/set-img2t.js）'],
  ['標點重疊', q => [q.q, ...q.o].some(s => /(?<![，、])[，、]\s*[，。；](?![，、])|(?<![，、])[，、]\s+、(?!\s*[，、])/.test(s)),
    '「， ，」「、。」中間有東西掉了（多半是公式、空格線或被搬走的半句）→ 裁原卷補回'],
  ['選項黏附表', q => /[^、的\s（(]\s?附表(?:[一二三四]|\s?[^\s\d]{0,4}分配|$)/.test((q.o[q.o.length - 1] || '').replace(/、附表$/, '')), '卷末附表的標題黏到最後一題選項尾 → 切掉'],
  ['詳解提轉檔', q => /(轉檔(時[^的]|過程|毀損|受損|錯誤|瑕疵|造成|後的題)|以原卷為準|圈碼受損|排版(中|時)遺失)/.test(q.exp || ''),
    '詳解寫到轉檔瑕疵 → 修好題目、清掉這題 exp 重寫'],
  ['勘誤內容有問題', q => !!q.note && require('../tools/note-lint.js').noteIssues(q).length,
    q => require('../tools/note-lint.js').noteIssues(q).join('；')],
  ['勘誤只引維基', q => !!q.note && !(q.ref || []).length && require('../tools/note-lint.js').onlyWiki(q.src), '出處換成教科書、指引、主管機關或期刊（hand-fix.py）；找不到就撤回勘誤'],
  ['手寫好的勘誤還在重判名單', (q, id) => !!q.note && !!q.basis && q.checked >= '2026-12-24' && rejudge().has(id), '會被重判洗掉 → 從 tools/exp-rejudge.json 移出（set-note.js、hand-fix.py 會自動移）'],
  ['詳解硬湊答案', q => !q.void && !q.alt && !!hedge(q.exp),
    '詳解寫「依官方答案」「標準答案為」或寫到一半改口 → 清掉這題 exp 讓 worker 重寫，推不出就記跳過']
];
function lint(p) {
  const out = [];
  p.qs.forEach((q, i) => {
    if (!Array.isArray(q.o)) return;
    // 題幹裡換行後的「4 期，利率…」被當成第 4 題：題幹＝上一題題幹的尾巴，真的那題不見了（2027-01-02 dip-114-1-dipa009#4）
    const pv = ns((p.qs[i - 1] || {}).q), me = ns(q.q);
    if (me.length >= 10 && pv.length > me.length && pv.endsWith(me) && ns((p.qs[i - 1].o || [])[0]) === ns(q.o[0]))
      out.push({ k: '題號抓錯', n: q.n, how: '題幹是上一題的尾巴、這題真正的內容不見了 → 對原卷重抄題幹與選項（set-img2t.js 的「=」「%」）', q });
    RULES.forEach(([k, f, how]) => { if (!(q.needfig && k === '選項相同') && f(q, p.id + '#' + q.n)) out.push({ k, n: q.n, how: typeof how === 'function' ? how(q) : how, q }); });
  });
  return out;
}
module.exports = { lint };
if (require.main === module) {
  const fs = require('fs'), path = require('path'), D = path.resolve(__dirname, '../js/data/exam');
  global.window = {};
  fs.readdirSync(D).filter(f => f.endsWith('.js')).forEach(f => require(path.join(D, f)));
  const c = {};
  Object.values(window.APP_EXAM_PAPERS).forEach(p => lint(p).forEach(x => {
    (c[x.k] = c[x.k] || []).push(p.id + '#' + x.n);
  }));
  Object.keys(c).forEach(k => console.log(k, c[k].length, process.argv.includes('--all') ? '\n  ' + c[k].join(' ') : c[k].slice(0, 5).join(' ')));
}
