#!/usr/bin/env node
// 套用 wrapfix.py 的結果；題目在這之間被改過的（old 對不上）就不動
const fs=require('fs'),path=require('path');
const [f]=process.argv.slice(2),W=process.argv.includes('--write'),D=path.join(__dirname,'../js/data/exam/');
global.window={};const by={};for(const r of JSON.parse(fs.readFileSync(f)))(by[r.pid]=by[r.pid]||[]).push(r);
let n=0,skip=0;
for(const pid in by){const file=D+pid+'.js';const src=fs.readFileSync(file,'utf8');require(file);const P=window.APP_EXAM_PAPERS[pid];
 for(const r of by[pid]){const q=P.qs.find(x=>x.n===r.n);const cur=r.f==='o'?q.o[r.i]:q[r.f];if(cur!==r.old){skip++;continue}
  if(r.f==='o')q.o[r.i]=r.new;else q[r.f]=r.new;n++}
 const i=src.indexOf('= {',src.indexOf(pid));if(i<0)throw new Error('格式不認得 '+pid);
 if(W)fs.writeFileSync(file,src.slice(0,i+2)+JSON.stringify(P,null,1)+src.slice(src.lastIndexOf('}')+1))}
console.log(`${W?'已寫':'試跑'}：${Object.keys(by).length} 卷 ${n} 處，略過 ${skip}`);
