/* שפ״ח שדרות · מרחב דיגיטלי — the hub UI, fed by Base44 entities (FormCategory, HubForm, Profession, Professional) */
/* eslint-disable */
export function startHub(API){
/* ---- palette: pastel ground, blob tone, line tone ---- */
const PAL={
  sky:  {bg:'#DCE8F3',s1:'#86B0D6',s2:'#3F6E9E'},
  sage: {bg:'#DFEADB',s1:'#9CC096',s2:'#4F7F57'},
  clay: {bg:'#F4E0D5',s1:'#E8A584',s2:'#B35E3E'},
  lilac:{bg:'#E7E0F1',s1:'#AE9CD0',s2:'#6A5698'},
  sand: {bg:'#F3E9CF',s1:'#E2C171',s2:'#9C7726'},
  teal: {bg:'#D6ECE8',s1:'#7DBFB2',s2:'#2E7A6D'},
  rose: {bg:'#F3DFE3',s1:'#DE97A4',s2:'#A2505F'},
  peri: {bg:'#E1E5F7',s1:'#97A3E2',s2:'#4555A8'},
  night:{bg:'#1F2A3C',s1:'#F2B880',s2:'#8FB3D9'}
};
const vars=p=>{const o=PAL[p];return `--bg:${o.bg};--s1:${o.s1};--s2:${o.s2}`};

/* ---- line drawings: each stroke is drawn in turn, like a pen ---- */
const L=(...ds)=>ds.map((d,j)=>`<path class="ln" pathLength="1" style="--j:${j}" d="${d}"/>`).join('');
const FACE='M14 16 C25 17 34 22 36 31 C37 35 37 37 39 39 L45 47 L39 49 C41 52 40 54 38 55 C40 57 39 60 37 61 C38 65 35 68 29 69 L27 88';
const FACE_R='M86 16 C75 17 66 22 64 31 C63 35 63 37 61 39 L55 47 L61 49 C59 52 60 54 62 55 C60 57 61 60 63 61 C62 65 65 68 71 69 L73 88';

/* composed drawings: strokes keep one running order (--j) across moving groups.
   a group is {c:class, o:'x y' pivot, s:'extra style', d:[...]}, a {glow} is a soft filled shape that is not drawn */
function D(spec){let j=0;const run=xs=>xs.map(x=>typeof x==='string'?`<path class="ln" pathLength="1" style="--j:${j++}" d="${x}"/>`
  :x.raw?x.raw
  :x.glow?`<g class="glowwrap" style="${x.s||''}"><path class="glow ${x.c||''}" d="${x.glow}"/></g>`
  :`<g class="${x.c}" style="--ox:${x.o.split(' ')[0]}px;--oy:${x.o.split(' ')[1]}px;${x.s||''}" ${x.attr||''}>${run(x.d)}</g>`).join('');return run(spec)}
const STAR=(cx,cy,R,r)=>'M'+Array.from({length:10},(_,k)=>{const a=(-90+k*36)*Math.PI/180,q=k%2?r:R;return `${(cx+q*Math.cos(a)).toFixed(1)} ${(cy+q*Math.sin(a)).toFixed(1)}`}).join(' L')+' Z';
const ART={
  /* כללי: a pencil fills the clipboard line by line, then ticks it */
  sheets:D([{c:'sw',o:'50 90',s:'--a:1.2deg;--t:6s',d:['M30 30 H70 A4 4 0 0 1 74 34 V86 A4 4 0 0 1 70 90 H30 A4 4 0 0 1 26 86 V34 A4 4 0 0 1 30 30 Z','M42 30 V26 A4 4 0 0 1 46 22 H54 A4 4 0 0 1 58 26 V30',
    {c:'w1',o:'0 0',d:['M36 46 H58']},{c:'w2',o:'0 0',d:['M36 56 H64']},{c:'w3',o:'0 0',d:['M36 66 H50']},{c:'w4',o:'0 0',d:['M54 74 L59 79 L69 68']},
    {c:'pencil',o:'0 0',d:['M0 0 L2 -7 L15 -20 L20 -15 L7 -2 Z','M2 -7 L7 -2','M13 -18 L18 -13']}]}]),
  /* טיפול: two faces lean in; a small heart rises between them */
  bond:D([{c:'lean',o:'27 88',s:'--a:3.2deg',d:[FACE]},{c:'lean',o:'73 88',s:'--a:-3.2deg',d:[FACE_R]},{c:'pop',o:'50 32',d:['M50 36 C46 33 44.5 30.5 46 28.6 C47.4 27 49.4 27.7 50 29.3 C50.6 27.7 52.6 27 54 28.6 C55.5 30.5 54 33 50 36 Z']}]),
  /* הבית להורות: the heart beats with a warm glow, smoke curls from the chimney */
  home:D(['M10 86 H90','M20 86 V50 L50 24 L80 50 V86','M34 37 V27 H27 V43',
    {glow:'M36 63 A14 14 0 1 0 64 63 A14 14 0 1 0 36 63 Z',c:'hglow'},
    {c:'beat',o:'50 63',d:['M50 74 C40 66 37 60 41 55 C45 51 50 54 50 58 C50 54 55 51 59 55 C63 60 60 66 50 74 Z']},
    {c:'puff',o:'30.5 22',s:'--d:0s',d:['M28.3 22 A2.2 2.2 0 1 0 32.7 22 A2.2 2.2 0 1 0 28.3 22']},
    {c:'puff',o:'30.5 22',s:'--d:-1.5s',d:['M28.3 22 A2.2 2.2 0 1 0 32.7 22 A2.2 2.2 0 1 0 28.3 22']},
    {c:'puff',o:'30.5 22',s:'--d:-3s',d:['M28.3 22 A2.2 2.2 0 1 0 32.7 22 A2.2 2.2 0 1 0 28.3 22']}]),
  /* דיאגנוסטיקה: a pulse runs along the line while the lens scans it */
  lens:D([{c:'faint',o:'0 0',d:['M22 46 H35 L39 37 L45 54 L49 41 L52 46 H66']},{c:'trace',o:'0 0',d:['M22 46 H35 L39 37 L45 54 L49 41 L52 46 H66']},
    {c:'scan',o:'44 44',d:['M44 22 A22 22 0 1 1 43.9 22 Z','M60 60 L80 80']}]),
  /* אובדנות וחירום: the light turns, gulls cross, the sea keeps moving */
  light:D([{raw:'<defs><clipPath id="wclip"><rect x="3" y="82" width="94" height="22"/></clipPath></defs>'},
    {glow:'M50 39.5 L13 27 Q10 41 13 55 L50 42.5 Z',c:'beam',s:'--d:0s'},
    {glow:'M50 39.5 L87 27 Q90 41 87 55 L50 42.5 Z',c:'beam',s:'--d:-2.2s'},
    {glow:'M43 42 A7 7 0 1 0 57 42 A7 7 0 1 0 43 42 Z',c:'lamp'},
    'M38 89 L43.5 47 H56.5 L62 89','M40.3 72 H59.7','M42 59 H58','M47 89 V82 A3 3 0 0 1 53 82 V89',
    'M39.5 47 H60.5','M44.5 47 V37 H55.5 V47','M50 37 V47','M42.5 37 H57.5','M44.5 37 Q50 27 55.5 37','M50 31.5 V27.5',
    {c:'gull',o:'0 0',s:'--d:-1s;--y:18px',d:[{c:'flap',o:'5 0',d:['M0 0 C1.6 -2.2 3.6 -2.4 5 0 C6.4 -2.4 8.4 -2.2 10 0']}]},
    {c:'gull',o:'0 0',s:'--d:-8s;--y:25px',d:[{c:'flap',o:'4 0',s:'--fd:-.3s',d:['M0 0 C1.3 -1.8 2.9 -1.9 4 0 C5.1 -1.9 6.7 -1.8 8 0']}]},
    {c:'clipw',o:'0 0',attr:'clip-path="url(#wclip)"',d:[{c:'wave1',o:'0 0',d:['M-28 93 c6 -3 11 -3 17 0 c6 3 11 3 17 0 c6 -3 11 -3 17 0 c6 3 11 3 17 0 c6 -3 11 -3 17 0 c6 3 11 3 17 0 c6 -3 11 -3 17 0 c6 3 11 3 17 0 c6 -3 11 -3 17 0 c6 3 11 3 17 0']},{c:'wave2',o:'0 0',d:['M-24 99 c5 -2 9 -2 14 0 c5 2 9 2 14 0 c5 -2 9 -2 14 0 c5 2 9 2 14 0 c5 -2 9 -2 14 0 c5 2 9 2 14 0 c5 -2 9 -2 14 0 c5 2 9 2 14 0 c5 -2 9 -2 14 0 c5 2 9 2 14 0 c5 -2 9 -2 14 0 c5 2 9 2 14 0']}]}]),
  /* הגיל הרך: a crib mobile turning slowly; moon, star and cloud circle the ring */
  mobile:D([{c:'sw',o:'50 4',s:'--a:2deg;--t:6.5s',d:['M50 4 V9','M50 9 L27 22 M50 9 L73 22','M26 22 A24 4 0 1 0 74 22 A24 4 0 1 0 26 22',
    {c:'orb',o:'50 22',s:'--d:0s',d:['M50 22 V34',STAR(50,44.5,10.5,4.6)]},
    {c:'orb',o:'50 22',s:'--d:-3.6s',d:['M50 22 V49','M54 49.8 A10 10 0 1 0 54 68.2 A10.5 10.5 0 0 1 54 49.8 Z']},
    {c:'orb',o:'50 22',s:'--d:-7.2s',d:['M50 22 V60','M43 74 C37.5 74 37.5 66 43.5 66 C43.5 59.5 53 58 55.5 63 C61.5 61.5 65.5 69 61 74 Z']}]}]),
  /* חינוך מיוחד: a gust bends the young plant; it settles back along its stake */
  sprout:D(['M31 62 H69 V70 H31 Z','M34 70 L38 90 H62 L66 70','M42 62 V14',
    {c:'gust',o:'51 62',s:'--a:3.5deg;--d:0s',d:['M51 62 C53 54 46 49 47.5 41 C49 33 45 27 48.5 18',
      'M47.6 49.5 C45.5 47.5 42.5 47.5 42 49.5 C41.5 51.5 45 52 47.6 49.5','M47 30.5 C45 28.5 42.5 28.5 42 30.5 C41.5 32.5 44.5 33 47 30.5',
      {c:'gust',o:'49.5 52',s:'--a:-7deg;--d:.18s',d:['M49.5 52 C55 45 65 44 72 47.5 C66.5 55 56.5 56.5 49.5 52 Z','M49.5 52 C57 49 64 48 72 47.5']},
      {c:'gust',o:'48 37',s:'--a:8deg;--d:.3s',d:['M48 37 C53 30.5 61 28.5 67 31 C63.5 37.5 55 40 48 37 Z','M48 37 C54.5 34.5 60 32.5 67 31']},
      {c:'gust',o:'48.5 18',s:'--a:12deg;--d:.42s',d:['M48.5 18 C49 12.5 53.5 9.5 58 10 C57.5 15.5 53 18.5 48.5 18 Z']}]},
    {c:'fall',o:'3 0',d:['M0 0 C1.5 -2.6 4.5 -3 6 -1.2 C4.6 1 2 1.3 0 0 Z']}]),
  /* מספרי מטפלים: one bubble types, the other answers */
  people:D([{c:'bob',o:'38 49',s:'--t:3.6s',d:['M20 30 H56 A8 8 0 0 1 64 38 V52 A8 8 0 0 1 56 60 H34 L26 68 V60 H20 A8 8 0 0 1 12 52 V38 A8 8 0 0 1 20 30 Z',
      {c:'dot',o:'28 45',s:'--d:0s',d:['M28 45 H28.1']},{c:'dot',o:'38 45',s:'--d:.15s',d:['M38 45 H38.1']},{c:'dot',o:'48 45',s:'--d:.3s',d:['M48 45 H48.1']}]},
    {c:'reply',o:'72 92',d:['M68 64 H80 A8 8 0 0 1 88 72 V80 A8 8 0 0 1 80 88 H78 V95 L71 88 H54 A8 8 0 0 1 46 80 V72 A8 8 0 0 1 54 64 Z',
      {c:'r1',o:'0 0',d:['M55 73.5 H79']},{c:'r2',o:'0 0',d:['M55 80 H70']}]}])
};
const BLOB='<path class="blob" d="M54 10 C76 12 92 30 88 54 C84 76 64 92 42 88 C20 84 8 64 14 42 C19 24 34 9 54 10 Z"/>';
const art=(k,i=0)=>`<svg class="art" viewBox="0 0 100 100" aria-hidden="true" style="--i:${i}"><g class="blobwrap">${BLOB}</g>${ART[k]}</svg>`;

const S=(d,w=2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
  grip:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>',
  search:S('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  back:S('<path d="m9 6 6 6-6 6"/>',2.2),
  check:S('<path d="m5 12.5 4.5 4.5L19 7.5"/>',2.6),
  x:S('<path d="M6 6l12 12M18 6 6 18"/>',2.6),
  plus:S('<path d="M12 5v14M5 12h14"/>',2.2),
  doc:S('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',1.8),
  link:S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',1.8),
  dots:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></svg>',
  edit:S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',1.8),
  trash:S('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',1.8),
  copy:S('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',1.8),
  open:S('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',1.8),
  pen:S('<path d="M12 20h8"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',1.8),
  print:S('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 14h10v6H7z"/>',1.8),
  pdf:S('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M12 11v6M9.5 14.5 12 17l2.5-2.5"/>',1.8),
  download:S('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',1.9),
  eye:S('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',1.8),
  up:S('<path d="m6 15 6-6 6 6"/>',2.1),
  down:S('<path d="m6 9 6 6 6-6"/>',2.1),
  text:S('<path d="M5 7h14M5 12h14M5 17h9"/>',1.9),
  choice:S('<circle cx="7" cy="8" r="2.4"/><circle cx="7" cy="16" r="2.4"/><path d="M12 8h7M12 16h7"/>',1.8),
  list:S('<rect x="4" y="5" width="16" height="6" rx="2"/><path d="m10 16 2 2 2-2"/>',1.8),
  sign:S('<path d="M3 17c3-1 4-9 6-9s-1 9 2 9 3-4 5-4 1 4 5 4"/><path d="M3 21h18"/>',1.7),
  heading:S('<path d="M5 6v12M13 6v12M5 12h8M17 10l2-1.5V18"/>',1.8),
  userPlus:S('<circle cx="10" cy="8" r="3.4"/><path d="M3.5 19.5c.7-3.3 3.3-5 6.5-5 1.5 0 2.9.4 4 1.1"/><path d="M18 13v6M15 16h6"/>',1.9),
  scale:S('<path d="M4 16h16"/><circle cx="6" cy="16" r="1.6"/><circle cx="12" cy="16" r="1.6"/><circle cx="18" cy="16" r="2.6"/><path d="M4 9h7"/>',1.8),
  gridI:S('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.5h17M10 4.5v15"/>',1.7),
  tableI:S('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M9 9.5v10M14.8 9.5v10M3.5 14.5h17"/>',1.7),
  qr:S('<rect x="4" y="4" width="6" height="6" rx="1.3"/><rect x="14" y="4" width="6" height="6" rx="1.3"/><rect x="4" y="14" width="6" height="6" rx="1.3"/><path d="M14 14h2.6v2.6M20 14v.01M14 20h.01M17.2 17.4V20H20v-2.8"/>',1.8),
  cal:S('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',1.8),
  branch:S('<circle cx="6" cy="5.5" r="2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7.5v9M18 11c0 3-3 4-7 4H6"/>',1.8),
  dup:S('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M4 15V6a2 2 0 0 1 2-2h9"/>',1.8),
  ul:S('<circle cx="18.5" cy="7" r="1.2" fill="currentColor"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor"/><circle cx="18.5" cy="17" r="1.2" fill="currentColor"/><path d="M4 7h10M4 12h10M4 17h10"/>',1.9),
  ol:S('<path d="M4 7h10M4 12h10M4 17h10"/><path d="M18 5.5l1.2-.8V9.5M17.4 14.6c.3-.6.9-.9 1.5-.9.8 0 1.4.5 1.4 1.2 0 1.1-2.9 2-2.9 3.1h2.9" stroke-width="1.3"/>',1.9),
  phone:S('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',1.8),
  wa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2c0 1.2.9 2.4 1 2.5.1.2 1.7 2.7 4.2 3.8 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/></svg>'
};
/* QR Code Generator for JavaScript, (c) 2009 Kazuhiko Arase, MIT license. 'QR Code' is a registered trademark of DENSO WAVE */
const QR=(()=>{var Y=function(){var N=function(x,w){var g=236,l=17,n=x,s=O[w],t=null,r=0,h=null,i=[],v={},_=function(a,f){r=n*4+17,t=function(e){for(var u=new Array(e),o=0;o<e;o+=1){u[o]=new Array(e);for(var d=0;d<e;d+=1)u[o][d]=null}return u}(r),B(0,0),B(r-7,0),B(0,r-7),E(),b(),m(a,f),n>=7&&I(a),h==null&&(h=ar(n,s,i)),U(h,f)},B=function(a,f){for(var e=-1;e<=7;e+=1)if(!(a+e<=-1||r<=a+e))for(var u=-1;u<=7;u+=1)f+u<=-1||r<=f+u||(0<=e&&e<=6&&(u==0||u==6)||0<=u&&u<=6&&(e==0||e==6)||2<=e&&e<=4&&2<=u&&u<=4?t[a+e][f+u]=!0:t[a+e][f+u]=!1)},y=function(){for(var a=0,f=0,e=0;e<8;e+=1){_(!0,e);var u=k.getLostPoint(v);(e==0||a>u)&&(a=u,f=e)}return f},b=function(){for(var a=8;a<r-8;a+=1)t[a][6]==null&&(t[a][6]=a%2==0);for(var f=8;f<r-8;f+=1)t[6][f]==null&&(t[6][f]=f%2==0)},E=function(){for(var a=k.getPatternPosition(n),f=0;f<a.length;f+=1)for(var e=0;e<a.length;e+=1){var u=a[f],o=a[e];if(t[u][o]==null)for(var d=-2;d<=2;d+=1)for(var c=-2;c<=2;c+=1)d==-2||d==2||c==-2||c==2||d==0&&c==0?t[u+d][o+c]=!0:t[u+d][o+c]=!1}},I=function(a){for(var f=k.getBCHTypeNumber(n),e=0;e<18;e+=1){var u=!a&&(f>>e&1)==1;t[Math.floor(e/3)][e%3+r-8-3]=u}for(var e=0;e<18;e+=1){var u=!a&&(f>>e&1)==1;t[e%3+r-8-3][Math.floor(e/3)]=u}},m=function(a,f){for(var e=s<<3|f,u=k.getBCHTypeInfo(e),o=0;o<15;o+=1){var d=!a&&(u>>o&1)==1;o<6?t[o][8]=d:o<8?t[o+1][8]=d:t[r-15+o][8]=d}for(var o=0;o<15;o+=1){var d=!a&&(u>>o&1)==1;o<8?t[8][r-o-1]=d:o<9?t[8][15-o-1+1]=d:t[8][15-o-1]=d}t[r-8][8]=!a},U=function(a,f){for(var e=-1,u=r-1,o=7,d=0,c=k.getMaskFunction(f),p=r-1;p>0;p-=2)for(p==6&&(p-=1);;){for(var T=0;T<2;T+=1)if(t[u][p-T]==null){var C=!1;d<a.length&&(C=(a[d]>>>o&1)==1);var A=c(u,p-T);A&&(C=!C),t[u][p-T]=C,o-=1,o==-1&&(d+=1,o=7)}if(u+=e,u<0||r<=u){u-=e,e=-e;break}}},H=function(a,f){for(var e=0,u=0,o=0,d=new Array(f.length),c=new Array(f.length),p=0;p<f.length;p+=1){var T=f[p].dataCount,C=f[p].totalCount-T;u=Math.max(u,T),o=Math.max(o,C),d[p]=new Array(T);for(var A=0;A<d[p].length;A+=1)d[p][A]=255&a.getBuffer()[A+e];e+=T;var P=k.getErrorCorrectPolynomial(C),R=K(d[p],P.getLength()-1),X=R.mod(P);c[p]=new Array(P.getLength()-1);for(var A=0;A<c[p].length;A+=1){var Z=A+X.getLength()-c[p].length;c[p][A]=Z>=0?X.getAt(Z):0}}for(var $=0,A=0;A<f.length;A+=1)$+=f[A].totalCount;for(var J=new Array($),Q=0,A=0;A<u;A+=1)for(var p=0;p<f.length;p+=1)A<d[p].length&&(J[Q]=d[p][A],Q+=1);for(var A=0;A<o;A+=1)for(var p=0;p<f.length;p+=1)A<c[p].length&&(J[Q]=c[p][A],Q+=1);return J},ar=function(a,f,e){for(var u=G.getRSBlocks(a,f),o=S(),d=0;d<e.length;d+=1){var c=e[d];o.put(c.getMode(),4),o.put(c.getLength(),k.getLengthInBits(c.getMode(),a)),c.write(o)}for(var p=0,d=0;d<u.length;d+=1)p+=u[d].dataCount;if(o.getLengthInBits()>p*8)throw"code length overflow. ("+o.getLengthInBits()+">"+p*8+")";for(o.getLengthInBits()+4<=p*8&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=p*8||(o.put(g,8),o.getLengthInBits()>=p*8));)o.put(l,8);return H(o,u)};v.addData=function(a,f){f=f||"Byte";var e=null;switch(f){case"Numeric":e=W(a);break;case"Alphanumeric":e=V(a);break;case"Byte":e=q(a);break;case"Kanji":e=z(a);break;default:throw"mode:"+f}i.push(e),h=null},v.isDark=function(a,f){if(a<0||r<=a||f<0||r<=f)throw a+","+f;return t[a][f]},v.getModuleCount=function(){return r},v.make=function(){if(n<1){for(var a=1;a<40;a++){for(var f=G.getRSBlocks(a,s),e=S(),u=0;u<i.length;u++){var o=i[u];e.put(o.getMode(),4),e.put(o.getLength(),k.getLengthInBits(o.getMode(),a)),o.write(e)}for(var d=0,u=0;u<f.length;u++)d+=f[u].dataCount;if(e.getLengthInBits()<=d*8)break}n=a}_(!1,y())},v.createTableTag=function(a,f){a=a||2,f=typeof f>"u"?a*4:f;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+f+"px;",e+='">',e+="<tbody>";for(var u=0;u<v.getModuleCount();u+=1){e+="<tr>";for(var o=0;o<v.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+a+"px;",e+=" height: "+a+"px;",e+=" background-color: ",e+=v.isDark(u,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>",e},v.createSvgTag=function(a,f,e,u){var o={};typeof arguments[0]=="object"&&(o=arguments[0],a=o.cellSize,f=o.margin,e=o.alt,u=o.title),a=a||2,f=typeof f>"u"?a*4:f,e=typeof e=="string"?{text:e}:e||{},e.text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,u=typeof u=="string"?{text:u}:u||{},u.text=u.text||null,u.id=u.text?u.id||"qrcode-title":null;var d=v.getModuleCount()*a+f*2,c,p,T,C,A="",P;for(P="l"+a+",0 0,"+a+" -"+a+",0 0,-"+a+"z ",A+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',A+=o.scalable?"":' width="'+d+'px" height="'+d+'px"',A+=' viewBox="0 0 '+d+" "+d+'" ',A+=' preserveAspectRatio="xMinYMin meet"',A+=u.text||e.text?' role="img" aria-labelledby="'+F([u.id,e.id].join(" ").trim())+'"':"",A+=">",A+=u.text?'<title id="'+F(u.id)+'">'+F(u.text)+"</title>":"",A+=e.text?'<description id="'+F(e.id)+'">'+F(e.text)+"</description>":"",A+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',A+='<path d="',T=0;T<v.getModuleCount();T+=1)for(C=T*a+f,c=0;c<v.getModuleCount();c+=1)v.isDark(T,c)&&(p=c*a+f,A+="M"+p+","+C+P);return A+='" stroke="transparent" fill="black"/>',A+="</svg>",A},v.createDataURL=function(a,f){a=a||2,f=typeof f>"u"?a*4:f;var e=v.getModuleCount()*a+f*2,u=f,o=e-f;return nr(e,e,function(d,c){if(u<=d&&d<o&&u<=c&&c<o){var p=Math.floor((d-u)/a),T=Math.floor((c-u)/a);return v.isDark(T,p)?0:1}else return 1})},v.createImgTag=function(a,f,e){a=a||2,f=typeof f>"u"?a*4:f;var u=v.getModuleCount()*a+f*2,o="";return o+="<img",o+=' src="',o+=v.createDataURL(a,f),o+='"',o+=' width="',o+=u,o+='"',o+=' height="',o+=u,o+='"',e&&(o+=' alt="',o+=F(e),o+='"'),o+="/>",o};var F=function(a){for(var f="",e=0;e<a.length;e+=1){var u=a.charAt(e);switch(u){case"<":f+="&lt;";break;case">":f+="&gt;";break;case"&":f+="&amp;";break;case'"':f+="&quot;";break;default:f+=u;break}}return f},fr=function(a){var f=1;a=typeof a>"u"?f*2:a;var e=v.getModuleCount()*f+a*2,u=a,o=e-a,d,c,p,T,C,A={"\u2588\u2588":"\u2588","\u2588 ":"\u2580"," \u2588":"\u2584","  ":" "},P={"\u2588\u2588":"\u2580","\u2588 ":"\u2580"," \u2588":" ","  ":" "},R="";for(d=0;d<e;d+=2){for(p=Math.floor((d-u)/f),T=Math.floor((d+1-u)/f),c=0;c<e;c+=1)C="\u2588",u<=c&&c<o&&u<=d&&d<o&&v.isDark(p,Math.floor((c-u)/f))&&(C=" "),u<=c&&c<o&&u<=d+1&&d+1<o&&v.isDark(T,Math.floor((c-u)/f))?C+=" ":C+="\u2588",R+=a<1&&d+1>=o?P[C]:A[C];R+=`
`}return e%2&&a>0?R.substring(0,R.length-e-1)+Array(e+1).join("\u2580"):R.substring(0,R.length-1)};return v.createASCII=function(a,f){if(a=a||1,a<2)return fr(f);a-=1,f=typeof f>"u"?a*2:f;var e=v.getModuleCount()*a+f*2,u=f,o=e-f,d,c,p,T,C=Array(a+1).join("\u2588\u2588"),A=Array(a+1).join("  "),P="",R="";for(d=0;d<e;d+=1){for(p=Math.floor((d-u)/a),R="",c=0;c<e;c+=1)T=1,u<=c&&c<o&&u<=d&&d<o&&v.isDark(p,Math.floor((c-u)/a))&&(T=0),R+=T?C:A;for(p=0;p<a;p+=1)P+=R+`
`}return P.substring(0,P.length-1)},v.renderTo2dContext=function(a,f){f=f||2;for(var e=v.getModuleCount(),u=0;u<e;u++)for(var o=0;o<e;o++)a.fillStyle=v.isDark(u,o)?"black":"white",a.fillRect(u*f,o*f,f,f)},v};N.stringToBytesFuncs={default:function(x){for(var w=[],g=0;g<x.length;g+=1){var l=x.charCodeAt(g);w.push(l&255)}return w}},N.stringToBytes=N.stringToBytesFuncs.default,N.createStringToBytes=function(x,w){var g=function(){for(var n=tr(x),s=function(){var b=n.read();if(b==-1)throw"eof";return b},t=0,r={};;){var h=n.read();if(h==-1)break;var i=s(),v=s(),_=s(),B=String.fromCharCode(h<<8|i),y=v<<8|_;r[B]=y,t+=1}if(t!=w)throw t+" != "+w;return r}(),l=63;return function(n){for(var s=[],t=0;t<n.length;t+=1){var r=n.charCodeAt(t);if(r<128)s.push(r);else{var h=g[n.charAt(t)];typeof h=="number"?(h&255)==h?s.push(h):(s.push(h>>>8),s.push(h&255)):s.push(l)}}return s}};var D={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},O={L:1,M:0,Q:3,H:2},L={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},k=function(){var x=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],w=1335,g=7973,l=21522,n={},s=function(t){for(var r=0;t!=0;)r+=1,t>>>=1;return r};return n.getBCHTypeInfo=function(t){for(var r=t<<10;s(r)-s(w)>=0;)r^=w<<s(r)-s(w);return(t<<10|r)^l},n.getBCHTypeNumber=function(t){for(var r=t<<12;s(r)-s(g)>=0;)r^=g<<s(r)-s(g);return t<<12|r},n.getPatternPosition=function(t){return x[t-1]},n.getMaskFunction=function(t){switch(t){case L.PATTERN000:return function(r,h){return(r+h)%2==0};case L.PATTERN001:return function(r,h){return r%2==0};case L.PATTERN010:return function(r,h){return h%3==0};case L.PATTERN011:return function(r,h){return(r+h)%3==0};case L.PATTERN100:return function(r,h){return(Math.floor(r/2)+Math.floor(h/3))%2==0};case L.PATTERN101:return function(r,h){return r*h%2+r*h%3==0};case L.PATTERN110:return function(r,h){return(r*h%2+r*h%3)%2==0};case L.PATTERN111:return function(r,h){return(r*h%3+(r+h)%2)%2==0};default:throw"bad maskPattern:"+t}},n.getErrorCorrectPolynomial=function(t){for(var r=K([1],0),h=0;h<t;h+=1)r=r.multiply(K([1,M.gexp(h)],0));return r},n.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case D.MODE_NUMBER:return 10;case D.MODE_ALPHA_NUM:return 9;case D.MODE_8BIT_BYTE:return 8;case D.MODE_KANJI:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case D.MODE_NUMBER:return 12;case D.MODE_ALPHA_NUM:return 11;case D.MODE_8BIT_BYTE:return 16;case D.MODE_KANJI:return 10;default:throw"mode:"+t}else if(r<41)switch(t){case D.MODE_NUMBER:return 14;case D.MODE_ALPHA_NUM:return 13;case D.MODE_8BIT_BYTE:return 16;case D.MODE_KANJI:return 12;default:throw"mode:"+t}else throw"type:"+r},n.getLostPoint=function(t){for(var r=t.getModuleCount(),h=0,i=0;i<r;i+=1)for(var v=0;v<r;v+=1){for(var _=0,B=t.isDark(i,v),y=-1;y<=1;y+=1)if(!(i+y<0||r<=i+y))for(var b=-1;b<=1;b+=1)v+b<0||r<=v+b||y==0&&b==0||B==t.isDark(i+y,v+b)&&(_+=1);_>5&&(h+=3+_-5)}for(var i=0;i<r-1;i+=1)for(var v=0;v<r-1;v+=1){var E=0;t.isDark(i,v)&&(E+=1),t.isDark(i+1,v)&&(E+=1),t.isDark(i,v+1)&&(E+=1),t.isDark(i+1,v+1)&&(E+=1),(E==0||E==4)&&(h+=3)}for(var i=0;i<r;i+=1)for(var v=0;v<r-6;v+=1)t.isDark(i,v)&&!t.isDark(i,v+1)&&t.isDark(i,v+2)&&t.isDark(i,v+3)&&t.isDark(i,v+4)&&!t.isDark(i,v+5)&&t.isDark(i,v+6)&&(h+=40);for(var v=0;v<r;v+=1)for(var i=0;i<r-6;i+=1)t.isDark(i,v)&&!t.isDark(i+1,v)&&t.isDark(i+2,v)&&t.isDark(i+3,v)&&t.isDark(i+4,v)&&!t.isDark(i+5,v)&&t.isDark(i+6,v)&&(h+=40);for(var I=0,v=0;v<r;v+=1)for(var i=0;i<r;i+=1)t.isDark(i,v)&&(I+=1);var m=Math.abs(100*I/r/r-50)/5;return h+=m*10,h},n}(),M=function(){for(var x=new Array(256),w=new Array(256),g=0;g<8;g+=1)x[g]=1<<g;for(var g=8;g<256;g+=1)x[g]=x[g-4]^x[g-5]^x[g-6]^x[g-8];for(var g=0;g<255;g+=1)w[x[g]]=g;var l={};return l.glog=function(n){if(n<1)throw"glog("+n+")";return w[n]},l.gexp=function(n){for(;n<0;)n+=255;for(;n>=256;)n-=255;return x[n]},l}();function K(x,w){if(typeof x.length>"u")throw x.length+"/"+w;var g=function(){for(var n=0;n<x.length&&x[n]==0;)n+=1;for(var s=new Array(x.length-n+w),t=0;t<x.length-n;t+=1)s[t]=x[t+n];return s}(),l={};return l.getAt=function(n){return g[n]},l.getLength=function(){return g.length},l.multiply=function(n){for(var s=new Array(l.getLength()+n.getLength()-1),t=0;t<l.getLength();t+=1)for(var r=0;r<n.getLength();r+=1)s[t+r]^=M.gexp(M.glog(l.getAt(t))+M.glog(n.getAt(r)));return K(s,0)},l.mod=function(n){if(l.getLength()-n.getLength()<0)return l;for(var s=M.glog(l.getAt(0))-M.glog(n.getAt(0)),t=new Array(l.getLength()),r=0;r<l.getLength();r+=1)t[r]=l.getAt(r);for(var r=0;r<n.getLength();r+=1)t[r]^=M.gexp(M.glog(n.getAt(r))+s);return K(t,0).mod(n)},l}var G=function(){var x=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],w=function(n,s){var t={};return t.totalCount=n,t.dataCount=s,t},g={},l=function(n,s){switch(s){case O.L:return x[(n-1)*4+0];case O.M:return x[(n-1)*4+1];case O.Q:return x[(n-1)*4+2];case O.H:return x[(n-1)*4+3];default:return}};return g.getRSBlocks=function(n,s){var t=l(n,s);if(typeof t>"u")throw"bad rs block @ typeNumber:"+n+"/errorCorrectionLevel:"+s;for(var r=t.length/3,h=[],i=0;i<r;i+=1)for(var v=t[i*3+0],_=t[i*3+1],B=t[i*3+2],y=0;y<v;y+=1)h.push(w(_,B));return h},g}(),S=function(){var x=[],w=0,g={};return g.getBuffer=function(){return x},g.getAt=function(l){var n=Math.floor(l/8);return(x[n]>>>7-l%8&1)==1},g.put=function(l,n){for(var s=0;s<n;s+=1)g.putBit((l>>>n-s-1&1)==1)},g.getLengthInBits=function(){return w},g.putBit=function(l){var n=Math.floor(w/8);x.length<=n&&x.push(0),l&&(x[n]|=128>>>w%8),w+=1},g},W=function(x){var w=D.MODE_NUMBER,g=x,l={};l.getMode=function(){return w},l.getLength=function(t){return g.length},l.write=function(t){for(var r=g,h=0;h+2<r.length;)t.put(n(r.substring(h,h+3)),10),h+=3;h<r.length&&(r.length-h==1?t.put(n(r.substring(h,h+1)),4):r.length-h==2&&t.put(n(r.substring(h,h+2)),7))};var n=function(t){for(var r=0,h=0;h<t.length;h+=1)r=r*10+s(t.charAt(h));return r},s=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-48;throw"illegal char :"+t};return l},V=function(x){var w=D.MODE_ALPHA_NUM,g=x,l={};l.getMode=function(){return w},l.getLength=function(s){return g.length},l.write=function(s){for(var t=g,r=0;r+1<t.length;)s.put(n(t.charAt(r))*45+n(t.charAt(r+1)),11),r+=2;r<t.length&&s.put(n(t.charAt(r)),6)};var n=function(s){if("0"<=s&&s<="9")return s.charCodeAt(0)-48;if("A"<=s&&s<="Z")return s.charCodeAt(0)-65+10;switch(s){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+s}};return l},q=function(x){var w=D.MODE_8BIT_BYTE,g=x,l=N.stringToBytes(x),n={};return n.getMode=function(){return w},n.getLength=function(s){return l.length},n.write=function(s){for(var t=0;t<l.length;t+=1)s.put(l[t],8)},n},z=function(x){var w=D.MODE_KANJI,g=x,l=N.stringToBytesFuncs.SJIS;if(!l)throw"sjis not supported.";(function(t,r){var h=l(t);if(h.length!=2||(h[0]<<8|h[1])!=r)throw"sjis not supported."})("\u53CB",38726);var n=l(x),s={};return s.getMode=function(){return w},s.getLength=function(t){return~~(n.length/2)},s.write=function(t){for(var r=n,h=0;h+1<r.length;){var i=(255&r[h])<<8|255&r[h+1];if(33088<=i&&i<=40956)i-=33088;else if(57408<=i&&i<=60351)i-=49472;else throw"illegal char at "+(h+1)+"/"+i;i=(i>>>8&255)*192+(i&255),t.put(i,13),h+=2}if(h<r.length)throw"illegal char at "+(h+1)},s},j=function(){var x=[],w={};return w.writeByte=function(g){x.push(g&255)},w.writeShort=function(g){w.writeByte(g),w.writeByte(g>>>8)},w.writeBytes=function(g,l,n){l=l||0,n=n||g.length;for(var s=0;s<n;s+=1)w.writeByte(g[s+l])},w.writeString=function(g){for(var l=0;l<g.length;l+=1)w.writeByte(g.charCodeAt(l))},w.toByteArray=function(){return x},w.toString=function(){var g="";g+="[";for(var l=0;l<x.length;l+=1)l>0&&(g+=","),g+=x[l];return g+="]",g},w},rr=function(){var x=0,w=0,g=0,l="",n={},s=function(r){l+=String.fromCharCode(t(r&63))},t=function(r){if(!(r<0)){if(r<26)return 65+r;if(r<52)return 97+(r-26);if(r<62)return 48+(r-52);if(r==62)return 43;if(r==63)return 47}throw"n:"+r};return n.writeByte=function(r){for(x=x<<8|r&255,w+=8,g+=1;w>=6;)s(x>>>w-6),w-=6},n.flush=function(){if(w>0&&(s(x<<6-w),x=0,w=0),g%3!=0)for(var r=3-g%3,h=0;h<r;h+=1)l+="="},n.toString=function(){return l},n},tr=function(x){var w=x,g=0,l=0,n=0,s={};s.read=function(){for(;n<8;){if(g>=w.length){if(n==0)return-1;throw"unexpected end of file./"+n}var r=w.charAt(g);if(g+=1,r=="=")return n=0,-1;if(r.match(/^\s$/))continue;l=l<<6|t(r.charCodeAt(0)),n+=6}var h=l>>>n-8&255;return n-=8,h};var t=function(r){if(65<=r&&r<=90)return r-65;if(97<=r&&r<=122)return r-97+26;if(48<=r&&r<=57)return r-48+52;if(r==43)return 62;if(r==47)return 63;throw"c:"+r};return s},er=function(x,w){var g=x,l=w,n=new Array(x*w),s={};s.setPixel=function(i,v,_){n[v*g+i]=_},s.write=function(i){i.writeString("GIF87a"),i.writeShort(g),i.writeShort(l),i.writeByte(128),i.writeByte(0),i.writeByte(0),i.writeByte(0),i.writeByte(0),i.writeByte(0),i.writeByte(255),i.writeByte(255),i.writeByte(255),i.writeString(","),i.writeShort(0),i.writeShort(0),i.writeShort(g),i.writeShort(l),i.writeByte(0);var v=2,_=r(v);i.writeByte(v);for(var B=0;_.length-B>255;)i.writeByte(255),i.writeBytes(_,B,255),B+=255;i.writeByte(_.length-B),i.writeBytes(_,B,_.length-B),i.writeByte(0),i.writeString(";")};var t=function(i){var v=i,_=0,B=0,y={};return y.write=function(b,E){if(b>>>E)throw"length over";for(;_+E>=8;)v.writeByte(255&(b<<_|B)),E-=8-_,b>>>=8-_,B=0,_=0;B=b<<_|B,_=_+E},y.flush=function(){_>0&&v.writeByte(B)},y},r=function(i){for(var v=1<<i,_=(1<<i)+1,B=i+1,y=h(),b=0;b<v;b+=1)y.add(String.fromCharCode(b));y.add(String.fromCharCode(v)),y.add(String.fromCharCode(_));var E=j(),I=t(E);I.write(v,B);var m=0,U=String.fromCharCode(n[m]);for(m+=1;m<n.length;){var H=String.fromCharCode(n[m]);m+=1,y.contains(U+H)?U=U+H:(I.write(y.indexOf(U),B),y.size()<4095&&(y.size()==1<<B&&(B+=1),y.add(U+H)),U=H)}return I.write(y.indexOf(U),B),I.write(_,B),I.flush(),E.toByteArray()},h=function(){var i={},v=0,_={};return _.add=function(B){if(_.contains(B))throw"dup key:"+B;i[B]=v,v+=1},_.size=function(){return v},_.indexOf=function(B){return i[B]},_.contains=function(B){return typeof i[B]<"u"},_};return s},nr=function(x,w,g){for(var l=er(x,w),n=0;n<w;n+=1)for(var s=0;s<x;s+=1)l.setPixel(s,n,g(s,n));var t=j();l.write(t);for(var r=rr(),h=t.toByteArray(),i=0;i<h.length;i+=1)r.writeByte(h[i]);return r.flush(),"data:image/gif;base64,"+r};return N}();return function(){Y.stringToBytesFuncs["UTF-8"]=function(N){function D(O){for(var L=[],k=0;k<O.length;k++){var M=O.charCodeAt(k);M<128?L.push(M):M<2048?L.push(192|M>>6,128|M&63):M<55296||M>=57344?L.push(224|M>>12,128|M>>6&63,128|M&63):(k++,M=65536+((M&1023)<<10|O.charCodeAt(k)&1023),L.push(240|M>>18,128|M>>12&63,128|M>>6&63,128|M&63))}return L}return D(N)}}(),Y})();
QR.stringToBytes=QR.stringToBytesFuncs['UTF-8'];

/* ---- content: categories, forms and links as they stand in the live app (passwords left out of titles) ---- */
const CAT_LOOK=[
  {id:'general',name:'כללי',p:'sky',a:'sheets',about:'גאנט, בקשות והסכמות'},
  {id:'therapy',name:'טיפול',p:'rose',a:'bond',about:'הפניה ושאלוני דיווח'},
  {id:'parent',name:'הבית להורות',p:'clay',a:'home',about:'הדרכת הורים'},
  {id:'diag',name:'דיאגנוסטיקה',p:'lilac',a:'lens',about:'וודקוק ומערכת Trellis'},
  {id:'emerg',name:'אובדנות וחירום',p:'sand',a:'light',about:'הערכת סיכון וכוננות'},
  {id:'early',name:'הגיל הרך',p:'sage',a:'mobile',about:'גנים, גננות והתפתחות'},
  {id:'special',name:'חינוך מיוחד',p:'teal',a:'sprout',about:'ועדות ונספחים'}
];
/* question tuples: [type, title, required, options]  t=text d=dropdown c=choice s=signature */
const WAIVER_Q=[['t','שם הילד',1],['t','ת.ז הילד',1],['t','שם הגורם שאיתו ישותף המידע (שם בית הספר וכו׳)',1],['t','שם הורה 1',1],['s','חתימת הורה 1',1],['t','שם הורה 2 (נדרש כאשר ההורים גרושים)',0],['s','חתימת הורה 2 (נדרש כאשר ההורים גרושים)',0]];
const WAIVER_D=o=>`אנו, החתומים מטה, מצהירים בזאת על הסכמתנו להעברת מידע רפואי, פסיכולוגי ותוצאות אבחונים בנוגע לקטין/ה שפרטיו/ה מופיעים להלן, בין ${o} לבין הגורם/המוסד שיצוין להלן. מובהר ומוסכם בזאת כי לא תהיינה לנו כל טענות ו/או תביעות כלשהן כלפי ${o}, וכן כלפי כל פסיכולוג/ית או מטפל/ת מטעמו, בגין מסירת העובדות, המידע, הממצאים והתוצאות הנ״ל.`;
const SEED={
  general:[
    {t:'גאנט שנתי ושיבוצים במסגרות',u:'https://docs.google.com/document/d/16fWXK5ueCt46kq1RBwwpWxQtkfuqbp793K8hHegv-78/edit?tab=t.0'},
    {t:'בקשת יציאה להשתלמות',u:'https://drive.google.com/file/d/1FdfKhqYJtq2l9sleGDC0Nvc5G9rN9EhX/view?usp=sharing'},
    {d:'טפסים להורים'},
    {t:'אישור להתערבות פסיכולוגית',short:'https://spoo.me/a7sraF',desc:'אנו הורי הילד/ה הנ"ל נותנים בזה את הסכמתנו לעריכת התערבות פסיכולוגית על ידי השירות הפסיכולוגי חינוכי שדרות. אנו מבינים שבאחריותנו ליידע את השירות הפסיכולוגי על שינוי בעמדתנו ביחס להתערבות הפסיכולוגית.',
      qs:[['t','שם הילד',1],['t','ת.ז הילד',1],['t','שם המסגרת',1],['d','סוג ההתערבות',1,['תצפית','אבחון','הערכה','טיפול']],['t','שם הורה 1',1],['s','חתימת הורה 1',1],['t','שם הורה 2 (נדרש כאשר ההורים גרושים)',0],['s','חתימת הורה 2 (נדרש כאשר ההורים גרושים)',0]]},
    {t:'ויתור סודיות',short:'https://spoo.me/MAndz5',desc:WAIVER_D('השירות הפסיכולוגי החינוכי בשדרות'),qs:WAIVER_Q}
  ],
  therapy:[
    {t:'לו״ז חדרי טיפול',u:'https://docs.google.com/spreadsheets/d/1aiokoLBR3IgO9DWhXjIexK_aI87vHmciCVKM81ybkh8/edit?gid=1607110309#gid=1607110309'},
    {t:'רשימת המתנה',u:'https://docs.google.com/spreadsheets/d/1R5QylslmJRa_L4Ei8DS7M73FNcMiEZBEGNkgd6bQIkc/edit?gid=0#gid=0'},
    {d:'הפניה לטיפול'},
    {t:'שאלון הורים להפניה לטיפול',u:'https://docs.google.com/forms/d/e/1FAIpQLSenTR4GVD1UOVY-ZzwwD01Us5xwXQjc7WY_194W99GQ6GeiVA/viewform'},
    {t:'שאלון פסיכולוגים להפניה לטיפול',u:'https://docs.google.com/forms/d/e/1FAIpQLSfWng4kAQH71KGfUUpyVjLwsH4MWmzfL-JhF4CBbvulT71Lng/viewform'},
    {d:'שאלוני דיווח תחילת/סיום טיפול'},
    {t:'שאלון דיווח עצמי תחילת/סיום טיפול',u:'https://forms.cloud.microsoft/r/W2nbNd3E38'},
    {t:'שאלון דיווח הורי תחילת/סיום טיפול',u:'https://forms.cloud.microsoft/r/kdfBSY2umr'},
    {t:'דיווח מטפל/ת תחילת/סיום טיפול',u:'https://forms.cloud.microsoft/r/Z4bYQXM3M7'},
    {t:'שאלון הורים לפנייה לטיפול שפ"ח שדרות (טיוטה, לא למילוי)',desc:'שלום רב, במסגרת פנייתכם לקבלת טיפול פסיכולוגי עבור בנכם/ בתכם נבקשכם למלא את השאלון הבא ולענות על השאלות המופיעות בו. במידה והנכם מתקשים במילוי השאלון ניתן להיעזר ביועצת/ פסיכולוגית ביה"ס. השאלון מנוסח בלשון זכר מטעמי נוחות, אך פונה לכלל המגדרים. השירות הפסיכולוגי-חינוכי, שדרות. פסיכולוגית הגן/ בית הספר ו/או היועצת יהיו אתכם בקשר להמשך התהליך.',
      qs:[['t','שם מלא של הילד המופנה לטיפול',1],['t','מספר תעודת זהות של הילד המופנה לטיפול',1],['t','תאריך הלידה של הילד המופנה',1],['d','לאיזו קופת חולים משתייך הילד המופנה?',1,['כללית','מכבי','לאומית','מאוחדת']],['t','שם האם:',1],['t','טלפון של האם:',1],['t','שם האב:',1],['t','טלפון של האב:',1],['d','סטטוס הורים',1,['נשואים','גרושים','הורה יחיד- אלמן/ה','הורה יחיד- ההורה השני לא בתמונה']],['c','במידה והנך הורה יחיד/ה יש להגיע לפגישת האינטייק הראשונה עם אישור על היותך אפוטרופוס יחיד/ אישור מיוחד לקבלת החלטות בריאותיות/ חינוכיות',0,['מאשר/ת']],['d','מין הילד המופנה',1,['זכר','נקבה','אחר']],['t','המסגרת החינוכית בה לומד הילד (בית ספר+ כיתה/ שם הגן)',1],['t','סיבת הפנייה לטיפול פסיכולוגי, הבעיה שבגללה אתם פונים לעזרה',1],['t',"היסטוריה- אנא ציינו פרטים רלוונטיים בהיסטוריה ההתפתחותית והרגשית של הילד המופנה (עיכובים התפתחותיים, קשיים רגשיים בעבר וכו')",1],['t',"היסטוריה רפואית- אנא ציינו פרטים רלוונטיים בהיסטוריה הרפואית של הילד המופנה (מחלות, תאונות, אשפוזים וכו')",1],['t',"האם התרחשו לאורך השנים אירועים או שינויים משמעותיים בחייו של הילד המופנה או במשפחה? (אבטלה, פרידת הורים, מחלה או תאונה במשפחה, מוות של הורה, מוות של דמות קרובה במשפחה המורחבת וכו')",1],['t','אנא כתבו בקצרה על אחים ו/או אחיות של הילד המופנה (שמות, גילאים, באיזה מסגרת נמצאים, האם מתמודדים עם קשיים רגשיים/ התפתחותיים או מחלה פיזית) לפי סדר הילודה (לא כולל הילד המופנה)',1],['d','האם הילד המופנה נמצא כעת בטיפול פסיכולוגי/ רגשי פרטני? נבהיר כי לא ניתן "כפל טיפולים" ולכן לא ניתן להתחיל טיפול בשפ"ח כל עוד הילד נמצא במסגרת אחרת',1,['לא','כן, ביחידה הקלינית','כן, במרכז אמונה','כן, במרכז חוסן','כן, באופן פרטי']],['t','האם הילד טופל בעבר בטיפול פסיכולוגי/ רגשי? אם כן אנא פרטו: היכן התקיים הטיפול, כמה זמן נמשך, בגין מה פניתם',1],['c','קשר נוכחי עם גורמים רפואיים/ טיפוליים שונים',1,['פסיכיאטר','נוירולוג','התפתחות הילד','קלינאית תקשורת','מרפאה בעיסוק']]]}
  ],
  parent:[
    {d:'טפסים להורים'},
    {t:'טופס הרשמה להדרכת הורים',u:'https://docs.google.com/forms/d/e/1FAIpQLSc2BeU3LFXvnM4wYIEXYNsflduAWTwchbTX7kr1YHNZEMuGEA/viewform'},
    {t:'ויתור סודיות',desc:WAIVER_D('׳בית להורות׳'),qs:WAIVER_Q},
    {t:'טופס הסכמה ונהלים להורים',short:'https://spoo.me/aGehiL',desc:`הורים יקרים, אנו שמחים להתחיל עמכם את תהליך הדרכת ההורים. אנו מאמינים בכוחם של הורים להיות סוכני שינוי משמעותיים עבור ילדיהם ולהוביל אותם אל עבר תהליכי צמיחה והתפתחות מיטביים. לצורך תחילת התהליך חשובה הסכמתכם ואישורכם לנהלים הבאים:
• הזכאות לתהליך הדרכת ההורים הינה עבור סדרה של 6 מפגשים שבועיים ביום ובשעה קבועים (במקרים מסוימים תישקל הארכה של מספר המפגשים).
• ההדרכה תתקיים באופן פרונטלי, במבנה השירות הפסיכולוגי-חינוכי שדרות.
• ביטולים: יש להודיע על ביטול פגישה לפחות 24 שעות לפני מועדה. המפגש המבוטל ירד ממכסת המפגשים הכוללת. במקרה של 2 ביטולים ברצף- תישקל המשך זכאותכם.
• ה'בית להורות' רשאי לעדכן את יועץ/ת בית הספר, הגן או המעון של בנכם/בתכם בכך שהתחלתם תהליך של הדרכות הורים, מספר המפגשים שהתקיימו והאם מטרת ההדרכה הושגה. מוסכם כי לא תהייה לכם שום טענות ו/או תביעות כלשהן כלפי הבית להורות ו/או מי מטעמו בגין מסירת הפרטים הנ"ל.
**שימו לב - יעילותה של הדרכה קצרת מועד וממוקדת מחייבת רציפות והתמדה.**`,
      qs:[['t','שם הורה 1',1],['t','ת.ז',1],['t','טלפון',1],['t','מייל',0],['s','חתימת ההורה 1',1],['t','שם הורה 2',1],['t','ת.ז',1],['t','טלפון',1],['t','מייל',0],['s','חתימת ההורה 2 (נדרש כאשר ההורים גרושים)',0]]},
    {t:'משוב סיכום הדרכת הורים',u:'https://docs.google.com/forms/d/e/1FAIpQLSeluX9SXzAxT_1LUHDNAfDmIP5lNhf2CgZYWZvuQ2UjQiwI1w/viewform'},
    {d:'טפסים למטפלים'},
    {t:'הליך העבודה',u:'https://docs.google.com/document/d/1KRFf0ug7z4nFN260YMkX8bdoOgV2NrDN/edit?usp=drivesdk&ouid=103634539892016356506&rtpof=true&sd=true'},
    {t:'קובץ שיבוץ הדרכות הורים',u:'https://docs.google.com/spreadsheets/d/10_1JQvwUnNjp7AyfVXQ0_m9tzEyS1iLJha03pJQEQYo/edit?gid=0#gid=0'},
    {t:'לו״ז חדרי טיפול',u:'https://docs.google.com/spreadsheets/d/1aiokoLBR3IgO9DWhXjIexK_aI87vHmciCVKM81ybkh8/edit?gid=1607110309#gid=1607110309'},
    {t:'טופס סיכום הדרכה',u:'https://docs.google.com/document/d/1rJmv3xO0a2LIjEZ-_V01-lvdtai7_jpW/edit?usp=drivesdk&ouid=103634539892016356506&rtpof=true&sd=true'}
  ],
  diag:[
    {t:'טפסי הפניה לאבחון',u:'pack:referral'},
    {t:'מעקב אבחונים',u:'https://docs.google.com/spreadsheets/d/1IxVLIiNvwD1drGHLGiuL83AU6DCD1v3E8PETfAL4BI4/edit?gid=0#gid=0'},
    {d:'וודקוק'},
    {t:'כלי לחישוב ציונים',u:'https://apps4.education.gov.il/johnson'},
    {t:'קבצי שמע',u:'https://drive.google.com/drive/folders/1UFglhWglc0y0jHHiXHYnBIobU0e_rdkS?usp=sharing'},
    {d:'מערכת Trellis'},
    {t:'קישור למערכת',u:'https://www.trellis-hi.com'},
    {t:'טופס בקשה לשימוש במערכת',u:'https://forms.gle/59RQoCCzbT9qmgXB8'}
  ],
  emerg:[
    {d:'אובדנות'},
    {t:'כלי להערכת סיכון',u:'https://suicide-risk-assessment.pages.dev/'},
    {t:'מעקב הערכות סיכון',u:'https://docs.google.com/forms/d/e/1FAIpQLSe01VDiQ6qN1O-M13LFVtwAXYm-RbNJ771eTVNjDBdQVIMxjg/viewform'},
    {t:'טופס הפניה מבי״ס להערכת סיכון',desc:'לאחר מילוי הטופס יש להעביר לפסיכולוג/ית ביה"ס/הגן לשם בחינת הצורך בהערכת סיכון והמשך ההתערבות. תודה על שיתוף הפעולה.',
      qs:[['t','שם התלמיד',1],['t','ת.ז',1],['t','בי״ס וכיתה',1],['t','שם ההורים',1],['t','טלפון הורים',1],['d','מצב משפחתי',1,['נשואים','גרושים','אחר']],['t','שם המפנה/יועצת',1],['t','תיאור האירוע האובדני (מתי התרחש, מה אירע, האם היה טריגר, כיצד נודע לבית הספר)',1],['t','בבירור עם התלמיד בנוגע לאמירותיו/התנהגותו וכוונותיו עלה כי',1],['t','תאר/י את ההתערבות מאז האירוע ולפני ההפניה להערכה',1],['t','האם היו אירועים קודמים? אם כן, פרט/י (תדירות, מה היה באירועים)',0],['t','נא לפרט רקע משפחתי במידה ורלוונטי (האם היו אירועים משפחתיים משמעותיים, קונפליקטים במשפחה, אירועים טראומטיים, מצב בריאותי, מצב סוציו-אקונומי)',0],['t','תפקוד לימודי, התנהגותי, חברתי ורגשי טרם האירוע (ולאחריו, במידה והיה שינוי)',0],['t','האם ישנם גורמים טיפוליים עימם נמצא/ת התלמיד/ה בקשר בעבר וכיום? אם כן, פרט/י',0],['t','האם ישנן הערכות קודמות? אם כן, נא לפרט',0],['t','האם ידוע על אבחנה קודמת בתחום הנפש/התנהגות? (למשל: דיכאון, חרדה, פוסט טראומה)',0]]},
    {d:'חירום'},
    {t:'אפליקציית חירום',u:'https://herum-app.base44.app'},
    {t:'שיבוץ שעות כוננות',u:'https://docs.google.com/spreadsheets/d/1alquuSig99dKYA4WeiPyzqG44xjwv_UKjDn1iV8a0J0/edit?usp=sharing'}
  ],
  early:[
    {t:'טופס מיפוי גן',u:'https://drive.google.com/file/d/11A0wQtG7f6kXO7g6SE1LW7ya2soM5gab/view?usp=drivesdk'},
    {t:'דו״ח חינוכי לגננת',u:'https://docs.google.com/document/d/1soCVDwgvAGiJ_vyvPDBr-KCyDWPWrMaf/edit?usp=sharing&ouid=103634539892016356506&rtpof=true&sd=true'},
    {t:'מכתב להורי הגן לתחילת השנה',u:'https://docs.google.com/document/d/1vwnLuWHNLTvuKPeGvphAGAuQH9zCQ4N6/edit'},
    {t:'טופס אנמנזה לפגישה עם הורים',u:'https://docs.google.com/document/d/16m1ry9ZdX7pPyyuoBbS7ZL5Al0226p7a/edit'},
    {t:'THIS - סולם ההתפתחות הישראלי',u:'https://www.heb.linkcaring.com/articles/a480b4f1-21e6-42e0-9272-9225b5d5989f'}
  ],
  special:[
    {t:'קודים וגורמים שאבחנתם קבילה',u:'https://drive.google.com/file/d/1OGkQEd-uH9zA0T2qdnJX-xZ6Gf6MLLkf/view?usp=sharing'},
    {t:'כלי עזר לועדות',u:'https://view.genially.com/61c9886e2375540d4f32bba0'},
    {t:'נספח 8',u:'https://docs.google.com/document/d/1yAzyedYdAhetony47QmKXDH6d39Wbhpu/edit?usp=drivesdk&ouid=103634539892016356506&rtpof=true&sd=true'},
    {t:'נספח 6.12',u:'https://drive.google.com/file/d/1BURnrtUebgzTVYRSuc7ZlB_8bN0_q3Ry/view?usp=sharing'}
  ]
};
/* professions as in the live app; the contact list starts empty */
const PROF_LOOK=[['פסיכולוגים ילדים','sky'],['פסיכולוגים מבוגרים','lilac'],['קלינאיות תקשורת','clay'],['פסיכיאטרים','rose'],['מרפאות בעיסוק','sage']];
const CATS=API.cats.map((r,i)=>{const L=CAT_LOOK.find(c=>c.name===r.name);const B=L||CAT_LOOK[i%CAT_LOOK.length];return{...B,id:r.id,name:r.name||'',about:L?B.about:''}});
const PROFS=API.profs.length?API.profs.map((r,i)=>[r.name||'',(PROF_LOOK.find(x=>x[0]===r.name)||PROF_LOOK[i%PROF_LOOK.length])[1],r.id]):PROF_LOOK;
const PEOPLE=API.people.map(r=>({id:r.id,n:r.name||'',p:r.profession||'',ph:r.phone||'',notes:r.notes||''}));



/* =====================================================================
   store: forms are objects; questions are {id,k,t,r,...}
   k: t text · c choice · d dropdown · scale · grid · tbl table · date · s signature · sec chapter
   edits, deletions and new forms are kept on this device
   ===================================================================== */
let uidN=0;const nid=(p='n')=>p+Date.now().toString(36)+(uidN++);
const clone=o=>JSON.parse(JSON.stringify(o));
const DEF_SCALE=['כלל לא','מעט','בינוני','הרבה','מאוד'];
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));

/* only simple formatting survives: bold, italic, underline, lists, paragraphs */
const OK_TAGS=new Set(['B','STRONG','I','EM','U','UL','OL','LI','P','DIV','BR']);
function sanitize(html){
  const doc=new DOMParser().parseFromString(`<div>${html||''}</div>`,'text/html'),root=doc.body.firstChild;
  const walk=n=>[...n.childNodes].forEach(c=>{
    if(c.nodeType===1){walk(c);if(!OK_TAGS.has(c.tagName))c.replaceWith(...c.childNodes);else[...c.attributes].forEach(a=>c.removeAttribute(a.name))}
    else if(c.nodeType!==3)c.remove()});
  walk(root);return root.innerHTML.trim();
}
const plain=html=>new DOMParser().parseFromString(`<div>${html||''}</div>`,'text/html').body.textContent.trim();
function textToHtml(s){
  if(!s)return '';if(/<(p|ul|ol|b|i|u|div|br)\b/i.test(s))return sanitize(s);
  return s.split('\n').map(l=>{l=esc(l.trim()).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');return !l?'':l.startsWith('•')?`<li>${l.slice(1).trim()}</li>`:`<p>${l}</p>`}).join('').replace(/(<li>.*?<\/li>)+/g,m=>`<ul>${m}</ul>`);
}
function qObj(q,i){
  if(!Array.isArray(q))return q;
  const [k,t,r,o]=q,x={id:'q'+i,k,t,r:!!r};
  if(k==='t')x.long=t.length>44;
  if(k==='c'||k==='d')x.o=o||[];
  if(k==='c')x.multi=true;
  return x;
}
function normalize(f){if(f.qs)f.qs=f.qs.map(qObj);if(f.desc!=null)f.desc=textToHtml(f.desc);return f}
function seed(){const o={};for(const k in SEED)o[k]=SEED[k].map((f,i)=>normalize({id:`${k}-${i}`,...clone(f)}));return o}
/* ---- Base44: HubForm records <-> hub items ---- */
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
}

/* ---- helpers ---- */
/* every fill-in form uses one calm light-blue palette, whatever its category */
const FILL_VARS='--bg:#E4EFFA;--s1:#7FAEDB;--s2:#3F72A6';
const MOBILE=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
function openUrl(u){const x=document.createElement('a');x.href=u;x.target='_blank';x.rel='noopener';document.body.append(x);x.click();x.remove()}
const st={view:'home',cat:null,id:null,q:'',filter:null,draft:null,dirty:false};
const app=document.getElementById('app');
const catOf=id=>CATS.find(c=>c.id===id);
const real=id=>FORMS[id].filter(f=>f.d==null);
const count=n=>n===0?'עדיין ריק':n===1?'פריט אחד':`${n} פריטים`;
const profP=p=>(PROFS.find(x=>x[0]===p)||[0,'sky'])[1];
function locate(id){if(SHARED&&id===SHARED.id)return{cat:CATS[0].id,i:-1,f:SHARED};for(const c of CATS){const i=FORMS[c.id].findIndex(f=>f.id===id);if(i>-1)return{cat:c.id,i,f:FORMS[c.id][i]}}return null}
const isPack=f=>/^pack:/.test(f.u||'');
const kindOf=f=>f.d!=null?'div':f.qs?'form':isPack(f)?'pack':'link';
const base=()=>{const h=location.hostname;return /^preview|^localhost|^127\.|sandbox|base44\.com$/.test(h)?'https://shapach.base44.app/':location.origin+location.pathname};
const shareUrl=f=>f.qs?(f.short||`${base()}#f=${f.rid||f.id}`):f.u;
const waHref=f=>'https://wa.me/?text='+encodeURIComponent(`${f.t}\n${shareUrl(f)}`);
const qCount=f=>f.qs.filter(q=>q.k!=='sec').length;
function hostLabel(u){
  try{const x=new URL(u),h=x.hostname.replace(/^www\./,'');
    if(h==='docs.google.com')return /spreadsheets/.test(x.pathname)?'Google Sheets':/forms/.test(x.pathname)?'Google Forms':'Google Docs';
    if(h==='forms.gle')return 'Google Forms';if(h==='drive.google.com')return 'Google Drive';
    if(h.includes('forms.cloud.microsoft'))return 'Microsoft Forms';return h}catch(e){return 'קישור'}
}
const sub=f=>f.qs?`טופס דיגיטלי · ${qCount(f)} שאלות`:isPack(f)?`${PACK.length} טפסים · דיגיטלי, וורד או PDF`:`קישור · ${hostLabel(f.u)}`;
const fmtDate=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?`${m[3]}.${m[2]}.${m[1]}`:(v||'')};

let toastT;
function toast(m,action){
  const t=document.getElementById('toast');t.innerHTML=`<span>${esc(m)}</span>`;
  if(action){const b=document.createElement('button');b.textContent=action.label;b.onclick=()=>{action.run();t.classList.remove('on')};t.append(b)}
  t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),action?5000:2400);
}
function go(view,x={}){closeMenu();closeSheet();st.reorder=false;Object.assign(st,{view},x);render();window.scrollTo(0,0)}

/* ---- rows ---- */
const GRIP='<span class="grip" data-grip aria-label="גרירה לשינוי מיקום" role="button">'+IC.grip+'</span>';
function item(f,cid,showCat,i=0){
  const c=catOf(cid),k=kindOf(f);
  if(st.reorder&&!showCat)return `<div class="item" style="${vars(c.p)}"><span class="txt"><h3>${esc(f.t)}</h3><small>${esc(sub(f))}</small></span>${GRIP}</div>`;
  return `<div class="item" style="${vars(c.p)};--i:${i}">
    <button class="txt" data-open="${f.id}"><h3>${esc(f.t)}</h3><small>${showCat?esc(c.name)+' · ':''}${esc(sub(f))}</small></button>
    ${k==='pack'?`<span class="pk-go" aria-hidden="true">${PKIC.chev}</span>`:`${k==='form'?`<button class="qr-row" data-qr="${f.id}" aria-label="קוד QR לסריקה: ${esc(f.t)}" title="קוד QR לסריקה">${IC.qr}</button>`:''}<a class="send" href="${esc(waHref(f))}" target="_blank" rel="noopener" aria-label="שליחת קישור בוואטסאפ">${IC.wa}</a>`}
    <button class="kebab" data-menu="${f.id}" aria-label="אפשרויות" aria-haspopup="menu" aria-expanded="false">${IC.dots}</button>
  </div>`;
}
function sections(fs,cid){
  let n=0,lead='',secs='',cur=null;
  const close=()=>{if(cur){secs+=`<section class="sec" style="${vars(catOf(cid).p)}">${group(cur.h,cur.n)}<div class="rows">${cur.rows}</div></section>`;cur=null}};
  fs.forEach(f=>{if(f.d!=null){close();cur={h:f,rows:'',n:0};return}
    const h=item(f,cid,false,n++);if(cur){cur.rows+=h;cur.n++}else lead+=h});
  close();
  return (lead?`<div class="lead">${lead}</div>`:'')+(secs?`<div class="secs">${secs}</div>`:'');
}
const group=(f,cnt)=>st.reorder?`<div class="group"><span>${esc(f.d)}</span>${GRIP}</div>`:`<div class="group"><span>${esc(f.d)}</span><button class="kebab" data-menu="${f.id}" aria-label="אפשרויות לכותרת" aria-haspopup="menu" aria-expanded="false">${IC.dots}</button></div>`;

/* ---- drag to reorder: press the grip and move, by finger or mouse ---- */
function sortable(list,rowSel,scroller,onDrop){
  list.addEventListener('pointerdown',e=>{
    const g=e.target.closest('[data-grip]');if(!g||e.button>0)return;
    const row=g.closest(rowSel);if(!row||row.parentElement!==list)return;e.preventDefault();
    const rows=[...list.children].filter(x=>x.matches(rowSel)),from=rows.indexOf(row);
    const win=scroller===window,sc=()=>win?scrollY:scroller.scrollTop,st0=sc(),y0=e.clientY;
    const rects=rows.map(r=>{const b=r.getBoundingClientRect();return{top:b.top+st0,h:b.height}});
    const gap=rows.length>1?Math.max(0,rects[1].top-rects[0].top-rects[0].h):8,H=rects[from].h+gap;
    list.classList.add('sorting');row.classList.add('dragging');closeMenu();
    let to=from,lastY=y0,raf=0;
    const upd=()=>{const dy=lastY+sc()-(y0+st0),c=rects[from].top+rects[from].h/2+dy;row.style.transform=`translateY(${dy}px) scale(1.02)`;
      to=rows.reduce((t,r,i)=>i!==from&&rects[i].top+rects[i].h/2<c?t+1:t,0);
      rows.forEach((r,i)=>{if(i===from)return;const s=from<to&&i>from&&i<=to?-H:to<from&&i>=to&&i<from?H:0;r.style.transform=s?`translateY(${s}px)`:''})};
    const tick=()=>{const top=win?0:scroller.getBoundingClientRect().top,bot=win?innerHeight:scroller.getBoundingClientRect().bottom,edge=win?110:60;
      const v=lastY<top+edge?-(top+edge-lastY)/5:lastY>bot-edge?(lastY-bot+edge)/5:0;
      if(v){win?scrollBy(0,v):scroller.scrollTop+=v;upd()}raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);
    const mv=ev=>{lastY=ev.clientY;upd()};
    const up=()=>{cancelAnimationFrame(raf);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
      list.classList.remove('sorting');row.classList.remove('dragging');rows.forEach(r=>r.style.transform='');if(to!==from)onDrop(from,to)};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  });
}
const moveIn=(arr,from,to)=>{const [x]=arr.splice(from,1);arr.splice(to,0,x)};

/* ---- desktop side panel: brand, search, every category, the current drawing ---- */
function side(cur){
  const c=cur==='people'?null:catOf(cur),p=c?c.p:'peri';
  const row=(attr,pal,name,n,on)=>`<button class="srow ${on?'on':''}" ${attr} style="${vars(pal)}" ${on?'aria-current="page"':''}><i></i><span>${name}</span><b>${n}</b></button>`;
  return `<aside class="side" aria-label="ניווט">
    ${brand('button','side-brand')}
    <label class="side-search">${IC.search}<input id="sq" type="search" placeholder="חיפוש בכל התחומים" autocomplete="off" aria-label="חיפוש"></label>
    <nav class="snav">${CATS.map(x=>row(`data-cat="${x.id}"`,x.p,x.name,real(x.id).length,x.id===cur)).join('')}
      <div class="ssep"></div>${row('data-go="people"','peri','מספרי מטפלים',PEOPLE.length,cur==='people')}</nav>
  </aside>`;
}

/* ---- screens ---- */
/* ---- brand: the name in large type, the service under it ---- */
const brand=(tag='h1',cls='')=>`<${tag} class="brand ${cls}" ${tag==='button'?'data-go="home" ':''}aria-label="שפ״ח שדרות, מרחב דיגיטלי"><span class="wm" aria-hidden="true"><span class="n2">שפ״ח שדרות</span><span class="n1">מרחב דיגיטלי</span></span></${tag}>`;
function home(){
  const has=!!st.q.trim();
  const cards=CATS.map((c,i)=>`<button class="card" data-cat="${c.id}" style="${vars(c.p)};--i:${i}">
      <h2>${c.name}</h2><span class="n">${count(real(c.id).length)}</span>${art(c.a,i)}</button>`).join('');
  return `<div class="screen fit home">
    <header class="top">${brand()}</header>
    <label class="searchbox">${IC.search}<input id="q" type="search" enterkeyhint="search" placeholder="חיפוש טופס או קישור" value="${esc(st.q)}" autocomplete="off" aria-label="חיפוש"><button class="clear" id="qclear" type="button" aria-label="ניקוי החיפוש" ${has?'':'hidden'}>${IC.x}</button></label>
    <div class="grid" id="grid" ${has?'hidden':''}>${cards}
      <button class="card" data-go="people" style="${vars('peri')};--i:7"><h2>מספרי מטפלים</h2><span class="n">${PEOPLE.length?PEOPLE.length+' אנשי מקצוע':'עדיין ריק'}</span>${art('people',7)}</button>
    </div>
    <div class="list" id="res" ${has?'':'hidden'}></div>
  </div>`;
}
function results(){
  const q=st.q.trim();const hits=[];
  CATS.forEach(c=>FORMS[c.id].forEach(f=>{if(f.t&&(f.t.includes(q)||c.name.includes(q)))hits.push(item(f,c.id,true,hits.length))}));
  return hits.length?`<div class="label">${hits.length===1?'נמצא פריט אחד':`נמצאו ${hits.length} פריטים`}</div>${hits.join('')}`:`<div class="empty"><b>לא מצאנו</b>נסו מילה אחרת או שם של תחום</div>`;
}
function catView(){
  const c=catOf(st.cat),fs=FORMS[c.id];let n=0;
  const rows=fs.length?(st.reorder?fs.map(f=>f.d!=null?group(f):item(f,c.id,false,n++)).join(''):sections(fs,c.id)):`<div class="empty"><b>עדיין אין כאן כלום</b>מוסיפים טופס או קישור בכפתור ההוספה למעלה</div>`;
  return `<div class="screen fit shell">${side(c.id)}<div class="main">
    <header class="top"><button class="back" data-go="home">${IC.back}כל התחומים</button>${st.reorder?'':`<button class="add-txt" data-addmenu="${c.id}" aria-haspopup="menu" aria-expanded="false">${IC.plus}הוספה</button>`}</header>
    <section class="strip" style="${vars(c.p)}"><div class="tx"><h1>${c.name}</h1><p>${count(real(c.id).length)} · ${c.about}</p>${st.reorder?'':`<button class="strip-add" data-addmenu="${c.id}" aria-haspopup="menu" aria-expanded="false">${IC.plus}הוספה</button>`}</div>${art(c.a)}</section>
    ${st.reorder?`<div class="reorder-bar"><span>גוררים את השורות לסדר החדש</span><button data-endsort>סיום</button></div>`:''}
    <div class="list ${st.reorder?'one':''}" id="catlist">${rows}</div>
  </div></div>`;
}

/* ---- contacts: tap the name to call; two clear icon actions ---- */
function peopleView(){
  const list=PEOPLE.map((p,i)=>({p,i})).filter(({p})=>!st.filter||p.p===st.filter);
  return `<div class="screen fit shell">${side('people')}<div class="main">
    <header class="top"><button class="back" data-go="home">${IC.back}כל התחומים</button><button class="add-txt" data-addperson aria-haspopup="menu" aria-expanded="false">${IC.plus}הוספה</button></header>
    <section class="strip" style="${vars('peri')}"><div class="tx"><h1>מספרי מטפלים</h1><p>${PEOPLE.length?PEOPLE.length+' אנשי מקצוע':'אנשי המקצוע שעובדים עם השירות'}</p><button class="strip-add" data-addperson aria-haspopup="menu" aria-expanded="false">${IC.plus}הוספה</button></div>${art('people')}</section>
    ${PEOPLE.length?`<div class="hscroll"><button class="chip ${st.filter?'':'on'}" data-filter="">כולם</button>${PROFS.map(([p,k])=>`<button class="chip ${st.filter===p?'on':''}" style="${vars(k)}" data-filter="${p}">${p}</button>`).join('')}</div>
    <div class="legend"><span><i class="lg-ic">${IC.userPlus}</i>שמירה</span><span><i class="lg-ic wa">${IC.wa}</i>שליחת כרטיס</span></div>`:''}
    <div class="list">${list.map(({p,i},n)=>`<div class="item person" style="${vars(profP(p.p))};--i:${n}"><span class="orb">${esc(p.n[0])}</span>
      <a class="txt" href="tel:${p.ph.replace(/\D/g,'')}" aria-label="חיוג אל ${esc(p.n)}"><h3>${esc(p.n)}</h3><small>${esc(p.p)}</small><small class="ph" dir="ltr">${esc(p.ph)}</small>${p.notes?`<small class="note">${esc(p.notes)}</small>`:''}</a>
      <button class="ghost-ic" data-vcf="${i}" aria-label="שמירה באנשי הקשר" title="שמירה באנשי הקשר">${IC.userPlus}</button>
      <button class="send" data-wacard="${i}" aria-label="שליחת כרטיס איש קשר בוואטסאפ" title="שליחה בוואטסאפ">${IC.wa}</button>
      <button class="kebab" data-pmenu="${i}" aria-label="אפשרויות" aria-haspopup="menu" aria-expanded="false">${IC.dots}</button></div>`).join('')||`<div class="empty"><b>${PEOPLE.length?'אין עדיין אנשי מקצוע בתחום הזה':'הרשימה ריקה כרגע'}</b>${PEOPLE.length?'':'מוסיפים איש מקצוע ראשון בכפתור ההוספה'}</div>`}</div>
  </div></div>`;
}
const savePeople=()=>{PEOPLE.sort((x,y)=>x.n.localeCompare(y.n,'he'));chain=chain.then(syncPeople).catch(failed)};
/* the add button offers a contact or a new professional category */
function peopleAddMenu(btn){
  const B=(k,ic,l,h)=>`<button role="menuitem" class="two" data-act="${k}">${IC[ic]}<span class="mi">${l}<span class="mi-sub">${h}</span></span></button>`;
  popMenu(btn,B('person','userPlus','איש קשר','שם, תחום וטלפון')+B('prof','list','קטגוריות','הוספה, שינוי שם ומחיקה'),k=>k==='prof'?profSheet():personSheet());
}
const PAL_ORDER=['sky','lilac','clay','rose','sage','teal','sand','peri'];
/* hook for the hosted build: persists category changes (add / ren / del) */
/* categories live in the Profession entity; PROFS items carry the record id at [2] */
let onProf=(kind,it)=>{chain=chain.then(async()=>{
  if(kind==='add'){const r=await ENT.Profession.create({name:it[0],order:PROFS.indexOf(it)});it[2]=r.id}
  else if(kind==='ren'){if(it[2])await ENT.Profession.update(it[2],{name:it[0]});else{const r=await ENT.Profession.create({name:it[0],order:PROFS.indexOf(it)});it[2]=r.id}}
  else if(kind==='del'&&it[2])await ENT.Profession.delete(it[2]);
}).catch(failed)};
function addProf(n){const used=PROFS.map(x=>x[1]);const k=PAL_ORDER.find(x=>!used.includes(x))||PAL_ORDER[PROFS.length%PAL_ORDER.length];const it=[n,k];PROFS.push(it);onProf('add',it);return it}
/* categories: one sheet to add, rename and delete */
function profSheet(){
  const sh=sheet('<div class="cm"></div>',vars('peri'),'mid');const box=sh.querySelector('.cm');let editing=-1;
  const nOf=n=>PEOPLE.filter(p=>p.p===n).length;
  const paint=()=>{
    box.innerHTML=`<h2>קטגוריות</h2><p class="sub">התחומים שלפיהם מסננים ובוחרים אנשי קשר</p>
    <ul class="cm-list">${PROFS.map(([n,k],i)=>editing===i
      ?`<li class="cm-row ed" style="${vars(k)}"><i class="dot"></i><input class="cm-in" value="${esc(n)}" aria-label="שם הקטגוריה" autocomplete="off"><button class="cm-ic ok" data-ok="${i}" aria-label="שמירת השם">${IC.check}</button><button class="cm-ic" data-cancel aria-label="ביטול">${IC.x}</button></li>`
      :`<li class="cm-row" style="${vars(k)}"><i class="dot"></i><span class="cm-n">${esc(n)}</span><small>${nOf(n)||''}</small><button class="cm-ic" data-ren="${i}" aria-label="שינוי שם ${esc(n)}">${IC.edit}</button><button class="cm-ic del" data-del="${i}" aria-label="מחיקת ${esc(n)}">${IC.trash}</button></li>`).join('')
      ||'<li class="cm-empty">עדיין אין קטגוריות</li>'}</ul>
    <div class="cm-add"><input id="prn" autocomplete="off" placeholder="שם קטגוריה חדשה" aria-label="שם קטגוריה חדשה"><button class="cm-addb" id="prsave">${IC.plus}הוספה</button></div>`;
    const ed=box.querySelector('.cm-in');if(ed){ed.focus();ed.select();ed.onkeydown=e=>{if(e.key==='Enter')rename(editing,ed);if(e.key==='Escape'){editing=-1;paint()}}}
    const add=box.querySelector('#prn');add.onkeydown=e=>{if(e.key==='Enter')create(add)};
  };
  const taken=(n,skip)=>PROFS.some(([x],i)=>i!==skip&&x===n);
  const create=inp=>{const n=inp.value.trim();if(!n){flag(inp);return}if(taken(n,-1)){toast('הקטגוריה כבר קיימת');flag(inp);return}
    addProf(n);paint();render();toast('הקטגוריה נוספה')};
  const rename=(i,inp)=>{const n=inp.value.trim(),it=PROFS[i];if(!n){flag(inp);return}if(taken(n,i)){toast('יש כבר קטגוריה בשם הזה');flag(inp);return}
    const old=it[0];editing=-1;if(n!==old){it[0]=n;PEOPLE.forEach(p=>{if(p.p===old)p.p=n});if(st.filter===old)st.filter=n;onProf('ren',it);savePeople()}
    paint();render();if(n!==old)toast('השם עודכן')};
  const remove=i=>{const it=PROFS[i],n=it[0],who=PEOPLE.filter(p=>p.p===n);
    PROFS.splice(i,1);who.forEach(p=>p.p='');if(st.filter===n)st.filter=null;onProf('del',it);if(who.length)savePeople();editing=-1;
    if(document.body.contains(box))paint();render();
    toast(who.length?`הקטגוריה נמחקה. ${who.length===1?'איש קשר אחד נשאר':who.length+' אנשי קשר נשארו'} ללא קטגוריה`:'הקטגוריה נמחקה',{label:'ביטול',run:()=>{
      const back=[n,it[1]];PROFS.splice(Math.min(i,PROFS.length),0,back);who.forEach(p=>p.p=n);onProf('add',back);if(who.length)savePeople();if(document.body.contains(box))paint();render()}})};
  box.onclick=e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
    if(t.id==='prsave')create(box.querySelector('#prn'));
    else if(d.ren!==undefined){editing=+d.ren;paint()}
    else if(d.ok!==undefined)rename(+d.ok,box.querySelector('.cm-in'));
    else if('cancel' in d){editing=-1;paint()}
    else if(d.del!==undefined)remove(+d.del)};
  paint();
}
function personSheet(p){
  const sh=sheet(`<h2>${p?'עריכת איש קשר':'איש קשר חדש'}</h2>
    <div class="field"><label for="pn">שם מלא</label><input id="pn" value="${esc(p?.n||'')}" autocomplete="off"></div>
    <div class="field"><label for="pp">תחום מקצועי</label><select id="pp"><option value="" disabled ${p?'':'selected'}>בחירת תחום</option>${PROFS.map(([x])=>`<option ${p?.p===x?'selected':''}>${x}</option>`).join('')}</select></div>
    <div class="field"><label for="pph">מספר טלפון</label><input id="pph" type="tel" inputmode="tel" dir="ltr" value="${esc(p?.ph||'')}" autocomplete="off"></div>
    <div class="field"><label for="pno">הערות ותחומי התמחות</label><textarea id="pno" rows="3" placeholder="לדוגמה: מתמחה בטיפול CBT, עובדת בעיקר עם נוער">${esc(p?.notes||'')}</textarea></div>
    <button class="btn" id="psave">${IC.check}שמירה</button>`,vars('peri'),'mid');
  const $=s=>sh.querySelector(s);
  // pasting a contact card fills the name and the number
  sh.addEventListener('paste',e=>{const t=e.clipboardData?.getData('text')||'';if(!/BEGIN:VCARD/i.test(t))return;e.preventDefault();
    const fn=(t.match(/^FN[^:]*:(.+)$/im)||[])[1],tel=(t.match(/^TEL[^:]*:(.+)$/im)||[])[1];
    if(fn)$('#pn').value=fn.trim();if(tel)$('#pph').value=tel.trim();toast('פרטי איש הקשר הודבקו')});
  $('#psave').onclick=()=>{
    const n=$('#pn').value.trim(),pr=$('#pp').value,ph=$('#pph').value.trim(),notes=$('#pno').value.trim();
    const miss=!n?$('#pn'):!pr?$('#pp'):!ph?$('#pph'):null;if(miss){flag(miss);miss.focus();return}
    if(p)Object.assign(p,{n,p:pr,ph,notes});else PEOPLE.push({n,p:pr,ph,notes});
    savePeople();closeSheet();render();toast(p?'איש הקשר עודכן':'איש הקשר נוסף');
  };
}
function personMenu(btn,i){
  const p=PEOPLE[i];
  popMenu(btn,`<button role="menuitem" data-act="edit">${IC.edit}עריכה</button><div class="sep"></div><button role="menuitem" data-act="del" class="danger">${IC.trash}מחיקה</button>`,a=>{
    if(a==='edit')personSheet(p);
    else{PEOPLE.splice(i,1);savePeople();render();toast('איש הקשר נמחק',{label:'ביטול',run:()=>{PEOPLE.push(p);savePeople();render()}})}
  });
}
const vcard=p=>['BEGIN:VCARD','VERSION:3.0',`FN:${p.n}`,`N:${p.n};;;;`,`TEL;TYPE=CELL:${p.ph.replace(/[^\d+]/g,'')}`,`TITLE:${p.p}`,'ORG:שפ״ח שדרות','END:VCARD'].join('\r\n');
function vcfFile(p){return new File([vcard(p)],`${p.n}.vcf`,{type:'text/vcard'})}
function saveContact(p){download(vcfFile(p),`${p.n}.vcf`);toast('כרטיס איש הקשר ירד. פותחים אותו כדי לשמור')}
async function sendContact(p){
  const f=vcfFile(p);
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:p.n})}catch(e){}return}
  openUrl('https://wa.me/?text='+encodeURIComponent(`${p.n}\n${p.p}\n${p.ph}`));
}

/* =====================================================================
   fill
   ===================================================================== */
function chapters(qs){
  const out=[];let cur={sec:null,qs:[]};
  qs.forEach(q=>{if(q.k==='sec'){if(cur.sec||cur.qs.length)out.push(cur);cur={sec:q,qs:[]}}else cur.qs.push(q)});
  if(cur.sec||cur.qs.length)out.push(cur);return out;
}
/* table: a real <table>; a column is as wide as its heading needs, and a table wider than
   the screen scrolls sideways inside its own frame */
const tbW=c=>{const n=String(c).length;return n>28?170:n>16?136:n>8?100:62};
const tbTh=c=>`<th scope="col" data-c="${esc(c)}" style="min-width:${tbW(c)}px">${esc(c)}</th>`;
const tbCell=(r,ri,c,ci)=>`<td class="tb-c"><textarea class="tb-in" rows="1" cols="1" data-ri="${ri}" data-ci="${ci}" aria-label="${r?esc(r)+', ':`שורה ${ri+1}, `}${esc(c)}"></textarea></td>`;
const tbRow=(r,ri,cols)=>`<tr class="tb-r" data-rn="${esc(r)}"><th scope="row" class="tb-rn">${r?esc(r):ri+1}</th>${cols.map((c,ci)=>tbCell(r,ri,c,ci)).join('')}</tr>`;
function tbFit(root=document){root.querySelectorAll('.tbw').forEach(w=>{const s=w.querySelector('.tbs'),over=s.scrollWidth>s.clientWidth+2;
  w.closest('.q')?.classList.toggle('tbover',over);w.classList.toggle('more',over&&Math.abs(s.scrollLeft)+s.clientWidth<s.scrollWidth-2)})}
function tbAdd(qel,kind,style){
  const tb=qel.querySelector('.tb'),body=tb.tBodies[0],named=tb.dataset.named==='1',cols=[...tb.querySelectorAll('thead [data-c]')].map(s=>s.dataset.c),n=body.rows.length;
  const btn=k=>qel.querySelector(`[data-tbadd="${k}"]`);
  const row=name=>{body.insertAdjacentHTML('beforeend',tbRow(name,n,cols));const r=body.lastElementChild;r.classList.add('tb-new');if(n+1>=40)btn('row').hidden=true;r.querySelector('.tb-in').focus({preventScroll:true});r.scrollIntoView({block:'nearest',behavior:'smooth'})};
  const col=name=>{tb.tHead.rows[0].insertAdjacentHTML('beforeend',tbTh(name));
    [...body.rows].forEach((r,ri)=>{r.insertAdjacentHTML('beforeend',tbCell(r.dataset.rn,ri,name,cols.length));r.lastElementChild.classList.add('tb-new')});
    if(cols.length+1>=8)btn('col').hidden=true;tbFit(qel);const s=qel.querySelector('.tbs');s.scrollTo({left:-s.scrollWidth,behavior:'smooth'})};
  if(kind==='row'&&!named)row('');
  else if(kind==='row')nameSheet('שורה חדשה','שם השורה',style,row);
  else nameSheet('עמודה חדשה','שם העמודה',style,col);
}
function fieldHTML(q){
  const lab=`${esc(q.t)}${q.r?'<i class="req" aria-label="חובה">*</i>':''}`,id='f_'+q.id;
  const attrs=`class="q" data-id="${q.id}" data-k="${q.k}" data-req="${q.r?1:0}"${q.show&&q.show.q?` data-show="${esc(q.show.q)}" data-showv="${esc(q.show.v)}"`:''}`;
  if(q.k==='s')return `<div ${attrs}><span class="lab">${lab}</span><div class="sig"><canvas></canvas><span>חותמים כאן באצבע</span><button type="button" class="wipe">ניקוי</button></div></div>`;
  if(q.k==='d')return `<div ${attrs}><label for="${id}">${lab}</label><div class="sel"><select id="${id}"><option value="">בחירה</option>${(q.o||[]).map(o=>`<option>${esc(o)}</option>`).join('')}</select></div></div>`;
  if(q.k==='c'){const pk=o=>`<button type="button" class="pick" aria-pressed="false">${IC.check}<span>${esc(o)}</span></button>`;return `<div ${attrs} data-multi="${q.multi?1:0}"><span class="lab">${lab}${q.multi?'<small class="hint">אפשר לסמן כמה</small>':''}</span>${q.more?`<div class="picks col">${(q.o||[]).map(o=>`<div class="pr">${pk(o)}<textarea class="px" rows="1" cols="1" hidden data-o="${esc(o)}" placeholder="אפשר לפרט כאן" aria-label="פירוט: ${esc(o)}"></textarea></div>`).join('')}</div>`:`<div class="picks">${(q.o||[]).map(pk).join('')}</div>`}</div>`}
  if(q.k==='date')return `<div ${attrs}><label for="${id}">${lab}</label><input id="${id}" type="date"></div>`;
  if(q.k==='scale')return `<div ${attrs}><span class="lab">${lab}</span><div class="scale" style="--n:${q.o.length}">${q.o.map((o,i)=>`<button type="button" class="pt" aria-pressed="false" aria-label="${i+1}, ${esc(o)}"><b>${i+1}</b><small>${esc(o)}</small></button>`).join('')}</div></div>`;
  if(q.k==='grid')return `<div ${attrs}><span class="lab">${lab}</span>
    <div class="legend-sc">${q.o.map((o,i)=>`<span><b>${i+1}</b>${esc(o)}</span>`).join('')}</div>
    <div class="gq">${(q.rows||[]).map((r,ri)=>`<div class="grow" data-ri="${ri}"><span class="gname">${esc(r)}</span><div class="gpts" style="--n:${q.o.length}">${q.o.map((o,i)=>`<button type="button" class="gp" aria-pressed="false" aria-label="${esc(r)}: ${i+1}, ${esc(o)}">${i+1}</button>`).join('')}</div>${q.note?`<input class="gnote" placeholder="הערה (לא חובה)" aria-label="הערה: ${esc(r)}">`:''}</div>`).join('')}</div></div>`;
  if(q.k==='tbl'){const rows=q.rows&&q.rows.length?q.rows:[''],named=rows.some(Boolean);
    const more=(q.addRows&&rows.length<40?`<button type="button" class="tb-add" data-tbadd="row">${IC.plus}הוספת שורה</button>`:'')+(q.addCols&&q.cols.length<8?`<button type="button" class="tb-add" data-tbadd="col">${IC.plus}הוספת עמודה</button>`:'');
    return `<div ${attrs}><span class="lab">${lab}${rows.length>1||q.addRows?'<small class="hint">ממלאים רק את השורות שצריך</small>':''}</span>
    <div class="tbw"><div class="tbs"><table class="tb${named?'':' free'}" data-named="${named?1:0}"><thead><tr><td class="tb-n"></td>${q.cols.map(tbTh).join('')}</tr></thead>
    <tbody>${rows.map((r,ri)=>tbRow(r,ri,q.cols)).join('')}</tbody></table></div></div>
    <small class="tb-sw">גוללים הצידה לעוד עמודות</small>${more?`<div class="tb-more">${more}</div>`:''}</div>`}
  return `<div ${attrs}><label for="${id}">${lab}</label>${q.long?`<textarea id="${id}" placeholder="אפשר לכתוב בחופשיות"></textarea>`:`<input id="${id}" autocomplete="off">`}</div>`;
}
function fillView(){
  const L=locate(st.id);if(!L)return home();const f=L.f,c=catOf(L.cat),ch=chapters(f.qs),named=ch.filter(x=>x.sec);
  const rail=named.length>1?`<nav class="rail" aria-label="פרקי הטופס">${ch.map((x,i)=>x.sec?`<button type="button" data-jump="ch${i}"><span>${esc(x.sec.t)}</span><i class="meter"><i></i></i></button>`:'').join('')}</nav>`:'';
  return `<div class="screen fillscr">
    <header class="top">${st.shared?'':`<button class="back" data-cat="${c.id}">${IC.back}${c.name}</button>`}<div class="top-acts"${st.shared?' hidden':''}><button class="ghost-ic" data-copyurl="${f.id}" aria-label="העתקת קישור" title="העתקת קישור">${IC.copy}</button><button class="ghost-ic qr-b" data-qr="${f.id}" aria-label="קוד QR לסריקה" title="קוד QR לסריקה">${IC.qr}</button><a class="send" href="${esc(waHref(f))}" target="_blank" rel="noopener" aria-label="שליחת קישור בוואטסאפ" title="שליחה בוואטסאפ">${IC.wa}</a></div></header>
    <div class="progress" aria-hidden="true"><i id="prog"></i></div>${rail}
    <article class="paper" style="${FILL_VARS}">
      <h1>${esc(f.t)}</h1>
      ${f.desc&&plain(f.desc)?`<div class="lead">${sanitize(f.desc)}</div>`:''}
      <form id="fill" novalidate>${ch.map((x,i)=>`<section class="chap" id="ch${i}" data-ch="${i}">${x.sec?`<header class="chap-h"><span>פרק ${named.indexOf(x)+1}</span><h2>${esc(x.sec.t)}</h2>${x.sec.sub?`<p>${esc(x.sec.sub)}</p>`:''}</header>`:''}${x.qs.map(fieldHTML).join('')}</section>`).join('')}
      <button class="cta" type="submit">${IC.wa}<span>שליחה</span></button></form>
    </article></div>`;
}
/* read one question's answer from the page */
function readQ(el,q){
  if(q.k==='s'){const b=el.querySelector('.sig');return b.dataset.signed?b.querySelector('canvas').toDataURL('image/png'):''}
  if(q.k==='c')return [...el.querySelectorAll('.pick[aria-pressed=true]')].map(b=>b.textContent.trim());
  if(q.k==='scale'){const i=[...el.querySelectorAll('.pt')].findIndex(b=>b.getAttribute('aria-pressed')==='true');return i<0?null:i}
  if(q.k==='grid')return{rows:[...el.querySelectorAll('.grow')].map(r=>{const i=[...r.querySelectorAll('.gp')].findIndex(b=>b.getAttribute('aria-pressed')==='true');return i<0?null:i}),notes:[...el.querySelectorAll('.grow')].map(r=>r.querySelector('.gnote')?.value.trim()||'')};
  if(q.k==='tbl'){const cols=[...el.querySelectorAll('thead [data-c]')].map(s=>s.dataset.c),rows=[...el.querySelectorAll('.tb-r')].map(r=>r.dataset.rn),cells=rows.map(()=>[]);
    el.querySelectorAll('.tb-in').forEach(t=>{cells[+t.dataset.ri][+t.dataset.ci]=t.value.trim()});return{cells,cols,rows}}
  return el.querySelector('input,textarea,select').value.trim();
}
const answered=(q,v)=>q.k==='c'?v.length>0:q.k==='scale'?v!=null:q.k==='grid'?v.rows.every(x=>x!=null):q.k==='tbl'?v.cells.some(r=>r&&r.some(Boolean)):!!v;
/* the value a condition compares against: a label, or the chosen options */
function condMatch(src,v,want){if(src.k==='c')return v.includes(want);if(src.k==='scale')return v!=null&&src.o[v]===want;return v===want}
function bindFill(){
  const f=locate(st.id).f,fm=document.getElementById('fill'),byId=Object.fromEntries(f.qs.map(q=>[q.id,q]));
  const els=Object.fromEntries([...fm.querySelectorAll('.q')].map(e=>[e.dataset.id,e]));
  document.querySelectorAll('.sig').forEach(box=>{
    const cv=box.querySelector('canvas');
    const size=()=>{const r=cv.getBoundingClientRect(),dpr=devicePixelRatio||1;if(!r.width)return null;cv.width=r.width*dpr;cv.height=r.height*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);g.lineWidth=2.5;g.lineCap='round';g.lineJoin='round';g.strokeStyle='#1F2A3C';return g};
    let g=size(),on=false;const pt=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
    cv.onpointerdown=e=>{if(!g)g=size();on=true;box.dataset.signed=1;box.closest('.q').classList.remove('bad');cv.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...pt(e))};
    cv.onpointermove=e=>{if(on){g.lineTo(...pt(e));g.stroke()}};
    cv.onpointerup=cv.onpointercancel=()=>{on=false;refresh()};
    box.querySelector('.wipe').onclick=()=>{g&&g.clearRect(0,0,cv.width,cv.height);delete box.dataset.signed;refresh()};
  });
  /* visibility by conditions, and progress */
  function refresh(){
    const vis={};
    f.qs.forEach(q=>{if(q.k==='sec')return;const el=els[q.id];let show=true;
      if(q.show&&q.show.q&&byId[q.show.q]){const src=byId[q.show.q];show=vis[src.id]!==false&&condMatch(src,readQ(els[src.id],src),q.show.v)}
      vis[q.id]=show;el.hidden=!show});
    const req=f.qs.filter(q=>q.k!=='sec'&&vis[q.id]);
    const done=req.filter(q=>answered(q,readQ(els[q.id],q))).length;
    document.getElementById('prog').style.width=(req.length?done/req.length*100:0)+'%';
    document.querySelectorAll('.rail [data-jump]').forEach(b=>{const sec=document.getElementById(b.dataset.jump);
      const qs=[...sec.querySelectorAll('.q:not([hidden])')];const d=qs.filter(e=>answered(byId[e.dataset.id],readQ(e,byId[e.dataset.id]))).length;
      b.querySelector('.meter i').style.width=(qs.length?d/qs.length*100:100)+'%'});
    return vis;
  }
  tbFit(fm);fm.addEventListener('scroll',e=>{if(e.target.classList&&e.target.classList.contains('tbs'))tbFit(e.target.closest('.q'))},true);
  fm.addEventListener('input',e=>{if(e.target.classList.contains('tb-in')||e.target.classList.contains('px'))grow(e.target);e.target.closest('.q')?.classList.remove('bad');refresh()});
  fm.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.closest('.q');
    if(b.dataset.tbadd){tbAdd(q,b.dataset.tbadd,FILL_VARS);refresh();return}
    if(b.classList.contains('pick')){const multi=q.dataset.multi==='1',on=b.getAttribute('aria-pressed')!=='true';if(!multi)q.querySelectorAll('.pick').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed',on);
      q.querySelectorAll('.pr').forEach(r=>{const x=r.querySelector('.px'),show=r.querySelector('.pick').getAttribute('aria-pressed')==='true';r.classList.toggle('on',show);if(show&&x.hidden){x.hidden=false;x.classList.remove('px-in');void x.offsetWidth;x.classList.add('px-in');grow(x)}else if(!show)x.hidden=true})}
    else if(b.classList.contains('pt'))q.querySelectorAll('.pt').forEach(x=>x.setAttribute('aria-pressed',x===b&&x.getAttribute('aria-pressed')!=='true'));
    else if(b.classList.contains('gp'))b.parentNode.querySelectorAll('.gp').forEach(x=>x.setAttribute('aria-pressed',x===b&&x.getAttribute('aria-pressed')!=='true'));
    else return;
    q.classList.remove('bad');refresh()});
  document.querySelectorAll('.rail [data-jump]').forEach(b=>b.onclick=()=>{const t=document.getElementById(b.dataset.jump);const off=document.querySelector('.rail').offsetHeight+16;
    window.scrollTo({top:t.getBoundingClientRect().top+scrollY-off,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
  refresh();
  fm.onsubmit=async e=>{
    e.preventDefault();const vis=refresh();let first=null;const ans={};
    f.qs.forEach(q=>{if(q.k==='sec')return;const el=els[q.id];if(!vis[q.id]){ans[q.id]=undefined;return}const v=readQ(el,q);ans[q.id]=v;
      if(q.k==='c'&&q.more){const x={};el.querySelectorAll('.px').forEach(p=>{if(!p.hidden&&p.value.trim())x[p.dataset.o]=p.value.trim()});ans['x:'+q.id]=x}
      const bad=q.r&&!answered(q,v);el.classList.toggle('bad',bad);if(bad&&!first)first=el});
    if(first){first.scrollIntoView({behavior:'smooth',block:'center'});toast('יש עוד שדות חובה למלא');return}
    const btn=fm.querySelector('.cta'),lbl=btn.querySelector('span');btn.disabled=true;lbl.textContent='מכינים את המסמך…';
    try{sendSheet(await makePdf(f,ans),f,false)}
    catch(err){console.error(err);toast('לא הצלחנו להכין את המסמך. בדקו חיבור לאינטרנט')}
    finally{btn.disabled=false;lbl.textContent='שליחה'}
  };
}

/* =====================================================================
   rich text editor (form intro)
   ===================================================================== */
const RTE_BTNS=[['bold','<b>B</b>','הדגשה'],['italic','<i>I</i>','נטוי'],['underline','<u>U</u>','קו תחתון'],['insertUnorderedList',IC.ul,'תבליטים'],['insertOrderedList',IC.ol,'מספור']];
const rteHTML=(id,html,ph)=>`<div class="rte"><div class="rte-bar" role="toolbar" aria-label="עיצוב טקסט">${RTE_BTNS.map(([c,ic,l])=>`<button type="button" data-cmd="${c}" aria-label="${l}" title="${l}" aria-pressed="false">${ic}</button>`).join('')}</div><div class="rte-body" id="${id}" contenteditable="true" role="textbox" aria-multiline="true" data-ph="${esc(ph)}">${sanitize(html)}</div></div>`;
function bindRte(root,onChange){
  const body=root.querySelector('.rte-body'),bar=root.querySelector('.rte-bar');
  try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}
  const sync=()=>{bar.querySelectorAll('[data-cmd]').forEach(b=>{let on=false;try{on=document.queryCommandState(b.dataset.cmd)}catch(e){}b.setAttribute('aria-pressed',on)});body.classList.toggle('is-empty',!plain(body.innerHTML))};
  bar.addEventListener('mousedown',e=>e.preventDefault());
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-cmd]');if(!b)return;body.focus();document.execCommand(b.dataset.cmd,false,null);onChange(sanitize(body.innerHTML));sync()});
  body.addEventListener('input',()=>{onChange(sanitize(body.innerHTML));sync()});
  body.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text/plain'))});
  body.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['b','i','u'].includes(e.key.toLowerCase())){e.preventDefault();document.execCommand({b:'bold',i:'italic',u:'underline'}[e.key.toLowerCase()]);onChange(sanitize(body.innerHTML));sync()}});
  document.addEventListener('selectionchange',()=>{if(document.activeElement===body)sync()});
  sync();
}

