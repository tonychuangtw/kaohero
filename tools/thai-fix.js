// 泰文卷：去掉聲調與空格後對齊，把題幹／選項／文章換成原卷正確文字。node tools/thai-fix.js <thai-extract 輸出> [-v] [--write]
// 列出 ✗ 的是對不上的（多半是填空把字蓋掉），用 tools/set-img2t.js 的「=題號|題幹」手動改
const L=require('./bank-lib.js'),R=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));const W=process.argv.includes('--write'),V=process.argv.includes('-v');
const MK=/[ัิ-ฺ็-๎�]/;
const PU={'“':'"','”':'"','‘':"'",'’':"'",'（':'(','）':')','：':':','，':',','？':'?','–':'-','－':'-'};
// 拆成 [{k:骨架字, t:原字+記號, gap:後面的空白}]
function tok(s){const r=[];for(const c of s){if(MK.test(c)&&r.length&&!r[r.length-1].gap){r[r.length-1].t+=c;continue}
 if(MK.test(c)){if(r.length)r[r.length-1].t+=c;continue}
 if(/[\s_＿␣¶]/.test(c)){if(r.length)r[r.length-1].gap+=c;else r.push({k:'',t:'',gap:c});continue}
 r.push({k:(PU[c]||c)==='ำ'?'า':(PU[c]||c),t:c,gap:''})}return r}

const S={fix:0,same:0,miss:0};
for(const y of Object.keys(R)){const p=y.includes('-')?y:`tou-${y}-1-d010`,{P}=L.get(p);const T=tok(R[y].join('\n')).filter(x=>x.k);const sk=T.map(x=>x.k);const str=sk.join('');
 // k 皆單一 UTF-16 字元才可直接用 indexOf
 if(str.length!==sk.length)console.log('長度不合',p);let cur=0;
 const al=(s,tag,from)=>{const a=tok(s);const k=a.map(x=>x.k).join('');if(!k)return null;let i=str.indexOf(k,from);if(i<0)i=str.indexOf(k);if(i<0){S.miss++;console.log('✗',p,tag,s);return null}
  let o='',j=i;for(const x of a){if(!x.k){o+=x.gap;continue}const t=T[j++];o+=t.t;
   const last=x===a[a.length-1];
   if(/[_＿]/.test(x.gap)){const nl=/\n/.test(x.gap);o+=(nl?x.gap.replace(/[ ]+/g,' '):x.gap.replace(/_+/g,'＿＿＿').replace(/＿+/g,' ＿＿＿ ').replace(/ {2,}/g,' '));}
   else if(last);else if(/\n/.test(x.gap)||/¶/.test(t.gap)&&!/[ABCD]$/.test(tag))o+='\n';else if(/[ ␣]/.test(t.gap)&&!/\n/.test(t.gap))o+=' ';
   else if(/\n/.test(t.gap)&&/ /.test(x.gap)&&!/[ก-๎]/.test(x.k+(a[a.indexOf(x)+1]||{k:''}).k))o+=' '}
  o=o.replace(/＿ ([.”"?,])/g,'＿$1').replace(/([“"]) ＿/g,'$1＿').replace(/(\n[ก-๎]+) ＿＿＿$/,'$1 : ＿＿＿').trim();return{o,end:j}};
 const ps={};
 for(const q of P.qs){const ap=(s,tag)=>{const r=al(s,tag,cur);if(!r)return s;cur=r.end;if(r.o!==s){S.fix++;if(V)console.log(p,tag,'\n  -',s,'\n  +',r.o)}else S.same++;return r.o};
  if(q.psg){if(!ps[q.psg])ps[q.psg]=ap(q.psg,q.n+'文');q.psg=ps[q.psg]}
  if(!q.needfig||q.q.length>0&&!/都在圖/.test(q.q))q.q=ap(q.q,q.n+'題');
  if(!q.needfig)q.o=q.o.map((o,i)=>ap(o,q.n+'ABCD'[i]))}}
console.log(S);L.save(W);
