const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const URL0=process.argv[2];
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
for(const w of [390,1280]){const p=await b.newPage({viewport:{width:w,height:844},deviceScaleFactor:w<500?2:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const L=()=>p.evaluate(()=>(window.LOG||[]).filter(x=>x[1]==='Profession'||x[1]==='Professional').map(x=>[x[0],x[1],x[0]==='update'?x[3].name||x[3].profession:x[2]&&x[2].name]));
await p.goto(URL0);await p.waitForSelector('[data-cat]',{timeout:30000});await p.click('[data-go="people"]');await p.waitForTimeout(400);
const openCM=async()=>{await p.locator('[data-addperson]:visible').first().click();await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('.menu [data-act="prof"]').click());await p.waitForSelector('.cm-list');await p.waitForTimeout(300)};
// add a contact in an existing category first
await p.locator('[data-addperson]:visible').first().click();await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('.menu [data-act="person"]').click());
await p.waitForSelector('#pp');await p.selectOption('#pp',{index:1});const cat=await p.$eval('#pp',s=>s.value);await p.fill('#pn','בדיקה');await p.fill('#pph','050');await p.click('#psave');await p.waitForTimeout(800);
await openCM();await p.screenshot({path:`cm_list_${w}.png`});
const n0=await p.$$eval('.cm-row',e=>e.length);
await p.fill('#prn','עובדות סוציאליות');await p.click('#prsave');await p.waitForTimeout(400);ok(await p.$$eval('.cm-row',e=>e.length)===n0+1,'add');
// rename the contact's category
const idx=await p.$$eval('.cm-n',(e,c)=>e.findIndex(x=>x.textContent===c),cat);await p.click(`[data-ren="${idx}"]`);await p.waitForSelector('.cm-in');await p.screenshot({path:`cm_edit_${w}.png`});
await p.fill('.cm-in',cat+' חדש');await p.keyboard.press('Enter');await p.waitForTimeout(500);
ok((await p.$$eval('.cm-n',e=>e.map(x=>x.textContent))).includes(cat+' חדש'),'rename');
await p.click('.scrim',{position:{x:10,y:10}});await p.waitForTimeout(400);
ok((await p.textContent('.list, main, #app')).includes(cat+' חדש'),'contact shows renamed category');
// delete it, then undo
await openCM();const idx2=await p.$$eval('.cm-n',(e,c)=>e.findIndex(x=>x.textContent===c),cat+' חדש');await p.click(`[data-del="${idx2}"]`);await p.waitForTimeout(400);
ok(!(await p.$$eval('.cm-n',e=>e.map(x=>x.textContent))).includes(cat+' חדש'),'delete');ok((await p.textContent('#toast')).includes('ללא קטגוריה'),'toast tells contacts stay: '+(await p.textContent('#toast')).slice(0,60));
await p.screenshot({path:`cm_del_${w}.png`});
await p.click('#toast button');await p.waitForTimeout(500);ok((await p.$$eval('.cm-n',e=>e.map(x=>x.textContent))).includes(cat+' חדש'),'undo restores');
console.log(w,JSON.stringify(await L()));ok(errs.length===0,'no errors '+errs);await p.close()}
await b.close()})();