/* =====================================================================
   builder: a calm outline of the form. every question shows as it will
   look; tapping one opens it for editing, one at a time.
   ===================================================================== */
const QTYPES=[
  ['t','פתוחה','text','תשובה קצרה או ארוכה'],
  ['c','בחירה','choice','עיגולים או תיבות סימון'],
  ['d','רשימה נפתחת','list','בחירה אחת מתוך רשימה'],
  ['scale','סולם','scale','דירוג בדרגות, למשל 1 עד 5'],
  ['grid','טבלת דירוג','gridI','כמה נושאים על אותו סולם'],
  ['tbl','טבלה','tableI','עמודות ושורות למילוי חופשי'],
  ['date','תאריך','cal','בחירה מלוח שנה'],
  ['s','חתימה','sign','חתימה באצבע על המסך'],
  ['sec','פרק','heading','כותרת שמחלקת את הטופס']];
const TYPE_OF=Object.fromEntries(QTYPES.map(x=>[x[0],x]));
function fixType(q){
  if((q.k==='c'||q.k==='d')&&!(q.o&&q.o.length))q.o=['',''];
  if((q.k==='scale'||q.k==='grid')&&!(q.o&&q.o.length>1&&q.o.length<=7))q.o=[...DEF_SCALE];
  if(q.k==='grid'&&!(q.rows&&q.rows.length))q.rows=['',''];
  if(q.k==='tbl'){if(!(q.cols&&q.cols.length))q.cols=['',''];if(!(q.rows&&q.rows.length))q.rows=['','','']}
  if(q.k==='sec'){q.r=false;delete q.show}
  return q;
}
const newQ=k=>fixType({id:nid('q'),k,t:'',r:false});
const LIMITS=(q,key)=>key==='o'&&(q.k==='scale'||q.k==='grid')?[2,7]:key==='cols'?[1,8]:[1,40];
const ADD_LABEL={o:'הוספת אפשרות',rows:'הוספת נושא',cols:'הוספת עמודה'};
const grow=el=>{if(!el)return;el.style.height='auto';el.style.height=el.scrollHeight+'px'};
addEventListener('resize',()=>{document.querySelectorAll('.tb-in,.px').forEach(t=>t.value&&grow(t));tbFit()});

