// 預覽頁跑一遍（三種 Duo 尺寸，截圖存 argv[2]）：先在放預覽頁的目錄 python3 -m http.server 8977，再 node tools/answer-save/shot.js <截圖目錄>
const {chromium}=require('/home/tony/TelegramClaude/muming-clinic/node_modules/playwright-core');const S=process.argv[2]+'/';
const mk=n=>Array.from({length:n},(_,i)=>'ABCD'[i%4]).join('');
(async()=>{const b=await chromium.launch({executablePath:process.env.HOME+'/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'});
try{await Promise.all([[382,669],[594,368],[951,620]].map(async([w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},permissions:['clipboard-read','clipboard-write']});const p=await c.newPage();const er=[],L=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
const U='http://127.0.0.1:8977/',of=()=>p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),out=s=>p.textContent('#t-'+s+' + output');
await p.goto(U+'answer-preview.html');L.push('溢出前',await of(),'提醒在輸入框上方',await p.evaluate(()=>document.querySelector('.as-br').getBoundingClientRect().bottom<=document.querySelector('.sc textarea').getBoundingClientRect().top));
await p.fill('#t-ph1',mk(80));await p.fill('#t-ph2','abcda bc');await p.fill('#t-ph6',mk(52));
L.push(await out('ph1'),await out('ph2'),await out('ph6'));
await p.click('#ac');await p.waitForTimeout(200);L.push('複製:'+(await p.evaluate(()=>navigator.clipboard.readText())).slice(0,30));
await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:S+'b_'+w+'.png',fullPage:w==382});
await p.goto(U+'answer-preview-after.html');L.push('溢出後',await of(),await out('ph1'),await out('ph2'),'ph3空:'+(await out('ph3')),'ph6:'+(await out('ph6')));
await p.evaluate(()=>document.querySelector('#t-ph1').closest('.sc').previousElementSibling.scrollIntoView());await p.waitForTimeout(200);await p.screenshot({path:S+'a_'+w+'.png'});
await p.click('#ax');await p.reload();L.push('清除後:'+(await out('ph1'))+'|'+(await p.evaluate(()=>localStorage.length)));
console.log(w,L.join(' ｜ '),'ERR',er.join());await c.close()}))
/* 不能存的瀏覽器 */
const p=await b.newPage();await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('x')}})});await p.goto('http://127.0.0.1:8977/answer-preview.html');await p.fill('#t-ph1','ABC');console.log('禁存:',await p.textContent('#t-ph1 + output'));
}finally{await b.close()}})()
