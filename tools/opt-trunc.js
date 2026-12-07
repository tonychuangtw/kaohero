// 找被截斷的選項／題幹：先 pdfdiff.py out.json，再 node tools/opt-trunc.js out.json（q＝題幹、F＝有圖、無＝沒詳解）。報出來的要對原卷，多數是圖上文字或下一段標題
const d=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),L=require(process.cwd()+'/tools/bank-lib.js');
const ns=s=>(s||'').replace(/[^0-9A-Za-z一-鿿]/g,'');let c=0;const by={};
for(const[p,n,t,ctx]of d.pdf){
 if(/^tea-|^tou-.*(d0|l0)(0[4-9]|1\d)/.test(p))continue;
 const cj=(t.match(/[一-鿿]/g)||[]).length;if(cj<4&&t.length<12)continue;
 let b;try{b=L.get(p).b}catch{continue}
 const pre=ns(ctx.split('【')[0]).slice(-7);if(pre.length<5)continue;
 for(const k of[n,n+1]){const q=b[k];if(!q)continue;
  const i=q.o.findIndex(o=>ns(o).endsWith(pre));
  const qe=ns(q.q).endsWith(pre);
  if(i>=0||qe){c++;(by[p.split('-')[0]]=by[p.split('-')[0]]||[]).push(`${p}:${k} ${i>=0?'ABCD'[i]:'q'}${q.fig?'F':''}${q.exp?'':'無'} …${pre}【${t.slice(0,60)}】`);break}}}
console.log(c);for(const k in by)console.log('#',k,by[k].length+'\n'+by[k].join('\n'));
