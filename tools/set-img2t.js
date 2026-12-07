// 用法：node tools/set-img2t.js <檔…> [--write]；檔內「# pid」開頭換卷，「題號|A|B|C|D」，「=題號|完整題幹」，「~題號|找|換」(\n 可用；題幹沒有就找選項，要剛好一個選項有)，「^題號|題幹停在這串文字為止」，「+題號|A|B|C|D」填選項但留圖，「!題號|…」選項拆壞（非 needfig）重填並拿掉圖，「%題號|A|B|C|D」非 needfig 題只改選項。任一行對不上就整批不寫
const L=require('./bank-lib.js'),fs=require('fs');let n=0,pid;const W=process.argv.includes('--write');const bad=[];
for(const f of process.argv.slice(2).filter(x=>x!='--write'))for(const l of fs.readFileSync(f,'utf8').split('\n')){if(!l.trim())continue;
 if(l[0]=='#'){pid=l.slice(1).trim();continue}const b=L.get(pid).b;const a=l.split('|').map(x=>x.replace(/\\n/g,'\n'));
 const m=a[0].match(/^([=~^+!%]?)(\d+)$/);const q=m&&b[m[2]];if(!q){bad.push(pid+' '+l);continue}
 if(!m[1]){if(!q.needfig||a.length!=5||a.slice(1).some(x=>!x.trim())){bad.push(pid+' '+l);continue}q.o=a.slice(1).map(x=>x.trim());delete q.needfig;delete q.fig;n++}
 else if(m[1]=='+'||m[1]=='!'){if(!q.fig||a.length!=5||a.slice(1).some(x=>!x.trim())){bad.push(pid+' '+l);continue}q.o=a.slice(1).map(x=>x.trim());delete q.needfig;if(m[1]=='!')delete q.fig;n++}
 else if(m[1]=='%'){if(q.needfig||a.length!=5){bad.push(pid+' '+l);continue}q.o=a.slice(1).map(x=>x.trim())}
 else if(m[1]=='=')q.q=a.slice(1).join('|');
 else if(m[1]=='~'){if(!q.q.includes(a[1])){const k=q.o.map((o,i)=>o.includes(a[1])?i:-1).filter(i=>i>=0);if(k.length!=1){bad.push(pid+' '+l);continue}q.o[k[0]]=q.o[k[0]].replace(a[1],()=>a[2]);continue}q.q=q.q.replace(a[1],()=>a[2])}
 else{const i=q.q.indexOf(a[1]);if(i<0){bad.push(pid+' '+l);continue}q.q=q.q.slice(0,i+a[1].length)}}
if(bad.length){console.log('✗\n'+bad.join('\n'));process.exit(1)}console.log(n,'題');L.save(W);