function builderView(){
  const d=st.draft,c=catOf(st.cat);
  return `<div class="screen builder" style="${vars(c.p)}">
    <header class="b-top"><button class="back" id="bback">${IC.back}${c.name}</button><span class="mid"></span><button class="save-pill" id="bsave">${IC.check}שמירה</button></header>
    <section class="b-cover">
      <span class="b-kick">${c.name}</span>
      <textarea class="b-title" id="bt" rows="1" placeholder="שם הטופס" aria-label="שם הטופס">${esc(d.t)}</textarea>
      ${rteHTML('bd',d.desc,'פתיח לממלאים: הסבר, נהלים או הסכמה')}
    </section>
    <div class="ol" id="qs">${outline()}</div>
    <div class="b-add"><button class="main" id="addq">${IC.plus}שאלה</button></div>
  </div>`;
}

/* ---- a closed question: how it will look ---- */
function mini(q){
  const o=(q.o||[]).filter(Boolean),more=n=>n>0?`<span class="more">ועוד ${n}</span>`:'';let h='';
  if(q.k==='t')h=`<span class="ln-ph ${q.long?'tall':''}">${q.long?'תשובה ארוכה':'תשובה קצרה'}</span>`;
  else if(q.k==='c')h=o.length?o.slice(0,4).map(x=>`<span class="ch"><i class="${q.multi?'sq':''}"></i>${esc(x)}</span>`).join('')+more(o.length-4)+(q.more?`<span class="more">עם מקום לפירוט</span>`:''):`<span class="more">עדיין אין אפשרויות</span>`;
  else if(q.k==='d')h=`<span class="ln-ph">${o.length?`בחירה מתוך ${o.length} אפשרויות`:'רשימה ריקה'}</span>`;
  else if(q.k==='scale')h=`<span class="dots">${q.o.map((_,j)=>`<b>${j+1}</b>`).join('')}</span><span class="more">${esc(q.o[0]||'')} עד ${esc(q.o[q.o.length-1]||'')}</span>`;
  else if(q.k==='grid'){const r=(q.rows||[]).filter(Boolean);h=r.length?r.slice(0,3).map(x=>`<span class="ch">${esc(x)}</span>`).join('')+more(r.length-3):'';h+=`<span class="more">${q.o.length} דרגות${q.note?' · הערה לכל שורה':''}</span>`}
  else if(q.k==='tbl'){const c=(q.cols||[]).filter(Boolean),r=(q.rows||[]).filter(Boolean);h=`<span class="tbm" style="--c:${Math.max(1,q.cols.length)}">${q.cols.map(x=>`<i class="h">${esc(x)}</i>`).join('')}${q.cols.map(()=>'<i></i>').join('')}</span><span class="more">${q.cols.length} עמודות · ${(q.rows||[]).length} שורות${r.length?'':' ממוספרות'}${q.addRows||q.addCols?', אפשר להוסיף במילוי':''}</span>`}
  else if(q.k==='date')h=`<span class="ln-ph">יום · חודש · שנה</span>`;
  else if(q.k==='s')h=`<span class="sigl"></span>`;
  if(q.show){const src=st.draft.qs.find(x=>x.id===q.show.q);if(src)h+=`<span class="tag">${IC.branch}מוצג כשעונים „${esc(q.show.v||'?')}״ ל־${esc(src.t.slice(0,20))}${src.t.length>20?'…':''}</span>`}
  return `<div class="mini">${h}</div>`;
}

