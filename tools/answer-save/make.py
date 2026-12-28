# 答案頁「先存作答」版（#EX5W，Tony 還沒說可以，⛔ 不套到正式檔）。在 repo 根目錄跑：
#   bash tools/answer-save/build.sh [plans 的 kaohero 目錄]   產預覽（給目錄就一起換掉預覽頁）；python3 test/answer-save-test.py 測
# Tony 說可以後：python3 tools/answer-save/make.py tools/answer-pages.js，watch.json 的 116-1 三筆加 "last"（最後一天筆試日期），再全量 build-pages
import sys,json
src=open('tools/answer-pages.js',encoding='utf8').read()
a=src.index('/* 對分：作答只留在這一頁'); b=src.index('module.exports = function')
NEW='''/* 對分與先存作答（#6XWB）：作答只存在考生自己的瀏覽器（localStorage，鍵 kh-ans:<考試>:<科目>），不上傳。
   公布前 textarea 只有 data-n（題數）；公布後有 data-g（答案格），同一科自動帶入並對分。輸入的字母依序對第 1、2、3… 題，沒作答打 -
   每科滿 5 題記一次事件，只記名稱：公布前 answer_save、公布後 answer_score、公布後帶入舊作答 answer_back（12/27 夜檢：原本整科打完才記，會低估）
   「一律給分」的題沒作答也給分；備註寫「除未作答者不給分外」的（data-b）沒作答不給分 */
const JS = '<script>' + `(function(){
var S=null;try{S=window.localStorage}catch(e){}
document.querySelectorAll(".sc textarea").forEach(function(t){
var o=t.parentNode.querySelector("output"),k=t.dataset.k,g=t.dataset.g?document.getElementById(t.dataset.g).children:null,n=g?g.length:+t.dataset.n,sent=0;
function run(back){
var v=t.value.normalize("NFKC").toUpperCase().replace(/[^A-D\\\\-]/g,""),ok=0,i,a,li,bad=0,m;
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
})})()`.replace(/\\n/g, '') + '</scr' + 'ipt>';
/* 複製／清除兩顆按鈕 */
const TOOLS = '<script>' + `(function(){
var T=[].slice.call(document.querySelectorAll(".sc textarea")),c=document.getElementById("ac"),x=document.getElementById("ax");
c.onclick=function(){var s=T.filter(function(t){return t.value.trim()}).map(function(t){return t.dataset.t+"："+t.value.trim()}).join("\\\\n"),d=function(){c.textContent="已複製";setTimeout(function(){c.textContent="複製全部作答"},2000)};
if(!s){c.textContent="還沒有輸入";setTimeout(function(){c.textContent="複製全部作答"},2000);return}
if(navigator.clipboard)navigator.clipboard.writeText(s).then(d,function(){prompt("長按全選複製",s)});else prompt("長按全選複製",s)};
x.onclick=function(){if(!confirm("清除這個瀏覽器裡存的全部作答？"))return;T.forEach(function(t){t.value="";t.dispatchEvent(new Event("input"))})}
})()`.replace(/\\n/g, '') + '</scr' + 'ipt>';
const BTNS = '<p class="ab"><button type="button" class="kbtn kbtn-s" id="ac">複製全部作答</button><button type="button" class="kbtn kbtn-s ghost" id="ax">清除</button></p>';
const box = (id, s, name, n, gid) => `<div class="sc" data-clarity-mask="true"><label for="t-${s}">${gid ? '對分：依題號順序貼上你的作答' : name + `　<span class="kmut">${n} 題</span>`}</label><textarea id="t-${s}" data-k="kh-ans:${id}:${s}" data-t="${name}" ${gid ? `data-g="${gid}"` : `data-n="${n}"`} rows="2" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="例：ABCDA BCDAB…，沒作答或不記得的題打 -"></textarea><output aria-live="polite"></output></div>`;

/* 提醒：考完隔天中午；試題疑義依「國家考試試題疑義處理辦法」第 2 條，全部筆試結束的次日起三日內提出 */
const plus = (d, k) => new Date(Date.parse(d + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10);
const md = d => +d.slice(5, 7) + '/' + +d.slice(8);
function remind(id, w, name, url) {
  const d = plus(w.last, 1).replace(/-/g, ''), text = `對答案：${label(w)}${name}`;
  const note = `答案公布後打開這一頁，會自動帶入你存的作答並對分：${url} 。對答案有疑義，${md(plus(w.last, 3))} 前到考選部報名系統提出（以應考須知為準）。`;
  const e = s => s.replace(/([,;\\\\])/g, '\\\\$1');
  return {
    google: 'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Asia/Taipei&dates=' + d + 'T120000/' + d + 'T123000&text=' + encodeURIComponent(text) + '&details=' + encodeURIComponent(note),
    ics: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kaohero//answer//ZH', 'BEGIN:VEVENT', `UID:answer-${id}@kaohero.com`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T040000Z`, `DTEND:${d}T043000Z`,
      'SUMMARY:' + e(text), 'DESCRIPTION:' + e(note), 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:' + e(text), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(l => l.replace(/(.{22})(?=.)/g, '$1\\r\\n ')).join('\\r\\n')
  };
}

'''
src=src[:a]+NEW+src[b:]
def rep(o,n):
    global src
    assert src.count(o)==1,(src.count(o),o[:60]); src=src.replace(o,n)
