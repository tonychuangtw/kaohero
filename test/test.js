process.env.TMPDIR = '/var/tmp';
/* 資料完整性測試：node test/test.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
// 同一條線正在跑大測試（release-test.sh、exp-review-test.py）就不疊上去，會撞 4 GB 上限。它們自己叫的帶 KH_BIGTEST；
// 排程（上架、worker）在別的記憶體格子，不擋（2027-01-02）
if (!process.env.KH_BIGTEST) try {
  const LK = process.env.KH_BIGLOCK || process.env.HOME + '/.cache/kaohero/work/release-test.lock', [who, ...cg] = fs.readFileSync(LK, 'utf8').split('\n');
  if (who && cg.join('\n') === fs.readFileSync('/proc/self/cgroup', 'utf8') && require('child_process').spawnSync('flock', ['-n', LK, 'true']).status === 1) {
    console.log(`🔴 ${who} 正在跑，test.js 先不跑（疊在一起會超過記憶體上限）：等它跑完再來`); process.exit(75);
  }
} catch (e) { if (e.code !== 'ENOENT') throw e; }
const { lint } = require('./lint.js');
global.window = {};
require(path.join(ROOT, 'js/data/exams.js'));
const { APP_CATS: CATS, APP_SUBJECTS: SUBJ, APP_EXAMS: EXAMS } = window;
let fail = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fail++; console.log('  ✗ ' + m); } };
console.log('考古英雄 資料測試');

ok(Array.isArray(CATS) && CATS.length > 0, '考試分類存在');
ok(SUBJ && Object.keys(SUBJ).length > 0, '科目表存在');
ok(Array.isArray(EXAMS) && EXAMS.length > 0, '卷別索引存在且非空');

// 分類 → 考試 → 科目 的參照要接得上
const examIds = new Set();
CATS.forEach(c => {
  ok(c.id && c.name && Array.isArray(c.exams), c.id + ' 分類欄位完整');
  c.exams.forEach(x => {
    ok(!examIds.has(x.id), x.id + ' 考試 id 不重複'); examIds.add(x.id);
    if (x.live) {
      ok(Array.isArray(x.stages) && x.stages.length > 0, x.id + ' 已上線就要有 stages');
      (x.stages || []).forEach(st => st.subjects.forEach(sid =>
        ok(!!SUBJ[sid], `${x.id} 的科目 ${sid} 在科目表中有定義`)));
      // 類科很多的考試（高普考）：等別 → 類群 → 類科 → 科目，參照要接得上、id 不重複
      const tids = new Set();
      (x.stages || []).forEach(st => (st.groups || []).forEach(g => {
        ok(!!g.name && Array.isArray(g.tracks) && g.tracks.length > 0, `${x.id} 類群 ${g.name} 欄位完整`);
        g.tracks.forEach(t => {
          ok(!!t.id && !tids.has(t.id), `${x.id} 類科 id ${t.id} 不重複`); tids.add(t.id);
          ok(!!t.name && Array.isArray(t.subjects) && t.subjects.length > 0, `${x.id} 類科 ${t.name} 有科目`);
          t.subjects.forEach(sid => {
            ok(!!SUBJ[sid], `${x.id} 類科 ${t.name} 的科目 ${sid} 有定義`);
            ok(st.subjects.indexOf(sid) >= 0, `${x.id} 類科 ${t.name} 的科目 ${sid} 也在該等別的科目清單裡`);
          });
        });
      }));
      ok(EXAMS.some(e => e.exam === x.id), x.id + ' 標為已上線就要有卷子');
    } else {
      ok(!EXAMS.some(e => e.exam === x.id), x.id + ' 標為建置中就不該有卷子');
    }
  });
});

const ids = new Set(), subjExam = {};
EXAMS.forEach(e => {
  ok(!ids.has(e.id), e.id + ' 沒有重複'); ids.add(e.id);
  // 次別不是只有 1、2：護理師 112～114 有第三次，106 年還有「第二次花東考區補辦」（記為 4）
  ok(/^[a-z]{2,4}-\d{3}-[1-4]-\w+$/.test(e.id), e.id + ' id 格式正確');
  ok(examIds.has(e.exam), e.id + ' 的 exam 對得到考試');
  ok(!!SUBJ[e.subj], e.id + ' 的 subj 對得到科目');
  // 科目 key 全站共用：兩種考試撞到同一個 key，科目名會顯示成別人的、刷題模考會混題（2026-12-08 地方特考／警察特考 49 科）
  ok(!subjExam[e.subj] || subjExam[e.subj] === e.exam, e.id + ' 的科目 key ' + e.subj + ' 跟 ' + subjExam[e.subj] + ' 撞名；在 gen_civil.py 給新考試獨立前綴');
  subjExam[e.subj] = e.exam;
  ok(Number.isInteger(e.roc) && e.roc >= 90 && e.roc <= 130, e.id + ' roc 合理');
  ok(e.nth >= 1 && e.nth <= 4, e.id + ' 次別在 1～4');
  ok(typeof e.label === 'string' && e.label.length > 4, e.id + ' 有 label');

  const f = path.join(ROOT, 'js/data/exam', e.id + '.js');
  ok(fs.existsSync(f), e.id + ' 實檔存在');
  if (!fs.existsSync(f)) return;
  require(f);
  const p = (window.APP_EXAM_PAPERS || {})[e.id];
  ok(!!p, e.id + ' 實檔有註冊題本');
  if (!p) return;
  ok(p.qs.length === e.n, `${e.id} 索引題數與實檔一致（索引 ${e.n}、實檔 ${p.qs.length}）`);
  // 資料來源：國考卷來自考選部，教檢卷來自教育部教師資格考試網站
  ok(typeof p.src === 'string' && (p.src.includes('考選部') || p.src.includes('教育部')),
     e.id + ' 有註明資料來源');

  const nums = new Set(); const bad = [];
  p.qs.forEach(q => {
    if (!Number.isInteger(q.n) || q.n < 1) bad.push('題號 ' + q.n);
    if (nums.has(q.n)) bad.push('重複題號 ' + q.n);
    nums.add(q.n);
    if (typeof q.q !== 'string' || q.q.length < 4) bad.push('#' + q.n + ' 題幹過短');
    // 多數卷是四選一；少數是五選一（地方特考五等國文、103～106 年律師第一試）
    const nOpt = Array.isArray(q.o) ? q.o.length : 0;
    if (nOpt !== 4 && nOpt !== 5) bad.push('#' + q.n + ' 選項不是四個或五個');
    if (!Number.isInteger(q.a) || q.a < 0 || q.a >= Math.max(nOpt, 1)) bad.push('#' + q.n + ' 答案超出範圍');
    if (q.void != null && q.void !== true) bad.push('#' + q.n + ' void 欄位型別錯誤');
    // alt＝考選部公布「多個答案均給分」時，除了 a 以外還算對的選項
    if (q.alt != null) {
      if (!Array.isArray(q.alt) || !q.alt.length) bad.push('#' + q.n + ' alt 欄位型別錯誤');
      else if (q.alt.some(i => !Number.isInteger(i) || i < 0 || i >= nOpt || i === q.a))
        bad.push('#' + q.n + ' alt 內容不合法');
      else if (new Set(q.alt).size !== q.alt.length) bad.push('#' + q.n + ' alt 有重複');
      else if (q.void) bad.push('#' + q.n + ' 送分題不該再有 alt');
    }
    if (q.pt !== 1 || q.type !== 'single') bad.push('#' + q.n + ' 配分或題型不對');
    if (!q.needfig && q.o.some(o => !o || !o.trim())) bad.push('#' + q.n + ' 有空選項卻沒標 needfig');
    if (q.exp != null && typeof q.exp !== 'string') bad.push('#' + q.n + ' exp 型別錯誤');
    // psg＝題組短文（閱讀測驗、克漏字）：同一組的每一題都自帶一份
    if (q.psg != null && (typeof q.psg !== 'string' || q.psg.length < 12)) bad.push('#' + q.n + ' psg 型別或長度不對');
  });
  lint(p).forEach(x => bad.push('#' + x.n + ' ' + x.how));
  // 題號必須連號 1..n（斷號代表解析漏題）
  const mx = Math.max(...nums);
  for (let i = 1; i <= mx; i++) if (!nums.has(i)) bad.push('缺第 ' + i + ' 題');
  ok(bad.length === 0, `${e.id} 每一題都完整（問題：${bad.length ? bad.slice(0, 3).join('、') : '無'}）`);
});

// 詳解格式：有寫的就要合規
let expN = 0, expBad = [];
EXAMS.forEach(e => {
  const p = window.APP_EXAM_PAPERS[e.id]; if (!p) return;
  p.qs.forEach(q => {
    if (q.exp && q.note) expBad.push(e.id + '#' + q.n + ' 同時有詳解與勘誤提醒 q.note → 詳解寫好了就刪 note（set-exp.js 寫入時會自動刪）');
    if (!q.exp) return;
    expN++;
    const LAB = ['A', 'B', 'C', 'D'];
    if (!q.void && !q.exp.startsWith('✅ (' + LAB[q.a] + ')')) expBad.push(e.id + '#' + q.n + ' ✅ 字母不符');
    if ((q.exp.match(/^❌ \([A-D]\)/gm) || []).length !== 3) expBad.push(e.id + '#' + q.n + ' ❌ 不是三段');
    if (q.exp.indexOf('📚') < 0) expBad.push(e.id + '#' + q.n + ' 缺出處');
  });
});
ok(expBad.length === 0, `詳解格式都合規（問題 ${expBad.length} 筆${expBad.length ? '：' + expBad.slice(0, 3).join('、') : ''}）`);

// needfig＝題幹與選項都在圖上（沒有圖就不能作答）；另外有一種是題目文字讀得出來、
// 但內容要配合圖表才答得出來的（2026-09-23 回頭補的那批），那種保留文字、只多一張圖，
// 所以不能再要求 needfig 與有圖的題數相等，只要求「needfig 的題一定有圖」。
let needfig = 0, withFig = 0, needNoFig = 0;
EXAMS.forEach(e => {
  const p = window.APP_EXAM_PAPERS[e.id]; if (!p) return;
  p.qs.forEach(q => { if (q.needfig) { needfig++; if (!q.fig) needNoFig++; } if (q.fig) withFig++; });
});
ok(needNoFig === 0, `需要圖的題目都有圖（needfig ${needfig}、有圖 ${withFig}、缺圖 ${needNoFig}）`);
EXAMS.forEach(e => {
  const p = window.APP_EXAM_PAPERS[e.id]; if (!p) return;
  p.qs.forEach(q => { if (q.fig) ok(fs.existsSync(path.join(ROOT, q.fig)), q.fig + ' 圖檔存在'); });
});

// 「承上題」「依序回答下列三題」單獨抽出來時要附前面的題目（js/prev.js）
{
  const KHPrev = require('../js/prev.js');
  const prevOf = (...t) => KHPrev(t.map((q, i) => ({ n: i + 1, q })), { n: t.length, q: t[t.length - 1] }).map(x => x.n).join();
  [[['甲？', '承上題，乙？'], '1'], [['甲？', '承上題，乙？', '承上題，丙？'], '1,2'], [['甲？', '乙？', '承第 1 題，丙？'], '1'], [['甲？', '乙？', '承上兩題，丙？'], '1,2'],
    [['某病人發燒。請依序回答下列三題。甲？', '2.乙？', '丙？'], '1'], [['某病人發燒。請依序回答下列2題。甲？', '乙？', '丙？'], ''],
    [['請依據下圖回答下列 1〜2 題：甲？', '乙？'], '1'],
    [['甲？', '某甲坦承上週竊盜，乙？'], ''], [['甲？', '血壓呈上升趨勢，乙？'], ''], [['甲？', '繼承上一代家業，乙？'], ''], [['甲？', '以上題辭何者正確？'], '']
  ].forEach(([t, want]) => ok(prevOf(...t) === want, `前題判斷：${t[t.length - 1]} 應附 [${want}]，實得 [${prevOf(...t)}]`));
}

// 跳過原因分類：「解析度」是考點時不能當成圖看不清楚；模型填的 kind 優先
{
  const { kindOf } = require('../tools/skip-kind');
  [[{ reason: '圖檔解析度不足，無法辨識牙根' }, 'damaged'], [{ reason: 'A、B 都會改善軸向解析度，均成立' }, 'dispute'],
    [{ reason: '官方答案與現行法不符' }, 'law'], [{ reason: '題幹沒有給比較條件' }, 'basis'],
    [{ reason: 'DEFER-批次' }, 'defer'], [{ kind: 'law', reason: '圖檔解析度不足' }, 'law'], [{ kind: 'xx', reason: '選項轉檔毀損' }, 'damaged']
  ].forEach(([s, want]) => ok(kindOf(s) === want, `跳過分類：${s.reason} 應為 ${want}，實得 ${kindOf(s)}`));
}

// 還沒有任何一卷上架的考試，第一次上架前要抽驗（tools/release-gate.json，release-next.js 照它擋；2026-12-29 夜檢）
if (!process.env.KH_NOHOLD) {
  const Q = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-queue.json'), 'utf8')), ex = p => p.split('-')[0];
  const held = [...Q.queue, ...(Q.preparing || [])].flatMap(g => g.pids), hs = new Set(held);
  const live = new Set(fs.readdirSync(path.join(ROOT, 'js/data/exam')).map(f => f.replace(/\.js$/, '')).filter(p => !hs.has(p)).map(ex));
  const gate = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/release-gate.json'), 'utf8'));
  const miss = [...new Set(held.map(ex))].filter(e => !live.has(e) && !(e in gate));
  const yr = [...new Set(held.map(p => p.split('-').slice(0, 2).join('-')))].filter(k => Object.keys(gate).some(g => g.startsWith(k.split('-')[0] + '-')) && !(k in gate));
  ok(yr.length === 0, `分年設抽驗的考試，待上架的每一年都有設（缺 ${yr.join('、') || '無'}；2027-01-02 夜檢：關務只設 113 年，112 年起沒抽就會放）`);
  ok(miss.length === 0, `新考試都有設抽驗題數（缺 ${miss.join('、') || '無'}；在 tools/release-gate.json 加一筆，例 "ins": 40）`);
}

// 收了新的考試種類，就要有關鍵字才查得到它的新考期
{
  const kw = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/moex-kw.json'), 'utf8'));
  const miss = [...new Set(fs.readdirSync(path.join(ROOT, 'js/data/exam')).map(f => f.split('-')[0]))].filter(k => !(k in kw));
  ok(miss.length === 0, `每種考試都有新考期關鍵字（缺 ${miss.join('、') || '無'}；在 tools/moex-kw.json 各加一行）`);
}

// 三種靜態頁（exam／mock／essay）的樣式版號要跟 tools/static-shell.js 一致（2026-12-09 夜檢：改了版號，申論頁漏重產）
{
  const want = require(path.join(ROOT, 'tools/static-shell.js')).CSS.split('?v=')[1];
  const bad = {};
  for (const d of ['exam', 'mock', 'essay']) {
    const walk = dir => { if (!fs.existsSync(dir)) return; for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (f.name === 'index.html') {
        // 讀 64KB：head 裡的 ld+json 可能很長，4096 會把版號字串切一半、報成不一致（2026-12-16 mock/cus）
        const fd = fs.openSync(p, 'r'), b = Buffer.alloc(65536); const n = fs.readSync(fd, b, 0, 65536, 0); fs.closeSync(fd);
        const v = (b.toString('utf8', 0, n).match(/paper\.css\?v=([0-9a-z]+)"/) || [])[1];
        if (v && v !== want) bad[d] = (bad[d] || 0) + 1;
      } } };
    walk(path.join(ROOT, d));
  }
  ok(!Object.keys(bad).length, `靜態頁樣式版號都是 ${want}（不一致：${JSON.stringify(bad)}；全量重跑 node tools/build-pages.js --write、build-essay-pages.js --write）`);
}

// 同一題被跳過又放回超過一次＝白跑額度（2026-12-11 夜檢：acc-115-1-k004 判了三次）
{
  const { churn } = require('../tools/skip-log.js');
  const c = churn(7);
  ok(c.length === 0, `沒有「7 天內跳過又放回超過一次」的題（${c.slice(0, 8).join(' ') || '無'}${c.length > 8 ? ' …共 ' + c.length : ''}；` +
    `這種題人工核完直接寫詳解或勘誤，不要再丟回 worker，exp-skip-add 已標 lock）`);
}

// 勘誤提醒的查證日與依據（2026-12-11 夜檢：vet-109-1-vet6 #24 依據被清空，修法比對永遠抓不到）
{
  const noChk = [], noRef = [];
  EXAMS.forEach(e => { const p = window.APP_EXAM_PAPERS[e.id]; if (p) p.qs.forEach(q => {
    if (!q.note) return;
    if (!q.checked) noChk.push(e.id + '#' + q.n);
    if (!(q.ref && q.ref.length) && /第\s*[\d一二三四五六七八九十百]+(-\d+)?\s*條/.test(q.note)) noRef.push(e.id + '#' + q.n);
  }); });
  // 舊勘誤（2026-09～11 寫的）沒有 checked 欄；只准減不准增，重新查證過的用 set-note.js 寫回就會帶 checked。
  // 待上架卷要一起數：只數已上架的，舊勘誤跟著新卷上架就超標，把當天的上架擋掉（2026-12-16 06:57 抓到）
  const listed = new Set(EXAMS.map(e => e.id)), dir = path.join(ROOT, 'js/data/exam');
  fs.readdirSync(dir).forEach(f => {
    const id = f.replace(/\.js$/, ''), s = listed.has(id) ? '' : fs.readFileSync(path.join(dir, f), 'utf8');
    if (!/"?\bnote"?:/.test(s)) return;
    const w = {}; new Function('window', s)(w);
    ((w.APP_EXAM_PAPERS || {})[id] || { qs: [] }).qs.forEach(q => { if (q.note && !q.checked) noChk.push(id + '#' + q.n); });
  });
  // 待上架卷沒有出處的勘誤不顯示（2026-12-24 夜檢）：新上架的卷不能帶著沒依據的勘誤；已上架的 499 則是舊帳，只准減
  const bare = [], src3 = ['js/app.js', 'js/export.js', 'tools/build-pages.js'].filter(f => !/q\.nosrc/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  fs.readdirSync(dir).forEach(f => {
    const s = fs.readFileSync(path.join(dir, f), 'utf8'); if (!/"?\bnote"?:/.test(s)) return;
    const w = {}; new Function('window', s)(w);
    Object.values(w.APP_EXAM_PAPERS)[0].qs.forEach(q => { if (q.note && !(q.ref || []).length && !q.src && !q.nosrc) bare.push(f.slice(0, -3) + '#' + q.n); });
  });
  const BARE_MAX = 499;
  ok(bare.length <= BARE_MAX && !src3.length, `沒有出處又會顯示的勘誤不增加（${bare.length}，上限 ${BARE_MAX}；多出來的多半在待上架卷：node tools/note-hide.js --write）` + (src3.length ? '；這些檔不再看 q.nosrc：' + src3.join('、') : ''));
  const NOCHK_MAX = 835;   // 12/16 全部卷（含待上架）的數字
  ok(noChk.length <= NOCHK_MAX, `勘誤提醒缺查證日 checked 的題不增加（${noChk.length}，上限 ${NOCHK_MAX}；新寫的勘誤一律經 tools/set-note.js，它會要求 checked）`);
  ok(!noRef.length, `勘誤提醒引了條號就要有依據 q.ref（${noRef.slice(0, 8).join(' ') || '無'}；用 set-note.js 補 ref，不在全國法規的寫名稱，例 ["屠宰衛生檢查合格標誌及標明方法"]）`);
}

// 首頁與 llms.txt 的卷數、題數、分類清單跟 exams.js 一致（tools/home-stats.js 產生，2026-12-13 夜檢 seo）
{
  const r = require('child_process').spawnSync('node', [path.join(ROOT, 'tools/home-stats.js'), '--check'], { encoding: 'utf8' });
  ok(r.status === 0, (r.stdout + r.stderr).trim() || 'home-stats.js --check 失敗');
}

// 考後答案頁要從首頁與 /exam/ 連得到；llms.txt 的隱私說法要跟首頁一致、不連 #/ 路由的題庫頁（2026-12-27 夜檢）
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), home = rd('index.html'), idx = rd('exam/index.html'), llm = rd('llms.txt');
  const W = JSON.parse(rd('tools/answers/watch.json')), ids = Object.keys(W).filter(k => W[k] && W[k].exam);
  const miss = ids.filter(id => ![home, idx, llm].every(t => t.includes('/answer/' + id + '/')));
  ok(ids.length && !miss.length, '首頁、/exam/、llms.txt 都連得到考後答案頁（少了 ' + miss.join('、') + '；node tools/home-stats.js --write 再全量 build-pages）');
  // 詳解怎麼查、藥師爭議題兩頁要連得到；404 不連 #/ 路由的申論（2026-12-28 夜檢 seo）
  const two = ['/exam/explanations/', '/exam/pharm/disputed/'].filter(u => ![home, llm].every(t => t.includes(u)));
  ok(!two.length, '首頁、llms.txt 都連得到「詳解怎麼查」「藥師爭議題」（少了 ' + two.join('、') + '）');
  ok(!rd('404.html').includes('/#/essays'), '404.html 的申論題庫連 /essay/，不連 /#/essays');
  const P = '只有匯出 Anki 牌組（.apkg）時，會把題號與暱稱送到伺服器製作，做完就刪除';
  ok(home.includes(P) && llm.includes(P) && !llm.includes('不上傳作答紀錄'), 'llms.txt 的匯出說法跟首頁一致（Anki 牌組會送伺服器）');
  ok(!llm.includes('/#/exams'), 'llms.txt 連可以被抓取的 /exam/，不連 /#/exams');
}

// 版本說明是給考生看的，不寫內部過程（2026-12-25：線上出現「Tony 從三個提案選了 A」，是 Duet 逛站抓到的）
{
  require(path.join(ROOT, 'js/versions.js'));
  const INNER = /Tony|提案|\/preview|後台|站長|夜檢|派工|codex|commit|worker|\d\s*px|骨架|爆版|改結構|觸控目標|hero(?!\.com)|版位|豆腐/i;
  window.APP_VERSIONS.forEach(v => v.items.forEach(t => ok(!INNER.test(t),
    `versions.js ${v.v} 有寫給自己人看的字「${(t.match(INNER) || [''])[0]}」，改成考生看得懂的說法`)));
}

// 同一套用語也查使用說明頁其他文字；成績頁與首頁的按鈕都叫「再做一次」（2026-12-25 逛站：一邊「再來一輪」）
{
  const src = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  const about = (src.match(/function viewAbout[\s\S]*?\n  \}\n/) || [''])[0].match(/T\('[^']*'\)/g) || [];
  const bad = about.filter(t => /\d\s*px|骨架|爆版|改結構|觸控目標/i.test(t));
  ok(about.length > 5 && !bad.length, `使用說明頁沒有工程師用語（${bad.join(' ') || '無'}；改寫成考生得到什麼）`);
  ok(!/再來一輪/.test(src), '重做按鈕一律叫「再做一次」，不要另外叫「再來一輪」');
}

// 科目名的疊字與缺字（2026-12-25：線上有「輪機組組」「特殊教評量與輔導」）。只查科目名與卷名，內文的「基因組組成」是對的
{
  const OKDUP = /農藥藥理|中醫醫學|成分分析|中藥藥物|電機機械/g;
  const bad = new Set(), look = s => { const t = String(s || '').replace(OKDUP, '');
    const m = t.match(/([\u4e00-\u9fff]{1,4})\1/) || t.match(/特殊教(?!育|師)/); if (m) bad.add(`${s}（${m[0]}）`); };
  ['輪機組組', '特殊教評量'].forEach(look); ok(bad.size === 2, '科目名疊字檢查本身抓得到'); bad.clear();
  Object.values(SUBJ).forEach(s => { look(s.name); look(s.note); });
  EXAMS.forEach(e => look(e.label));
  fs.readdirSync(path.join(ROOT, 'tools')).filter(f => /-subjects\.json$/.test(f)).forEach(f =>
    Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8'))).forEach(v => look(v.name)));
  ok(!bad.size, `科目名沒有疊字或缺字：${[...bad].slice(0, 6).join('、') || '無'}（對原卷封面；錯了改 tools/gen_*.py 的科目名再重產，真的有疊字的名稱加進 OKDUP）`);
}

// 付費方案頁的科目選單：考試・等別｜科目 不能有兩個一樣（2026-12-25：光「國文」就 12 個）
{
  const src = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  ok(/optgroup/.test(fs.readFileSync(path.join(ROOT, 'js/pay.js'), 'utf8')) && /'｜' \+/.test(src), '付費方案頁的科目選單有帶考試名');
  const exName = {}, seen = {};
  CATS.forEach(c => c.exams.forEach(x => { exName[x.id] = x.name; }));
  new Set(EXAMS.map(e => e.subj)).forEach(sid => {
    const e = EXAMS.find(x => x.subj === sid);
    const k = [exName[e.exam], e.label.split('　').slice(1, -1).join('・'), SUBJ[sid].name].join('|');
    ok(!seen[k], `科目 ${sid} 跟 ${seen[k]} 在付費方案頁的選單上長得一樣（${k}）`); seen[k] = sid;
  });
}

// index.html／app.js 載的 js、css 版號＝內容雜湊（2026-12-15 夜檢：手改常忘，使用者拿到舊快取）
{
  const stale = require(path.join(ROOT, 'tools/asset-hash.js')).run(false);
  ok(!stale.length, `js／css 版號跟內容一致（過期：${stale.join('、') || '無'}；跑 node tools/asset-hash.js --write）`);
}

// 靜態頁的「最後更新」：只有版型變 → 沿用舊日期但檔案照寫；正文變 → 換成今天（2026-12-15 夜檢）
{
  const SH = require(path.join(ROOT, 'tools/static-shell.js'));
  const pg = (day, ver, body) => `<title>甲</title><meta name="description" content="乙"><script src="/js/hit.js?v=${ver}"></script>` +
    `{"dateModified":"${day}"}<main class="k"><p>${body}</p>最後更新：<time datetime="${day}">${day}</time></main>`;
  const a = SH.keepDay(pg('2026-01-02', 1, '題目'), pg('2026-03-04', 2, '題目'), '2026-03-04');
  ok(a.day === '2026-01-02' && a.html === pg('2026-01-02', 2, '題目'), '靜態頁只換版型時沿用舊日期、檔案照寫');
  const b = SH.keepDay(pg('2026-01-02', 1, '題目'), pg('2026-03-04', 1, '題目改了'), '2026-03-04');
  ok(b.day === '2026-03-04' && b.html === pg('2026-03-04', 1, '題目改了'), '靜態頁正文變了就換成今天');
  const rv = t => '題目</p><p class="krev">' + t + '</p><p>';
  const c = SH.keepDay(pg('2026-01-02', 1, rv('詳解複查日期：2026-01-01。<a href="/how/">怎麼查</a>')), pg('2026-03-04', 1, rv('詳解複查日期：2026-03-03。')), '2026-03-04');
  ok(c.day === '2026-01-02' && c.html.includes('2026-03-03'), '靜態頁只有複查日那行變：檔案照寫、沿用舊日期');
}

// build-index 會順手改首頁與 llms.txt 的數字：腳本提交或退回 exams.js 時要一起帶，不然工作區留尾巴、站上與 git 不同（2026-12-15 夜檢）
for (const f of fs.readdirSync(path.join(ROOT, 'tools')).filter(x => x.endsWith('.sh'))) {
  fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8').split('\n').forEach((l, i) => {
    for (const g of l.match(/git (?:add|checkout)\b[^;|&]*js\/data\/exams\.js[^;|&]*/g) || [])
      ok(/index\.html/.test(g) && /llms\.txt/.test(g), `tools/${f}:${i + 1} 的 git 清單有 exams.js 卻漏 index.html 或 llms.txt`);
  });
}