/* ---- the open question ---- */
function optList(q,key,mark){
  const arr=q[key]||[],[mn,mx]=LIMITS(q,key),ph=key==='cols'?'עמודה':key==='rows'?(q.k==='tbl'?'שורה':'נושא'):q.k==='scale'||q.k==='grid'?'דרגה':'אפשרות';
  return arr.map((v,j)=>`<div class="orow">${mark(j)}<input data-li="${key}" data-j="${j}" value="${esc(v)}" placeholder="${ph} ${j+1}" enterkeyhint="next">${arr.length>mn?`<button class="rm" data-rm="${key}" data-j="${j}" aria-label="הסרה">${IC.x}</button>`:''}</div>`).join('')
    +(arr.length<mx?`<button class="orow add" data-addli="${key}">${mark(arr.length,true)}${key==='o'&&(q.k==='scale'||q.k==='grid')?'הוספת דרגה':key==='rows'&&q.k==='tbl'?'הוספת שורה':ADD_LABEL[key]}</button>`:'');
}
const MK={circle:(q)=>()=>`<span class="mk ${q.multi?'sq':''}"></span>`,num:j=>`<span class="mk num">${j+1}</span>`,bar:()=>'<span class="mk bar"></span>'};
const tg=(key,on,label)=>`<button class="tg" data-tg="${key}" aria-pressed="${!!on}"><i>${IC.check}</i>${label}</button>`;
function condUI(q,i){
  if(!q.show)return '';
  const prev=st.draft.qs.slice(0,i).filter(x=>['c','d','scale'].includes(x.k)&&x.t.trim());
  const src=prev.find(x=>x.id===q.show.q),opts=src?(src.o||[]).filter(Boolean):[];
  return `<div class="ed-cond">${IC.branch}<span>מוצג רק אם</span>
    <div class="sel"><select data-cq aria-label="שאלה"><option value="">בוחרים שאלה</option>${prev.map(x=>`<option value="${x.id}" ${x.id===q.show.q?'selected':''}>${esc(x.t.slice(0,38))}</option>`).join('')}</select></div>
    <span>היא</span><div class="sel"><select data-cv aria-label="תשובה" ${src?'':'disabled'}><option value="">תשובה</option>${opts.map(o=>`<option ${o===q.show.v?'selected':''}>${esc(o)}</option>`).join('')}</select></div>
    ${prev.length?'':'<small>צריך קודם שאלת בחירה, רשימה או סולם עם ניסוח</small>'}</div>`;
}
function editor(q,i,n){
  const [,lab,ic]=TYPE_OF[q.k],isSec=q.k==='sec';let body='';
  if(q.k==='c')body=`<div class="ed-sec">${optList(q,'o',MK.circle(q))}</div>`;
  else if(q.k==='d')body=`<div class="ed-sec">${optList(q,'o',MK.num)}</div>`;
  else if(q.k==='scale')body=`<div class="ed-sec"><div class="ed-lab">דרגות, מהנמוכה לגבוהה</div>${optList(q,'o',MK.num)}</div>`;
  else if(q.k==='grid')body=`<div class="ed-sec"><div class="ed-lab">נושאים לדירוג</div>${optList(q,'rows',MK.bar)}</div><div class="ed-sec"><div class="ed-lab">דרגות</div>${optList(q,'o',MK.num)}</div>`;
  else if(q.k==='tbl')body=`<div class="ed-sec"><div class="ed-lab">עמודות</div>${optList(q,'cols',MK.bar)}<div class="ed-opt">${tg('addCols',q.addCols,'הממלאים יכולים להוסיף עמודות')}</div></div><div class="ed-sec"><div class="ed-lab">שורות <small>אפשר בלי שם, והשורות ימוספרו</small></div>${optList(q,'rows',MK.num)}<div class="ed-opt">${tg('addRows',q.addRows,'הממלאים יכולים להוסיף שורות')}</div></div>`;
  else if(q.k==='date')body=`<div class="ed-info">${IC.cal}במילוי ייפתח לוח שנה</div>`;
  else if(q.k==='s')body=`<div class="ed-info">${IC.sign}במילוי יופיע משטח לחתימה באצבע</div>`;
  const toggles=isSec?'':tg('r',q.r,'חובה')+(q.k==='t'?tg('long',q.long,'תשובה ארוכה'):q.k==='c'?tg('multi',q.multi,'כמה תשובות')+tg('more',q.more,'מקום לפירוט'):q.k==='grid'?tg('note',q.note,'הערה לכל שורה'):'');
  return `<div class="qc on ${isSec?'secc':''}" data-qi="${i}">
    <div class="ed-top"><button class="tbtn" data-type aria-label="סוג: ${lab}. שינוי">${IC[ic]}${lab}<span class="chev">${IC.down}</span></button><span class="sp"></span>
      <span class="n">${isSec?'':'שאלה '+n}</span>${GRIP}</div>
    <textarea class="ed-t" data-f="t" rows="1" placeholder="${isSec?'שם הפרק':q.k==='s'?'למשל: חתימת ההורה':q.k==='grid'?'למשל: תפקוד בגן':q.k==='tbl'?'למשל: מסגרות קודמות':'ניסוח השאלה'}" aria-label="${isSec?'שם הפרק':'ניסוח השאלה'}">${esc(q.t)}</textarea>
    ${isSec?`<input class="ed-sub" data-f="sub" value="${esc(q.sub||'')}" placeholder="שורת הסבר (לא חובה)" aria-label="הסבר לפרק">`:''}
    ${body}${condUI(q,i)}
    <div class="ed-foot">${toggles}<span class="sp"></span><button class="kebab" data-qmenu aria-label="עוד פעולות" aria-haspopup="menu" aria-expanded="false">${IC.dots}</button></div>
  </div>`;
}
function outline(){
  const qs=st.draft.qs;
  if(!qs.length)return `<div class="b-empty"><b>טופס ריק</b>מוסיפים שאלה ראשונה בכפתור למטה</div>`;
  let n=0,s=0;
  return qs.map((q,i)=>{
    const isSec=q.k==='sec';isSec?s++:n++;
    if(q.id===st.draft.act)return editor(q,i,n);
    if(isSec)return `<div class="sech" data-pick="${i}" role="button" tabindex="0"><span class="tx"><small>פרק ${s}</small><h4 class="${q.t?'':'ph'}">${esc(q.t)||'פרק בלי שם'}</h4>${q.sub?`<p>${esc(q.sub)}</p>`:''}</span>${GRIP}</div>`;
    return `<div class="qc pv" data-pick="${i}" role="button" tabindex="0"><div class="qh"><span class="qn">${n}</span><h4 class="${q.t?'':'ph'}">${esc(q.t)||'שאלה בלי ניסוח'}${q.r?'<span class="star">*</span>':''}</h4>${GRIP}</div>${mini(q)}</div>`;
  }).join('');
}

