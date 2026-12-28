// 用正式的 build-pages 產兩張預覽：假裝 116-1 考到 1/18；AFTER=1 借 115-2 的答案當「公布後」。OUT＝輸出目錄，由 build.sh 帶
const fs=require('fs'),M=require('module'),path=require('path'),S=process.env.OUT,after=process.env.AFTER;
const rf=fs.readFileSync;fs.readFileSync=function(f,...a){f=String(f);
 if(/answers\/watch\.json$/.test(f)){const w=JSON.parse(rf(f,'utf8'));w['pha-116-1'].last='2027-01-18';return JSON.stringify(w)}
 if(after&&/answers\/pha-116-1\.json$/.test(f))return rf(f.replace('116-1','115-2'),...a);return rf.call(fs,f,...a)};
const ol=M._load;M._load=function(r,p,m){if(r!=='./answer-pages.js')return ol(r,p,m);
 const f=path.resolve('tools/answer-pages.js'),x=new M(f,p);x.filename=f;x.paths=M._nodeModulePaths(path.dirname(f));x._compile(rf(S+'/answer-pages.js','utf8'),f);
 const fn=x.exports;return Object.assign(c=>{const L=fn(c),t=L.find(z=>z.id==='pha-116-1');fs.writeFileSync(S+'/'+(after?'after':'before')+'.html',[].concat(t.html()).join('\n'));if(t.ics)fs.writeFileSync(S+'/remind.ics',t.ics);process.exit(0)},fn)};
