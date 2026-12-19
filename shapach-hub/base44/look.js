const {chromium,devices}=require('playwright');const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const U=process.argv[2]||'http://localhost:8765/b44/test.html',O=process.argv[3]||'lk';
(async()=>{const b=await chromium.launch();const C=await b.newContext({...devices['iPhone 13'],acceptDownloads:true});const p=await C.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mact=async a=>{await p.waitForSelector('.menu [data-act="'+a+'"]');await p.evaluate(a=>document.querySelector('.menu [data-act="'+a+'"]').click(),a)};
await p.goto(U);await p.waitForSelector('[data-cat]',{timeout:40000});await p.click('[data-cat]:has-text("הבית להורות")');await p.waitForSelector('#catlist');
await p.click('[data-addmenu]');await mact('form');await p.waitForSelector('#bt');await p.fill('#bt','בדיקת מראה');
await p.click('#addq');await p.click('.tcard[data-k="c"]');await p.waitForSelector('.qc.on');await p.fill('.qc.on .ed-t','האם אתם מוכרים ב:');
const opts=['רווחה','ביטוח לאומי','משרד הביטחון','לא'];for(let i=0;i<opts.length;i++){if(i>=await p.$$eval('.qc.on [data-li="o"]',e=>e.length))await p.click('.qc.on [data-addli="o"]');await p.fill(`.qc.on [data-li="o"][data-j="${i}"]`,opts[i])}
await p.click('.qc.on [data-tg="multi"]');await p.click('.qc.on [data-tg="more"]');
await p.click('#addq');await p.click('.tcard[data-k="tbl"]');await p.waitForSelector('.qc.on .ed-t');await p.fill('.qc.on .ed-t','ילדי המשפחה לפי סדר לידה (כולל הילד המופנה)');
const cols=['שם','גיל','מגדר','מסגרת חינוכית','קשיים רגשיים/ התפתחותיים או מחלה פיזית'];for(let i=0;i<cols.length;i++){if(i>=await p.$$eval('.qc.on [data-li="cols"]',e=>e.length))await p.click('.qc.on [data-addli="cols"]');await p.fill(`.qc.on [data-li="cols"][data-j="${i}"]`,cols[i])}
await p.click('.qc.on [data-addli="rows"]');await p.click('.qc.on [data-tg="addRows"]');await p.click('.qc.on [data-tg="r"]');
await p.click('#addq');await p.click('.tcard[data-k="tbl"]');await p.waitForSelector('.qc.on .ed-t');await p.fill('.qc.on .ed-t','פרטים לגבי ההורים');
const c2=['שם','כתובת','טלפון','עיסוק'];for(let i=0;i<c2.length;i++){if(i>=await p.$$eval('.qc.on [data-li="cols"]',e=>e.length))await p.click('.qc.on [data-addli="cols"]');await p.fill(`.qc.on [data-li="cols"][data-j="${i}"]`,c2[i])}
await p.fill('.qc.on [data-li="rows"][data-j="0"]','אם');await p.fill('.qc.on [data-li="rows"][data-j="1"]','אב');await p.click('.qc.on [data-rm="rows"][data-j="2"]');
await p.click('#bsave');await p.waitForTimeout(1500);
await p.click('#catlist [data-open]:has-text("בדיקת מראה")');await p.waitForSelector('#fill');await p.waitForTimeout(500);
const Q=i=>p.locator('#fill .q').nth(i);
await Q(0).locator('.pick:has-text("ביטוח לאומי")').click();await Q(0).locator('.pick:has-text("רווחה")').click();await p.waitForTimeout(400);
await Q(0).locator('.px').nth(1).fill('קצבת נכות לילד מאז גיל 4, מתחדשת כל שנתיים בוועדה');await p.waitForTimeout(300);
await Q(0).screenshot({path:O+'-choice.png'});
const t=Q(1);await t.locator('.tb-in').nth(0).fill('נועה');await t.locator('.tb-in').nth(1).fill('9');await t.locator('.tb-in').nth(3).fill('יסודי רמז, כיתה ג');
await t.scrollIntoViewIfNeeded();await t.screenshot({path:O+'-tbl.png'});
const geo=await t.evaluate(e=>{const rows=[...e.querySelectorAll('tbody tr')].map(r=>Math.round(r.getBoundingClientRect().height));const ths=[...e.querySelectorAll('thead th')].map(h=>({t:h.textContent,w:Math.round(h.getBoundingClientRect().width),clip:h.scrollWidth>h.clientWidth+1}));return{rows,ths,over:e.classList.contains('tbover')}});
console.log(JSON.stringify(geo));ok(geo.rows.slice(1).every(h=>h<60),'empty rows stay compact');ok(geo.ths.every(x=>!x.clip),'no clipped headers');
await t.locator('.tbs').evaluate(s=>s.scrollTo({left:-s.scrollWidth}));await p.waitForTimeout(400);await t.screenshot({path:O+'-tbl-end.png'});
await Q(2).screenshot({path:O+'-tbl2.png'});
for(const w of [320,390]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth),'no page overflow '+w)}
await p.setViewportSize({width:1280,height:900});await p.waitForTimeout(400);await Q(1).screenshot({path:O+'-tbl-d.png'});await Q(0).screenshot({path:O+'-choice-d.png'});
ok(!errs.length,'errors '+errs);await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