/* type picker: for a new question, or to change the open one */
function typeSheet(cur,pick){
  const c=catOf(st.cat);
  const sh=sheet(`<h2>${cur?'סוג השאלה':'איזו שאלה?'}</h2><p class="sub">${cur?'הניסוח נשמר כשמחליפים סוג':'בוחרים איך עונים עליה'}</p>
    <div class="tgrid">${QTYPES.filter(x=>x[0]!=="sec").map(([k,l,ic,h])=>`<button class="tcard" data-k="${k}" aria-pressed="${k===cur}"><span class="ico">${IC[ic]}</span><b>${l}</b><small>${h}</small></button>`).join('')}</div>`,vars(c.p));
  sh.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;closeSheet();pick(b.dataset.k)};
}

function bindBuilder(){
  const d=st.draft,box=document.getElementById('qs');
  const idx=()=>d.qs.findIndex(q=>q.id===d.act);
  const redraw=(focus)=>{const y=scrollY;box.innerHTML=outline();scrollTo(0,y);box.querySelectorAll('.ed-t').forEach(grow);
    const on=box.querySelector('.qc.on');if(on){on.scrollIntoView({block:'nearest',behavior:'smooth'});if(focus)(on.querySelector(focus)||on.querySelector('.ed-t')).focus({preventScroll:true})}};
  const open=(id,focus)=>{d.act=id;redraw(focus)};
  const insert=k=>{const q=newQ(k),i=idx();d.qs.splice(i>-1?i+1:d.qs.length,0,q);st.dirty=true;open(q.id,'.ed-t')};
  sortable(box,'.qc,.sech',window,(f,t)=>{moveIn(d.qs,f,t);st.dirty=true;
    d.qs.forEach((x,xi)=>{if(x.show){const si=d.qs.findIndex(y=>y.id===x.show.q);if(si<0||si>=xi)delete x.show}});const y=scrollY;box.innerHTML=outline();box.querySelectorAll('.ed-t').forEach(grow);scrollTo(0,y)});
  document.querySelector('.builder').addEventListener('click',e=>{if(d.act&&!e.target.closest('.qc.on,.b-add,.b-top,[data-pick]')){d.act=null;redraw()}});
  const bt=document.getElementById('bt');grow(bt);
  bt.oninput=()=>{d.t=bt.value.replace(/\n/g,' ');st.dirty=true;grow(bt)};
  bt.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('bd').focus()}};
  bindRte(document.querySelector('.b-cover'),html=>{d.desc=html;st.dirty=true});

  box.addEventListener('input',e=>{const c=e.target.closest('.qc.on');if(!c)return;const q=d.qs[+c.dataset.qi],ds=e.target.dataset;st.dirty=true;
    if(ds.f){q[ds.f]=ds.f==='t'?e.target.value.replace(/\n/g,' '):e.target.value;if(e.target.tagName==='TEXTAREA')grow(e.target)}
    else if(ds.li)q[ds.li][+ds.j]=e.target.value});
  box.addEventListener('change',e=>{const c=e.target.closest('.qc.on');if(!c)return;const q=d.qs[+c.dataset.qi],ds=e.target.dataset;st.dirty=true;
    if('cq' in ds){q.show={q:e.target.value,v:''};redraw()}else if('cv' in ds){q.show.v=e.target.value}});
  box.addEventListener('keydown',e=>{
    const t=e.target,c=t.closest('.qc.on');
    if(!c){if((e.key==='Enter'||e.key===' ')&&t.dataset.pick){e.preventDefault();open(d.qs[+t.dataset.pick].id)}return}
    const q=d.qs[+c.dataset.qi],ds=t.dataset;
    if(t.classList.contains('ed-t')&&e.key==='Enter'){e.preventDefault();(c.querySelector('[data-li]')||c.querySelector('.ed-sub'))?.focus()}
    if(!ds.li)return;const key=ds.li,j=+ds.j,[mn,mx]=LIMITS(q,key);
    if(e.key==='Enter'){e.preventDefault();if(j===q[key].length-1&&q[key].length<mx){q[key].push('');redraw(`[data-li="${key}"][data-j="${j+1}"]`)}else c.querySelector(`[data-li="${key}"][data-j="${j+1}"]`)?.focus()}
    else if(e.key==='Backspace'&&!t.value&&q[key].length>mn){e.preventDefault();q[key].splice(j,1);redraw(`[data-li="${key}"][data-j="${Math.max(0,j-1)}"]`)}
  });
  box.addEventListener('click',e=>{
    if(e.target.closest('[data-grip]'))return;
    const pick=e.target.closest('[data-pick]');if(pick){open(d.qs[+pick.dataset.pick].id);return}
    const b=e.target.closest('button');if(!b)return;const c=b.closest('.qc.on');if(!c)return;
    const i=+c.dataset.qi,q=d.qs[i],ds=b.dataset;
    st.dirty=true;
    if(ds.tg){q[ds.tg]=!q[ds.tg];b.setAttribute('aria-pressed',!!q[ds.tg]);if(ds.tg==='multi')redraw()}
    else if('type' in ds)typeSheet(q.k,k=>{if(k===q.k)return;q.k=k;fixType(q);redraw()});
    else if(ds.addli){q[ds.addli].push('');redraw(`[data-li="${ds.addli}"][data-j="${q[ds.addli].length-1}"]`)}
    else if(ds.rm){q[ds.rm].splice(+ds.j,1);redraw()}
    else if('qmenu' in ds){
      const A=(a,l,ic,dis,cls='')=>`<button role="menuitem" data-act="${a}" class="${cls}" ${dis?'disabled':''}>${IC[ic]}${l}</button>`;
      popMenu(b,A('dup','שכפול','dup')
        +(q.k==='sec'?'':A('cond',q.show?'ביטול ההצגה המותנית':'הצגה לפי תשובה','branch',i===0&&!q.show))
        +'<div class="sep"></div>'+A('del','מחיקה','trash',false,'danger'),a=>{
        if(a==='dup'){const cp=clone(q);cp.id=nid('q');d.qs.splice(i+1,0,cp);open(cp.id,'.ed-t')}
        else if(a==='cond'){if(q.show)delete q.show;else q.show={q:'',v:''};redraw()}
        else if(a==='del'){const gone=d.qs.splice(i,1)[0];d.qs.filter(x=>x.show&&x.show.q===gone.id).forEach(x=>delete x.show);d.act=null;redraw()}
      });
    }
  });
  document.getElementById('addq').onclick=()=>typeSheet(null,insert);
  document.getElementById('bback').onclick=()=>{if(!st.dirty){go('cat',{cat:st.cat});return}
    const sh=sheet(`<h2>לצאת בלי לשמור?</h2><p class="sub">השינויים בטופס לא יישמרו</p><div class="row2"><button class="btn ghost" id="stay">להישאר</button><button class="btn" id="leave" style="background:var(--danger)">יציאה</button></div>`);
    sh.querySelector('#stay').onclick=closeSheet;sh.querySelector('#leave').onclick=()=>{st.dirty=false;go('cat',{cat:st.cat})}};
  document.getElementById('bsave').onclick=()=>{
    if(!d.t.trim()){flag(bt);bt.focus();bt.scrollIntoView({block:'center'});return}
    const bad=d.qs.find(q=>!q.t.trim());if(bad){open(bad.id,'.ed-t');flag(document.querySelector('.qc.on .ed-t'));return}
    const qs=d.qs.map(q=>{const x=clone(q);x.t=x.t.trim();
      if(x.o){x.o=x.o.map(s=>s.trim()).filter(Boolean);if(!x.o.length)x.o=(x.k==='scale'||x.k==='grid')?[...DEF_SCALE]:['כן','לא'];if((x.k==='scale'||x.k==='grid')&&x.o.length<2)x.o=[...DEF_SCALE]}
      if(x.cols){x.cols=x.cols.map(s=>s.trim()).filter(Boolean);if(!x.cols.length)x.cols=['פרטים']}
      if(x.rows&&x.k==='tbl'){x.rows=x.rows.map(s=>s.trim());if(x.rows.some(Boolean))x.rows=x.rows.filter(Boolean)}
      else if(x.rows){x.rows=x.rows.map(s=>s.trim()).filter(Boolean);if(!x.rows.length)x.rows=['כללי']}
      if(x.show&&!(x.show.q&&x.show.v))delete x.show;if(x.sub!=null)x.sub=x.sub.trim();return x});
    const desc=plain(d.desc)?sanitize(d.desc):'';
    if(st.id){const f=locate(st.id).f;Object.assign(f,{t:d.t.trim(),desc,qs});if(f.short)delete f.short}
    else FORMS[st.cat].push({id:nid(),t:d.t.trim(),desc,qs});
    save();st.dirty=false;go('cat',{cat:st.cat});toast('הטופס נשמר');
  };
}

