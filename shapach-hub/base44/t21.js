const {chromium}=require('playwright');const fs=require('fs');
const U=process.argv[2]||'http://localhost:8765/b44/test.html',O=process.argv[3]||'t21',LIVE=!!process.env.LIVE;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const C=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await C.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mact=async a=>{await p.waitForSelector('.menu [data-act="'+a+'"]');await p.evaluate(a=>document.querySelector('.menu [data-act="'+a+'"]').click(),a)};
await p.goto(U);await p.waitForSelector('[data-cat]',{timeout:40000});await p.click('[data-cat]:has-text("הבית להורות")');await p.waitForSelector('#catlist');
await p.click('[data-addmenu]');await mact('form');await p.waitForSelector('#bt');await p.fill('#bt','בדיקת 21');
// choice with detail
await p.click('#addq');await p.click('.tcard[data-k="c"]');await p.waitForSelector('.qc.on');await p.fill('.qc.on .ed-t','האם הילד מקבל טיפול?');
await p.fill('.qc.on [data-li="o"][data-j="0"]','כן');await p.fill('.qc.on [data-li="o"][data-j="1"]','לא');await p.click('.qc.on [data-tg="more"]');
// table with add rows+cols, named rows
await p.click('#addq');await p.click('.tcard[data-k="tbl"]');await p.waitForSelector('.qc.on .ed-t');await p.fill('.qc.on .ed-t','טיפולים');
await p.fill('.qc.on [data-li="cols"][data-j="0"]','סוג');await p.fill('.qc.on [data-li="cols"][data-j="1"]','תדירות');
await p.fill('.qc.on [data-li="rows"][data-j="0"]','השנה');await p.fill('.qc.on [data-li="rows"][data-j="1"]','שנה שעברה');await p.fill('.qc.on [data-li="rows"][data-j="2"]','לפני כן');
await p.click('.qc.on [data-tg="addRows"]');await p.click('.qc.on [data-tg="addCols"]');
await p.locator('.qc.on').screenshot({path:O+'-ed.png'});
await p.click('#bsave');await p.waitForTimeout(1500);
if(!LIVE){const L=await p.evaluate(()=>window.LOG||[]);const cr=L.filter(x=>x[0]==='create'&&x[2].title==='בדיקת 21').pop();const hq=cr&&cr[2].hubQuestions;ok(hq&&hq[0].more===true&&hq[1].addRows&&hq[1].addCols,'saved flags')}
await p.click('#catlist [data-open]:has-text("בדיקת 21")');await p.waitForSelector('#fill');
await p.screenshot({path:O+'-top.png'});
// QR
await p.click('[data-qr]');await p.waitForSelector('.qr-card svg');await p.waitForTimeout(400);await p.screenshot({path:O+'-qr.png'});
const url=await p.textContent('.qr-url');ok(url.includes('#f='),'qr url '+url);await p.click('#qrx');
// choice detail
await p.click('.pick:has-text("כן")');ok(await p.isVisible('.px[data-o="כן"]')&&!(await p.isVisible('.px[data-o="לא"]')),'detail shows for chosen only');
await p.fill('.px[data-o="כן"]','ריפוי בעיסוק פעם בשבוע במתנ״ס');await p.waitForTimeout(300);await p.locator('.q').first().screenshot({path:O+'-pick.png'});
await p.click('.pick:has-text("לא")');ok(!(await p.isVisible('.px[data-o="כן"]'))&&await p.isVisible('.px[data-o="לא"]'),'switches with choice');await p.click('.pick:has-text("כן")');
// table add
const q2=p.locator('.q').nth(1);await q2.locator('.tb-in').first().fill('קלינאות תקשורת');
await q2.locator('[data-tbadd="row"]').click();await p.waitForSelector('#nmv');await p.fill('#nmv','גן חובה');await p.click('#nmok');await p.waitForTimeout(300);
await q2.locator('[data-tbadd="col"]').click();await p.waitForSelector('#nmv');await p.fill('#nmv','מי טיפל');await p.press('#nmv','Enter');await p.waitForTimeout(300);
ok(await q2.locator('.tb-r').count()===4&&await q2.locator('.tb-in').count()===12,'row and column added');
await q2.locator('.tb-r').nth(3).locator('.tb-in').nth(2).fill('ד״ר כהן');
await q2.screenshot({path:O+'-tbl-m.png'});
for(const w of [320,390,1280]){await p.setViewportSize({width:w,height:900});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth),'no overflow '+w)}
await q2.screenshot({path:O+'-tbl-d.png'});await p.screenshot({path:O+'-top-d.png'});
if(!LIVE)await p.addScriptTag({path:'../node_modules/jspdf/dist/jspdf.umd.min.js'});
await p.click('.cta');await p.waitForSelector('#ddl',{timeout:20000});const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#ddl')]);await dl.saveAs(O+'.pdf');ok(true,'pdf');
ok(!errs.length,'errors '+errs.join('|'));await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