// 卷首複查標示（2026-12-27 Tony #TDF4 A、#WOII B）：靜態頁跟 exams.js 的 rv 要一致；沒複查的標「尚未複查」，藥師附日期，其他考試不寫日期
{
  const bad = [];
  window.APP_EXAMS.forEach(e => {
    const f = path.join(ROOT, 'exam', e.id, 'index.html');
    if (!fs.existsSync(f)) return;
    const m = fs.readFileSync(f, 'utf8').match(/<p class="krev">([^<]*)/), t = m ? m[1] : '';
    const want = !e.rv ? (e.exp ? '⚠ 這一卷的詳解尚未複查' : '') : e.exam === 'pharm' ? '詳解複查日期：' + e.rv + '。' : '';
    if (want ? !t.startsWith(want) : t) bad.push(e.id);
  });
  ok(!bad.length, '卷首複查標示跟 exams.js 不一致（跑 node tools/build-pages.js --write）：' + bad.length + ' 卷，例 ' + bad.slice(0, 3));
  ok(window.APP_EXAMS.filter(e => e.exam === 'pharm').every(e => /^\d{4}-\d\d-\d\d$/.test(e.rv || '')), '藥師有卷沒有複查日期');
}

// 衝刺卷進頁數：hit.js 實際送出的路徑，要對得上 traffic.py 的比對式（2026-12-28 夜檢：記的是 /#/sprint、比的是開頭 #/sprint，恆為 0）
{
  const hit = fs.readFileSync(path.join(ROOT, 'js/hit.js'), 'utf8'), py = fs.readFileSync(path.join(ROOT, 'tools/traffic.py'), 'utf8');
  const re = k => new RegExp(((new RegExp('^' + k + " = re\\.compile\\(r'(.+?)'\\)", 'm')).exec(py) || [0, '(?!)'])[1]);
  const sent = hash => { let b = ''; const w = { addEventListener() {} };
    new Function('window', 'location', 'document', 'navigator', 'sessionStorage', 'Blob', hit)(w, { hostname: 'kaohero.com', pathname: '/', hash, search: '' },
      { referrer: '' }, { sendBeacon: (u, x) => (b = b || x.s, true) }, { getItem: () => null, setItem() {} }, function (a) { this.s = a[0]; });
    return JSON.parse(b).p; };
  const p = sent('#/sprint/pharm');
  ok(p === '/#/sprint/pharm', `衝刺卷進頁要記考試代碼（送出 ${p}）`);
  ok(re('SPRINT').test(p) && re('PHA').test(p) && re('SPRINT').test('/#/sprint'), 'traffic.py 的 SPRINT、PHA 要認得衝刺卷的路徑（修：tools/traffic.py）');
  ok(!re('SPRINT').test(sent('#/mock/pharm')) && !re('PHA').test(sent('#/sprint/nurse')), '別的頁不算衝刺卷、別科衝刺卷不算藥師');
}