/* =====================================================================
   popover menu (three dots)
   ===================================================================== */
let menuEl=null,menuBtn=null;
function closeMenu(){if(menuEl){menuEl.remove();menuEl=null}if(menuBtn){menuBtn.setAttribute('aria-expanded','false');menuBtn=null}}
function popMenu(btn,html,onAct){
  if(menuBtn===btn){closeMenu();return}closeMenu();
  const m=document.createElement('div');m.className='menu';m.setAttribute('role','menu');m.innerHTML=html;document.body.append(m);
  const r=btn.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight;
  let left=Math.min(Math.max(8,r.left),innerWidth-mw-8),top=r.bottom+6,oy='top';
  if(top+mh>innerHeight-8){top=r.top-mh-6;oy='bottom'}
  Object.assign(m.style,{left:left+'px',top:Math.max(8,top)+'px'});m.style.setProperty('--oy',oy);m.style.setProperty('--ox',(r.left+r.width/2-left)+'px');
  menuEl=m;menuBtn=btn;btn.setAttribute('aria-expanded','true');m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  m.onclick=e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;closeMenu();onAct(b.dataset.act)};
}
function openMenu(btn,id){
  const L=locate(id);if(!L)return;const f=L.f,k=kindOf(f),n=FORMS[L.cat].length;
  const A=(act,label,ic,cls='',dis=false)=>`<button role="menuitem" data-act="${act}" class="${cls}" ${dis?'disabled':''}>${IC[ic]}${label}</button>`;
  const mv='<div class="sep"></div>'+A('sort','סידור בגרירה','grip','',n<2);
  const html=k==='form'?A('fill','מילוי כאן','pen')+A('blank','טופס ריק להדפסה','print')+A('copy','העתקת קישור','copy')+A('qr','קוד QR לסריקה','qr')+mv+'<div class="sep"></div>'+A('edit','עריכת הטופס','edit')+A('del','מחיקה','trash','danger')
    :k==='pack'?A('open','פתיחה','open')+mv+'<div class="sep"></div>'+A('del','מחיקה','trash','danger')
    :k==='link'?A('open','פתיחה','open')+A('copy','העתקת קישור','copy')+A('qr','קוד QR לסריקה','qr')+mv+'<div class="sep"></div>'+A('edit','עריכה','edit')+A('del','מחיקה','trash','danger')
    :A('edit','שינוי שם','edit')+mv+'<div class="sep"></div>'+A('del','מחיקת הכותרת','trash','danger');
  popMenu(btn,html,a=>act(a,id));
}
async function act(a,id){
  const L=locate(id);if(!L)return;const f=L.f;
  if(a==='sort'){st.reorder=true;render()}
  else if(a==='fill')go('fill',{id});
  else if(a==='open'){if(isPack(f))go('pack',{id});else openUrl(f.u)}
  else if(a==='copy'){try{await navigator.clipboard.writeText(shareUrl(f));toast('הקישור הועתק')}catch(e){toast('לא הצלחנו להעתיק')}}
  else if(a==='qr')qrSheet(f);
  else if(a==='blank'){toast('מכינים מסמך…');try{sendSheet(await makePdf(f,null,{blank:true}),f,true)}catch(e){console.error(e);toast('לא הצלחנו להכין את המסמך')}}
  else if(a==='edit'){const k=kindOf(f);if(k==='form')go('builder',{id,cat:L.cat,draft:{t:f.t,desc:f.desc||'',qs:clone(f.qs)},dirty:false});else if(k==='link')linkSheet(L.cat,f);else divSheet(L.cat,f)}
  else if(a==='del'){FORMS[L.cat].splice(L.i,1);save();render();
    toast(kindOf(f)==='div'?'הכותרת נמחקה':'נמחק',{label:'ביטול',run:()=>{FORMS[L.cat].splice(L.i,0,f);save();render()}})}
}

