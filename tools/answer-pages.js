/* 考後答案頁 answer/<id>/index.html（推廣企劃 H4，2026-12-18）。build-pages.js 全量重產時叫，不單獨跑。
   資料：tools/answers/watch.json（哪幾次考試）＋ answers/<id>.json（answer-fetch.py 抓的標準答案與更正）。
   還沒公布就出「等公布」頁：先讓搜尋引擎認得網址，內容是歷次送分統計與上一次的答案。
   樣式寫在頁內：放進 paper.css 會讓六千多頁全部重產。 */
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'answers');
const WATCH = JSON.parse(fs.readFileSync(path.join(DIR, 'watch.json'), 'utf8'));
const CNTH = ['', '一', '二', '三'];
const IDS = Object.keys(WATCH).filter(k => k[0] !== '_').sort((a, b) => WATCH[b].roc - WATCH[a].roc || WATCH[b].nth - WATCH[a].nth);
const data = id => { try { return JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8')); } catch (e) { return { papers: {} }; } };
const label = w => w.roc + ' 年第' + CNTH[w.nth] + '次';
/* 更正後哪些答案給分：有更正照更正檔，沒有就是公布的那個字母；＃＝答案檔標的，等更正檔說明 */
const accept = (p, n) => (p.corr && p.corr[n]) || (p.a[n - 1] === '#' ? 'ABCD' : p.a[n - 1]);

const CSS = '<style>.ag{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px;margin:10px 0 12px;padding:0;list-style:none}' +
  '.ag li{display:flex;align-items:baseline;justify-content:space-between;gap:4px;border:1px solid var(--line);border-radius:8px;padding:3px 9px;background:var(--card)}' +
  '.ag i{font-style:normal;color:var(--dim);font-size:.8em}.ag b{font-weight:800;white-space:nowrap}.ag b.f{font-size:.85em}.ag li.c{border-color:var(--brand)}.ag li.c b{color:var(--brand)}' +
  '.ag li.no{border-color:#d9534f}.ag li.no b{color:#d9534f}.ag li.yes{background:var(--good-l)}' +
  '.sc{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px 16px;margin:0 0 10px}.sc label{font-weight:700}' +
  '.sc textarea{display:block;width:100%;margin:6px 0;padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink);' +
  'font:600 16px/1.6 ui-monospace,monospace;letter-spacing:.08em;resize:vertical}.sc output{display:block;min-height:1.75em}' +
  '.at{border-collapse:collapse;width:100%;max-width:680px}.at td:first-child,.at th{white-space:nowrap}@media(max-width:400px){.at th,.at td{padding:6px 4px!important}.at td:first-child{white-space:normal!important}}.at th,.at td{border-bottom:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}' +
  '.sc textarea{field-sizing:content;min-height:3.9em}.ab{display:flex;gap:10px;flex-wrap:wrap}.ab .ghost{background:none;color:var(--ink);border:1px solid var(--line)}.sr{scroll-margin-top:110px}</style>';

/* 對分與先存作答（#6XWB）：作答只存在考生自己的瀏覽器（localStorage，鍵 kh-ans:<考試>:<科目>），不上傳。
   公布前 textarea 只有 data-n（題數）；公布後有 data-g（答案格），同一科自動帶入並對分。輸入的字母依序對第 1、2、3… 題，沒作答打 -
   每科滿 5 題記一次事件，只記名稱：公布前 answer_save、公布後 answer_score、公布後帶入舊作答 answer_back（12/27 夜檢：原本整科打完才記，會低估）
   「一律給分」的題沒作答也給分；備註寫「除未作答者不給分外」的（data-b）沒作答不給分 */
const JS = '<script>' + `(function(){
var S=null;try{S=window.localStorage}catch(e){}
document.querySelectorAll(".sc textarea").forEach(function(t){
var o=t.parentNode.querySelector("output"),k=t.dataset.k,g=t.dataset.g?document.getElementById(t.dataset.g).children:null,n=g?g.length:+t.dataset.n,sent=0;
function run(back){
var v=t.value.normalize("NFKC").toUpperCase().replace(/[^A-D\\-]/g,""),ok=0,i,a,li,bad=0,m;
if(k&&!back){try{if(v)S.setItem(k,v);else S.removeItem(k)}catch(e){bad=1}}
if(g)for(i=0;i<n;i++){li=g[i];a=v[i];li.classList.remove("yes","no");if(!a)continue;if(a==="-"?li.dataset.a.length===4&&!li.dataset.b:li.dataset.a.indexOf(a)>=0){ok++;li.classList.add("yes")}else li.classList.add("no")}
if(!v){o.textContent="";return}
if(v.length>n)m="多打了 "+(v.length-n)+" 個，這科只有 "+n+" 題";
else if(g)m=v.length<n?"已輸入 "+v.length+"／"+n+" 題，目前答對 "+ok+" 題":"答對 "+ok+"／"+n+" 題，換算 "+(Math.round(ok/n*10000)/100)+" 分";
else m=(bad?"已輸入 ":"已存 ")+v.length+"／"+n+" 題，最後一個是第 "+v.length+" 題 "+v[v.length-1];
if(bad)m+="。這個瀏覽器不能存，離開前請先按「複製全部作答」";
o.textContent=(back?"已帶入你先前存的作答。":"")+m;
if(v.length>=5&&!sent&&window.khHit){sent=1;khHit(g?"answer_score":"answer_save");if(back&&g)khHit("answer_back")}}
t.addEventListener("input",function(){run(0)});
if(k){var s=null;try{s=S.getItem(k)}catch(e){}if(s){t.value=s.replace(/(.{5})(?=.)/g,"$1 ");run(1);window.addEventListener("load",function(){run(1)})}}
})})()`.replace(/\n/g, '') + '</scr' + 'ipt>';
/* 複製／清除兩顆按鈕 */
const TOOLS = '<script>' + `(function(){
var T=[].slice.call(document.querySelectorAll(".sc textarea")),c=document.getElementById("ac"),x=document.getElementById("ax");
c.onclick=function(){var s=T.filter(function(t){return t.value.trim()}).map(function(t){return t.dataset.t+"："+t.value.trim()}).join("\\n"),d=function(){c.textContent="已複製";setTimeout(function(){c.textContent="複製全部作答"},2000)};
if(!s){c.textContent="還沒有輸入";setTimeout(function(){c.textContent="複製全部作答"},2000);return}
if(navigator.clipboard)navigator.clipboard.writeText(s).then(d,function(){prompt("長按全選複製",s)});else prompt("長按全選複製",s)};
x.onclick=function(){if(!confirm("清除這個瀏覽器裡存的全部作答？"))return;T.forEach(function(t){t.value="";t.dispatchEvent(new Event("input"))})}
})()`.replace(/\n/g, '') + '</scr' + 'ipt>';
const BTNS = '<p class="ab"><button type="button" class="kbtn kbtn-s" id="ac">複製全部作答</button><button type="button" class="kbtn kbtn-s ghost" id="ax">清除</button></p>';
const box = (id, s, name, n, gid) => `<div class="sc" data-clarity-mask="true"><label for="t-${s}">${gid ? '對分：依題號順序貼上你的作答' : name + `　<span class="kmut">${n} 題</span>`}</label><textarea id="t-${s}" data-k="kh-ans:${id}:${s}" data-t="${name}" ${gid ? `data-g="${gid}"` : `data-n="${n}"`} rows="2" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="例：ABCDA BCDAB…，沒作答或不記得的題打 -"></textarea><output aria-live="polite"></output></div>`;

/* 提醒：考完隔天中午；試題疑義依「國家考試試題疑義處理辦法」第 2 條，全部筆試結束的次日起三日內提出 */
const plus = (d, k) => new Date(Date.parse(d + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10);
const md = d => +d.slice(5, 7) + '/' + +d.slice(8);
function remind(id, w, name, url) {
  const d = plus(w.last, 1).replace(/-/g, ''), text = `對答案：${label(w)}${name}`;
  const note = `答案公布後打開這一頁，會自動帶入你存的作答並對分：${url} 。對答案有疑義，${md(plus(w.last, 3))} 前到考選部報名系統提出（以應考須知為準）。`;
  const e = s => s.replace(/([,;\\])/g, '\\$1');
  return {
    google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Asia/Taipei&dates=' + d + 'T120000/' + d + 'T123000&text=' + encodeURIComponent(text) + '&details=' + encodeURIComponent(note),
    ics: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kaohero//answer//ZH', 'BEGIN:VEVENT', `UID:answer-${id}@kaohero.com`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T040000Z`, `DTEND:${d}T043000Z`,
      'SUMMARY:' + e(text), 'DESCRIPTION:' + e(note), 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:' + e(text), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(l => l.replace(/(.{22})(?=.)/g, '$1\r\n ')).join('\r\n')
  };
}

module.exports = function ({ EXAMS, EXAM, SUBJS, SITE, TODAY, esc, shellHead, shellFoot, keepAns, loadPaper, hubName }) {
  /* 歷次送分／多答案題數，從題庫算 */
  const history = exam => {
    const m = {};
    EXAMS.filter(e => e.exam === exam).forEach(e => {
      const r = m[e.roc + '-' + e.nth] = m[e.roc + '-' + e.nth] || { roc: e.roc, nth: e.nth, n: 0, v: 0, alt: 0 };
      loadPaper(e.id).qs.forEach(q => { r.n++; if (q.void) r.v++; else if (q.alt && q.alt.length) r.alt++; });
    });
    return Object.values(m).sort((a, b) => b.roc - a.roc || b.nth - a.nth);
  };
  function html(id) {
    const w = WATCH[id], d = data(id), url = SITE + '/answer/' + id + '/';
    const name = hubName({ id: w.exam, name: EXAM[w.exam].name }) + '國考', lab = label(w);
    const sids = Object.keys(w.cs), got = sids.filter(s => d.papers[s]), all = got.length === sids.length;
    const sname = s => (SUBJS[s] && SUBJS[s].name) || s;
    const fixes = [];
    got.forEach(s => Object.entries(d.papers[s].corr || {}).forEach(([n, v]) => fixes.push([s, +n, v])));
    const free = fixes.filter(f => f[2].length === 4).length;
    const title = got.length
      ? `${lab}${name}答案${fixes.length ? '與更正答案（送分題）' : ''}｜線上對分｜考英雄`
      : `${lab}${name}答案｜公布後即時更新、線上對分｜考英雄`;
    const desc = got.length
      ? `${lab}${name}考選部標準答案，${got.length} 科逐題列出，${fixes.length ? `含更正答案 ${fixes.length} 題（一律給分 ${free} 題），` : ''}貼上自己的作答就能對分。免費、免註冊。`
      : `${lab}${name}（${w.roc} 年 ${w.days}）的標準答案，考選部公布後本頁自動更新，可線上對分；附歷次送分題數與上一次考試的答案。`;
    const out = shellHead(title, desc, url, { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '考英雄', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: hubName({ id: w.exam, name: EXAM[w.exam].name }) + '考古題', item: SITE + '/exam/' + w.exam + '/' },
        { '@type': 'ListItem', position: 3, name: lab + '答案' }] },
      { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description: desc, inLanguage: 'zh-Hant', dateModified: TODAY,
        isPartOf: { '@id': SITE + '/#website' }, publisher: { '@id': SITE + '/#org' } }] }, '/exam/', !keepAns({ id, exam: w.exam }));
    out.push(CSS);
    out.push(`<nav class="kbc" aria-label="麵包屑"><a href="/">首頁</a> › <a href="/exam/${w.exam}/">${esc(EXAM[w.exam].name)}考古題</a> › <span>${lab}答案</span></nav>`);
    out.push(`<h1>${lab}${esc(name)}答案</h1>`);
    if (!got.length) {
      out.push(`<p class="klead">考選部還沒有公布答案。考完先把作答存在這裡，答案一公布，回到這一頁就自動對分。考試日期是 ${w.roc} 年 ${w.days}；考試開始後本站每小時查一次考選部。</p>`);
      out.push('<h2>先存你的作答</h2><p>依題號順序輸入，邊打邊存，關掉網頁也還在。</p><p class="as-br"><b>從 LINE 點進來的，請先改用 Safari 或 Chrome 開再輸入。</b>答案公布後要用同一個瀏覽器打開，才帶得出你存的作答。</p>');
      sids.forEach(s => out.push(box(id, s, esc(sname(s)), w.n[s])));
      out.push(BTNS);
      out.push('<p class="kmut">作答只存在這支手機（或電腦）的這個瀏覽器，不會上傳。怕不見就按「複製全部作答」，貼到記事本留一份。</p>');
      if (w.last) {
        const r = remind(id, w, name, url);
        out.push(`<h2>提醒我回來對答案</h2><p class="ab"><a class="kbtn kbtn-s" href="${r.google}" target="_blank" rel="noopener">加到 Google 日曆</a><a class="kbtn kbtn-s ghost" href="/answer/${id}/remind.ics">加到 iPhone 或其他行事曆</a></p>` +
          `<p class="kmut">提醒時間是 ${md(plus(w.last, 1))} 中午，考完的隔天。對答案有疑義，要在 ${md(plus(w.last, 1))} 到 ${md(plus(w.last, 3))} 之間到考選部報名系統提出（全部筆試結束的次日起三日內，以應考須知為準）。</p>`);
      }
    } else {
      out.push(`<p class="klead">答案取自考選部公布的標準答案${all ? '' : `，目前公布 ${got.length}／${sids.length} 科，其餘公布後自動補上`}。` +
        (fixes.length ? `更正答案共 ${fixes.length} 題，其中一律給分 ${free} 題；下面的答案與對分都已照更正後計算。` : '目前沒有更正答案；考選部之後若有更正，本頁會跟著改。') + '</p>');
      if (w.last) out.push(`<p class="as-due">對答案有疑義，要在 <b>${md(plus(w.last, 1))} 到 ${md(plus(w.last, 3))}</b> 之間到考選部報名系統提出（全部筆試結束的次日起三日內，以應考須知為準）。</p>`);
      out.push('<p class="kmut">科目：' + got.map(s => `<a href="#${s}">${esc(sname(s))}</a>`).join('　') + '</p>');
      if (fixes.length) {
        out.push('<h2>更正答案與送分題</h2><table class="at"><thead><tr><th>科目</th><th>題號</th><th>原公布</th><th>更正後</th></tr></thead><tbody>' +
          fixes.map(([s, n, v]) => `<tr><td>${esc(sname(s))}</td><td>${n}</td><td>${d.papers[s].a[n - 1]}</td><td>${v.length === 4 ? ((d.papers[s].blank || []).includes(n) ? '有作答就給分' : '一律給分') : v.split('').join('、') + ' 給分'}</td></tr>`).join('') + '</tbody></table>');
      }
      got.forEach(s => {
        const p = d.papers[s], pid = `${id}-${s}`, e = EXAMS.find(x => x.id === pid), gid = 'g-' + s;
        out.push(`<h2 id="${s}" class="sr">${esc(sname(s))}答案（${p.a.length} 題）</h2>`);
        out.push(box(id, s, esc(sname(s)), p.a.length, gid));
        out.push(`<ol class="ag" id="${gid}">` + p.a.split('').map((x, i) => {
          const c = p.corr && p.corr[i + 1], a = accept(p, i + 1);
          return `<li data-a="${a}"${(p.blank || []).includes(i + 1) ? ' data-b="1"' : ''}${c ? ' class="c"' : ''}><i>${i + 1}</i><b${a.length === 4 ? ' class="f"' : ''}>${a.length === 4 ? '送分' : a.split('').join('/')}</b></li>`;
        }).join('') + '</ol>');
        out.push(e ? `<p><a href="/exam/${pid}/">看${esc(sname(s))}全部題目與詳解</a></p>` : '');
      });
      out.push(BTNS);
      out.push('<p class="kmut">對分只在你的瀏覽器裡計算，作答存在這個瀏覽器、不會上傳。一律給分的題不管答什麼、有沒有作答都算對。分數以答對題數占比換算，正式成績以考選部通知為準。</p>');
    }
    const hist = history(w.exam).slice(0, 10);
    out.push(`<h2>近 ${hist.length} 次${esc(name)}的送分題</h2><table class="at"><thead><tr><th>考試</th><th>總題數</th><th>一律給分</th><th>多個答案給分</th></tr></thead><tbody>` +
      hist.map(r => `<tr><td>${label(r)}</td><td>${r.n}</td><td>${r.v} 題</td><td>${r.alt} 題</td></tr>`).join('') + '</tbody></table>');
    out.push(...require('./static-shell.js').ankiHtml(w.exam));
    const rest = IDS.filter(x => x !== id && WATCH[x].exam === w.exam);
    out.push('<p>' + rest.map(x => `<a href="/answer/${x}/">${label(WATCH[x])}${esc(name)}答案</a>　·　`).join('') +
      `<a href="/exam/${w.exam}/">歷屆考古題與詳解</a>　·　<a href="/mock/${w.exam}/">線上模擬考</a></p>`);
    out.push(JS, TOOLS);
    return shellFoot(out);
  }
  return IDS.map(id => ({ id, exam: WATCH[id].exam, loc: '/answer/' + id + '/', label: label(WATCH[id]), ready: Object.keys(data(id).papers).length > 0, html: () => html(id), ics: WATCH[id].last ? remind(id, WATCH[id], hubName({ id: WATCH[id].exam, name: EXAM[WATCH[id].exam].name }) + '國考', SITE + '/answer/' + id + '/').ics : null }));
};
module.exports.JS = JS;   // 給 test.js 跑對分測試
module.exports.locs = () => IDS.map(id => ({ id, exam: WATCH[id].exam, loc: '/answer/' + id + '/' }));
