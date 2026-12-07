// 寫入前核對 set-img2t 清單的 % 選項有沒有寫反順序：node tools/img2t-check.js 清單（只印跟原選項對不上的）
const fs=require('fs'),L=require('./bank-lib.js');let p;const nz=s=>[...s.normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'')].sort().join('');
for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n')){if(l[0]=='#'){p=l.slice(2).trim();continue}const m=l.match(/^%(\d+)\|(.*)$/);if(!m)continue;const q=L.get(p).b[m[1]],n=m[2].split('|');
n.forEach((x,i)=>{if(nz(x)!==nz(q.o[i]))console.log(p+':'+m[1],'ABCD'[i],JSON.stringify(q.o[i]),'→',x)})}
