/* 考前衝刺卷（2026-12-27 Tony #YORZ A）：#/sprint/<考試>，固定 50 題，所有人同一份，做完可把連結傳給同學。
   題號在 js/data/sprint.js；題目與詳解讀題庫現況。進這一頁才載入。
   app.js 給的介面：T btn sectionHead toast SUBJ examOf papers loadMany isRight start(quiz)。
   做到一半的進度只存這台裝置（kaohero.sprint），全部答完就清掉。 */
(function () {
  var KEY = 'kaohero.sprint';
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function rows(eid) {
    var S = (window.KH_SPRINT || {})[eid], out = [];
    if (!S) return null;
    Object.keys(S.list).forEach(function (sid) {
      S.list[sid].forEach(function (x) { var a = x.split('#'); out.push({ sid: sid, pid: S.pre + a[0] + '-' + sid, n: +a[1] }); });
    });
    return out;
  }
  function sig(rs) { return rs.map(function (r) { return r.pid + '#' + r.n; }).join(); }
  function link(eid) { return 'https://kaohero.com/?utm_source=sprint#/sprint/' + eid; }

  function name(api, eid) { return api.T('藥師考前 50 題衝刺卷'); }

  function begin(api, eid, resume) {
    var rs = rows(eid), ids = {};
    rs.forEach(function (r) { ids[r.pid] = 1; });
    api.loadMany(Object.keys(ids), function () {
      var qs = [], meta = [];
      rs.forEach(function (r) {
        var p = api.papers[r.pid];
        var q = p && p.qs.filter(function (x) { return x.n === r.n; })[0];
        if (q) { qs.push(q); meta.push({ pid: r.pid, title: p.title, sid: r.sid }); }
      });
      // 少一題，每個人的卷就不一樣，分數也不能比：寧可請他重試
      if (qs.length !== rs.length) return api.toast(api.T('這些題目載入失敗，請重新整理再試一次。'));
      var d = read()[eid], ans = resume && d && d.sig === sig(rs) ? d.ans : [];
      var ok = 0, i = 0;
      ans.forEach(function (a, k) { if (a != null && api.isRight(qs[k], a)) ok++; });
      while (i < qs.length && ans[i] != null) i++;
      api.start({ mode: 'sprint', sid: null, eid: eid, title: name(api, eid), qs: qs, meta: meta, i: i, ans: ans.slice(), ok: ok });
    });
  }

  function save(quiz) {
    var o = read(), n = quiz.ans.filter(function (a) { return a != null; }).length;
    if (n >= quiz.qs.length) {
      delete o[quiz.eid];
      if (!quiz.sent) { quiz.sent = true; if (window.khHit) window.khHit('sprint_done'); }   // 兩週滿 20 人才擴到別科，數這個
    } else o[quiz.eid] = { sig: sig(rows(quiz.eid)), ans: quiz.ans.slice() };
    write(o);
  }

  function shareRow(api, eid) {
    var row = el('div', 'btnrow'); row.style.marginTop = '12px';
    row.appendChild(api.btn(api.T('把這份卷傳給同學'), 'o', function () {
      var u = link(eid), t = name(api, eid);
      if (navigator.share) { navigator.share({ title: t, text: t, url: u }).catch(function () {}); return; }
      var say = function (ok) { api.toast(ok ? api.T('已複製連結') : u); };
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { say(true); }, function () { say(false); });
      else say(false);
    }));
    return row;
  }

  function render(main, eid, api) {
    var T = api.T, rs = rows(eid), S = (window.KH_SPRINT || {})[eid];
    if (!rs) { location.replace('#/exams'); return; }
    main.appendChild(el('h1', 'pg-h', name(api, eid)));
    main.appendChild(el('p', 'lead', T('從 114、115 年藥師試題挑出的固定 50 題，六科都有，每個人拿到的都一樣。答完一題馬上看詳解，做完看各科對幾題。')));
    var c = el('div', 'panel'); c.style.padding = '20px';
    var ul = el('ul', 'sp-list'), cnt = {};
    rs.forEach(function (r) { cnt[r.sid] = (cnt[r.sid] || 0) + 1; });
    Object.keys(cnt).forEach(function (sid) {
      ul.appendChild(el('li', null, ((api.SUBJ[sid] || {}).name || sid) + T('　') + cnt[sid] + T(' 題')));
    });
    c.appendChild(ul);
    c.appendChild(el('p', 'muted', T('題目都來自已複查過詳解的卷，送分、多個答案或答案有爭議的題沒有放進來。這是複習用的選題，不是猜題。')));
    var d = read()[eid], n = d && d.sig === sig(rs) ? d.ans.filter(function (a) { return a != null; }).length : 0;
    var row = el('div', 'btnrow');
    if (n) row.appendChild(api.btn(T('接續作答') + '（' + n + ' / ' + rs.length + '）', '', function () { begin(api, eid, true); }));
    row.appendChild(api.btn(n ? T('從第 1 題重新開始') : T('開始作答'), n ? 'o' : '', function () { begin(api, eid, false); }));
    c.appendChild(row);
    main.appendChild(c);
    main.appendChild(shareRow(api, eid));
    var r2 = el('div', 'btnrow'); r2.style.marginTop = '12px';
    r2.appendChild(api.btn(T('藥師歷屆試題 →'), 'o', null, '#/exam/' + eid));
    r2.appendChild(api.btn(T('整科模擬考 →'), 'o', null, '#/mock/' + eid));
    main.appendChild(r2);
  }

  /* 結算頁多一塊：各科對幾題＋傳給同學 */
  function result(main, quiz, api) {
    var by = {}, T = api.T;
    quiz.qs.forEach(function (q, i) {
      var s = quiz.meta[i].sid, b = by[s] || (by[s] = { n: 0, ok: 0 });
      if (quiz.ans[i] == null) return;
      b.n++; if (api.isRight(q, quiz.ans[i])) b.ok++;
    });
    var sec = el('section', 'sec'); sec.style.marginTop = '16px';
    sec.appendChild(api.sectionHead(T('各科答對題數')));
    var p = el('div', 'panel'); p.style.padding = '12px 20px';
    var ul = el('ul', 'sp-list');
    Object.keys(by).forEach(function (s) {
      ul.appendChild(el('li', null, ((api.SUBJ[s] || {}).name || s) + T('　') + by[s].ok + ' / ' + by[s].n));
    });
    p.appendChild(ul); sec.appendChild(p); sec.appendChild(shareRow(api, quiz.eid));
    main.appendChild(sec);
  }

  window.KHSprint = { render: render, begin: begin, save: save, result: result, rows: rows };
})();
