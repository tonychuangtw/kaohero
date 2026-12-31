/* how-page.js — 說明頁 /exam/explanations/「詳解怎麼查、錯了怎麼改」（2026-12-27 Tony #WOII B：不加回報鈕）。
   數字每次全量重產時從 exp-review-log.jsonl、noexp.js 現算，不手寫。build-pages.js 呼叫。 */
const fs = require('fs'), path = require('path');
module.exports = ({ EXAMS, HUBS, SITE, TODAY, ROOT, HOW, esc, fmt, hubName, shellHead, shellFoot }) => {
  const X = window.APP_NOEXP, on = new Map(EXAMS.map(e => [e.id, e])), mail = window.APP_SUPPORT.email;
  const changed = new Set();
  fs.readFileSync(path.join(ROOT, 'tools/exp-review-log.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
    .filter(r => on.has(r.pid)).forEach(r => (r.changed || []).forEach(n => changed.add(r.pid + '#' + (n.n || n))));
  const done = EXAMS.filter(e => e.rv), left = EXAMS.length - done.length;
  const cnt = k => Object.values(X[k] || {}).reduce((a, v) => a + (Array.isArray(v) ? v.length : Object.keys(v).length), 0);
  const url = SITE + HOW, title = '詳解怎麼查、錯了怎麼改｜考英雄';
  const desc = '考英雄的國考詳解由 AI 協助撰寫。這一頁說明複查的步驟、什麼情況才會改、警語各代表什麼、哪些考試還沒複查，以及發現錯誤怎麼告訴我們。';
  const out = shellHead(title, desc, url, { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '考英雄', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: '全部題庫', item: SITE + '/exam/' },
      { '@type': 'ListItem', position: 3, name: '詳解怎麼查' }] },
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description: desc, inLanguage: 'zh-Hant', dateModified: TODAY,
      isPartOf: { '@id': SITE + '/#website' }, publisher: { '@id': SITE + '/#org' } }] });
  const p = s => out.push('<p>' + s + '</p>'), h = s => out.push('<h2>' + s + '</h2>');
  out.push('<nav class="kbc" aria-label="麵包屑"><a href="/">首頁</a> › <a href="/exam/">全部題庫</a> › <span>詳解怎麼查</span></nav>');
  out.push('<h1>詳解怎麼查、錯了怎麼改</h1>');
  out.push('<p class="klead">題目與標準答案來自考選部；詳解由 AI 協助撰寫，再由 AI 複查、程式比對原文，不是由老師逐題審定。所以仍可能有錯，正解以考選部公告為準，法條以現行條文為準。</p>');
  h('目前查到哪裡');
  p('站上 ' + fmt(EXAMS.length) + ' 卷，已複查 <b>' + fmt(done.length) + '</b> 卷、' + fmt(done.reduce((a, e) => a + e.n, 0)) + ' 題，其中 <b>' + fmt(changed.size) + '</b> 題的詳解因此改寫。還有 ' + fmt(left) + ' 卷尚未複查，卷首都有標示。');
  h('怎麼查');
  out.push('<ol><li>先不看原本的詳解，只看題目重新解一次。</li>' +
    '<li>再跟原本的詳解對照，找出說法不同的地方。</li>' +
    '<li>把新舊兩份調換順序、不標哪份是新的，評兩次。兩次都認為舊的錯、新的對，才算有問題。</li>' +
    '<li>最後要有依據才改：法條原文、題目本身算得出來，或主管機關、指引、教科書、論文裡找得到直接寫到的句子。</li>' +
    '<li>改完再抽題核對，引到的法條與數字對原文。手動修改與上架前的抽驗，每一題都附出處與原句。大批補寫空白題的抽驗，2026 年底以前有一部分只依內容判讀，沒有逐題附出處；2027 年起一律要附，沒附就不算過。</li></ol>');
  h('查了還不能確定的，會標出來');
  out.push('<ul>' + [['dbt'], ['adbt'], ['dlt']].filter(([k]) => cnt(k)).map(([k]) => '<li>' + esc(X.msg[k]) + '（目前 ' + fmt(cnt(k)) + ' 題）</li>').join('') +
    '<li>引用的法條後來修正：標「詳解待複核」，附上條文連結（目前 ' + fmt(cnt('lawrev')) + ' 題）</li>' +
    '<li>官方答案與現行法規或教科書不一致：不硬寫詳解，改寫一段提醒，說明官方答案是什麼、哪裡不同（<a href="/exam/pharm/disputed/">藥師的整理在這裡</a>）</li></ul>');
  h('發現錯誤怎麼告訴我們');
  p('寫信到 <a href="mailto:' + esc(mail) + '">' + esc(mail) + '</a>，附上考試、年度、科目與題號，說明哪一句有問題；有出處更好。');
  p('收到後會重開出處核對：有依據就改寫，查不到依據就先標存疑，不會只憑印象改。');
  h('各考試的複查進度');
  out.push('<div class="ktw"><table class="ktb"><thead><tr><th>考試</th><th>已複查</th><th>尚未複查</th></tr></thead><tbody>' +
    HUBS.map(b => { const d = b.list.filter(e => e.rv).length; return '<tr><td><a href="/exam/' + esc(b.x.id) + '/">' + esc(hubName(b.x)) + '</a></td><td>' + fmt(d) + ' 卷</td><td>' + (b.list.length - d ? fmt(b.list.length - d) + ' 卷' : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>');
  return shellFoot(out);
};
