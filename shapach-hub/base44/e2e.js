// end-to-end check of the hub on Base44-shaped data. usage: node e2e.js URL [outprefix]
const {chromium}=require('playwright');
const URL0=process.argv[2]||'http://localhost:8765/b44/test.html',OUT=process.argv[3]||'e2e';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mact=async a=>{await p.waitForSelector('.menu [data-act="'+a+'"]');await p.evaluate(a=>document.querySelector('.menu [data-act="'+a+'"]').click(),a)};
const log=()=>p.evaluate(()=>window.LOG||[]);
await p.goto(URL0);await p.waitForSelector('[data-cat]',{timeout:30000});await p.waitForTimeout(800);
await p.screenshot({path:OUT+'-home.png'});
const cats=await p.$$eval('.home [data-cat], [data-cat]',e=>[...new Set(e.map(x=>x.dataset.cat))].length);ok(cats>=7,'home shows categories: '+cats);
const brand=await p.textContent('.brand');ok(/שפ״ח שדרות.*מרחב דיגיטלי/.test(brand.replace(/\s+/g,' ')),'brand order');
// open category "הבית להורות"
await p.click('[data-cat]:has-text("הבית להורות")');await p.waitForSelector('#catlist');await p.waitForTimeout(400);
await p.screenshot({path:OUT+'-cat.png'});
const items=await p.$$eval('#catlist [data-open]',e=>e.map(x=>x.textContent.trim()));ok(items.some(t=>t.includes('ויתור סודיות')),'category lists live forms ('+items.length+')');
// open the digital form
await p.click('#catlist [data-open]:has-text("ויתור סודיות")');await p.waitForSelector('#fill');await p.waitForTimeout(400);
await p.screenshot({path:OUT+'-fill.png'});ok(await p.isVisible('.paper h1'),'form opens to fill');
const n0=(await log()).length;
// back, add a link
await p.click('.back');await p.waitForSelector('#catlist');
await p.click('[data-addmenu]');await mact('link');await p.fill('#lt','בדיקת קישור');await p.fill('#lu','example.com/x');await p.click('#lsave');await p.waitForTimeout(2000);
let L=await log();const cr=L.find(x=>x[0]==='create'&&x[1]==='HubForm'&&x[2].title==='בדיקת קישור');
const live=!(await p.evaluate(()=>!!window.LOG));
if(!live){ok(cr&&cr[2].link==='https://example.com/x'&&cr[2].categoryId,'new link creates HubForm record');}
// rename it
const newItem=p.locator('#catlist .item',{hasText:'בדיקת קישור'});await newItem.locator('[data-menu]').click();await mact('edit');await p.fill('#lt','בדיקת קישור 2');await p.click('#lsave');await p.waitForTimeout(2000);
L=await log();if(!live)ok(L.some(x=>x[0]==='update'&&x[3]&&x[3].title==='בדיקת קישור 2'),'edit updates record');
// delete it
await p.locator('#catlist .item',{hasText:'בדיקת קישור 2'}).locator('[data-menu]').click();await mact('del');await p.waitForTimeout(800);
L=await log();if(!live)ok(L.some(x=>x[0]==='delete'&&x[1]==='HubForm'),'delete removes record');
ok(!(await p.isVisible('#catlist .item:has-text("בדיקת קישור")')),'item gone from list');
// edit a digital form: change its title, then put it back
await p.locator('#catlist .item',{hasText:'ויתור סודיות'}).first().locator('[data-menu]').click();await mact('edit');await p.waitForSelector('#bt');
const t0=await p.inputValue('#bt');await p.fill('#bt',t0+' X');await p.click('#bsave');await p.waitForTimeout(2000);
L=await log();if(!live){const u=L.filter(x=>x[0]==='update'&&x[3]&&x[3].title===t0+' X').pop();ok(u&&u[3].hubQuestions.length>0&&u[3].questions.length>0,'builder save writes questions');}
await p.locator('#catlist .item',{hasText:t0+' X'}).first().locator('[data-menu]').click();await mact('edit');await p.waitForSelector('#bt');await p.fill('#bt',t0);await p.click('#bsave');await p.waitForTimeout(2000);
// people: add, then delete
await p.click('.back');await p.waitForTimeout(300);
const pc=await p.$('[data-go="people"]');if(pc){await pc.click();await p.waitForTimeout(400);
 await p.click('[data-addperson]');await p.fill('#pn','בדיקה בדיקה');await p.selectOption('#pp',{index:1});await p.fill('#pph','0500000000');await p.click('#psave');await p.waitForTimeout(2000);
 L=await log();if(!live)ok(L.some(x=>x[0]==='create'&&x[1]==='Professional'),'contact creates Professional');
 await p.screenshot({path:OUT+'-people.png'});
 await p.locator('.person',{hasText:'בדיקה בדיקה'}).locator('[data-pmenu]').click();await mact('del');await p.waitForTimeout(800);
 L=await log();if(!live)ok(L.some(x=>x[0]==='delete'&&x[1]==='Professional'),'contact delete');
}else ok(false,'people entry not found');
ok(errs.length===0,'no page errors '+errs.join(' | '));
// respondent link #f=<id>
const fid=await p.evaluate(()=>document.querySelector('[data-open]')?null:null);
await p.close();
const ctx=await b.newContext({viewport:{width:390,height:844}});const q=await ctx.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));
// legacy #fill link with an old-style payload
const payload={t:'ויתור סודיות',d:'',q:[{i:'a',y:'text',t:'שם',r:true,o:[]}]};
const code=Buffer.from(JSON.stringify(payload)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
await q.goto(URL0.split('#')[0]+'#fill='+code);await q.waitForSelector('#fill',{timeout:30000});await q.waitForTimeout(500);
ok(!(await q.isVisible('.fillscr .back')),'legacy #fill link opens form without hub navigation');
await q.screenshot({path:OUT+'-legacy.png'});
const unknown={t:'טופס שלא קיים',d:'תיאור',q:[{i:'a',y:'dropdown',t:'בחירה',r:true,o:['א','ב']},{i:'b',y:'signature',t:'חתימה',r:false,o:[]}]};
const c2=Buffer.from(JSON.stringify(unknown)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
await q.goto('about:blank');await q.goto(URL0.split('#')[0]+'#fill='+c2);await q.waitForSelector('#fill',{timeout:30000});
ok((await q.textContent('.paper h1')).includes('טופס שלא קיים'),'legacy link for a form no longer in the list still opens');
ok(e2.length===0,'no errors on respondent pages '+e2.join(' | '));
// desktop
const d=await b.newPage({viewport:{width:1440,height:900}});await d.goto(URL0);await d.waitForSelector('[data-cat]',{timeout:30000});await d.waitForTimeout(800);await d.screenshot({path:OUT+'-desk.png'});
await d.click('.side [data-cat]:has-text("טיפול"), [data-cat]:has-text("טיפול")');await d.waitForTimeout(700);await d.screenshot({path:OUT+'-desk-cat.png'});
await b.close();})();
