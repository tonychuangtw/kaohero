// 讀寫題庫檔：get(pid) 回 {P, b}（b[題號]＝題目物件）；save(true) 才寫入有變動的卷。要在 repo 根目錄執行
const fs=require('fs');const dir='js/data/exam/';const cache={};exports.all=cache;
exports.get=p=>{if(!cache[p]){global.window={};const f=process.cwd()+'/'+dir+p+'.js';delete require.cache[f];require(f);const P=window.APP_EXAM_PAPERS[p];cache[p]={P,b:Object.fromEntries(P.qs.map(q=>[q.n,q])),s:JSON.stringify(P)}}return cache[p]};
exports.save=w=>{let n=0;for(const[p,c]of Object.entries(cache)){if(JSON.stringify(c.P)===c.s)continue;n++;if(w){const f=dir+p+'.js';const h=fs.readFileSync(f,'utf8').split('window.APP_EXAM_PAPERS =')[0];fs.writeFileSync(f,h+'window.APP_EXAM_PAPERS = window.APP_EXAM_PAPERS || {};\n'+`window.APP_EXAM_PAPERS['${p}'] = `+JSON.stringify(c.P,null,1)+';\n')}}console.log(w?'已寫':'試跑',n,'卷')};