/* =====================================================================
   bottom sheets
   ===================================================================== */
const flag=el=>{if(!el)return;el.classList.remove('need');void el.offsetWidth;el.classList.add('need');el.addEventListener('input',()=>el.classList.remove('need'),{once:true})};
function closeSheet(){document.querySelectorAll('.scrim,.sheet').forEach(e=>e.remove())}
function sheet(html,style='',cls=''){
  closeSheet();document.getElementById('toast').classList.remove('on');
  const sc=document.createElement('div');sc.className='scrim';sc.onclick=closeSheet;
  const sh=document.createElement('div');sh.className='sheet'+(cls?' '+cls:'');sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');if(style)sh.setAttribute('style',style);
  sh.innerHTML='<div class="grab"></div>'+html;document.body.append(sc,sh);return sh;
}
function addSheet(cid){
  const c=catOf(cid);
  const sh=sheet(`<h2>הוספה ל${c.name}</h2><p class="sub">מה מוסיפים?</p>
    <button class="opt" data-k="form"><span class="dot">${IC.doc}</span><span><b>טופס דיגיטלי</b><small>שאלות, פרקים, סולמות וחתימה</small></span></button>
    <button class="opt" data-k="link"><span class="dot">${IC.link}</span><span><b>קישור</b><small>מסמך, גיליון או טופס חיצוני</small></span></button>
    <button class="opt" data-k="div"><span class="dot">${IC.heading}</span><span><b>כותרת ביניים</b><small>מחלקת את הרשימה לקבוצות</small></span></button>`,vars(c.p));
  sh.onclick=e=>{const b=e.target.closest('[data-k]');if(b)addKind(cid,b.dataset.k)};
}
function addKind(cid,k){if(k==='form')go('builder',{id:null,cat:cid,draft:{t:'',desc:'',qs:[],act:null},dirty:false});else if(k==='link')linkSheet(cid);else divSheet(cid)}
function addMenu(btn,cid){
  const B=(k,ic,l,h)=>`<button role="menuitem" class="two" data-act="${k}">${IC[ic]}<span class="mi">${l}<span class="mi-sub">${h}</span></span></button>`;
  popMenu(btn,B('form','doc','טופס דיגיטלי','שאלות, פרקים וחתימה')+B('link','link','קישור','מסמך או טופס חיצוני')+B('div','heading','כותרת ביניים','מחלקת את הרשימה'),k=>addKind(cid,k));
}
/* a large code to scan from the parent's phone, e.g. in a meeting */
function qrSVG(t){const q=QR(0,'M');q.addData(t);q.make();const n=q.getModuleCount(),m=3,s=n+m*2;let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c+m} ${r+m}h1v1h-1z`;
  return `<svg viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" role="img" aria-label="קוד QR לטופס"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#1F2A3C"/></svg>`}
function qrSheet(f){const L=locate(f.id),c=catOf(L?L.cat:st.cat),u=shareUrl(f);
  sheet(`<h2>${esc(f.t)}</h2><p class="sub">סורקים במצלמה של הטלפון, והטופס נפתח למילוי</p><div class="qr-card">${qrSVG(u)}</div><p class="qr-url" dir="ltr">${esc(u.replace(/^https?:\/\//,''))}</p><button class="btn ghost" id="qrx">סגירה</button>`,vars(c.p),'mid qr-sh');
  document.getElementById('qrx').onclick=closeSheet}
/* a short text dialog that adds a row or column name */
function nameSheet(title,label,style,done){
  const sh=sheet(`<h2>${title}</h2><div class="field"><label for="nmv">${label}</label><input id="nmv" autocomplete="off" enterkeyhint="done"></div><button class="btn" id="nmok">${IC.plus}הוספה</button>`,style,'mid');
  const go=()=>{const v=sh.querySelector('#nmv').value.trim();if(!v){toast('חסר שם');return}closeSheet();done(v)};
  sh.querySelector('#nmok').onclick=go;sh.querySelector('#nmv').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}
function linkSheet(cid,f){
  const c=catOf(cid);
  const sh=sheet(`<h2>${f?'עריכת קישור':'קישור חדש'}</h2>
    <div class="field"><label for="lt">שם שיופיע ברשימה</label><input id="lt" value="${esc(f?.t||'')}" autocomplete="off"></div>
    <div class="field"><label for="lu">כתובת</label><input id="lu" type="url" inputmode="url" dir="ltr" value="${esc(f?.u||'')}" placeholder="https://" autocomplete="off"></div>
    <button class="btn" id="lsave">${IC.check}שמירה</button>`,vars(c.p),'mid');
  sh.querySelector('#lsave').onclick=()=>{
    const t=sh.querySelector('#lt').value.trim();let u=sh.querySelector('#lu').value.trim();
    if(!t||!u){toast('צריך שם וכתובת');return}if(!/^https?:\/\//i.test(u))u='https://'+u;
    try{new URL(u)}catch(e){toast('הכתובת לא תקינה');return}
    if(f)Object.assign(f,{t,u});else FORMS[cid].push({id:nid(),t,u});save();closeSheet();render();toast('נשמר');
  };
}
function divSheet(cid,f){
  const c=catOf(cid);
  const sh=sheet(`<h2>${f?'שינוי שם הכותרת':'כותרת ביניים חדשה'}</h2>
    <div class="field"><label for="dt">שם הכותרת</label><input id="dt" value="${esc(f?.d||'')}" autocomplete="off"></div>
    <button class="btn" id="dsave">${IC.check}שמירה</button>`,vars(c.p));
  sh.querySelector('#dt').focus();
  sh.querySelector('#dsave').onclick=()=>{const t=sh.querySelector('#dt').value.trim();if(!t){toast('חסר שם');return}
    if(f)f.d=t;else FORMS[cid].push({id:nid(),d:t});save();closeSheet();render();toast('נשמר')};
}
const fileName=(f,blank)=>`${f.t.replace(/[\\/:*?"<>|]/g,'').slice(0,60)}${blank?' - להדפסה':''}.pdf`;
/* inside a hosted preview, files go through the host's save prompt */
let DL=null;(async()=>{try{if(window.claude&&typeof claude.use==='function')DL=await claude.use('downloads')}catch(e){}})();
function download(blob,name){
  if(DL){DL.save({filename:name,data:blob}).catch(e=>{const c=e&&e.code;if(c==='rejected_extension')toast('בתצוגה הזו אי אפשר לשמור קובץ מהסוג הזה');else if(c!=='declined')toast('לא הצלחנו לשמור את הקובץ')});return}
const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},1500)}
/* same flow as the original app: the finished document opens a small "send" window */
function sendSheet(blob,f,blank){
  const name=fileName(f,blank),file=new File([blob],name,{type:'application/pdf'});
  const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));
  const sh=sheet(`<div class="sh-head"><h2>שליחת המסמך</h2><button class="x-btn" aria-label="סגירה">${IC.x}</button></div>
    <div class="docchip"><span class="dot">${IC.pdf}</span><span><b>${esc(f.t)}</b><small>${blank?'טופס ריק להדפסה':'מסמך מוכן לשליחה'}</small></span><button class="peek" aria-label="תצוגה מקדימה">${IC.eye}</button></div>
    <button class="btn wa big" id="dshare">${IC.wa}שלח</button>
    <button class="btn line" id="ddl">${IC.download}הורדה למכשיר</button>`);
  sh.querySelector('.x-btn').onclick=closeSheet;
  sh.querySelector('.peek').onclick=()=>window.open(URL.createObjectURL(blob),'_blank');
  /* phones share the file straight to WhatsApp; computers (whose share menu often has no WhatsApp)
     and any failed share get the file saved plus WhatsApp opened, with the steps shown in the window */
  const manual=()=>{download(blob,name);openUrl('https://wa.me/?text='+encodeURIComponent(f.t));
    sh.querySelector('#dshare').insertAdjacentHTML('beforebegin',`<ol class="steps"><li>המסמך <b>${esc(name)}</b> ירד ${MOBILE?'לטלפון':'למחשב'}</li><li>בוואטסאפ שנפתח בוחרים את איש הקשר</li><li>${MOBILE?'מצרפים את הקובץ בכפתור המהדק (קובץ / מסמך)':'גוררים את הקובץ לשיחה, או מצרפים אותו בכפתור המהדק'}</li></ol>`);
    const b=sh.querySelector('#dshare');b.innerHTML=IC.wa+'לפתוח שוב את וואטסאפ';b.onclick=()=>openUrl('https://wa.me/?text='+encodeURIComponent(f.t))};
  sh.querySelector('#dshare').onclick=async()=>{
    if(canShare&&MOBILE){try{await navigator.share({files:[file],title:f.t});closeSheet()}catch(e){if(e&&e.name!=='AbortError')manual()}return}
    manual()};
  sh.querySelector('#ddl').onclick=()=>{download(blob,name);closeSheet()};
}

/* =====================================================================
   PDF: minimal A4, the service logo in the top-left corner
   ===================================================================== */
