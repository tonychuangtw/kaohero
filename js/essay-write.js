/* 考英雄 — 申論限時作答（2026-12-08 Tony #KLRS）。進 #/write/… 才載。
 *   整份或單題計時 → 打字作答（草稿只存在這台瀏覽器的 localStorage「kaohero.essay」）→ 交卷 → 對照答題架構自己勾「有寫到」。
 *   不給分數：勾了幾點只是自我檢核。時間到不鎖作答，只記超時多久。
 *   開放哪些科目：js/app.js 的 ESSAY_WRITE。 */
(function () {
  'use strict';
  var KEY = 'kaohero.essay', KEEP = 60;
  var NUM = '[一二三四五六七八九十]+';

  /* 參考架構 →〔{h: 大標, items: [要點]}〕。「一、」是大標，「（一）」是要點，其餘各行併到前一個要點；
     大標底下沒有要點時，大標自己就是要點。有些舊稿把（一）（二）寫在同一行，先拆開。 */
  function outline(ref) {
    var m = /【答題架構】\s*([\s\S]*?)(?=\n\s*【|$)/.exec(ref || '');
    if (!m) return [];
    var out = [], g = null;
    m[1].split('\n').forEach(function (l) {
      l = l.trim();
      var ls = (l.match(new RegExp('（' + NUM + '）', 'g')) || []).length > 1 && /[：；。、]（一）/.test(l)
        ? l.split(new RegExp('(?=（' + NUM + '）)')) : [l];
      ls.forEach(function (x) {
        x = x.trim();
        if (!x) return;
        if (new RegExp('^' + NUM + '、').test(x)) { g = { h: x, items: [] }; out.push(g); return; }
        if (!g) { g = { h: '', items: [] }; out.push(g); }
        if (new RegExp('^[（(]' + NUM + '[）)]').test(x)) g.items.push(x);
        else if (g.items.length) g.items[g.items.length - 1] += '\n' + x;
        else if (g.h) g.h += '\n' + x;
        else g.items.push(x);
      });
    });
    out.forEach(function (x) { if (!x.items.length) { x.items = [x.h]; x.h = ''; } });
    return out;
  }
  /* 原卷代碼當識別：同一科同一年可能有兩份卷，不能只用年度 */
  function paperId(src) {
    function g(k) { return (new RegExp('[?&]' + k + '=([^&]+)').exec(src) || [0, ''])[1]; }
    return g('code') + '_' + g('c') + '_' + g('s');
  }
  function words(s) { return (s || '').replace(/\s/g, '').length; }
  function mmss(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function limit(p, n) {     // 單題照配分換算時間
    if (!n) return p.mins * 60;
    var q = p.qs.filter(function (x) { return x.n === n; })[0];
    return Math.round(p.mins * (q && q.pt ? q.pt / 100 : 1 / p.qs.length)) * 60;
  }

  function all() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function put(id, d) {
    try {
      var a = all();
      if (d) { d.at = Date.now(); a[id] = d; } else delete a[id];
      // 只清已交卷的舊紀錄，沒交卷的草稿不動
      Object.keys(a).filter(function (k) { return a[k].done && k !== id; })
        .sort(function (x, y) { return a[y].at - a[x].at; }).slice(KEEP).forEach(function (k) { delete a[k]; });
      localStorage.setItem(KEY, JSON.stringify(a));
      return true;
    } catch (e) { return false; }
  }

  var leave = null;          // 離開作答畫面時存檔並停錶；app.js 的 render() 每次換頁先叫 stop()
  function stop() { if (leave) { leave(); leave = null; } }

  /* o：{ el, btn, T, title, back, key, paper, n（0＝整份） } */
  function render(main, o) {
    stop();
    var el = o.el, btn = o.btn, T = o.T, p = o.paper;
    var id = paperId(p.src) + ':' + o.n, d = all()[id];
    var qs = p.qs.filter(function (q) { return !o.n || q.n === o.n; });
    main.innerHTML = '';
    main.appendChild(el('h1', 'pg-h', o.title));
    var lim = limit(p, o.n);
    function again() { render(main, o); window.scrollTo(0, 0); }
    if (!d) d = { a: {}, ck: {}, used: 0 };
    return d.done ? result() : write();

    function qHead(q) {
      var c = el('div', 'panel es-q');
      c.appendChild(el('h2', 'es-h', T('第 ') + q.n + T(' 題') + (q.pt ? T('（') + q.pt + T(' 分）') : '')));
      c.appendChild(el('div', 'es-t', q.q));
      if (q.warn) {
        var w = el('p', 'es-w', T('⚠ 本題含圖表或公式，文字版可能不完整，請對照原卷 PDF。'));
        var s = el('a', null, T('原卷 PDF ↗')); s.href = p.src; s.target = '_blank'; s.rel = 'noopener';
        w.appendChild(s); c.appendChild(w);
      }
      return c;
    }
    function hit(e) { if (window.khHit) window.khHit('essay:' + e); }   // 流量報表看開始／交卷／複製（tools/traffic.py，2026-12-13 夜檢）
    function redo(text) {
      return btn(T('重新開始'), 'o', function () {
        window.KHDialog.confirm(text).then(function (y) { if (y) { stop(); put(id, null); again(); } });
      });
    }

    function write() {
      var resumed = d.used > 0, paused = false, last = Date.now(), okSave = true, timer;
      if (!resumed) hit('start');
      main.appendChild(el('p', 'lead', resumed ? T('已接回上次的草稿，時間從上次停下的地方繼續。')
        : T('開始計時了。草稿會自動存在這台裝置的瀏覽器，離開這一頁就停錶。')));
      var bar = el('div', 'mk-bar ew-bar'), clk = el('span', 'mk-clock'), st = el('span', 'mk-cnt');
      clk.setAttribute('role', 'timer');
      var pz = btn(T('暫停'), 'o', function () {
        tick(); paused = !paused; last = Date.now();
        pz.textContent = paused ? T('繼續') : T('暫停');
        areas.forEach(function (t) { t.disabled = paused; });
        save();
      });
      bar.appendChild(clk); bar.appendChild(st); bar.appendChild(pz); main.appendChild(bar);
      var hd = document.querySelector('.hd');
      bar.style.top = (hd ? hd.offsetHeight : 0) + 'px';

      var areas = [];
      qs.forEach(function (q) {
        var c = qHead(q), t = el('textarea', 'ew-in'), n = el('div', 'ew-n');
        t.value = d.a[q.n] || '';
        t.setAttribute('aria-label', T('第 ') + q.n + T(' 題') + T('作答'));
        t.placeholder = T('在這裡作答');
        function count() { n.textContent = words(t.value) + T(' 字'); }
        function grow() { if (t.scrollHeight > t.clientHeight) t.style.height = t.scrollHeight + 4 + 'px'; }   // 只長不縮，打字時畫面才不會跳
        t.oninput = function () { d.a[q.n] = t.value; count(); grow(); save(); };
        count(); areas.push(t);
        c.appendChild(t); c.appendChild(n); main.appendChild(c);
        if (t.value) grow();
      });

      function show() {
        var left = lim - d.used;
        clk.textContent = left >= 0 ? mmss(left) : T('超時 ') + mmss(-left);
        clk.className = 'mk-clock' + (left <= 300 ? ' hot' : left <= 600 ? ' warm' : '');
        st.textContent = !okSave ? T('⚠ 草稿存不進這個瀏覽器，離開前請先複製') : paused ? T('已暫停') : T('草稿已自動儲存');
      }
      function tick() {
        var now = Date.now();
        // 隔超過 5 分鐘沒跑＝裝置睡著了，那段不算
        if (!paused && now - last < 300000) d.used += (now - last) / 1000;
        last = now; show();
      }
      function save() { okSave = put(id, d); show(); }
      var k = 0;
      timer = setInterval(function () { tick(); if (++k % 5 === 0 && !paused) save(); }, 1000);
      function flush() { tick(); save(); }
      window.addEventListener('pagehide', flush);
      // 同一份開在兩個分頁會互相蓋掉草稿：看到別的分頁在存，這一頁就停下
      function other(e) {
        if (e.key !== KEY) return;
        function at(s) { try { return (JSON.parse(s)[id] || {}).at; } catch (x) { return 0; } }
        if (at(e.newValue) === at(e.oldValue)) return;
        off(); leave = null;
        main.innerHTML = '';
        main.appendChild(el('h1', 'pg-h', o.title));
        main.appendChild(el('p', 'lead', T('這份作答在另一個分頁開著，請到那一頁繼續寫。')));
        main.appendChild(btn(T('改在這一頁寫'), 'o', again));
      }
      function off() {
        clearInterval(timer);
        window.removeEventListener('pagehide', flush); window.removeEventListener('storage', other);
      }
      window.addEventListener('storage', other);
      leave = function () { off(); flush(); };
      show();

      var row = el('div', 'btnrow');
      row.appendChild(btn(T('交卷'), '', function () {
        var miss = qs.filter(function (q) { return !words(d.a[q.n]); }).length;
        window.KHDialog.confirm(miss ? T('還有 ') + miss + T(' 題沒作答，確定要交卷嗎？') : T('交卷後就不能再改，確定要交卷嗎？'))
          .then(function (y) {
            if (!y) return;
            stop(); d.done = 1;
            if (!put(id, d)) { d.done = 0; window.KHDialog.info(T('這個瀏覽器存不了資料，沒辦法交卷。請先複製你的作答。')); }
            else hit('done');
            again();
          });
      }));
      row.appendChild(redo(T('會清掉這份草稿並重新計時，確定嗎？')));
      row.appendChild(btn(T('先離開'), 'g', null, o.back));
      main.appendChild(row);
    }

    function result() {
      var over = d.used - lim;
      main.appendChild(el('p', 'lead', T('用時 ') + mmss(d.used) + T('，限時 ') + mmss(lim)
        + (over >= 1 ? T('，超時 ') + mmss(over) : '')));
      main.appendChild(el('p', 'lead', T('對照答題架構，把你有寫到的要點勾起來。架構由本站撰寫，不是官方答案，勾選數也不是分數。')));
      qs.forEach(function (q) {
        var c = qHead(q), a = d.a[q.n] || '';
        c.appendChild(el('h3', 'ew-h', T('你的作答') + T('（') + words(a) + T(' 字）')));
        c.appendChild(el('div', 'es-t ew-a', a.trim() ? a : T('沒有作答')));
        var g = outline(q.ref), tot = 0, boxes = [];
        if (!g.length) c.appendChild(el('p', 'es-w', T('這一題還沒有參考架構。')));
        else {
          var h = el('h3', 'ew-h'); c.appendChild(h);
          var ck = d.ck[q.n] = d.ck[q.n] || {};
          var upd = function () {
            h.textContent = T('答題架構：寫到 ') + boxes.filter(function (b) { return b.checked; }).length + T('／') + tot + T(' 點');
          };
          g.forEach(function (x) {
            if (x.h) c.appendChild(el('div', 'ew-g', x.h));
            x.items.forEach(function (it) {
              var i = tot++, lb = el('label', 'ew-c'), b = el('input');
              b.type = 'checkbox'; b.checked = !!ck[i]; boxes.push(b);
              b.onchange = function () { if (b.checked) ck[i] = 1; else delete ck[i]; put(id, d); upd(); };
              lb.appendChild(b); lb.appendChild(el('span', null, it)); c.appendChild(lb);
            });
          });
          upd();
          var de = el('details', 'es-ref');
          de.appendChild(el('summary', null, T('完整參考架構（破題、關鍵字、作答提醒）')));
          de.appendChild(el('div', 'es-t', q.ref)); c.appendChild(de);
        }
        main.appendChild(c);
      });
      var row = el('div', 'btnrow');
      // 開頭那行 tools/essay-grade.py --paste 會讀，改格式兩邊一起改
      var txt = qs.filter(function (q) { return words(d.a[q.n]); }).map(function (q) {
        return '【申論作答】' + o.key + ' ' + p.roc + ' 年 第 ' + q.n + ' 題（原卷 ' + paperId(p.src) + '）\n' + d.a[q.n].trim();
      }).join('\n\n');
      if (txt) {
        var cp = btn(T('複製作答'), 'o', function () {
          hit('copy');
          // 不能自動複製：放一個含【申論作答】開頭、已全選的文字框，讓人長按複製（自己複製上面的作答會少開頭那行，貼回來批不了）
          var bad = function () {
            var box = main.querySelector('textarea.es-copy');
            if (!box) {
              main.appendChild(el('p', 'muted', T('這個瀏覽器不能自動複製，請長按下面框裡的文字，全選後複製。')));
              box = document.createElement('textarea'); box.className = 'es-copy'; box.readOnly = true; box.rows = 8;
              box.style.width = '100%'; box.value = txt; main.appendChild(box);
            }
            box.focus(); box.select(); try { box.setSelectionRange(0, txt.length); } catch (e) {}
            box.scrollIntoView({ block: 'center' });
          };
          if (!navigator.clipboard) return bad();
          navigator.clipboard.writeText(txt).then(function () { cp.textContent = T('已複製'); }, bad);
        });
        row.appendChild(cp);
      }
      row.appendChild(btn(T('回題目列表'), '', null, o.back));
      row.appendChild(redo(T('會清掉這次的作答與勾選，重新計時，確定嗎？')));
      main.appendChild(row);
    }
  }

  window.KHEssayWrite = { render: render, stop: stop, outline: outline, paperId: paperId, limit: limit };
})();