// 衝刺卷（js/data/sprint.js，2026-12-27 #YORZ）：50 題都在、整卷複查過、有詳解、沒爭議。題目事後變成有爭議就換一題
{
  require(path.join(ROOT, 'js/data/sprint.js'));
  require(path.join(ROOT, 'js/data/noexp.js'));
  delete require.cache[require.resolve(path.join(ROOT, 'js/data/noexp.js'))];   // 下一段會清掉再讀一次
  const NX = window.APP_NOEXP || {}, live = require(path.join(ROOT, 'tools/exp-doubt-live.js')).load(ROOT);
  const dbt = new Set((Array.isArray(live) ? live : Object.values(live).flat()).map(x => x && (x.pid + '#' + x.n)));
  for (const [ex, S] of Object.entries(window.KH_SPRINT)) {
    let n = 0; const seen = new Set();
    for (const [sid, list] of Object.entries(S.list)) for (const x of list) {
      const [a, m] = x.split('#'), pid = S.pre + a + '-' + sid, e = EXAMS.find(y => y.id === pid);
      const p = e && window.APP_EXAM_PAPERS[pid], q = p && p.qs.find(y => y.n === +m), id = pid + '#' + m, why = [];
      if (!q) why.push('題庫裡沒有');
      else {
        if (!e.rv) why.push('卷還沒複查');
        if (!q.exp) why.push('沒有詳解');
        if (q.void || q.alt || q.note) why.push('送分、多答案或有勘誤');
        if (Object.values(NX).some(k => k && typeof k === 'object' && k[pid] && (Array.isArray(k[pid]) ? k[pid].includes(+m) : k[pid][m]))) why.push('noexp.js 有標示');
        if (dbt.has(id)) why.push('在存疑清單');
      }
      if (seen.has(id)) why.push('重複');
      seen.add(id); n++;
      ok(!why.length, `衝刺卷 ${id} 不能放（${why.join('、')}）。修：在 js/data/sprint.js 換一題同科已複查的`);
    }
    ok(n === 50, `衝刺卷 ${ex} 是 ${n} 題，頁面寫 50 題`);
  }
}

