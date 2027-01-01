// 找被截斷的選項／題幹：先 pdfdiff.py out.json，再 node tools/opt-trunc.js out.json（q＝題幹、F＝有圖、無＝沒詳解）。已濾掉圖片題、下一段標題、題庫別處已有的字（--all 不濾）；剩下的對原卷，多數是公式排版
// 2027-01-01 那輪 276 題逐題看完沒有真的截斷，真的有問題的改用 test/lint.js「選項尾標點」「標點重疊」抓
// 2027-01-02 全站重跑列出 634 列（12-30 那份只掃 8 種考試），挑 43 題像漏字的對題庫看，只有 dip-114-1-dipa009#4 真的壞（改由 lint「題號抓錯」抓），其餘沒逐題看
const d=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),L=require(process.cwd()+'/tools/bank-lib.js');
const ns=s=>(s||'').replace(/[^0-9A-Za-z一-鿿]/g,'');let c=0;const by={},ALL=process.argv.includes('--all');
const HEAD=/^(請(回答|依|根據)|依(下|據)|閱讀|第\d+題|下列為|承上|[一二三四]、?)|第?\d+題(至|到)第?\d+題|^(Questions?|Read)/;
const have=(b,k,t)=>{const A=ns([b[k],b[k+1]].filter(Boolean).map(q=>q.q+q.o.join('')+(q.psg||'')).join('')),u=ns(t);let h=0,m=0;for(let i=0;i+3<=u.length;i++){m++;if(A.includes(u.slice(i,i+3)))h++}return m&&h/m>.6};
for(const[p,n,t,ctx]of d.pdf){
 if(/^tea-|^tou-.*(d0|l0)(0[4-9]|1\d)/.test(p))continue;
 const cj=(t.match(/[一-鿿]/g)||[]).length;if(cj<4&&t.length<12)continue;
 let b;try{b=L.get(p).b}catch{continue}
 const pre=ns(ctx.split('【')[0]).slice(-7);if(pre.length<5)continue;
 for(const k of[n,n+1]){const q=b[k];if(!q)continue;
  const i=q.o.findIndex(o=>ns(o).endsWith(pre));
  const qe=ns(q.q).endsWith(pre);
  if(i>=0||qe){if(!ALL&&(q.fig||q.needfig||HEAD.test(t)||have(b,k,t)))break;c++;(by[p.split('-')[0]]=by[p.split('-')[0]]||[]).push(`${p}:${k} ${i>=0?'ABCD'[i]:'q'}${q.fig?'F':''}${q.exp?'':'無'} …${pre}【${t.slice(0,60)}】`);break}}}
console.log(c);for(const k in by)console.log('#',k,by[k].length+'\n'+by[k].join('\n'));
