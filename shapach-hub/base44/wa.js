const {chromium,devices}=require('playwright');const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const U=process.argv[2]||'http://localhost:8765/b44/test.html',LIVE=!!process.env.LIVE;
async function run(b,label,ctxOpts,shareMode){
  const ctx=await b.newContext({...ctxOpts,acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  if(shareMode)await p.addInitScript(m=>{window.__shared=0;navigator.canShare=()=>true;navigator.share=async()=>{window.__shared++;if(m==='fail'){const e=new Error('x');e.name='NotAllowedError';throw e}if(m==='cancel'){const e=new Error('x');e.name='AbortError';throw e}}},shareMode);
  const opened=[];ctx.on('request',r=>opened.push(r.url()));
  await p.goto(U);await p.waitForSelector('[data-cat]',{timeout:40000});await p.click('[data-cat]:has-text("כללי")');await p.waitForSelector('#catlist');await p.click('#catlist [data-open]:has-text("אישור להתערבות")');await p.waitForSelector('#fill');
  for(const i of await p.$$('#fill input:not([type]), #fill textarea'))await i.fill('בדיקה');for(const s of await p.$$('#fill select'))await s.selectOption({index:1});
  for(const c of await p.$$('#fill .sig')){await c.scrollIntoViewIfNeeded();const bb=await c.boundingBox();await p.mouse.move(bb.x+bb.width*.4,bb.y+bb.height*.45);await p.mouse.down();await p.mouse.move(bb.x+bb.width*.7,bb.y+bb.height*.6,{steps:6});await p.mouse.up()}
  if(!LIVE)await p.addScriptTag({path:'../node_modules/jspdf/dist/jspdf.umd.min.js'});
  await p.click('#fill .cta');await p.waitForSelector('#dshare',{timeout:25000});
  const dlP=p.waitForEvent('download',{timeout:5000}).then(()=>true,()=>false);await p.click('#dshare');const dl=await dlP;await p.waitForTimeout(1500);
  const steps=await p.$('.steps');const shared=await p.evaluate(()=>window.__shared||0);const sheet=await p.$('#dshare');
  if(steps)await p.locator('.sheet').screenshot({path:'wa-'+label+'.png'});
  return {dl,steps:!!steps,wa:opened.some(u=>/wa\.me|whatsapp/.test(u)),shared,sheetOpen:!!sheet,errs};
}
(async()=>{const b=await chromium.launch();
let r=await run(b,'desktop',{viewport:{width:1280,height:900}},'ok');ok(r.dl&&r.wa&&r.steps&&r.shared===0,'desktop: file saved, WhatsApp opened, steps shown, no share menu '+JSON.stringify(r));
r=await run(b,'phone-ok',devices['Pixel 7'],'ok');ok(r.shared===1&&!r.dl&&!r.sheetOpen,'phone: shares the file directly '+JSON.stringify(r));
r=await run(b,'phone-fail',devices['Pixel 7'],'fail');ok(r.shared===1&&r.dl&&r.wa&&r.steps,'phone, share fails: falls back with steps '+JSON.stringify(r));
r=await run(b,'phone-cancel',devices['Pixel 7'],'cancel');ok(r.shared===1&&!r.dl&&!r.steps&&r.sheetOpen,'phone, user cancels: stays quietly '+JSON.stringify(r));
r=await run(b,'iphone-noshare',devices['iPhone 13'],null);ok(r.dl&&r.wa&&r.steps,'phone without file sharing: fallback with steps '+JSON.stringify(r));
await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
