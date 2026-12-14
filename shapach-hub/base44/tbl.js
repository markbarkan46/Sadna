const {chromium}=require('playwright');const fs=require('fs');
const U=process.argv[2]||'http://localhost:8765/b44/test.html',O=process.argv[3]||'tb';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const C=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await C.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mact=async a=>{await p.waitForSelector('.menu [data-act="'+a+'"]');await p.evaluate(a=>document.querySelector('.menu [data-act="'+a+'"]').click(),a)};
await p.goto(U);await p.waitForSelector('[data-cat]');await p.click('[data-cat]:has-text("הבית להורות")');await p.waitForSelector('#catlist');
await p.click('[data-addmenu]');await mact('form');await p.waitForSelector('#bt');await p.fill('#bt','בדיקת טבלה');
const addT=async(t,cols,rows)=>{await p.click('#addq');await p.waitForSelector('.tcard[data-k="tbl"]');await p.screenshot({path:O+'-types.png'});await p.click('.tcard[data-k="tbl"]');await p.waitForSelector('.qc.on');
  await p.fill('.qc.on .ed-t',t);
  for(let i=0;i<cols.length;i++){if(i>=await p.$$eval('.qc.on [data-li="cols"]',e=>e.length))await p.click('.qc.on [data-addli="cols"]');await p.fill(`.qc.on [data-li="cols"][data-j="${i}"]`,cols[i])}
  for(let i=0;i<rows.length;i++){await p.fill(`.qc.on [data-li="rows"][data-j="${i}"]`,rows[i])}
};
await addT('מסגרות קודמות',['שם המסגרת','שנים','הערות'],[]);
await p.screenshot({path:O+'-editor.png',fullPage:true});
await addT('תפקוד לפי תחום',['חוזקות','קשיים'],['לימודי','חברתי','רגשי']);
await p.click('.qc.pv');await p.waitForTimeout(200);await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:O+'-outline.png',fullPage:true});
await p.click('#bsave');await p.waitForTimeout(1500);
const L=await p.evaluate(()=>window.LOG||[]);const cr=L.filter(x=>x[0]==='create'&&x[2].title==='בדיקת טבלה').pop();
const hq=cr&&cr[2].hubQuestions;ok(hq&&hq[0].k==='tbl'&&hq[0].cols.length===3&&hq[0].rows.length===3&&hq[0].rows.every(r=>r==='')&&hq[1].rows.join()==='לימודי,חברתי,רגשי','saved: '+JSON.stringify(hq&&hq.map(q=>[q.k,q.cols,q.rows])));
await p.click('#catlist [data-open]:has-text("בדיקת טבלה")');await p.waitForSelector('#fill');
const ins=p.locator('.tb-in');ok(await ins.count()===9+6,'cells: '+await ins.count());
await ins.nth(0).fill('גן חבצלת');await ins.nth(1).fill('2');await ins.nth(2).fill('הסתגלות טובה מאוד, ילד שמח שמשתלב היטב בקבוצה ובמשחק חופשי');
await p.locator('.q').nth(1).locator('.tb-in').nth(0).fill('קורא שוטף');await p.locator('.q').nth(1).locator('.tb-in').nth(3).fill('מתקשה ביצירת קשר');
const sw=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(sw===0,'no overflow 390');
await p.locator('.q').first().screenshot({path:O+'-fill-m.png'});await p.locator('.q').nth(1).screenshot({path:O+'-fill-m2.png'});
for(const w of [320,768,1280]){await p.setViewportSize({width:w,height:900});await p.waitForTimeout(300);const s=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok(s===0,'no overflow '+w);if(w>=768)await p.locator('#fill').screenshot({path:O+'-fill-'+w+'.png'})}
const prog=await p.evaluate(()=>document.getElementById('prog').style.width);ok(prog==='100%','progress '+prog);
await p.addScriptTag({path:'../node_modules/jspdf/dist/jspdf.umd.min.js'});await p.evaluate(()=>{const J=window.jspdf.jsPDF,o=J.prototype.output;J.prototype.output=function(...r){window.__last=this;return o.apply(this,r)}});const pdfs=[];
await p.click('.cta');await p.waitForTimeout(6000);try{const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.click('#ddl')]);await dl.saveAs(O+'.pdf');pdfs.push(1)}catch(e){console.log(e.message)}await p.screenshot({path:O+'-send.png'});
if(pdfs.length){ok(true,'pdf written')}else ok(false,'no pdf captured');
ok(!errs.length,'errors '+errs.join('|'));await b.close()})();