const LOGO_URL='https://media.base44.com/images/public/6ab4d7b96754ad1e552e88c8/fccb08d70_.png',LOGO_SRC={x:103,y:71,w:1344,h:622};
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(i);i.src=src});
let logoP=null,jspP=null;
function loadLogo(){
  if(!logoP)logoP=fetch(LOGO_URL).then(r=>r.ok?r.blob():Promise.reject()).then(b=>new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(b)}))
    .then(loadImg).then(i=>i.naturalWidth?i:null).catch(()=>null);
  return logoP;
}
function loadJsPDF(){
  if(window.jspdf)return Promise.resolve(window.jspdf.jsPDF);
  if(!jspP)jspP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
    s.onload=()=>res(window.jspdf.jsPDF);s.onerror=()=>{jspP=null;s.remove();rej(new Error('jspdf'))};document.head.append(s)});
  return jspP;
}
/* formatted intro → blocks of styled runs */
function htmlBlocks(html){
  const doc=new DOMParser().parseFromString(`<div>${sanitize(html)}</div>`,'text/html');const out=[];let cur=null;
  const flush=()=>{if(cur&&cur.runs.some(r=>r.t.trim()))out.push(cur);cur=null};
  const start=(list=null,n=0)=>{flush();cur={list,n,runs:[]}};
  const walk=(node,sty)=>{for(const c of node.childNodes){
    if(c.nodeType===3){if(!cur)start();cur.runs.push({t:c.textContent,...sty});continue}
    const tg=c.tagName;
    if(tg==='BR'){start(null);continue}
    if(tg==='UL'||tg==='OL'){let n=0;for(const li of c.children){start(tg.toLowerCase(),++n);walk(li,sty);flush()}continue}
    if(tg==='P'||tg==='DIV'){start();walk(c,sty);flush();continue}
    const s2={...sty};if(tg==='B'||tg==='STRONG')s2.b=1;if(tg==='I'||tg==='EM')s2.i=1;if(tg==='U')s2.u=1;walk(c,s2)}};
  walk(doc.body.firstChild,{});flush();return out;
}
async function makePdf(f,ans,{blank=false}={}){
  await Promise.all([document.fonts.load('600 16px Rubik'),document.fonts.load('400 16px Rubik'),document.fonts.load('italic 400 16px Rubik')]);
  const [JsPDF,logo]=await Promise.all([loadJsPDF(),loadLogo()]);
  const W=794,H=1123,M=62,K=2.2,CW=W-M*2,TOP=52,BOTTOM=H-74,R=W-M,IND=24;
  const cv=document.getElementById('pdfc');cv.width=Math.round(W*K);cv.height=Math.round(H*K);
  const g=cv.getContext('2d');
  const FONT=(w,s,it)=>`${it?'italic ':''}${w} ${s}px Rubik, Arial, sans-serif`;
  const wrap=(t,font,max)=>{g.font=font;const out=[];String(t??'').split('\n').forEach(p=>{const ws=p.trim().split(/\s+/).filter(Boolean);if(!ws.length)return;let cur='';
    for(const w of ws){const x=cur?cur+' '+w:w;if(g.measureText(x).width>max&&cur){out.push(cur);cur=w}else cur=x}out.push(cur)});return out};
  const rtl=(t,x,y,font,color)=>{g.font=font;g.fillStyle=color;g.direction='rtl';g.textAlign='right';g.textBaseline='alphabetic';g.fillText(t,x,y)};
  const ltrR=(t,x,y,font,color)=>{g.font=font;g.fillStyle=color;g.direction='ltr';g.textAlign='right';g.textBaseline='alphabetic';g.fillText(t,x,y)};
  const hr=(x1,x2,y,c='#D3D8DF',w=.8)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y);g.lineTo(x2,y);g.stroke()};
  const mark=(x,y,sq)=>{g.strokeStyle='#8A94A3';g.lineWidth=1;g.beginPath();if(sq)g.rect(x-10,y-9,10,10);else g.arc(x-5,y-4,5,0,Math.PI*2);g.stroke()};
  const date=new Date().toLocaleDateString('he-IL',{day:'2-digit',month:'2-digit',year:'numeric'});
  const B=[];
  /* intro: styled runs laid out word by word, right to left */
  htmlBlocks(f.desc||'').forEach((blk,bi,arr)=>{
    const words=[];blk.runs.forEach(r=>r.t.split(/(\s+)/).forEach(w=>{if(w&&!/^\s+$/.test(w))words.push({w,b:r.b,i:r.i,u:r.u})}));
    const ind=blk.list?18:0,max=CW-ind,lines=[];let line=[],lw=0;
    words.forEach(o=>{g.font=FONT(o.b?600:400,12.5,o.i);o.wd=g.measureText(o.w).width;o.sp=g.measureText(' ').width;
      if(lw+o.wd>max&&line.length){lines.push(line);line=[];lw=0}line.push(o);lw+=o.wd+o.sp});
    if(line.length)lines.push(line);
    lines.forEach((ln,li)=>B.push({h:20+(li===lines.length-1?(bi===arr.length-1?12:5):0),draw:y=>{
      if(li===0&&blk.list){if(blk.list==='ol')ltrR(`${blk.n}.`,R,y+14,FONT(400,12.5),'#4A5568');else{g.fillStyle='#4A5568';g.beginPath();g.arc(R-4,y+10,2.1,0,Math.PI*2);g.fill()}}
      let x=R-ind;ln.forEach(o=>{rtl(o.w,x,y+14,FONT(o.b?600:400,12.5,o.i),o.b?'#1F2A3C':'#4A5568');if(o.u)hr(x-o.wd,x,y+16.5,'#4A5568',.7);x-=o.wd+o.sp})}}));
  });
  let n=0;
  (f.qs||[]).forEach(q=>{
    if(q.k==='sec'){
      const tl=wrap(q.t,FONT(700,15),CW);
      tl.forEach((l,i)=>B.push({h:24,keep:true,gap:i===0?22:0,draw:y=>rtl(l,R,y+18,FONT(700,15),'#1F2A3C')}));
      if(q.sub)wrap(q.sub,FONT(400,11.5),CW).forEach(l=>B.push({h:18,keep:true,draw:y=>rtl(l,R,y+13,FONT(400,11.5),'#6B7280')}));
      B.push({h:10,keep:true,draw:y=>hr(M,R,y+4,'#1F2A3C',.8)});
      return;
    }
    if(!blank&&ans&&ans[q.id]===undefined)return;   /* hidden by a condition */
    n++;const v=ans?ans[q.id]:null;const no=n;
    const tl=wrap(q.t,FONT(600,13.5),CW-IND);
    tl.forEach((l,i)=>B.push({h:21,keep:true,gap:i===0?14:0,draw:y=>{if(!i)ltrR(String(no),R,y+15,FONT(600,12.5),'#9AA3AF');rtl(l,R-IND,y+15,FONT(600,13.5),'#1F2A3C')}}));
    const AR=R-IND,ans1=(t,c='#374151')=>wrap(t,FONT(400,13),CW-IND).forEach(l=>B.push({h:21,draw:y=>rtl(l,AR,y+15,FONT(400,13),c)}));
    const dash=()=>B.push({h:21,draw:y=>rtl('—',AR,y+15,FONT(400,13),'#A0A8B4')});
    if(q.k==='s'){
      B.push({h:70,draw:async y=>{if(!blank&&v){const im=await loadImg(v);const s=Math.min(200/im.width,56/im.height);g.drawImage(im,AR-im.width*s,y+4,im.width*s,im.height*s)}hr(AR-240,AR,y+64,'#9AA3AF')}});
    }else if(q.k==='grid'){
      if(blank){
        B.push({h:20,draw:y=>rtl(q.o.map((o,i)=>`${i+1} ${o}`).join('   ·   '),AR,y+14,FONT(400,11),'#6B7280')});
        q.rows.forEach(r=>B.push({h:26,draw:y=>{rtl(r,AR,y+17,FONT(500,12.5),'#374151');q.o.forEach((o,i)=>{const x=M+4+i*34;g.strokeStyle='#8A94A3';g.lineWidth=1;g.beginPath();g.arc(x+8,y+12,8,0,Math.PI*2);g.stroke();g.font=FONT(400,9.5);g.fillStyle='#6B7280';g.direction='ltr';g.textAlign='center';g.fillText(String(i+1),x+8,y+15.5)});hr(M,AR,y+25,'#EEF0F3')}}));
      }else q.rows.forEach((r,ri)=>{const x=v.rows[ri];
        B.push({h:22,draw:y=>{rtl(r,AR,y+15,FONT(500,12.5),'#374151');g.font=FONT(500,12.5);const w=g.measureText(r).width;rtl(x==null?'—':`${x+1} – ${q.o[x]}`,AR-w-16,y+15,FONT(400,12.5),x==null?'#A0A8B4':'#1F2A3C');hr(M,AR,y+21,'#EEF0F3')}});
        if(v.notes[ri])wrap(v.notes[ri],FONT(400,11.5,true),CW-IND-12).forEach(l=>B.push({h:18,draw:y=>rtl(l,AR-12,y+13,FONT(400,11.5,true),'#6B7280')}))});
    }else if(q.k==='tbl'){
      const cols=(!blank&&v&&v.cols)||q.cols,rows0=(!blank&&v&&v.rows)||(q.rows&&q.rows.length?q.rows:['']),named=rows0.some(Boolean),rows=blank&&q.addRows?[...rows0,'','']:rows0,TW=AR-M,rnW=named?Math.min(TW*.28,130):24,cw=(TW-rnW)/cols.length,P=6;
      if(!blank&&!rows0.some((_,i)=>((v&&v.cells[i])||[]).some(Boolean)))dash();else{
      const hf=FONT(600,11.5),cf=FONT(400,12),rf=FONT(500,12),lines=(t,w,font)=>t?wrap(t,font,w-P*2):[];
      const box=(x1,x2,y,hh,fill)=>{if(fill){g.fillStyle=fill;g.fillRect(x1,y,x2-x1,hh)}g.strokeStyle='#C9CFD8';g.lineWidth=.7;g.strokeRect(x1,y,x2-x1,hh)};
      const hl=cols.map(c=>lines(c,cw,hf)),hh=Math.max(1,...hl.map(l=>l.length))*15+10;
      B.push({h:hh,keep:true,draw:y=>{box(AR-rnW,AR,y,hh,'#F3F5F8');cols.forEach((c,i)=>{const r=AR-rnW-i*cw;box(r-cw,r,y,hh,'#F3F5F8');hl[i].forEach((l,j)=>rtl(l,r-P,y+16+j*15,hf,'#1F2A3C'))})}});
      rows.forEach((rn,ri)=>{if(!blank&&!((v&&v.cells[ri])||[]).some(Boolean))return;const rl=named?lines(rn,rnW,rf):[blank&&ri>=rows0.length?'':String(ri+1)],cl=cols.map((c,ci)=>blank?[]:lines(((v&&v.cells[ri])||[])[ci]||'',cw,cf));
        const rh=Math.max(blank?30:26,Math.max(rl.length,...cl.map(l=>l.length))*16+10);
        B.push({h:rh,draw:y=>{box(AR-rnW,AR,y,rh);rl.forEach((l,j)=>rtl(l,AR-P,y+17+j*16,named?rf:FONT(400,11),named?'#374151':'#9AA3AF'));
          cols.forEach((c,i)=>{const r=AR-rnW-i*cw;box(r-cw,r,y,rh);cl[i].forEach((l,j)=>rtl(l,r-P,y+17+j*16,cf,'#1F2A3C'))})}})})}
    }else if(blank&&(q.k==='c'||q.k==='d'||q.k==='scale')){
      (q.o||[]).forEach((o,i)=>B.push({h:22,draw:y=>{mark(AR,y+15,q.k==='c'&&q.multi);rtl(q.k==='scale'?`${i+1} – ${o}`:o,AR-18,y+15,FONT(400,12.5),'#374151')}}));
    }else if(blank){
      const k=q.long?3:1;for(let i=0;i<k;i++)B.push({h:28,draw:y=>hr(M,AR,y+24)});
    }else{
      const x=q.k==='c'&&ans['x:'+q.id];
      if(x&&Object.keys(x).length){v.forEach(l=>{ans1(l,'#1F2A3C');if(x[l])wrap(x[l],FONT(400,12,true),CW-IND-14).forEach(t=>B.push({h:19,draw:y=>rtl(t,AR-14,y+14,FONT(400,12,true),'#4A5568')}))});return}
      const t=q.k==='c'?v.join(', '):q.k==='scale'?(v==null?'':`${v+1} – ${q.o[v]}`):q.k==='date'?fmtDate(v):v;
      if(t)ans1(t);else dash();
    }
  });

  /* header (page 1) */
  const lh=46,lw=logo?Math.round(lh*LOGO_SRC.w/LOGO_SRC.h):110;
  const titleL=wrap(f.t,FONT(700,21),CW-lw-28);
  const headH=Math.max(lh,titleL.length*28)+14+18;
  /* paginate (a title stays with the start of its answer) */
  const pages=[[]];let y=TOP+headH+16;const contTop=TOP+34;
  for(let i=0;i<B.length;i++){
    const b=B[i];y+=b.gap||0;
    let need=b.h;if(b.keep){let j=i;while(B[j]&&B[j].keep)j++;need=B.slice(i,j+1).reduce((s,x)=>s+x.h+(x.gap||0),0)}
    if(y+need>BOTTOM&&pages[pages.length-1].length){pages.push([]);y=contTop+(b.gap?6:0)}
    pages[pages.length-1].push({b,y});y+=b.h;
  }
  const pdf=new JsPDF({orientation:'portrait',unit:'mm',format:'a4',compress:true});
  for(let p=0;p<pages.length;p++){
    g.setTransform(K,0,0,K,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H);
    if(p===0){
      if(logo)g.drawImage(logo,LOGO_SRC.x,LOGO_SRC.y,LOGO_SRC.w,LOGO_SRC.h,M,TOP,lw,lh);
      else{g.direction='rtl';g.textAlign='left';g.fillStyle='#1F2A3C';g.font=FONT(700,15);g.fillText('שפ״ח שדרות',M,TOP+20);g.font=FONT(400,10.5);g.fillStyle='#6B7280';g.fillText('השירות הפסיכולוגי-חינוכי',M,TOP+37)}
      const th=titleL.length*28,tt=TOP+Math.max(0,(lh-th)/2);
      titleL.forEach((l,i)=>rtl(l,R,tt+21+i*28,FONT(700,21),'#1F2A3C'));
      const hy=TOP+Math.max(lh,th)+14;
      rtl(blank?'טופס למילוי ידני':`תאריך: ${date}`,R,hy+4,FONT(400,11.5),'#6B7280');
      hr(M,R,hy+16,'#1F2A3C',1);
    }else{rtl(f.t,R,TOP+12,FONT(600,12),'#6B7280');hr(M,R,TOP+22)}
    for(const {b,y} of pages[p])await b.draw(y);
    ltrR(`${p+1} / ${pages.length}`,M+40,H-38,FONT(400,10.5),'#9AA3AF');
    rtl('שפ״ח שדרות · מרחב דיגיטלי',R,H-38,FONT(400,10.5),'#9AA3AF');
    if(p)pdf.addPage();
    pdf.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297,undefined,'FAST');
  }
  return pdf.output('blob');
}

/* =====================================================================
   referral pack: tick forms, pick one format for all of them, send together
   ===================================================================== */
const PACK=[['school','שאלון ביה״ס','צוות ביה״ס','ביה״ס'],['gan','שאלון גננת','צוות הגן','גננת'],['parents','שאלון הורים','הורה','הורים'],
  ['int-school','מעקב התערבויות ביה״ס','צוות ביה״ס','התערבויות'],['int-gan','מעקב התערבויות גן','צוות הגן','התערבויות']];
const KITS=[['הפנייה מביה״ס',['school','parents','int-school']],['הפנייה מהגן',['gan','parents','int-gan']]];
const FMTS=[['web','דיגיטלי'],['docx','וורד'],['pdf','PDF להדפסה']];
const PKIC={
  web:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18h3"/></svg>',
  docx:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M8.5 12l1.5 5 2-4 2 4 1.5-5"/></svg>',
  pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  tick:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'};
const pk={sel:new Set(),fmt:(()=>{try{const v=localStorage.getItem('pk-fmt');return FMTS.some(x=>x[0]===v)?v:'web'}catch(e){return 'web'}})()};
const pkUrl=(k,fmt=pk.fmt)=>fmt==='web'?`${location.origin}/forms/${k}/index.html`:`${location.origin}/forms/${fmt==='docx'?'word':'pdf'}/${k}.${fmt}`;
const pkPicked=()=>PACK.filter(p=>pk.sel.has(p[0]));
const pkText=ks=>'שאלוני הפנייה לאבחון – שפ״ח שדרות\n\n'+ks.map(([k,t])=>`${t}:\n${pkUrl(k)}`).join('\n\n');
const PKC={};
const pkBlob=(k,fmt=pk.fmt)=>PKC[fmt+k]||(PKC[fmt+k]=fetch(pkUrl(k,fmt)).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.blob()}).catch(e=>{delete PKC[fmt+k];throw e}));
const pkFile=async([k,t])=>new File([await pkBlob(k)],`${t}.${pk.fmt}`,{type:pk.fmt==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
function packView(){
  const L=locate(st.id);if(!L)return home();const f=L.f,c=catOf(L.cat),n=pk.sel.size;
  const kitOn=ks=>ks.length===n&&ks.every(k=>pk.sel.has(k));
  return `<div class="screen fit shell pkscr">${side(c.id)}<div class="main" style="${vars(c.p)}">
    <header class="top"><button class="back" data-cat="${c.id}">${IC.back}${c.name}</button></header>
    <div class="pk" id="pk">
      <h1 class="pk-h">${esc(f.t)}</h1><p class="pk-sub">מסמנים טפסים, בוחרים פורמט ושולחים יחד</p>
      <div class="pk-top"><div><h2 class="pk-l" id="pkfl">פורמט לכל הטפסים</h2>
      <div class="pk-fmt" role="radiogroup" aria-labelledby="pkfl">${FMTS.map(([k,l])=>`<button role="radio" aria-checked="${pk.fmt===k}" data-pkf="${k}">${PKIC[k]}<span>${l}</span></button>`).join('')}</div></div>
      <div><h2 class="pk-l">ערכות מוכנות</h2>
      <div class="pk-kits">${KITS.map(([nm,ks],i)=>{const on=kitOn(ks);return `<button aria-pressed="${on}" data-pkk="${i}"><i class="ck">${on?PKIC.tick:''}</i><b>${nm}</b><span>${ks.map(k=>PACK.find(p=>p[0]===k)[3]).join(' · ')}</span></button>`}).join('')}</div></div></div>
      <h2 class="pk-l">הטפסים</h2>
      <div class="pk-list"><div class="pk-colh" style="grid-area:hs">בית ספר</div><div class="pk-colh" style="grid-area:hg">גן</div>${PACK.map(([k,t,w])=>{const on=pk.sel.has(k);return `<div class="pk-row${on?' on':''}" style="grid-area:${k.replace('-','')}"><button class="pk-pick" role="checkbox" aria-checked="${on}" data-pkr="${k}"><i class="box">${on?PKIC.tick:''}</i><span><b>${t}</b><small>${w}</small></span></button><a class="pk-eye" href="${esc(pkUrl(k,'web'))}" target="_blank" rel="noopener" aria-label="תצוגה מקדימה: ${t}" title="תצוגה מקדימה">${IC.eye}</a></div>`}).join('')}</div>
    </div>
    <div class="pk-bar${n?'':' off'}"><button class="btn wa" data-pksend ${n?'':'disabled'}>${IC.wa}${n?(n===1?'שליחת טופס אחד בוואטסאפ':`שליחת ${n} טפסים בוואטסאפ`):'מסמנים טפסים כדי לשלוח'}</button></div>
  </div></div>`;
}
/* fetch the files ahead of the tap, so sharing on a phone starts at once */
function bindPack(){if(pk.fmt!=='web')pkPicked().forEach(p=>pkBlob(p[0]).catch(()=>{}))}
function packClick(d){
  if(d.pkf){pk.fmt=d.pkf;try{localStorage.setItem('pk-fmt',pk.fmt)}catch(e){}}
  else if(d.pkk){const ks=KITS[+d.pkk][1],on=ks.length===pk.sel.size&&ks.every(k=>pk.sel.has(k));pk.sel=new Set(on?[]:ks)}
  else if(d.pkr){pk.sel.has(d.pkr)?pk.sel.delete(d.pkr):pk.sel.add(d.pkr)}
  else if('pksend' in d)return pkSend();
  else if('pkqr' in d)return pkQr();
  else if('pkcopy' in d){navigator.clipboard.writeText(pkText(pkPicked())).then(()=>toast('הקישורים הועתקו'),()=>toast('לא הצלחנו להעתיק'));return}
  /* swap only the pack's own parts, so nothing else on the page redraws or flashes */
  const t=document.createElement('div');t.innerHTML=packView();
  ['.pk-fmt','.pk-kits','.pk-list','.pk-bar'].forEach(q=>{const a=document.querySelector(q),b=t.querySelector(q);if(a&&b)a.replaceWith(b)});
  bindPack();
}
async function pkSend(){
  const ks=pkPicked();if(!ks.length)return;
  if(pk.fmt==='web'){openUrl('https://wa.me/?text='+encodeURIComponent(pkText(ks)));return}
  let files;try{files=await Promise.all(ks.map(pkFile))}catch(e){console.error(e);toast('לא הצלחנו להכין את הקבצים');return}
  if(MOBILE&&navigator.canShare&&navigator.canShare({files})){try{await navigator.share({files});return}catch(e){if(e&&e.name==='AbortError')return}}
  /* computers, and phones that cannot share files: save them and open WhatsApp with the steps */
  files.forEach((x,i)=>setTimeout(()=>download(x,x.name),i*450));
  openUrl('https://wa.me/');
  const c=catOf(locate(st.id)?.cat||st.cat);
  const sh=sheet(`<div class="sh-head"><h2>שליחת ${files.length} קבצים</h2><button class="x-btn" aria-label="סגירה">${IC.x}</button></div>
    <ol class="steps"><li>הקבצים ירדו ${MOBILE?'לטלפון':'למחשב'}: ${files.map(x=>`<b>${esc(x.name)}</b>`).join(', ')}</li><li>בוואטסאפ שנפתח בוחרים את איש הקשר</li><li>${MOBILE?'מצרפים את הקבצים בכפתור המהדק (קובץ / מסמך)':'גוררים את הקבצים לשיחה, או מצרפים אותם בכפתור המהדק'}</li></ol>
    <button class="btn wa big" id="pkwa">${IC.wa}לפתוח שוב את וואטסאפ</button>`,vars(c?c.p:'lilac'),'mid');
  sh.querySelector('.x-btn').onclick=closeSheet;sh.querySelector('#pkwa').onclick=()=>openUrl('https://wa.me/');
}
function pkQr(){
  const ks=pkPicked();if(!ks.length)return;const c=catOf(locate(st.id)?.cat||st.cat);
  const sh=sheet(`<div class="sh-head"><h2>קודים לסריקה</h2><button class="x-btn" aria-label="סגירה">${IC.x}</button></div><p class="sub">כל קוד פותח טופס אחד בטלפון של מי שסורק</p>
    <div class="pk-qrs">${ks.map(([k,t])=>`<figure><div class="qr-card">${qrSVG(pkUrl(k))}</div><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`,vars(c?c.p:'lilac'),'mid qr-sh pk-qsh');
  sh.querySelector('.x-btn').onclick=closeSheet;
}

/* =====================================================================
   render & events
   ===================================================================== */
function render(){
  const v=st.view;closeMenu();
  app.innerHTML=`<div class="view">${v==='home'?home():v==='cat'?catView():v==='people'?peopleView():v==='fill'?fillView():v==='pack'?packView():builderView()}</div>`;
  if(v==='home'){
    const R=document.getElementById('res'),q=document.getElementById('q'),G=document.getElementById('grid'),X=document.getElementById('qclear');
    const upd=()=>{const has=!!st.q.trim();G.hidden=has;R.hidden=!has;X.hidden=!has;if(has)R.innerHTML=results()};
    upd();q.oninput=()=>{st.q=q.value;upd()};X.onclick=e=>{e.preventDefault();st.q='';q.value='';upd();q.focus()};
  }
  const sq=document.getElementById('sq');if(sq)sq.oninput=()=>{st.q=sq.value;go('home');const q=document.getElementById('q');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}};
  if(v==='fill'&&document.getElementById('fill'))bindFill();
  if(v==='builder')bindBuilder();
  if(v==='pack')bindPack();
  if(v==='cat'&&st.reorder){const L=document.getElementById('catlist');sortable(L,'.item,.group',L.scrollHeight>L.clientHeight+4?L:window,(f,t)=>{const y=L.scrollTop;moveIn(FORMS[st.cat],f,t);save();render();const L2=document.getElementById('catlist');L2.scrollTop=y;L2.children[t]?.classList.add('moved')})}
  document.querySelector('.list')?.addEventListener('scroll',closeMenu,{passive:true});
}
document.addEventListener('click',e=>{
  if(menuEl&&!e.target.closest('.menu')&&!e.target.closest('[aria-haspopup]'))closeMenu();
  const t=e.target.closest('button');if(!t||t.closest('.menu')||t.closest('.sheet')||t.closest('#qs')||t.closest('.b-add')||t.closest('#fill')||t.closest('.rte'))return;const d=t.dataset;
  if(d.menu)openMenu(t,d.menu);
  else if(d.addmenu)addMenu(t,d.addmenu);
  else if(d.copyurl){const f=locate(d.copyurl)?.f;if(f)navigator.clipboard.writeText(shareUrl(f)).then(()=>toast('הקישור הועתק'),()=>toast('לא הצלחנו להעתיק'))}
  else if(d.qr){const f=locate(d.qr)?.f;if(f)qrSheet(f)}
  else if('endsort' in d){st.reorder=false;render();toast('הסדר נשמר')}
  else if(d.go)go(d.go);
  else if(d.cat)go('cat',{cat:d.cat});
  else if(d.add)addSheet(d.add);
  else if(d.open){const L=locate(d.open);if(!L)return;if(L.f.qs)go('fill',{id:d.open});else if(isPack(L.f))go('pack',{id:d.open});else openUrl(L.f.u)}
  else if(d.pkf||d.pkk||d.pkr||'pksend' in d||'pkqr' in d||'pkcopy' in d)packClick(d);
  else if(d.filter!==undefined){st.filter=d.filter||null;render()}
  else if(d.vcf)saveContact(PEOPLE[+d.vcf]);
  else if('addperson' in d)peopleAddMenu(t);
  else if(d.pmenu)personMenu(t,+d.pmenu);
  else if(d.wacard)sendContact(PEOPLE[+d.wacard]);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(menuEl){const b=menuBtn;closeMenu();b?.focus()}else closeSheet()}});
addEventListener('resize',closeMenu);
addEventListener('hashchange',()=>{const id=linkTarget();const L=id&&locate(id);if(L&&L.f.qs){st.shared=true;go('fill',{id:L.f.id})}});

/* deep link: #f=<id> opens the form ready to fill */
(function boot(){
  const id=linkTarget();const L=id&&locate(id);
  if(L&&L.f.qs){st.view='fill';st.id=L.f.id;st.shared=true}
  render();
})();

}
