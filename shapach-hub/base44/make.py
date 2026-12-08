import re
D='/tmp/claude-0/-home-user/8e4742e3-baba-5934-ae04-2292828389df/scratchpad/'
def R(s,o,n,c=1):
    assert s.count(o)==c,(o[:80],s.count(o));return s.replace(o,n)
head=open(D+'p_head.html').read()
css=head[head.index('<style>')+7:head.index('</style>')]
art=open(D+'p_art.js').read()
data=open(D+'p_data.js').read()
app=open(D+'p_app.js').read()
app=app[:app.rindex('</script>')]

# ---- data: looks come from the draft, content from Base44 ----
data=R(data,'const CATS=[','const CAT_LOOK=[')
data=R(data,"const PROFS=[","const PROF_LOOK=[")
data=R(data,"const PKEY='shapach.people.v1';\nconst PEOPLE=(()=>{try{return JSON.parse(localStorage.getItem(PKEY))||[]}catch(e){return[]}})();",
"""const CATS=API.cats.map((r,i)=>{const L=CAT_LOOK.find(c=>c.name===r.name);const B=L||CAT_LOOK[i%CAT_LOOK.length];return{...B,id:r.id,name:r.name||'',about:L?B.about:''}});
const PROFS=API.profs.length?API.profs.map((r,i)=>[r.name||'',(PROF_LOOK.find(x=>x[0]===r.name)||PROF_LOOK[i%PROF_LOOK.length])[1],r.id]):PROF_LOOK;
const PEOPLE=API.people.map(r=>({id:r.id,n:r.name||'',p:r.profession||'',ph:r.phone||'',notes:r.notes||''}));""")

# ---- store: build FORMS from HubForm records, persist every change back ----
a=app.index('let FORMS=(()=>{');b=app.index("const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(FORMS))}catch(e){}};")
b2=b+len("const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(FORMS))}catch(e){}};")
app=app[:a]+r"""/* ---- Base44: HubForm records <-> hub items ---- */
const ENT=API.entities;
const K_OF={text:'t',choice:'c',dropdown:'d',signature:'s'},LEG={t:'text',c:'choice',d:'dropdown',s:'signature'};
function legacyQ(q,i){const k=K_OF[q.type]||'t',x={id:q.id||('q'+i),k,t:q.title||'',r:!!q.required};
  if(k==='t')x.long=x.t.length>44;if(k==='c'||k==='d')x.o=q.options||[];if(k==='c')x.multi=!!q.multiple;return x}
function fromRec(r){
  if(r.isDivider)return{id:r.id,d:r.title||''};
  const hq=Array.isArray(r.hubQuestions)&&r.hubQuestions.length?r.hubQuestions:null,lq=Array.isArray(r.questions)&&r.questions.length?r.questions:null;
  if(hq||lq){const f={id:r.id,t:r.title||'',desc:textToHtml(r.description||''),qs:hq?clone(hq):lq.map(legacyQ)};if(r.shortLink)f.short=r.shortLink;return f}
  return{id:r.id,t:r.title||'',u:r.link||''};
}
function toRec(f,cat,i){
  const b={title:'',categoryId:cat,order:i,isDivider:false,link:'',description:'',shortLink:'',questions:[],hubQuestions:[]};
  if(f.d!=null)return{...b,title:f.d,isDivider:true};
  if(f.qs)return{...b,title:f.t||'',description:f.desc||'',shortLink:f.short||'',hubQuestions:f.qs,
    questions:f.qs.filter(q=>q.k!=='sec').map(q=>({id:q.id,type:LEG[q.k]||(q.k==='scale'?'dropdown':'text'),title:q.t||'',required:!!q.r,multiple:!!q.multi,options:q.o||[]}))};
  return{...b,title:f.t||'',link:f.u||''};
}
let FORMS=(()=>{const o={};CATS.forEach(c=>o[c.id]=[]);
  [...API.forms].sort((x,y)=>(x.order??0)-(y.order??0)).forEach(r=>{(o[r.categoryId]||o[CATS[0].id]).push(fromRec(r))});return o})();
const snapshot=()=>CATS.flatMap(c=>FORMS[c.id].map((f,i)=>[f,toRec(f,c.id,i)]));
/* f.id stays stable on screen; f.rid is the HubForm record id (same as f.id for loaded records) */
FORMS&&CATS.forEach(c=>FORMS[c.id].forEach(f=>f.rid=f.id));
const known=new Map(snapshot().map(([f,r])=>[f.id,JSON.stringify(r)]));
let chain=Promise.resolve();
const failed=e=>{console.error(e);toast('השמירה נכשלה. בדקו את החיבור ונסו שוב')};
const RIDS=new Map(CATS.flatMap(c=>FORMS[c.id].map(f=>[f.id,f.rid])));
async function syncForms(){
  const cur=snapshot(),seen=new Set(),jobs=[];
  for(const [f,r] of cur){const j=JSON.stringify(r);
    if(known.has(f.id)&&f.rid&&RIDS.get(f.id)===f.rid){seen.add(f.id);if(known.get(f.id)!==j){const k=f.id;jobs.push(ENT.HubForm.update(f.rid,r).then(()=>known.set(k,j)))}}
    else{const rec=await ENT.HubForm.create(r);f.rid=rec.id;RIDS.set(f.id,rec.id);known.set(f.id,j);seen.add(f.id)}}
  for(const k of [...known.keys()])if(!seen.has(k)){known.delete(k);const rid=RIDS.get(k);RIDS.delete(k);if(rid)jobs.push(ENT.HubForm.delete(rid).catch(()=>{}))}
  await Promise.all(jobs);
}
const save=()=>{chain=chain.then(syncForms).catch(failed)};
const pRec=p=>({name:p.n||'',profession:p.p||'',phone:p.ph||'',notes:p.notes||''});
const pKnown=new Map(PEOPLE.map(p=>[p.id,JSON.stringify(pRec(p))]));
async function syncPeople(){
  const seen=new Set(),jobs=[];
  for(const p of PEOPLE){const r=pRec(p),j=JSON.stringify(r);
    if(p.id&&pKnown.has(p.id)){seen.add(p.id);if(pKnown.get(p.id)!==j){const id=p.id;jobs.push(ENT.Professional.update(id,r).then(()=>pKnown.set(id,j)))}}
    else{const rec=await ENT.Professional.create(r);p.id=rec.id;pKnown.set(rec.id,j);seen.add(rec.id)}}
  for(const id of [...pKnown.keys()])if(!seen.has(id)){pKnown.delete(id);jobs.push(ENT.Professional.delete(id).catch(()=>{}))}
  await Promise.all(jobs);
}
/* links sent before the redesign carry the whole form: #fill=<base64url json> */
let SHARED=null;
function legacyFill(code){
  try{const b=code.replace(/-/g,'+').replace(/_/g,'/'),p=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b),c=>c.charCodeAt(0))));
    for(const c of CATS){const f=FORMS[c.id].find(x=>x.qs&&x.t===p.t);if(f)return f.id}
    SHARED={id:'shared',t:p.t||'',desc:textToHtml(p.d||''),qs:(p.q||[]).map((q,i)=>legacyQ({id:q.i,type:q.y,title:q.t,required:q.r,options:q.o},i))};return 'shared';
  }catch(e){return null}
}
function linkTarget(){
  const h=location.hash;let m=/^#f=(.+)$/.exec(h);if(m)return decodeURIComponent(m[1]);
  m=/^#fill=(.+)$/.exec(h);return m?legacyFill(m[1]):null;
}"""+app[b2:]
app=R(app,"const KEY='shapach.forms.v2',OLDKEY='shapach.forms.v1';\n","")
app=R(app,"const shareUrl=f=>f.qs?(f.short||`${base()}#f=${f.id}`):f.u;","const shareUrl=f=>f.qs?(f.short||`${base()}#f=${f.rid||f.id}`):f.u;")
app=R(app,"function locate(id){for","function locate(id){if(SHARED&&id===SHARED.id)return{cat:CATS[0].id,i:-1,f:SHARED};for")
app=R(app,"const base=()=>location.href.split('#')[0];",
 "const base=()=>{const h=location.hostname;return /^preview|^localhost|^127\\.|sandbox|base44\\.com$/.test(h)?'https://shapach.base44.app/':location.origin+location.pathname};")
