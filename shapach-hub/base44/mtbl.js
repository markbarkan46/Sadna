const {chromium}=require('playwright');const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const U=process.argv[2]||'http://localhost:8765/b44/test.html',O=process.argv[3]||'mt',LIVE=!!process.env.LIVE;
(async()=>{const b=await chromium.launch();const C=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await C.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mact=async a=>{await p.waitForSelector('.menu [data-act="'+a+'"]');await p.evaluate(a=>document.querySelector('.menu [data-act="'+a+'"]').click(),a)};
await p.goto(U);await p.waitForSelector('[data-cat]',{timeout:40000});await p.click('[data-cat]:has-text("הבית להורות")');await p.waitForSelector('#catlist');
await p.click('[data-addmenu]');await mact('form');await p.waitForSelector('#bt');await p.fill('#bt','בדיקת ילדים');
const addT=async(t,cols,rows,req)=>{await p.click('#addq');await p.click('.tcard[data-k="tbl"]');await p.waitForSelector('.qc.on .ed-t');await p.fill('.qc.on .ed-t',t);
  for(let i=0;i<cols.length;i++){if(i>=await p.$$eval('.qc.on [data-li="cols"]',e=>e.length))await p.click('.qc.on [data-addli="cols"]');await p.fill(`.qc.on [data-li="cols"][data-j="${i}"]`,cols[i])}
  for(let i=0;i<rows;i++){if(i>=await p.$$eval('.qc.on [data-li="rows"]',e=>e.length))await p.click('.qc.on [data-addli="rows"]')}
  if(req)await p.click('.qc.on [data-tg="r"]')};
await addT('פרטי הילדים',['שם','גיל','מסגרת'],4,true);
await addT('טבלה רחבה',['שם','גיל','מסגרת','כיתה','מחנכת','הערות'],2,false);
await p.click('#bsave');await p.waitForTimeout(1500);
await p.click('#catlist [data-open]:has-text("בדיקת ילדים")');await p.waitForSelector('#fill');
const q1=p.locator('.q').first();const ins=q1.locator('.tb-in');
await ins.nth(0).fill('נועה');await ins.nth(1).fill('7');await ins.nth(2).fill('בית ספר יסודי רמז');await ins.nth(3).fill('איתי');await ins.nth(4).fill('4');
await q1.screenshot({path:O+'-m1.png'});await p.locator('.q').nth(1).screenshot({path:O+'-m2.png'});
const g=await q1.evaluate(e=>getComputedStyle(e.querySelector('.tb-r')).display);ok(g==='table-row','mobile shows a real table');
for(const w of [320,390,1280]){await p.setViewportSize({width:w,height:900});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth),'no page overflow '+w)}
await p.setViewportSize({width:390,height:844});
if(!LIVE)await p.addScriptTag({path:'../node_modules/jspdf/dist/jspdf.umd.min.js'});
await p.click('.cta');const sent=await p.waitForSelector('#ddl',{timeout:20000}).then(()=>true,()=>false);ok(sent,'required table with 2 of 4 rows sends');
if(sent){const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#ddl')]);await dl.saveAs(O+'.pdf')}
ok(!errs.length,'errors '+errs);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
