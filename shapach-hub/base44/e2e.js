// end-to-end check of the hub on Base44-shaped data. usage: node e2e.js URL [outprefix]
const {chromium}=require('playwright');
const URL0=process.argv[2]||'http://localhost:8765/b44/test.html',OUT=process.argv[3]||'e2e';
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();const C=await b.newContext({viewport:{width:390,height:844}});
const p=await C.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const mact=async a=>{await p.waitForSelector('.menu [data-act="'+a+'"]');await p.evaluate(a=>document.querySelector('.menu [data-act="'+a+'"]').click(),a)};
const menuDo=async(row,a)=>{for(let k=0;k<8;k++){await p.evaluate(()=>document.querySelector('.menu')&&document.body.click());await p.waitForTimeout(250);
  await row.locator('[data-menu],[data-pmenu]').first().click();await p.waitForTimeout(500);
  if(await p.evaluate(a=>{const b=document.querySelector('.menu [data-act="'+a+'"]');if(b){b.click();return true}return false},a))return;}throw new Error('menu '+a)};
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
await menuDo(p.locator('#catlist .item',{hasText:'בדיקת קישור'}).last(),'edit');await p.fill('#lt','בדיקת קישור 2');await p.click('#lsave');await p.waitForTimeout(2000);
L=await log();if(!live)ok(L.some(x=>x[0]==='update'&&x[3]&&x[3].title==='בדיקת קישור 2'),'edit updates record');
// delete it
await await menuDo(p.locator('#catlist .item',{hasText:'בדיקת קישור 2'}),'del');await p.waitForTimeout(800);
L=await log();if(!live)ok(L.some(x=>x[0]==='delete'&&x[1]==='HubForm'),'delete removes record');
for(let k=0;k<5&&await p.locator('#catlist .item',{hasText:'בדיקת קישור'}).count();k++){await menuDo(p.locator('#catlist .item',{hasText:'בדיקת קישור'}).first(),'del');await p.waitForTimeout(1500)}
ok(!(await p.locator('#catlist .item',{hasText:'בדיקת קישור'}).count()),'test items gone from list');
if(!process.env.LIVE){// edit a digital form: change its title, then put it back
await await menuDo(p.locator('#catlist .item',{hasText:'ויתור סודיות'}).first(),'edit');await p.waitForSelector('#bt');
const t0=await p.inputValue('#bt');await p.fill('#bt',t0+' X');await p.click('#bsave');await p.waitForTimeout(2000);
L=await log();if(!live){const u=L.filter(x=>x[0]==='update'&&x[3]&&x[3].title===t0+' X').pop();ok(u&&u[3].hubQuestions.length>0&&u[3].questions.length>0,'builder save writes questions');}
await await menuDo(p.locator('#catlist .item',{hasText:t0+' X'}).first(),'edit');await p.waitForSelector('#bt');await p.fill('#bt',t0);await p.click('#bsave');await p.waitForTimeout(2000);
}
// people: add, then delete
await p.click('.back');await p.waitForTimeout(300);
const pc=await p.$('[data-go="people"]');if(pc){await pc.click();await p.waitForTimeout(400);
 await p.locator('[data-addperson]:visible').first().click();await mact('person');await p.fill('#pn','בדיקה בדיקה');await p.selectOption('#pp',{index:1});await p.fill('#pph','0500000000');await p.click('#psave');await p.waitForTimeout(2000);
 L=await log();if(!live)ok(L.some(x=>x[0]==='create'&&x[1]==='Professional'),'contact creates Professional');
 await p.screenshot({path:OUT+'-people.png'});
 await menuDo(p.locator('.person',{hasText:'בדיקה בדיקה'}),'del');await p.waitForTimeout(800);
 L=await log();if(!live)ok(L.some(x=>x[0]==='delete'&&x[1]==='Professional'),'contact delete');
}else ok(false,'people entry not found');
ok(errs.length===0,'no page errors '+errs.join(' | '));
// respondent link #f=<id>
const fid=await p.evaluate(()=>document.querySelector('[data-open]')?null:null);
const q=await C.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));
// legacy #fill link with an old-style payload
const payload={t:'ויתור סודיות',d:'',q:[{i:'a',y:'text',t:'שם',r:true,o:[]}]};
const code=Buffer.from(JSON.stringify(payload)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
await q.goto(URL0.split('?')[0].split('#')[0]+'#fill='+code);await q.waitForSelector('#fill',{timeout:30000});await q.waitForTimeout(500);
ok(!(await q.isVisible('.fillscr .back')),'legacy #fill link opens form without hub navigation');
await q.screenshot({path:OUT+'-legacy.png'});
const unknown={t:'טופס שלא קיים',d:'תיאור',q:[{i:'a',y:'dropdown',t:'בחירה',r:true,o:['א','ב']},{i:'b',y:'signature',t:'חתימה',r:false,o:[]}]};
const c2=Buffer.from(JSON.stringify(unknown)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
await q.goto('about:blank');await q.goto(URL0.split('?')[0].split('#')[0]+'#fill='+c2);await q.waitForSelector('#fill',{timeout:30000});
ok((await q.textContent('.paper h1')).includes('טופס שלא קיים'),'legacy link for a form no longer in the list still opens');
ok(e2.length===0,'no errors on respondent pages '+e2.join(' | '));
// desktop
const d=await C.newPage();await d.setViewportSize({width:1440,height:900});await d.goto(URL0.split('?')[0]);await d.waitForSelector('[data-cat]',{timeout:30000});await d.waitForTimeout(800);await d.screenshot({path:OUT+'-desk.png'});
await d.click('.side [data-cat]:has-text("טיפול"), [data-cat]:has-text("טיפול")');await d.waitForTimeout(700);await d.screenshot({path:OUT+'-desk-cat.png'});
await b.close();})();
