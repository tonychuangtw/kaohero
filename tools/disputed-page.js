/* disputed-page.js — 專頁 /exam/pharm/disputed/「藥師歷年送分、更正與爭議題」（2026-12-27 Tony #UU76 A）。
   名單每次全量重產時從題庫現算（q.void 送分、q.alt 多答案、有出處的 q.note），不手寫；沒出處的勘誤不列。build-pages.js 呼叫。 */
const L = ['A', 'B', 'C', 'D', 'E'];
module.exports = ({ EXAMS, SITE, TODAY, DISPUTED, esc, fmt, loadPaper, figSrc, shellHead, shellFoot }) => {
  const list = EXAMS.filter(e => e.exam === 'pharm'), rows = [];
  let total = 0;
  list.forEach(e => loadPaper(e.id).qs.forEach(q => {
    total++;
    const alt = !q.void && (q.alt || []).length, note = q.note && (q.src || (q.ref || []).length);
    if (q.void || alt || note) rows.push({ e, q, alt, note });
  }));
  const sum = (f, a = rows) => a.filter(f).length, V = r => r.q.void, A = r => r.alt, N = r => r.note;
  const years = [...new Set(rows.map(r => r.e.roc))].sort((a, b) => b - a), lo = years[years.length - 1], hi = years[0];
  const subj = [...new Map(list.map(e => [e.subj, e.subjName])).entries()].sort((a, b) => a[0] < b[0] ? -1 : 1);
  const url = SITE + DISPUTED, title = '藥師國考歷年送分、更正答案與爭議題（' + lo + '～' + hi + ' 年）｜考英雄';
  const desc = '藥師國考 ' + lo + '～' + hi + ' 年考選部公告送分 ' + sum(V) + ' 題、更正為多個答案都給分 ' + sum(A) + ' 題，加上 ' + sum(N) + ' 題官方答案有爭議的說明與出處，依年度與科目列出題號。';
  const out = shellHead(title, desc, url, { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '考英雄', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: '全部題庫', item: SITE + '/exam/' },
      { '@type': 'ListItem', position: 3, name: '藥師', item: SITE + '/exam/pharm/' }, { '@type': 'ListItem', position: 4, name: '送分、更正與爭議題' }] },
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description: desc, inLanguage: 'zh-Hant', dateModified: TODAY,
      isPartOf: { '@id': SITE + '/#website' }, publisher: { '@id': SITE + '/#org' } }] }, '/exam/');
  const p = s => out.push('<p>' + s + '</p>'), h = (s, id) => out.push('<h2' + (id ? ' id="' + id + '"' : '') + '>' + s + '</h2>');
  const table = (first, body) => out.push('<div class="ktw"><table class="ktb"><thead><tr><th>' + first + '</th><th>送分</th><th>多個答案</th><th>有爭議</th></tr></thead><tbody>' +
    body.map(([name, a]) => '<tr><td>' + name + '</td>' + [V, A, N].map(f => '<td>' + (sum(f, a) || '—') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
  out.push('<nav class="kbc" aria-label="麵包屑"><a href="/">首頁</a> › <a href="/exam/">全部題庫</a> › <a href="/exam/pharm/">藥師</a> › <span>送分、更正與爭議題</span></nav>');
  out.push('<h1>藥師國考歷年送分、更正答案與爭議題</h1>');
  out.push('<p class="klead">' + lo + '～' + hi + ' 年 ' + fmt(list.length) + ' 卷、' + fmt(total) + ' 題裡，考選部公告送分 <b>' + sum(V) + '</b> 題，更正為多個答案都給分 <b>' + sum(A) +
    '</b> 題。另有 <b>' + sum(N) + '</b> 題官方維持原答案，但和仿單、指引或教科書對不上，附上說明與出處。</p>');
  out.push('<ul><li><b>送分</b>：考選部公告這題一律給分，練習時不必硬記答案。</li>' +
    '<li><b>多個答案</b>：考選部公告列出的答案都給分，選哪個都算對。</li>' +
    '<li><b>有爭議</b>：官方答案沒有更正，計分仍以官方為準。說明是本站查出處後寫的，由 AI 協助撰寫，不是考選部的說法。</li></ul>');
  h('各科題數');
  table('科目', subj.map(([s, n]) => [esc(n), rows.filter(r => r.e.subj === s)]));
  h('各年題數');
  table('年度', years.map(y => ['<a href="#y' + y + '">' + y + ' 年</a>', rows.filter(r => r.e.roc === y)]));
  h('有爭議的 ' + sum(N) + ' 題');
  subj.forEach(([s, n]) => { const a = rows.filter(r => r.e.subj === s && N(r)).sort((x, y) => y.e.roc - x.e.roc || y.e.nth - x.e.nth || x.q.n - y.q.n);
    if (a.length) p('<b>' + esc(n) + '</b>：' + a.map(r => '<a href="#' + r.e.id + '-' + r.q.n + '" style="white-space:nowrap">' + r.e.roc + '-' + r.e.nth + ' 第 ' + r.q.n + ' 題</a>').join('、')); });
  p('<span class="kmut">「115-1」是 115 年第一次考試。</span>');
  const link = s => esc(s).replace(/https?:\/\/[^\s；，。）]+/g, u => '<a href="' + u + '" target="_blank" rel="noopener nofollow">' + u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] + '</a>');
  years.forEach(y => {
    const ys = rows.filter(r => r.e.roc === y);
    h('藥師 ' + y + ' 年（' + ys.length + ' 題）', 'y' + y);
    out.push('<ol class="klist" style="overflow-wrap:anywhere">');
    ys.sort((a, b) => b.e.nth - a.e.nth || (a.e.subj < b.e.subj ? -1 : a.e.subj > b.e.subj ? 1 : a.q.n - b.q.n)).forEach(({ e, q, alt, note }) => {
      const at = i => '(' + L[i] + ')' + (String(q.o[i] || '').trim() ? ' ' + esc(q.o[i]) : '');
      out.push('<li class="kq" id="' + e.id + '-' + q.n + '"><p class="kmut"><a href="/exam/' + e.id + '/#q' + q.n + '">' + esc(e.label.replace(/\s+/g, ' ')) + ' 第 ' + q.n + ' 題</a></p>' +
        '<p class="kqt">' + esc(q.q).replace(/\n/g, '<br>') + '</p>' +
        (q.fig ? '<p class="kfig"><img src="' + esc(figSrc(q.fig)) + '" alt="' + esc(e.label + ' 第 ' + q.n + ' 題附圖') + '" loading="lazy"></p>' : '') +
        (q.void ? '<p class="kans">送分：考選部公告一律給分。</p>'
          : '<p class="kans">' + (alt ? '這幾個答案都給分：' : '官方答案：') + '<b>' + [q.a].concat(q.alt || []).sort().map(at).join('、') + '</b></p>') +
        (note ? '<div class="kexp"><p class="ktag">為什麼有爭議</p>' + q.note.split('\n').filter(Boolean).map(t => '<p>' + esc(t) + '</p>').join('') +
          '<p class="kmut">出處：' + link([].concat(q.ref || [], q.src || []).join('、')) + (q.checked ? '（' + esc(q.checked.replace(/-/g, '/')) + ' 查）' : '') + '</p></div>' : '') + '</li>');
    });
    out.push('</ol>');
  });
  h('名單怎麼來的');
  p('送分與多個答案，照考選部「考畢試題查詢平臺」公布的更正答案逐卷比對。有爭議的題只收查得到出處的，還在查的先不列。');
  p('覺得哪一題漏了或說明有錯，請寫信到 <a href="mailto:' + esc(window.APP_SUPPORT.email) + '">' + esc(window.APP_SUPPORT.email) + '</a>，附上年度、科目與題號。<a href="/exam/explanations/">詳解怎麼查、錯了怎麼改</a>');
  return shellFoot(out);
};