rep(".sr{scroll-margin-top:110px}",".sc textarea{field-sizing:content;min-height:3.9em}.ab{display:flex;gap:10px;flex-wrap:wrap}.ab .ghost{background:none;color:var(--ink);border:1px solid var(--line)}.sr{scroll-margin-top:110px}")
o=src.index("      out.push(`<p class=\"klead\">考選部還沒有公布答案"); e=src.index("    } else {",o)
src=src[:o]+'''      out.push(`<p class="klead">考選部還沒有公布答案。考完先把作答存在這裡，答案一公布，回到這一頁就自動對分。考試日期是 ${w.roc} 年 ${w.days}；考試開始後本站每小時查一次考選部。</p>`);
      out.push('<h2>先存你的作答</h2><p>依題號順序輸入，邊打邊存，關掉網頁也還在。</p><p class="as-br"><b>從 LINE 點進來的，請先改用 Safari 或 Chrome 開再輸入。</b>答案公布後要用同一個瀏覽器打開，才帶得出你存的作答。</p>');
      sids.forEach(s => out.push(box(id, s, esc(sname(s)), w.n[s])));
      out.push(BTNS);
      out.push('<p class="kmut">作答只存在這支手機（或電腦）的這個瀏覽器，不會上傳。怕不見就按「複製全部作答」，貼到記事本留一份。</p>');
      if (w.last) {
        const r = remind(id, w, name, url);
        out.push(`<h2>提醒我回來對答案</h2><p class="ab"><a class="kbtn kbtn-s" href="${r.google}" target="_blank" rel="noopener">加到 Google 日曆</a><a class="kbtn kbtn-s ghost" href="/answer/${id}/remind.ics">加到 iPhone 或其他行事曆</a></p>` +
          `<p class="kmut">提醒時間是 ${md(plus(w.last, 1))} 中午，考完的隔天。對答案有疑義，要在 ${md(plus(w.last, 1))} 到 ${md(plus(w.last, 3))} 之間到考選部報名系統提出（全部筆試結束的次日起三日內，以應考須知為準）。</p>`);
      }
'''+src[e:]
o=src.index("        out.push(`<div class=\"sc\"><label for="); e=src.index("\n",o)
src=src[:o]+"        out.push(box(id, s, esc(sname(s)), p.a.length, gid));"+src[e:]
rep("      out.push('<p class=\"kmut\">對分只在你的瀏覽器裡計算，作答不會上傳。","      out.push(BTNS);\n      out.push('<p class=\"kmut\">對分只在你的瀏覽器裡計算，作答存在這個瀏覽器、不會上傳。")
rep("      out.push('<p class=\"kmut\">科目：'","""      if (w.last) out.push(`<p class="as-due">對答案有疑義，要在 <b>${md(plus(w.last, 1))} 到 ${md(plus(w.last, 3))}</b> 之間到考選部報名系統提出（全部筆試結束的次日起三日內，以應考須知為準）。</p>`);
      out.push('<p class="kmut">科目：'""")
rep("    if (got.length) out.push(JS);","    out.push(JS, TOOLS);")
rep("html: () => html(id) }));","html: () => html(id), ics: WATCH[id].last ? remind(id, WATCH[id], hubName({ id: WATCH[id].exam, name: EXAM[WATCH[id].exam].name }) + '國考', SITE + '/answer/' + id + '/').ics : null }));")
open(sys.argv[1],'w',encoding='utf8').write(src)