// 依舊法出題：判斷規則的小案例＋noexp.js 的 oldlaw＝靜態頁的標籤數（2027-01-01 #B57H）
{
  const { auto } = require(path.join(ROOT, 'tools/old-law.js'));
  [[true, 'loc-1-1-a#1', '✅ (A) 命題當時規定罰鍰二千元；現行第 74 條之 1 改為一萬元以上。'],
    [false, 'loc-1-1-a#1', '✅ (A) 命題當時規定二千元；現行第 74 條改列第 75 條，內容相同。'],
    [false, 'loc-1-1-a#1', '✅ (A) 依民法第 184 條。\n❌ (B) 命題當時規定二千元，現行第 3 條改為一萬元。'],
    [false, 'nur-1-1-a#1', '✅ (A) 命題當時的標準是 140，現行改為 130。']]
    .forEach(([w, k, t]) => ok(auto(k, { exp: t }) === w, `依舊法出題判斷錯了（應為 ${w}）：${t.slice(0, 40)}。修：tools/old-law.js`));
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/old-law.json'), 'utf8')), both = man.yes.filter(k => man.no.includes(k));
  ok(!both.length, `tools/old-law.json 同一題又在 yes 又在 no：${both.slice(0, 5).join(' ')}`);
  global.window.APP_NOEXP = undefined; require(path.join(ROOT, 'js/data/noexp.js')); delete require.cache[require.resolve(path.join(ROOT, 'js/data/noexp.js'))];
  const want = (window.APP_NOEXP || {}).oldlaw || {}, bad = [];
  const r = require('child_process').spawnSync('grep', ['-rc', '--include=index.html', 'class="kold"', 'exam'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  const got = {}; (r.stdout || '').split('\n').forEach(l => { const m = l.match(/^exam\/([^/]+)\/index\.html:(\d+)$/); if (m) got[m[1]] = +m[2]; });
  EXAMS.forEach(e => { if (e.id in got && got[e.id] !== (want[e.id] || []).length) bad.push(e.id + ' 應 ' + (want[e.id] || []).length + ' 頁上 ' + got[e.id]); });
  ok(Object.keys(want).length > 0 && !bad.length, `依舊法出題的標籤跟靜態頁對不上 ${bad.length} 卷（${bad.slice(0, 6).join('、')}）。修：node tools/build-pages.js --write --only <卷>`);
}

// 詳解待複核的對帳：noexp.js 的 lawrev 題數＝靜態頁裡 kexp-law 的數量，逐卷比（2026-12-13 夜檢 seo）
{
  global.window.APP_NOEXP = undefined;
  require(path.join(ROOT, 'js/data/noexp.js'));
  const rev = (window.APP_NOEXP || {}).lawrev || {}, dbt = (window.APP_NOEXP || {}).dbt || {}, adbt = (window.APP_NOEXP || {}).adbt || {}, dlt = (window.APP_NOEXP || {}).dlt || {}, msg = (window.APP_NOEXP || {}).msg || {}, want = {};
  for (const p in rev) want[p] = Object.keys(rev[p]).length;
  for (const p of new Set([...Object.keys(dbt), ...Object.keys(adbt), ...Object.keys(dlt)])) want[p] = new Set([...Object.keys(rev[p] || {}).map(Number), ...(dbt[p] || []), ...(adbt[p] || []), ...(dlt[p] || [])]).size;   // 一題一行，同題多種標示只算一行
  const r = require('child_process').spawnSync('grep', ['-rc', '--include=index.html', 'class="kexp-law', 'exam'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  const got = {};
  (r.stdout || '').split('\n').forEach(l => { const m = l.match(/^exam\/([^/]+)\/index\.html:(\d+)$/); if (m && +m[2]) got[m[1]] = +m[2]; });
  const live = new Set(EXAMS.map(e => e.id));
  const bad = [...new Set([...Object.keys(want), ...Object.keys(got)])].filter(p => live.has(p) && (want[p] || 0) !== (got[p] || 0));
  ok(!bad.length, `詳解待複核標示跟靜態頁對不上 ${bad.length} 卷（${bad.slice(0, 6).map(p => p + ' 應 ' + (want[p] || 0) + ' 頁上 ' + (got[p] || 0)).join('、')}）。修法：node tools/build-pages.js --write --only <卷>（全部：不帶 --only）`);

  // 詳解有誤／官方答案有疑義的警語（2026-12-26 夜檢）：靜態頁要在詳解前面、措辭跟 noexp.js 的 msg 一致；存疑清單裡的題一題都不能漏掛
  const pos = [];
  for (const [k, m] of [['dbt', dbt], ['adbt', adbt], ['dlt', dlt]]) for (const p in m) {
    const f = path.join(ROOT, 'exam', p, 'index.html'); if (!live.has(p) || !fs.existsSync(f)) continue;
    const rows = fs.readFileSync(f, 'utf8').split('\n').filter(l => l.includes('kexp-dbt') && l.includes(msg[k]));
    if (rows.length < m[p].length) pos.push(`${p} ${k} 應 ${m[p].length} 頁上 ${rows.length}`);
    rows.forEach(l => { const a = l.indexOf('kexp-dbt'), b = l.search(/<p>✅|class="kexp-lock"|<p[^>]*>✅/); if (b < 0 || a > b) pos.push(p + ' 警語在詳解後面'); if (/<p[^>]*>✅/.test(l) && (k === 'dbt') !== l.includes('<details class="kexp-fold">')) pos.push(p + ' ' + k + (k === 'dbt' ? ' 沒收合' : ' 不該收合')); });
  }
  ok(!pos.length, `詳解警語不在詳解前面或漏了 ${pos.length} 處（${pos.slice(0, 5).join('、')}）。修法：看 build-pages.js 的 doubt()，再 node tools/build-pages.js --write --only <卷>`);
  const D = require('../tools/exp-doubt-live'), qOf = (p, n) => live.has(p) ? (window.APP_EXAM_PAPERS[p].qs.find(q => q.n === n) || null) : null;
  const pk = D.pick(ROOT, qOf), need = [...Object.entries(pk['重']).map(([p, a]) => ['詳解有誤', p, a]), ...Object.entries(D.pickAns(ROOT, qOf)).map(([p, a]) => ['官方答案有疑義', p, a]), ...Object.entries(pk['輕']).map(([p, a]) => ['部分內容可能不準確', p, a])];
  const missd = need.flatMap(([t, p, a]) => a.filter(n => !(dbt[p] || []).includes(n) && !(t !== '詳解有誤' && (adbt[p] || []).includes(n)) && !(t === '部分內容可能不準確' && (dlt[p] || []).includes(n))).map(n => `${p}#${n} ${t}`));
  ok(!missd.length, `存疑清單有 ${missd.length} 題沒掛標示（${missd.slice(0, 5).join('、')}）。修法：node tools/build-index.js --write`);
  const i18n = fs.readFileSync(path.join(ROOT, 'js/i18n.js'), 'utf8');
  for (const k in D.MSG) { ok(i18n.includes(`'${D.MSG[k]}':`), `js/i18n.js 沒有這句警語的英文：${D.MSG[k]}`); ok(msg[k] === D.MSG[k], 'noexp.js 的警語措辭過期。修法：node tools/build-index.js --write'); }

  // 匯出：pick-json 要帶警語；公開 Anki 牌組不收詳解有誤的題，個人匯出印在詳解最前面
  const one = m => { const p = Object.keys(m)[0]; return p && { pid: p, n: m[p][0] }; }, x = one(dbt), y = one(adbt), z = one(dlt);
  if (x || y || z) {
    const td = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kh-warn-')), cp = require('child_process');
    try {
      fs.writeFileSync(td + '/i.json', JSON.stringify({ items: [x, y, z].filter(Boolean) }));
      cp.execFileSync('node', [path.join(ROOT, 'tools/pick-json.js'), td + '/i.json', td + '/p.json'], { stdio: 'ignore' });
      const qs = JSON.parse(fs.readFileSync(td + '/p.json', 'utf8')).papers.flatMap(p => p.qs.map(q => [p.meta.id, q]));
      for (const [o, k] of [[x, 'dbt'], [y, 'adbt'], [z, 'dlt']]) if (o) { const q = (qs.find(r => r[0] === o.pid && r[1].n === o.n) || [])[1] || {}; ok(q.warn === msg[k] && q.doubt === k, `pick-json 匯出的 ${o.pid}#${o.n} 沒帶警語`); }
      const py = path.join(require('os').homedir(), '.venvs/anki/bin/python');
      if (fs.existsSync(py)) {
        const run = extra => { cp.execFileSync(py, [path.join(ROOT, 'tools/build-anki.py'), td + '/p.json', td + '/o.apkg', '--deck', 't', ...extra], { stdio: 'ignore', timeout: 60000 });
          return JSON.parse(cp.execFileSync(py, ['-c', 'import sys,zipfile,sqlite3,json,tempfile,os\nd=tempfile.mkdtemp();zipfile.ZipFile(sys.argv[1]).extract("collection.anki2",d)\nprint(json.dumps([r[0].split(chr(31))[3] for r in sqlite3.connect(d+"/collection.anki2").execute("select flds from notes")]))\nimport shutil;shutil.rmtree(d)', td + '/o.apkg'], { encoding: 'utf8' })); };
        const a = run(['--all', '--flat']); ok(a.length === qs.length && a.every(e => /^<div class="no">⚠/.test(e)), 'Anki 個人匯出的詳解最前面沒有警語（tools/build-anki.py）');
        ok(a.every(e => e.includes(msg.dbt) !== /✅|📚/.test(e)), 'Anki 個人匯出：判定有誤的詳解不該印出來，其他的要印（tools/build-anki.py）');
        const b = run(['--public']); ok(b.length === (y ? 1 : 0) && b.every(e => e.includes(msg.adbt)), '公開 Anki 牌組收了詳解有誤或部分不準的題（tools/build-anki.py --public）');
      }
    } finally { fs.rmSync(td, { recursive: true, force: true }); }
  }
  ok(/expLines\(q, it\.warn, it\.hide\)[\s\S]*expLines\(q, it\.warn, it\.hide\)/.test(fs.readFileSync(path.join(ROOT, 'js/export.js'), 'utf8')), 'js/export.js 的列印與 Anki 文字檔都要帶 it.warn、it.hide');
  { const on = D.once(ROOT, qOf); for (const p in on) ok(on[p].every(n => ['dbt', 'adbt', 'dlt'].some(k => (((window.APP_NOEXP || {})[k] || {})[p] || []).includes(n))), p + ' 重級只有一次判錯的題也要掛警語（node tools/build-index.js --write）'); const E = D.marker(ROOT); if (x) { const q = window.APP_EXAM_PAPERS[x.pid].qs.find(q => q.n === x.n); ok(E(x.pid, q).doubt === 'dbt', 'exp-doubt-live 的 marker 認不出詳解有誤的題'); } }
}

// 待上架佇列 queue 裡的組不准有沒寫的題（沒寫完的放 preparing；否則排到時 daily-release 卡住、擋住後面的組；2026-12-13 夜檢）
{
  const r = require('child_process').spawnSync('node', ['-e', `
    const Q=require('./tools/release-queue.json'),fs=require('fs');let sk={};try{sk=require('./tools/exp-skips.json')}catch{}
    global.window={};const bad=[];
    for(const g of Q.queue)for(const pid of g.pids){const f='./js/data/exam/'+pid+'.js';if(!fs.existsSync(f)){bad.push(pid+'(缺檔)');continue}
      require(f);const p=window.APP_EXAM_PAPERS[pid],s=new Set((sk[pid]||[]).map(x=>x.n));
      p.qs.filter(q=>!q.exp&&!q.note&&!q.void&&!q.alt&&!s.has(q.n)).forEach(q=>bad.push(pid+'#'+q.n))}
    console.log(bad.join(' '))`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  const bad = (r.stdout || '').trim();
  ok(r.status === 0 && !bad, `待上架 queue 裡有沒寫詳解的題：${bad.slice(0, 200) || r.stderr}。修法：補寫（set-exp.js）或記進 exp-skips，或把那組移回 preparing`);
}

// noexp.js 的快取版本號（exams.js 的 APP_NOEXP_V）＝內容雜湊；app.js 不准寫死版本（2026-12-13 夜檢）
{
  const nx = fs.readFileSync(path.join(ROOT, 'js/data/noexp.js'), 'utf8');
  const want = require('crypto').createHash('sha1').update(nx).digest('hex').slice(0, 10);
  ok(window.APP_NOEXP_V === want, `exams.js 的 APP_NOEXP_V（${window.APP_NOEXP_V}）跟 noexp.js 內容雜湊（${want}）對不上。修法：node tools/build-index.js --write`);
  const app = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  ok(!/noexp\.js\?v=\d/.test(app), 'js/app.js 載入 noexp.js 要用 window.APP_NOEXP_V，不要寫死版本號');
  // index.html 載入 exams.js 的版本號＝exams.js 內容雜湊（2026-12-14 夜檢）
  const ex = fs.readFileSync(path.join(ROOT, 'js/data/exams.js'), 'utf8');
  const ev = require('crypto').createHash('sha1').update(ex).digest('hex').slice(0, 10);
  const im = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/js\/data\/exams\.js\?v=([^'"]*)/);
  ok(im && im[1] === ev, `index.html 載入 exams.js 的版本號（${im && im[1]}）跟 exams.js 內容雜湊（${ev}）對不上，不要手寫版本號。修法：node tools/build-index.js --write`);
}

// law-checked.json 只准記真的核對過的題：r 是 ok／fixed、why 不准寫「退回」（退回就直接刪那筆，歷史留在 git；2026-12-13 夜檢）
{
  const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/law-checked.json'), 'utf8'));
  const bad = Object.entries(C).filter(([, v]) => !['ok', 'fixed'].includes(v.r) || /退回/.test(v.why || '')).map(([k]) => k);
  ok(!bad.length, `tools/law-checked.json 有 ${bad.length} 筆不是真的核對過（${bad.slice(0, 5).join(' ')}）：r 只能 ok／fixed，要退回就刪掉那筆`);
}

// 工具與文件不准再指到 /tmp 底下的環境（brain 的 /tmp 在記憶體裡，重開機就沒了；2026-12-15 夜檢：build-anki 與 README 寫了 7 週的 /tmp/ankienv，腳本其實跑不動）
{
  const files = ['README.md', 'tools/build-anki.py', 'tools/ankienv.sh', 'docs/monetization-plan.md'];
  const bad = files.filter(f => /\/tmp\/[a-z]*env/.test(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/⛔[^\n]*/g, '')));
  ok(!bad.length, `${bad.join('、')} 還寫著 /tmp 底下的 venv：環境正本是 ~/.venvs/anki，用 bash tools/ankienv.sh 取得`);
}

// 申論批改工具的單元測試（2026-12-11 夜檢：VALIDATION 沒跑它，改壞了不會發現）
for (const t of ['essay-grade-test.py', 'essay-paste-test.py', 'index-watch-test.py', 'answer-test.py']) {
  const r = require('child_process').spawnSync('python3', [require('path').join(__dirname, t)], { encoding: 'utf8', timeout: 60000 });
  ok(r.status === 0, `test/${t} 通過（${(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' / ')}）`);
}

// 提交信箱不准是測試用的假信箱（2026-12-22 夜檢：release-test 的設定漏進正式 repo，463 個 commit 掛在 t@example.invalid）
if (!process.env.RT_PART) {
  const r = require('child_process').spawnSync('git', ['config', 'user.email'], { cwd: ROOT, encoding: 'utf8' });
  ok(!/example\.invalid/.test(r.stdout || ''), 'git user.email 是測試用的假信箱：git config user.email "$(git -C ~/TelegramClaude/plans config user.email)"，user.name 同樣改');
}

// 申論題數對得起來、已有架構的題不留在跳過清單（2026-12-22 夜檢：count 回 1 沒人看到）
{
  const r = require('child_process').spawnSync('python3', ['tools/essay-ref.py', 'count'], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  ok(r.status === 0, `essay-ref.py count 對得起來（${(r.stdout + r.stderr).trim().slice(0, 300)}；多出來的鍵用 essay-ref.py drop <鍵…> 刪）`);
}
// 流程腳本的情境測試：迷你 repo＋假部署，不連網（2026-12-17 夜檢：沒接進來的那支壞了 4 項沒人知道）
for (const t of ['essay-resume-test.sh', 'answer-watch-test.sh', 'gadd-test.sh', 'skip-nonote-test.sh']) {
  const r = require('child_process').spawnSync('bash', [require('path').join(__dirname, t)], { encoding: 'utf8', timeout: 120000 });
  ok(r.status === 0, `test/${t} 通過（${(r.stdout + r.stderr).split('\n').filter(l => /✗|rror/.test(l)).slice(0, 3).join(' / ')}）`);
}
// 公開的 Anki 牌組要從考試頁與同一考試的答案頁連得到（2026-12-27）
{
  const F = require('../tools/exam-facts.json'), W = require('../tools/answers/watch.json'), miss = [];
  const has = (p, a) => { const f = path.join(ROOT, p, 'index.html'); if (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').includes(a.url)) miss.push(p); };
  Object.keys(F).filter(k => (F[k] || {}).anki).forEach(k => F[k].anki.forEach(a => {
    has('exam/' + k, a);
    Object.keys(W).filter(i => W[i] && W[i].exam === k).forEach(i => has('answer/' + i, a));
  }));
  ok(!miss.length, '考試頁與答案頁都有公開 Anki 牌組連結（少了 ' + miss.join('、') + '；全量 node tools/build-pages.js --write）');
}

// 考後答案頁的對分：真的跑頁面裡那段 JS（送分題沒作答也算對；2026-12-17 夜檢）
{
  const mk = (a, b) => { const c = new Set(); return { dataset: b ? { a, b: '1' } : { a }, classList: { add: x => c.add(x), remove: (...x) => x.forEach(y => c.delete(y)), has: x => c.has(x) } }; };
  const score = (lis, v) => {
    let fn; const o = { textContent: '' }, t = { value: v, dataset: { g: 'g' }, parentNode: { querySelector: () => o }, addEventListener: (_, f) => { fn = f; } };
    const src = require('../tools/answer-pages.js').JS.replace(/<\/?script>/g, '');
    new Function('document', 'window', src)({ querySelectorAll: () => [t], getElementById: () => ({ children: lis }) }, {}); fn(); return o.textContent;
  };
  // 事件：一科打滿 5 題送一次、不重複、只送名稱（12/27 夜檢）
  {
    let fn; const sent = [], t = { value: '', dataset: { g: 'g' }, parentNode: { querySelector: () => ({}) }, addEventListener: (_, f) => { fn = f; } };
    new Function('document', 'window', 'khHit', require('../tools/answer-pages.js').JS.replace(/<\/?script>/g, ''))({ querySelectorAll: () => [t], getElementById: () => ({ children: Array.from({ length: 80 }, () => mk('A')) }) }, { khHit: 1 }, (...a) => sent.push(a));
    const type = v => { t.value = v; fn(); };
    type('ABCD'); const at4 = sent.length; type('ABCDA'); type('ABCDAB'); type('A'.repeat(80));
    ok(at4 === 0 && JSON.stringify(sent) === '[["answer_score"]]', '對分事件：輸入滿 5 題送一次、只送一次、不帶作答內容');
  }
  const L = () => [mk('A'), mk('ABCD'), mk('AD'), mk('ABCD', 1)];
  ok(/^答對 4／4/.test(score(L(), 'ABDC')), '對分：全對、多答案、送分都算對');
  ok(/^答對 2／4/.test(score(L(), 'A---')), '對分：一律給分的題沒作答（-）也給分；「除未作答」那種不給');
  ok(/目前答對 1 題/.test(score(L(), 'A')), '對分：還沒輸入到的送分題不先算進去');
  ok(/^答對 1／4/.test(score(L(), 'B-B-')), '對分：答錯不給分');
}
// H1 收錄範圍：藥師頁全在 sitemap 且沒被擋、其餘頁只擋 Google（2026-12-17 夜檢）
{
  const r = require('./index-check.js')(ROOT, EXAMS);
  ok(!r.bad.length, '收錄範圍：' + r.bad.join('；'));
}

// 靜態頁年份不准寫成「民國 115 至 115 年」（起訖同年只寫一年；2026-12-21 夜檢，修法在 build-pages.js 的 yr()）
{
  const bad = [];
  ['exam', 'mock', 'answer', 'essay'].forEach(d => {
    const dir = path.join(ROOT, d); if (!fs.existsSync(dir)) return;
    const files = [path.join(dir, 'index.html')].concat(fs.readdirSync(dir).map(f => path.join(dir, f, 'index.html')));
    files.forEach(f => { if (!fs.existsSync(f)) return;
      const m = fs.readFileSync(f, 'utf8').match(/(\d{2,3})\s*(?:至|～|~|-)\s*\1\s*年/);
      if (m) bad.push(path.relative(ROOT, f) + '「' + m[0] + '」'); });
  });
  ok(!bad.length, '靜態頁年份起訖同年（' + bad.length + ' 頁，改 build-pages.js 的 yr() 後全量重產）：' + bad.slice(0, 5).join('、'));
}

// 手改進度表：考期 21 天內的考科連輕級一起排（2027-01-02 夜檢：1/16 考科輕級 371 題沒排進去）
{
  const plan = t => require('child_process').execFileSync('node', [path.join(ROOT, 'tools/exp-stats.js'), '--plan'], { encoding: 'utf8', env: { ...process.env, HAND_TODAY: t } }).split('\n').filter(l => /考期 \d/.test(l));
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/exam-dates.json'), 'utf8')).dates, all = Object.values(D).flat().sort();
  const t = all.find(d => d >= '2027-01-16'), back = n => new Date(Date.parse(t) - n * 864e5).toISOString().slice(0, 10), on = l => l.includes(`考期 ${+t.slice(5, 7)}/${+t.slice(8)}`);
  const a = plan(back(21)).filter(on), b = plan(back(22)).filter(on);
  ok(a.every(l => /、輕 \d+/.test(l)) && b.every(l => !/、輕 \d+/.test(l)), '手改進度表：考期剩 21 天的考科連輕級一起排，22 天的只排重級');
}

// PROGRESS 的 VALIDATION 不准寫死題數／卷數（會跟 exp-stats、案子頁變成三套數字；2026-12-19 夜檢 data-quality）
{
  const v = (fs.readFileSync(path.join(ROOT, 'PROGRESS.md'), 'utf8').split('\n').find(l => l.startsWith('VALIDATION:')) || '');
  const num = (v.match(/[\d,]{4,}\s*(?:卷|題)/g) || []);
  ok(!num.length, `PROGRESS 的 VALIDATION 寫死了數字（${num.join('、')}）→ 改成「數字一律照 node tools/exp-stats.js 的輸出」`);
}

// 付費權益變了要重畫的頁，不能漏掉模考結算頁（結算頁登入後補弱題單要解鎖；2026-12-19 夜檢 monetization）
{
  const src = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  const h = (src.match(/addEventListener\('kh-pay'[\s\S]{0,400}?\n  \}\);/) || [''])[0];
  ok(/quiz\.done/.test(h) && /'paper'/.test(h) && /wrong: 1/.test(h),
    'app.js 的 kh-pay 監聽漏了頁：至少要有 plans／account／wrong／export 與交卷後的 quiz／paper（結算頁的補弱題單也看權益）');
}

// 修法待複核要連「只有勘誤、沒有詳解」的題一起算（公投法、娛樂稅法那種；2026-12-19 夜檢 data-quality）
{
  const src = fs.readFileSync(path.join(ROOT, 'tools/build-index.js'), 'utf8');
  ok(/!q\.exp\s*&&\s*!q\.note/.test(src), 'build-index.js 的修法待複核又只看 q.exp 了：只有勘誤的題會漏掉，條件要寫成 (!q.exp && !q.note)');
}

/* 404 頁轉小寫（2026-12-28）：真的執行 404.html 那段程式。//別的網站/Abc 不收斜線就 replace，瀏覽器會開到別人的網站 */
{
  const js = /<script>([\s\S]*?)<\/script>/.exec(fs.readFileSync(path.join(ROOT, '404.html'), 'utf8'))[1];
  const go = u => { const l = new URL(u); let to = null;
    new Function('location', js)({ pathname: l.pathname, search: l.search, hash: l.hash, replace: x => { to = new URL(x, u).href; } }); return to; };
  const S = 'https://kaohero.com';
  for (const p of ['//Evil.test/Abc', '///Evil.test/Abc', '/\\Evil.test/Abc', '/.//Evil.test/Abc'])
    ok(go(S + p) === S + '/evil.test/abc', '404.html 會把訪客帶到別的網站：' + p + ' → ' + go(S + p) + '。轉小寫後要 .replace(/^[\\/\\\\]+/, \'/\')');
  ok(go(S + '/Exam/?A=B#X') === S + '/exam/?A=B#X', '404.html 要把大寫路徑轉小寫、參數與 # 原樣留著');
  ok(go(S + '/nosuch/') === null, '404.html 對全小寫的路徑不能再轉址（會無限重載）');
}

/* Clarity 熱點圖試點（2026-12-20）：四個環節漏一個就等於沒裝或錄到敏感內容，所以改成自動檢查 */
{
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const cl = fs.readFileSync(path.join(ROOT, 'js/clarity.js'), 'utf8');
  const shell = fs.readFileSync(path.join(ROOT, 'tools/static-shell.js'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
  ok(/js\/clarity\.js\?v=/.test(idx), 'index.html 的 loader 要載 js/clarity.js（漏了首頁與作答頁都不會有熱點圖）');
  ok(/clarity\.ms\/tag\/'\s*\+\s*i/.test(cl) && /zw1ibhp08r/.test(cl), 'js/clarity.js 要有官方追蹤碼與專案 ID zw1ibhp08r');
  ok(/account:\s*1/.test(cl) && /plans:\s*1/.test(cl) && /admin:\s*1/.test(cl) && /friends:\s*1/.test(cl) && /clarity'\)\('stop'\)|'stop'/.test(cl),
    'js/clarity.js 的敏感頁清單要含 account／plans／admin／friends 且會 stop（登入信箱、付款、後台、好友碼不准錄）');
  ok(/kaohero\.com/.test(cl), 'js/clarity.js 要只在正式網域跑');
  ok(/data-clarity-mask/.test(app), 'js/app.js 要在申論作答／錯題匯出頁加 data-clarity-mask（使用者自撰內容不錄文字）');
  ok(/addEventListener\('popstate', apply, true\)/.test(cl) && /addEventListener\('hashchange', apply, true\)/.test(cl),
    'js/clarity.js 要用 popstate＋hashchange（capture）停錄：只聽 hashchange 會在帳戶頁畫好後才停，字已經送出去。改完跑 node test/clarity-leak.mjs');
  ok(/main\.cloneNode\(false\);\s*main\.replaceWith\(fresh\)/.test(app) && /account: 1, plans: 1, admin: 1, friends: 1 \}\[top\]\) main\.setAttribute/.test(app),
    'js/app.js 的 render() 設完 data-clarity-mask 要換一個新的 #main：Clarity 不理事後加的屬性，文字會照送。改完跑 node test/clarity-leak.mjs');
  for (const f of ['js/app.js', 'js/rank.js'])
    fs.readFileSync(path.join(ROOT, f), 'utf8').split("'panel bd-list'").slice(1).forEach(t =>
      ok(/data-clarity-mask/.test(t.slice(0, 160)), f + ' 的榜單（bd-list）建好就要設 data-clarity-mask：榜上是真人暱稱，插進畫面後才加無效。改完跑 node test/clarity-leak.mjs'));
  ok(/clarity\.js/.test(shell) && /CLARITY/.test(shell), 'tools/static-shell.js 要帶 js/clarity.js（卷頁、申論頁、答案頁才有熱點圖）');
  const bp = fs.readFileSync(path.join(ROOT, 'tools/build-pages.js'), 'utf8');
  const be = fs.readFileSync(path.join(ROOT, 'tools/build-essay-pages.js'), 'utf8');
  ok(/SHELL\.CLARITY/.test(bp) && /SHELL\.CLARITY/.test(be), '兩支靜態頁產生器都要輸出 SHELL.CLARITY');
  ok(/Microsoft Clarity/.test(app) && /privacy\.microsoft\.com\/privacystatement/.test(app),
    '使用說明頁的隱私段要寫明使用 Microsoft Clarity 並附 Microsoft 隱私權聲明連結');
}

/* 頁面引用的 js／css 一定要已提交（2026-12-21 夜檢 12/20）：Clarity 那次 git add 清單帶到不存在的檔整批失敗，
   js/clarity.js 留在工作目錄沒提交，測試照過（檔案在）、上線頁面卻引用 GitHub 上沒有的檔。所以比對 git ls-files，不只看檔案在不在 */
{
  const r = require('child_process').spawnSync('git', ['ls-files', 'js', 'css'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status === 0) {
    const tracked = new Set(r.stdout.split('\n'));
    const srcs = ['index.html', 'tools/static-shell.js', 'tools/build-pages.js', 'tools/build-essay-pages.js', 'tools/answer-pages.js'];
    const refs = new Set();
    for (const f of srcs) {
      if (!fs.existsSync(path.join(ROOT, f))) continue;
      const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
      for (const m of s.matchAll(/(?:^|[^\w/.])\/?((?:js|css)\/[\w.-]+\.(?:js|css))\b/g)) refs.add(m[1] + '\t' + f);
    }
    for (const x of refs) {
      const [p, f] = x.split('\t');
      ok(tracked.has(p), `${f} 引用了 ${p}，但它${fs.existsSync(path.join(ROOT, p)) ? '還沒 git add（只在工作目錄，上線頁面會 404）' : '不存在'}：git add ${p} 跟這次改動一起提交`);
    }
  }
}

// 「不會上傳」都要講明例外：匯出 Anki 會送題號與暱稱（2026-12-25 夜檢，匯出頁改過、首頁與說明頁漏改）；中英文鍵要對得上
{
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const f of ['index.html', 'llms.txt', 'js/app.js', 'js/i18n.js']) {
    for (const m of rd(f).matchAll(/不會上傳(?!；只有匯出 Anki 牌組)|(?:not|never) uploaded(?!\. The one exception is exporting an Anki)/g))
      ok(false, `${f} 說「${m[0]}」卻沒寫匯出 Anki 的例外：${rd(f).slice(m.index - 20, m.index + 30)}`);
  }
  const app = rd('js/app.js').replace(/'\s*\n\s*\+ '/g, ''), dict = rd('js/i18n.js');
  const ks = [...app.matchAll(/T\('([^']*不會上傳[^']*)'\)/g)].map(m => m[1]);
  ok(ks.length === 2, `app.js 應有兩處「不會上傳」，實得 ${ks.length}`);
  ks.forEach(k => ok(dict.includes(`'${k}':`), `i18n.js 沒有這句的英文：${k.slice(0, 40)}`));
}

// 上架順序看考期：每種考試都要在 exam-dates.json 有一筆（查不到就空陣列），漏了會靜默排到最後（2026-12-27）
{
  const D = require('../tools/exam-dates.json').dates, O = require('../tools/release-order.js');
  const miss = [...new Set(EXAMS.map(e => e.id).concat(require('../tools/release-queue.json').queue.flatMap(g => g.pids)).map(p => p.split('-')[0]))].filter(p => !Array.isArray(D[p]));
  ok(!miss.length, `tools/exam-dates.json 少了 ${miss.join('、')}：照考選部計畫表補考期，查不到就填 []`);
  const g = (name, p) => ({ name, pids: [p] }), r = O.sort([g('115 年遠', 'b-1'), g('110 年近', 'a-1'), g('112 年近', 'a-2'), g('100 年查過', 'b-2'), g('114 年無', 'c-1')],
    { dates: { a: ['2026-01-01', '2027-01-16'], b: ['2027-02-01'], c: [] }, reviewed: new Set(['b-2']), today: '2026-12-27' }).map(x => x.name).join();
  ok(r === '112 年近,110 年近,100 年查過,115 年遠,114 年無', '上架順序不對（21 天內要考的要排最前）：' + r);
  const r2 = O.sort([g('112 年近', 'a-2'), g('100 年查過', 'b-2')], { dates: { a: ['2027-01-18'], b: ['2027-02-01'] }, reviewed: new Set(['b-2']), today: '2026-12-27' }).map(x => x.name).join();
  ok(r2 === '100 年查過,112 年近', '還有 22 天才考的不該插到複查過的前面：' + r2);
}

/* 暱稱、好友碼、頭像字母的 Clarity 遮蔽（2026-12-28）：js/、index.html 或測試本身有改才開瀏覽器跑一次（約 10 秒），
   過了記在 ~/.cache，沒改就不重跑——exp-worker 每卷都跑這支，不能每次都開瀏覽器 */
{
  const dir = path.join(ROOT, 'js'), h = require('crypto').createHash('sha1');
  fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort().map(f => path.join(dir, f)).concat(path.join(__dirname, 'clarity-mask.mjs'), path.join(ROOT, 'index.html'))
    .forEach(f => h.update(path.basename(f)).update(fs.readFileSync(f)));
  const sum = h.digest('hex'), mark = path.join(require('os').homedir(), '.cache/kaohero/clarity-mask.ok');
  if (!fs.existsSync(mark) || fs.readFileSync(mark, 'utf8').trim() !== sum) {
    const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'clarity-mask.mjs')], { encoding: 'utf8', timeout: 90000, env: { ...process.env, CLARITY_ROOT: ROOT } });
    if (r.status === 2) console.log('  跳過 Clarity 遮蔽檢查：' + r.stdout.trim());
    else {
      ok(r.status === 0, 'Clarity 遮蔽檢查沒過（單獨重跑：node test/clarity-mask.mjs）：\n' + ((r.stdout || '').split('\n').filter(l => /✗|怎麼修/.test(l)).join('\n') || String(r.error || r.stderr).slice(0, 300)));
      if (r.status === 0) { fs.mkdirSync(path.dirname(mark), { recursive: true }); fs.writeFileSync(mark, sum); }
    }
  }
}

let voidN = 0, altN = 0;
EXAMS.forEach(e => { const p = window.APP_EXAM_PAPERS[e.id]; if (p) p.qs.forEach(q => { if (q.void) voidN++; if (q.alt) altN++; }); });
console.log(`  分類 ${CATS.length}、卷數 ${EXAMS.length}、題數 ${EXAMS.reduce((a, b) => a + b.n, 0)}、` +
  `圖片題 ${needfig}、送分題 ${voidN}、多答案題 ${altN}、已有詳解 ${expN}`);
console.log(fail ? `\n✗ ${fail} / ${checks} 項失敗` : `\n全部通過（${checks} 項檢查）`);
process.exit(fail ? 1 : 0);