app=R(app,"const savePeople=()=>{PEOPLE.sort((x,y)=>x.n.localeCompare(y.n,'he'));try{localStorage.setItem(PKEY,JSON.stringify(PEOPLE))}catch(e){}};",
 "const savePeople=()=>{PEOPLE.sort((x,y)=>x.n.localeCompare(y.n,'he'));chain=chain.then(syncPeople).catch(failed)};")
# a respondent who arrives by link sees only the form
app=R(app,'<header class="top"><button class="back" data-cat="${c.id}">${IC.back}${c.name}</button><div class="top-acts">',
 '<header class="top">${st.shared?\'\':`<button class="back" data-cat="${c.id}">${IC.back}${c.name}</button>`}<div class="top-acts"${st.shared?\' hidden\':\'\'}>')
app=R(app,"addEventListener('hashchange',()=>{const m=/^#f=(.+)$/.exec(location.hash);const L=m&&locate(decodeURIComponent(m[1]));if(L&&L.f.qs)go('fill',{id:L.f.id})});",
 "addEventListener('hashchange',()=>{const id=linkTarget();const L=id&&locate(id);if(L&&L.f.qs){st.shared=true;go('fill',{id:L.f.id})}});")
app=R(app,"  const m=/^#f=(.+)$/.exec(location.hash);const L=m&&locate(decodeURIComponent(m[1]));\n  if(L&&L.f.qs){st.view='fill';st.id=L.f.id}",
 "  const id=linkTarget();const L=id&&locate(id);\n  if(L&&L.f.qs){st.view='fill';st.id=L.f.id;st.shared=true}")
app=R(app,"let onProf=()=>{};",r"""/* categories live in the Profession entity; PROFS items carry the record id at [2] */
let onProf=(kind,it)=>{chain=chain.then(async()=>{
  if(kind==='add'){const r=await ENT.Profession.create({name:it[0],order:PROFS.indexOf(it)});it[2]=r.id}
  else if(kind==='ren'){if(it[2])await ENT.Profession.update(it[2],{name:it[0]});else{const r=await ENT.Profession.create({name:it[0],order:PROFS.indexOf(it)});it[2]=r.id}}
  else if(kind==='del'&&it[2])await ENT.Profession.delete(it[2]);
}).catch(failed)};""")
assert 'localStorage.setItem(KEY' not in app and 'PKEY' not in app
js="/* שפ״ח שדרות · מרחב דיגיטלי — the hub UI, fed by Base44 entities (FormCategory, HubForm, Profession, Professional) */\n/* eslint-disable */\nexport function startHub(API){\n"+art+"\n"+data+"\n"+app+"\n}\n"
open(D+'b44/hub.js','w').write(js);open(D+'b44/hub.css','w').write(css.strip()+'\n')
print(len(js),len(css))
