// 列出「跳過詳解之後，題目、選項、圖或正解又改過」而且還沒詳解的題：跳過理由可能已不成立。
// 用法（repo 根目錄）：node --max-old-space-size=12000 tools/exp-skip-stale.js out.json
// 逐題看 reason 還成不成立，成立的不動；不成立的寫成 {pid:[題號]} 給 exp-skip-drop.js 放回
const fs=require('fs'),cp=require('child_process');
const sk=require(process.cwd()+'/tools/exp-skips.json');
const dates=new Set();for(const p in sk)for(const x of sk[p])dates.add(x.at);
const C={};for(const d of dates){if(!d)continue;
 // 取跳過當天第一個 commit（台北日期）之前的版本
 C[d]=cp.execSync(`git rev-list -1 --before="${d}T00:00:00+08:00" HEAD`).toString().trim()}
const D1={};for(const d in C){const n=new Date(d+'T00:00:00Z');n.setUTCDate(n.getUTCDate()+1);D1[d]=cp.execSync(`git rev-list -1 --before="${n.toISOString().slice(0,10)}T00:00:00+08:00" HEAD`).toString().trim()}
const req=[];for(const p in sk)for(const d of new Set(sk[p].map(x=>x.at)))if(d&&fs.existsSync(`js/data/exam/${p}.js`))req.push([p,d]);
const load=s=>{const w={};new Function('window','global',s)(w,{window:w});const P=Object.values(w.APP_EXAM_PAPERS||{})[0];const b={};for(const q of P.qs)b[q.n]=q;return b};
const r=cp.spawnSync('git',['cat-file','--batch'],{input:req.flatMap(([p,d])=>[`${C[d]}:js/data/exam/${p}.js`,`${D1[d]}:js/data/exam/${p}.js`]).join('\n')+'\n',maxBuffer:4e9});
let i=0;const buf=r.stdout;const next=()=>{const e=buf.indexOf(10,i);const h=buf.slice(i,e).toString();i=e+1;if(/missing$/.test(h))return null;const n=+h.split(' ')[2];const s=buf.slice(i,i+n).toString();i+=n+1;return s};
const key=q=>JSON.stringify([q.q,q.o,q.psg||'',q.fig||'',q.a]).replace(/\s|\\n/g,'');
const out=[];
for(const[p,d]of req){const a=next(),b=next();const now=load(fs.readFileSync(`js/data/exam/${p}.js`,'utf8'));const A=a&&load(a),B=b&&load(b);
 for(const x of sk[p])if(x.at===d){const q=now[x.n];if(!q||q.exp)continue;const o=(A&&A[x.n])||(B&&B[x.n]);if(!o)continue;
  if(key(o)!==key(q))out.push({k:p+':'+x.n,at:d,reason:x.reason,old:o,q})}}
fs.writeFileSync(process.argv[2],JSON.stringify(out));console.log(req.length,out.length)
