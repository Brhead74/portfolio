{
const $=i=>document.getElementById(i),E=Engine,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const PC={w:'#f7ecc0',u:'#6cb8f2',b:'#17141b',r:'#f47c62',g:'#5fc685'};
const ORD='wubrg',ids=c=>[...ORD].filter(x=>c.i.includes(x)),CN={w:'White',u:'Blue',b:'Black',r:'Red',g:'Green'};
const NAME={uw:'Azorius',bu:'Dimir',br:'Rakdos',gr:'Gruul',gw:'Selesnya',bw:'Orzhov',ru:'Izzet',bg:'Golgari',rw:'Boros',gu:'Simic',buw:'Esper',bru:'Grixis',bgr:'Jund',grw:'Naya',guw:'Bant',bgw:'Abzan',ruw:'Jeskai',bgu:'Sultai',brw:'Mardu',gru:'Temur'};
const idName=c=>{const n=c.i.length;return n==0?'Colourless':n==1?'Mono-'+CN[c.i].toLowerCase():n==5?'Five-colour':n==4?'Four-colour (no '+CN[[...ORD].find(x=>!c.i.includes(x))].toLowerCase()+')':NAME[[...c.i].sort().join('')]};
const pips=c=>`<span class="ps">${(ids(c).length?ids(c):['c']).map(pip).join('')}</span>`;
const askFor=c=>{const p=c.pairs||[];if(!p.length)return'';const n=p.length,l=p[0].l;   // what this commander still needs beside it
  if(l=='Partner with'&&n==1)return'Partner: '+short(p[0].c.n);
  return({Background:'Pick a Background',Doctor:'Pick a Doctor',Companion:'Pick a companion','Background chooser':'Pick a commander'}[l]||'Pick a partner')+` (${n})`};
const idRow=(c,ask)=>`<div class="band">${pips(c)}<span>${idName(c)}</span>${ask&&canFlip(c)?flipBtn(c):''}${ask&&askFor(c)?`<button data-pair>${esc(askFor(c))}</button>`:!(ask&&canFlip(c))&&c.i.length>1&&c.i.length<4?`<small>${ids(c).map(x=>CN[x]).join(', ')}</small>`:''}</div>`;
const pip=s=>{s=s.toLowerCase();const h=s.split('/').filter(x=>PC[x]),bg=h.length>1?`linear-gradient(135deg,${PC[h[0]]} 50%,${PC[h[1]]} 50%)`:PC[h[0]]||'#cfc8bd';
  return`<span class="pip" style="background:${bg}${h.includes('b')?';color:#fff;box-shadow:0 0 0 1.5px #ffffff9e':''}">${esc(h.length>1?'':s.toUpperCase().replace('/P','').slice(0,3))}</span>`};
const mana=t=>esc(t).replace(/\{([^}]+)\}/g,(_,s)=>pip(s));
const short=n=>n.split(',')[0];

/* Flat poster colours: ground, ink on it, and a deeper tone for one-colour commanders */
const COL={w:['#f3e4ad','#1b171f','#dcc47a'],u:['#1f66b8','#ffffff','#143f77'],b:['#2a2430','#ffffff','#1b171f'],r:['#d3341c','#ffffff','#9c2110'],g:['#1c7a43','#ffffff','#11532c'],c:['#a9b1ba','#1b171f','#7f8993']};
const cols=c=>ids(c).length?ids(c):['c'];
const stripes=(c,dir='90deg')=>{const a=cols(c).map(x=>COL[x][0]);if(a.length==1)a.push(COL[cols(c)[0]][2]);const n=a.length;return`linear-gradient(${dir},${a.map((x,i)=>`${x} ${100*i/n}% ${100*(i+1)/n}%`).join(',')})`};
const block=(c,i)=>{const a=cols(c);return a.length>1?COL[a[i%a.length]]:[COL[a[0]][i%2?2:0],COL[a[0]][1]]};
/* Colour blocks behind the card, one per colour, with the name set as large as it will go */
const fade=(e,a,b,ms=320)=>calm()?null:e.animate([{opacity:a},{opacity:b}],{duration:ms,easing:'ease-out'});
function poster(c){const a=cols(c),b=a.length>1?a.map(x=>COL[x][0]):[COL[a[0]][0],COL[a[0]][2],COL[a[0]][0]],n=b.length,S=document.body.style;
  $('amb').innerHTML=b.map(x=>`<i style="background:${x}"></i>`).join('');$('amb').style.gridTemplateRows=n==2?'1fr 1fr':`var(--tb) repeat(${n-2},1fr) var(--bb)`;
  S.setProperty('--ti',COL[a[0]][1]);S.setProperty('--bi',COL[a[a.length-1]][1]);$('big').dataset.t=short(c.n.split(' // ')[0]).toUpperCase();fitBig()}
const ctx=document.createElement('canvas').getContext('2d');
/* One line or two, whichever lets the words be bigger */
function fit2(t,W,H){ctx.font='100px Anton, Impact, sans-serif';const w=x=>ctx.measureText(x).width/100,ws=t.split(' ');let best={s:Math.min(H,W/w(t)),l:[t]};
  for(let i=1;i<ws.length;i++){const l=[ws.slice(0,i).join(' '),ws.slice(i).join(' ')],s=Math.min(H/2,W/Math.max(...l.map(w)));if(s>best.s*1.08)best={s,l}}return best}
function fitBig(){const e=$('big'),t=e.dataset.t;if(!t||!e.clientHeight)return;const b=fit2(t,e.clientWidth-4,e.clientHeight);e.innerHTML=b.l.map(x=>`<span>${esc(x)}</span>`).join('');e.style.fontSize=b.s*.99+'px'}
addEventListener('resize',fitBig);document.fonts?.load('100px Anton').then(fitBig,()=>{});

/* Real card scans show wherever the page may load Scryfall images; drawings and text stand in where it may not. */
let pics=false;
const url=(s,v,side='front')=>`https://cards.scryfall.io/${v}/${side}/${s[0]}/${s[1]}/${esc(s)}.jpg`;
/* Second faces. x: 'b' = printed on the back, 'f' = same image upside down, an id = the melded card, '' = nothing to turn over */
const scan=(s,x,on,v='normal')=>!on||x=='f'?url(s,v):x=='b'?url(s,v,'back'):url(x,v);
const SHARE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8.300 10.700 7.400-4.200M8.300 13.300l7.400 4.200"/><circle cx="18" cy="5" r="2.700"/><circle cx="6" cy="12" r="2.700"/><circle cx="18" cy="19" r="2.700"/></svg>',DONE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4.500 12.500 5 5 10-11"/></svg>';
const FLIP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-3.500L3 10M3 4v6h6M4 13a8 8 0 0 0 14.500 3.500L21 14M21 20v-6h-6"/></svg>';
const flipBtn=c=>`<button class="flipb" data-flip aria-label="${c.f.l=='meld'?'See what it melds into':'Show the other side'}: ${esc(c.f.n)}">${FLIP}${c.f.l=='meld'?'Meld':'Flip'}</button>`;
const canFlip=c=>!!c.f?.k||c.f?.l=='meld';
const zd=(s,n,x,bn)=>`data-z="${esc(s)}" data-n="${esc(n)}"${x?` data-x="${esc(x)}" data-bn="${esc(bn)}"`:''}`,zc=c=>zd(c.s,c.n,c.f?.k,c.f?.n);
const dfc=x=>x?`<span class="dfc" title="Has another side">${FLIP}</span>`:'';
const face=(c,on)=>on?{...c,p:null,h:null,L:null,...c.f,k:c.k,i:c.f.i}:{...c,o:c.o.split('\n//\n')[0]};
const art=c=>pics&&c.s?`<img alt="" loading="lazy" src="${url(c.s,'art_crop')}">`:`<i class="st" style="background:${stripes(c)}"></i>`;
/* A card drawn from its real text, for where scans can't load */
const paper=(f,by)=>`<div class="paper"><div class="pn"><b>${esc(f.n)}</b><span class="cost">${mana(f.m||'')}</span></div><div class="pa" style="background:${stripes(f,'112deg')}"><span>${esc(f.n[0])}</span></div><div class="pt"><b>${esc(f.ty)}</b>${f.p!=null?`<span>${esc(f.p)}/${esc(f.h)}</span>`:f.L!=null?`<span>Loyalty ${esc(f.L)}</span>`:''}</div><div class="px" tabindex="0">${lines(f.o)}${by?`<p class="by">Art by ${esc(by)}</p>`:''}</div></div>`;
/* Rules text of suggested cards: fetched once, right after the first card is on screen */
let TX=null;
/* Known combos, from Commander Spellbook. Without combos.json the app simply shows no combo tags. */
let CB=null;const front=n=>n.split(' // ')[0];
async function loadCombos(){try{const i=$('combos');let d;if(i)d=JSON.parse(i.textContent);else{const r=await fetch('combos.json');if(!r.ok)return;d=await r.json()}
  const by=new Map(),pos=new Map(D.sup.map(s=>[front(s.n),s]));D.any.forEach(c=>pos.set(front(c.n),c));
  d.combos.forEach((x,k)=>x[2].forEach(i=>{const n=front(d.cards[i][0]);by.has(n)?by.get(n).push(k):by.set(n,[k])}));CB={...d,by,pos};E.setCombos(d);
  if(cur&&!busy)$('info').innerHTML=info(cur);if($('dlg').open&&shown){const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y}}catch{}}
/* Combos with this card that fit the colours. With "mates", only those whose other cards are all among them. */
const combos=(n,i,mates)=>CB?(CB.by.get(front(n))||[]).map(k=>CB.combos[k]).filter(x=>[...x[1]].every(c=>i.includes(c))&&(!mates||x[2].every(j=>{const o=front(CB.cards[j][0]);return o==front(n)||mates.has(o)}))):[];
const uses=(x,n)=>x[2].some(j=>front(CB.cards[j][0])==front(n));
/* The tag: with your commander first, then with the rest of this build, then a known piece in these colours */
function comboTag(n,c,mates){if(!CB)return'';const all=combos(n,c.i),cm=c.two||[c],w=all.filter(x=>cm.some(o=>uses(x,o.n))),b=w.length?w:mates?combos(n,c.i,mates):[];
  if(!all.length)return'';const l=cm.some(o=>o.n==n)?`${all.length} known combo${all.length>1?'s':''}`:w.length?'Combo with '+esc(short(cm.find(o=>uses(w[0],o.n)).n)):b.length?'Combo in this build':'Combo piece';
  return`<button class="ctag${b.length?' hot':''}" data-combo="${esc(n)}">${l}</button>`}
function comboList(n,c,only){const cm=c.two||[c],s=combos(n,c.i),h=x=>only&&cm.some(o=>uses(x,o.n)&&front(o.n)!=front(n))?0:1,l=s.map((x,i)=>[h(x),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,6).map(x=>x[2]);
  return`<div class="cbs"><h3 tabindex="-1">Combos with ${esc(short(front(n)))}</h3><p>${s.length} known in these colours${s.length>6?', most played first':''}.</p>${l.map(x=>`<section><h4>${esc(x[3].map(i=>CB.res[i]).join(' and ').replace(/ and Infinite/,' and infinite'))}</h4><div class="g">${x[2].map(j=>{const[a,,s]=CB.cards[j],q=CB.pos.get(front(a)),t=full(q?.n||a);return`<article class="cx">${pics||t?real({o:'',ty:'',m:'',...t,n:q?.n||a,s:q?.s||s,u:q?.u,sd:q?.sd,bn:q?.bn}):`<div class="paper"><div class="pn"><b>${esc(a)}</b></div></div>`}${pics?'':`<a href="${sf(a)}" target="_blank" rel="noopener">See the printed card</a>`}</article>`}).join('')}</div><a class="btn btn-soft" href="https://commanderspellbook.com/combo/${esc(x[0])}/" target="_blank" rel="noopener">How it works</a></section>`).join('')}<p class="by">Combos from <a href="https://commanderspellbook.com" target="_blank" rel="noopener">Commander Spellbook</a></p><button class="btn btn-light" data-shut>Back to the build</button></div>`}
/* Real player decks from Archidekt. Without decks.json the app simply has no "What players run" part. */
let XT={},SUP=null;
async function loadDecks(){try{const i=$('decks');let d;if(i)d=JSON.parse(i.textContent);else{const r=await fetch('decks.json');if(!r.ok)return;d=await r.json()}
  XT=d.x||{};SUP=new Map(D.sup.map(s=>[s.n,s]));E.setDecks(d);$('src').hidden=false;if($('dlg').open&&shown){const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y}}catch{}}
let wide=false;
const poss=n=>n+(/s$/.test(n)?"'":"'s");
function crowdPart(c,nm){const r=E.crowd(c);if(!r)return'';
  const row=(q,gem)=>{const o=D.name.get(q.n),s=SUP.get(q.n)||o||{...q,bn:XT[q.n]?.f?.n||''};return{...s,n:q.n,tag:`In ${q.k} of ${q.of} ${r.own&&r.from.length<2?'':esc(short(q.by.n))+' '}decks`}};
  const n=r.from.reduce((a,f)=>a+f.n,0),l=wide?r.run:r.run.slice(0,10);
  return`<section class="crowd"><h3>What players run</h3><p>${r.own?`From ${n} public ${esc(nm)} decks on <a href="https://archidekt.com" target="_blank" rel="noopener">Archidekt</a>. These cards show up here far more than in other decks of the same colours.`:`I have no player decks for ${esc(nm)} yet. These come from commanders that play alike: ${esc(r.from.map(f=>short(f.c.n)).join(', '))}.`}</p>
${li(l.map(q=>row(q)),c)}${r.run.length>10?`<div class="acts2"><button class="btn btn-soft" data-wide>${wide?'Show fewer':`Show all ${r.run.length}`}</button></div>`:''}
${r.gems.length>3?`<h5>Hidden gems</h5><p>A few of these brewers play them. Hardly anyone else does.</p>${li(r.gems.map(q=>row(q,1)),c)}`:''}</section>`}
/* Who built those decks: small print at the very end of the page */
function credits(c){const r=E.crowd(c);if(!r)return'';const l=[...new Map(r.from.flatMap(f=>f.by).filter(x=>x[1])).entries()];if(!l.length)return'';
  const w=l.map(([id,u])=>`<a href="https://archidekt.com/decks/${+id}" target="_blank" rel="noopener">${esc(u)}</a>`).join(', ');
  return l.length>30?`<details class="src"><summary>Player decks from Archidekt, by ${l.length} builders</summary><p>${w}</p></details>`:`<p class="src">Player decks from Archidekt, built by ${w}.</p>`}
async function loadText(){try{const i=$('texts');TX=i?JSON.parse(i.textContent):await(await fetch('text.json')).json();if($('dlg').open){const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y}}catch{}}
const full=n=>{const c=D.name.get(n);const t=TX?.[n]||XT[n];return c||(t?{n,...t}:null)};
const probe=()=>new Promise(r=>{const i=new Image(),d=v=>r(v);i.onload=()=>d(true);i.onerror=()=>d(false);setTimeout(d,4000,false);i.src=url(D.cmd[0].s,'small')});

/* ---- state ---- */
const KEY='commander-match-1';let hist=[],epoch=0,P={},m=E.fresh(),D,cur=null,nxt=null,F={colors:'',mode:'mix',pool:'all'},store=null,busy=false,sinceMatch=9;
const pack=()=>({h:hist.map(([k,a])=>k+a).join(''),e:epoch,f:{...F},p:Object.entries(P).map(([a,b])=>a+b).join('')});
const unpair=s=>Object.fromEntries((String(s||'').match(/[0-9a-f]{12}/g)||[]).map(x=>[x.slice(0,6),x.slice(6)]).filter(([a,b])=>D.any.get(a)?.pairs.some(o=>o.c.k==b)));
const unpack=s=>(String(s||'').match(/[0-9a-f]{6}[012]/g)||[]).map(x=>[x.slice(0,6),+x[6]]).filter(x=>D.by.has(x[0]));
let tm,writing=false,dirty=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(pack()))}catch{}clearTimeout(tm);tm=setTimeout(push,900)}
async function push(){if(!store)return;if(writing){dirty=true;return}writing=true;try{await store.set(pack())}catch{}writing=false;if(dirty){dirty=false;push()}}
async function sync(){
  try{const c=window.claude;if(!c?.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
    const id=await user.id();if(!id)return;const ref=db.doc('data/users/'+id+'/profile'),s=await ref.get();if(s.metadata?.fromCache)return;
    store=ref;const r=s.exists?s.data():null;
    if(r&&r.e>=epoch){const old=unpack(r.h);if(r.e>epoch)hist=old;else{const has=new Set(old.map(x=>x[0]));hist=[...old,...hist.filter(x=>!has.has(x[0]))]}
      P=r.e>epoch?unpair(r.p):{...unpair(r.p),...P};epoch=r.e;m=E.replay(hist);if(cur&&m.seen.has(cur.c.k))deal();else side()}
    if(hist.length)save()}catch{}}

/* ---- swipe deck ---- */
const filt=()=>({...F,year:2026});
const lines=o=>o.split('\n').filter(Boolean).map(l=>`<p>${mana(l)}</p>`).join('');
const PART={adventure:'Adventure',prepare:'Spell on the same card',meld:'Melds into',flip:'Flips into'};
const oracle=c=>lines(face(c).o)+(c.f?`<h4>${PART[c.f.l]?PART[c.f.l]+': ':'Other side: '}${esc(c.f.n)} ${mana(c.f.m)}</h4><p>${esc(c.f.ty)}${c.f.p!=null?` ${esc(c.f.p)}/${esc(c.f.h)}`:''}</p>${lines(c.f.o)}`:'');
const themes=c=>[...c.r.slice(0,3).map(r=>'r'+r),...c.t.map(t=>'t'+t)];
function why(o){
  if(o.why=='wild')return`Wildcard: do you like ${esc(E.label('t'+o.t))}?`;
  if(o.why=='warm')return`Learning your taste, ${Math.min(10,m.count+1)} of 10`;
  const r=E.reasons(m,o.c);return r.length?'Because you like '+esc(r.join(' and ')):'A change of pace'}
/* Under the card: colours and pairing, what it does, why it's here */
const info=o=>{const c=o.c;return`${idRow(c,true)}<p class="sum"><span>${esc([...themes(c).slice(0,combos(c.n,c.i).length?2:3).map(E.label),...(combos(c.n,c.i).length?['Combo piece']:[])].join(', ')||'No clear theme')}</span>${m.count>=10?`<b>${E.fit(m,c)}% fit</b>`:''}</p><p class="sum"><span>${why(o)}</span></p>`};
/* The part of a card that turns over: the scan, or the drawn version where images can't load */
function turn(o,on){const c=o.c,f=face(c,on);
  const in1=pics&&c.s?`<img class="scan${on&&c.f.k=='f'?' r180':''}" draggable="false" ${zc(c)} alt="${esc(f.n+'. '+f.ty+'. '+f.o)}" src="${scan(c.s,c.f?.k,on)}">`:paper(on||canFlip(c)?f:{...f,o:f.o+(c.f?`\n${c.f.n} ${c.f.m} ${c.f.ty}\n${c.f.o}`:'')},c.a);
  return`<div class="foil">${in1}<i class="sheen"></i><i class="glare"></i></div>`}
function cardEl(o,under){
  const c=o.c,e=document.createElement('article'),pic=pics&&c.s;e.className='mc'+(under?' under':'')+(pic?' pic':'');if(under)e.inert=true;
  e.innerHTML=`<div class="turn"><div class="turn" data-t>${turn(o)}</div></div>
<span class="stamp y">Brew it</span><span class="stamp n">Pass</span><span class="stamp s">Must brew</span>`;
  return e}
/* Foil: the card leans toward the pointer, the drag or the phone, and the sheen slides with it */
const REST=[0,0];let aim=REST,raf=0;
function lean(x,y){if(calm())return;aim=[Math.max(-1,Math.min(1,x)),Math.max(-1,Math.min(1,y))];raf||=requestAnimationFrame(()=>{raf=0;const S=$('deck').style,[a,b]=aim;S.setProperty('--ry',(a*11).toFixed(1)+'deg');S.setProperty('--rx',(-b*9).toFixed(1)+'deg');S.setProperty('--gx',(50+a*50).toFixed(0)+'%');S.setProperty('--gy',(34+b*22).toFixed(0)+'%');S.setProperty('--fo',Math.min(1,Math.hypot(a,b)*1.6).toFixed(2))})}
addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||!cur)return;const r=$('deck').getBoundingClientRect();lean((e.clientX-r.left-r.width/2)/r.width*1.5,(e.clientY-r.top-r.height/2)/r.height*1.5)});
document.addEventListener('pointerleave',()=>lean(...REST));
let g0=null;const gyro=e=>{if(e.gamma==null)return;g0??=[e.gamma,e.beta];g0=[g0[0]*.985+e.gamma*.015,g0[1]*.985+e.beta*.015];lean((e.gamma-g0[0])/18+REST[0],(e.beta-g0[1])/18+REST[1])};
if(typeof DeviceOrientationEvent!='undefined'){if(DeviceOrientationEvent.requestPermission){$('gyro').hidden=!matchMedia('(pointer:coarse)').matches;$('gyro').onclick=async()=>{try{if(await DeviceOrientationEvent.requestPermission()=='granted'){addEventListener('deviceorientation',gyro);$('gyro').hidden=true}else $('gyro').textContent='Motion is off for this site'}catch{$('gyro').textContent='Motion is not available here'}}}else addEventListener('deviceorientation',gyro)}
/* one pass of light when a new card lands */
function sweep(){if(calm())return;$('deck').lastElementChild.querySelector('.glare')?.animate([{backgroundPosition:'100% 50%',opacity:1},{backgroundPosition:'0% 50%',opacity:1}],{duration:650,easing:'ease-in-out'})}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* turn something over: edge-on, swap, back again */
async function spin(e,swap){if(calm()){swap();return}
  await e.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(90deg)'}],{duration:150,easing:'ease-in'}).finished;swap();
  e.animate([{transform:'perspective(900px) rotateY(-90deg)'},{transform:'perspective(900px) rotateY(0)'}],{duration:190,easing:'ease-out'})}
let turned=false,turning=false;
async function flip(){if(!cur||busy||turning||!canFlip(cur.c))return;const o=cur,t=$('deck').lastElementChild.querySelector('[data-t]');turning=true;
  try{await spin(t,()=>{if(cur===o){turned=!turned;t.innerHTML=turn(o,turned)}})}finally{turning=false}}
function deal(keep,soft){
  clearTimeout(swapT);const was=soft&&!calm()&&$('deck').lastElementChild;
  cur=keep||E.next(m,filt());nxt=cur&&E.next(m,filt(),[cur.c.k]);busy=false;
  const d=$('deck');d.replaceChildren();
  if(!cur){$('info').innerHTML=$('big').innerHTML=$('big').dataset.t='';d.innerHTML='<div id="empty"><h2>No commanders left here</h2><p>You have swiped every one that fits. Loosen the colours or the pool in the filters.</p><button class="btn btn-light" data-clear>Clear filters</button></div>'}
  else{if(nxt)d.append(cardEl(nxt,true));const e=cardEl(cur);d.append(e);drag(e);turned=false;poster(cur.c);$('info').innerHTML=info(cur);sweep();if(pics&&canFlip(cur.c))new Image().src=scan(cur.c.s,cur.c.f.k,true)}
  for(const i of['no','yes','sup','peek'])$(i).disabled=!cur;side();
  if(was){was.inert=true;was.classList.add('gone');d.prepend(was);
    was.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(18px) scale(.96)'}],{duration:340,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>was.remove();
    d.lastElementChild.animate([{transform:'scale(.95)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'})}}
function swipe(a,quiet){   // quiet: the builds were just open, so they don't open again
  if(!cur||busy)return;busy=true;clearTimeout(swapT);const o=cur,e=$('deck').lastElementChild,f=E.fit(m,o.c),n=nxt;
  e.classList.remove('back');e.querySelector('.stamp.'+'nys'[a]).style.opacity=1;void e.offsetWidth;e.classList.add('go');
  e.style.transform=a==2?'translateY(-120%)':`translateX(${a?130:-130}%) rotate(${a?18:-18}deg)`;e.style.opacity=.2;
  E.learn(m,o.c.k,a);hist.push([o.c.k,a]);save();sinceMatch++;
  const match=!quiet&&(a==2||a==1&&m.count>10&&f>=88&&sinceMatch>=5);
  // the card already peeking underneath stays next, so what you saw is what you get
  setTimeout(()=>{deal(n&&E.allowed(n.c,filt())?n:null);if(match){sinceMatch=0;show(o.c,true)}},calm()?0:260)}
function undo(){if(!hist.length||busy)return;$('say').textContent='';const[k]=hist.pop();m=E.replay(hist);save();deal({c:D.by.get(k),why:m.count<10?'warm':'fit'})}
function drag(e,go){   // go: what a swipe does in the details, where a mouse drags the card to a deck builder instead
  let x0,y0,t0,dx=0,dy=0,ax='',id=null;const st=c=>(e.querySelector('.stamp.'+c)||{style:{}}).style,up=e.classList.contains('pic'),lim=v=>Math.max(0,Math.min(1,v/90));
  e.onpointerdown=v=>{if(busy||v.button||id!==null||go&&v.pointerType=='mouse')return;x0=v.clientX;y0=v.clientY;t0=v.timeStamp;id=v.pointerId;ax='';dx=dy=0};
  e.onpointermove=v=>{if(id!==v.pointerId)return;dx=v.clientX-x0;dy=v.clientY-y0;
    if(!ax){const h=Math.abs(dx)>=Math.abs(dy);if(Math.max(Math.abs(dx),Math.abs(dy))<8||!h&&!(up&&dy<0))return;ax=h?'x':'y';e.setPointerCapture(id);e.classList.remove('back')}
    lean(dx/110+REST[0],dy/140+REST[1]);if(ax=='y'){e.style.transform=`translateY(${Math.min(0,dy)}px)`;st('s').opacity=lim(-dy);return}
    e.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;st('y').opacity=lim(dx);st('n').opacity=lim(-dx)};
  const end=v=>{if(id!==v.pointerId)return;id=null;if(!ax)return;
    const d=ax=='x'?Math.abs(dx):-dy,flick=d>40&&d/(v.timeStamp-t0)>.55,far=d>Math.min(95,e.clientWidth*.26);   // a quick flick counts as much as a long drag
    if(v.type=='pointerup'&&(far||flick))(go||swipe)(ax=='y'?2:dx>0?1:0);else{lean(...REST);e.classList.add('back');e.style.transform='';for(const c of'yns')st(c).opacity=0}};
  e.onpointerup=end;e.onpointercancel=end}

/* ---- side panels ---- */
const duo=c=>P[c.k]?E.pair(c,D.any.get(P[c.k])):c;
function side(){
  $('undo').disabled=!hist.length;
  const L=hist.filter(x=>x[1]).reverse();$('cnt').textContent=L.length||'';$('none').hidden=!!L.length;
  $('list').innerHTML=L.slice(0,150).map(([k,a])=>{const c=duo(D.by.get(k)),q=cols(c);return`<button class="m" data-k="${k}" style="background:${COL[q[0]][0]};color:${COL[q[0]][1]}"><span class="th">${art(c)}</span><span class="tx"><b>${a==2?'<span class="star" aria-label="Must brew">★</span> ':''}${esc(c.two?short(c.two[0].n)+' + '+short(c.two[1].n):c.n)}</b><small>${idName(c)}. ${esc(themes(c).slice(0,2).map(E.label).join(', ')||'No clear theme')}</small></span><i class="st" style="background:${stripes(c,'180deg')}"></i></button>`}).join('');
  const t=E.taste(m),mx=Math.max(.6,...t.up.map(x=>x.w),...t.down.map(x=>-x.w)),bar=(x,d)=>`<div class="lean"><span>${esc(x.l)}</span><div class="progress"><div class="progress-bar ${d?'dn':'up'}" style="width:${Math.max(4,100*Math.abs(x.w)/mx)}%"></div></div></div>`;
  $('taste').innerHTML=(m.count?`<p>${m.count} swiped, ${L.length} liked.${m.count<10?` ${10-m.count} more before it starts steering.`:''}</p>`:'<p>Nothing yet. Swipe ten commanders and it starts steering toward what you like.</p>')
   +(t.up.length?'<h3 class="sub">You lean toward</h3>'+t.up.map(x=>bar(x,'')).join(''):'')+(t.down.length?'<h3 class="sub">You tend to pass on</h3>'+t.down.map(x=>bar(x,'dn')).join(''):'')
   +(L.length?`<h3 class="sub">Colours in your likes</h3><p>${t.col.map(c=>pip(c.c)+' '+c.n).join('&ensp;')}</p>`:'')+(m.count?'<button class="btn btn-soft mt-3" id="reset">Start over</button>':'')}
$('taste').onclick=e=>{if(e.target.id!='reset')return;const b=e.target;if(b.dataset.s){hist=[];P={};epoch++;m=E.fresh();save();deal()}else{b.dataset.s=1;b.textContent='Erase all swipes?'}};
$('list').onclick=e=>{const b=e.target.closest('.m');if(b)show(D.by.get(b.dataset.k))};

/* ---- sharing ---- */
/* A shared idea is a link: the commander, its partner, the two themes and the combo. Whoever opens it sees that same build first.
   On the site every commander has its own address. Where there is no public address (a downloaded file, a private page) the idea is shared as text. */
const HOME=/^https?:$/.test(location.protocol)&&/\/commander-match\/index\.html$/.test(location.pathname)?location.origin+'/commander-match/':'';
if(HOME){const a=document.getElementById('by');a.href='/';a.target='_top'}   // on the portfolio, the credit leads back to it
const cslug=c=>slug(front(c.n)),tkey=k=>k[0]=='t'?D.themes[+k.slice(1)].k:k.slice(1).replace(/ /g,'-');
const kkey=s=>{const i=D.themes.findIndex(t=>t.k==s);return i>=0?'t'+i:(t=>t&&'r'+t)(D.sup.flatMap(x=>x.r).find(r=>r.replace(/ /g,'-')==s))};
let guest=null;
function idea(o){const c=duo(shown),two=c.two||[c],n=two.map(x=>front(x.n)).join(' + '),title=o?`${n}: ${E.label(o.A)} + ${E.label(o.B)}`:n,q=new URLSearchParams();
  if(c.two)q.set('with',cslug(two[1]));if(o){q.set('b',tkey(o.A)+'.'+tkey(o.B));if(o.x)q.set('x',o.x)}
  return{title,url:HOME&&HOME+cslug(two[0])+(q.size?'?'+q:''),list:o?[...o.mix,...o.b,...o.a].slice(0,8).map(s=>s.n):[]}}
async function share(b,o){const{title,url,list}=idea(o),was=b.title,say=(t,ok)=>{clearTimeout(b.t);b.innerHTML=ok?DONE:SHARE;b.dataset.say=t;b.setAttribute('aria-label',t);b.t=setTimeout(()=>{b.innerHTML=SHARE;delete b.dataset.say;b.setAttribute('aria-label',was)},1800)};
  const text=url?title:`${title}\n${list.length?'Start with '+list.join(', ')+'.':''}`.trim();
  if(!MOUSE&&navigator.share){try{await navigator.share(url?{title,text,url}:{title,text});return}catch(e){if(e.name=='AbortError')return}}
  try{await navigator.clipboard.writeText(url?`${title}\n${url}`:text);say(url?'Link copied':'Idea copied',1)}catch{say('Copy was blocked')}}
/* Opened from a shared link */
function arrive(){const q=new URLSearchParams(location.search),s=q.get('c');if(!s)return;const c=D.cmd.find(c=>cslug(c)==s);if(!c)return;
  const w=q.get('with'),p=w&&c.pairs.find(o=>cslug(o.c)==w);if(p)P[c.k]=p.c.k;else delete P[c.k];
  const[A,B]=(q.get('b')||'').split('.').map(kkey);guest={k:c.k,p:P[c.k],A,B,x:q.get('x')||''};show(c)}

/* ---- match sheet ---- */
let roll=0,tab=0,more=false,pq='',shown=null,isM=false,last=[];
const KIND={home:'Lean in',twist:'The twist',wild:'The wildcard'};
const sf=n=>'https://scryfall.com/search?q='+encodeURIComponent('!"'+n+'"');
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 -]/g,'').trim().replace(/\s+/g,'-');
function pitch(b,c){const A=esc(E.label(b.A)),B=esc(E.label(b.B)),n=`${b.bridge} cards in these colours do both jobs`;
  if(c.two&&b.kind=='home'){const has=(o,k)=>k[0]=='t'?o.t.includes(+k.slice(1)):o.r.includes(k.slice(1)),[x,y]=c.two;
    if(has(x,b.A)&&has(y,b.B))return`${esc(short(x.n))} brings ${A}, ${esc(short(y.n))} brings ${B}. ${n}.`}
  if(b.kind=='shared')return`This is the build that was shared with you. ${n}.`;
  if(b.kind=='home')return`Both halves come straight from the card itself. ${n}, so the deck stays focused.`;
  if(b.kind=='wild')return`${(m.n[b.B]||0)<4?`${B} is a theme you have hardly seen here`:`An odd pairing on purpose`}. ${n}${b.bridge>=8?', enough of a core to test it':', so expect to brew hard'}.`;
  return`${B} is not the obvious plan for ${esc(c.two?'this pair':short(c.n))}. ${(m.w[b.B]||0)>.15?'But you keep liking it, and ':''}${n}.`}
/* Partner picker: every legal second commander, best fits first */
const HEAD={'Partner with':'Its partner',Partner:'Pick a partner',Background:'Pick a Background',Doctor:'Pick a Doctor',Companion:'Pick a Doctor\'s companion','Background chooser':'Pick a commander'};
function pickList(){const c=shown,all=E.partners(m,c),q=pq.trim().toLowerCase(),l=q?all.filter(o=>(o.c.n+' '+(o.c.f?.n||'')).toLowerCase().includes(q)||idName({i:o.i}).toLowerCase().includes(q)):all;
  let v=more||q?l:l.slice(0,6);const cur=all.find(o=>o.c.k==P[c.k]);if(cur&&!q&&!v.includes(cur))v=[cur,...v.slice(0,5)];
  return v.map(o=>`<article class="cx${P[c.k]==o.c.k?' sel':''}">${real(o.c)}<button class="btn ${P[c.k]==o.c.k?'btn-ink':'btn-light'} w-100" data-mate="${o.c.k}" aria-pressed="${P[c.k]==o.c.k}">${P[c.k]==o.c.k?'Paired':'Pair with '+esc(short(o.c.n))}</button><p class="mk"><span hidden><b>${esc(o.c.n)}</b></span>${pips({i:o.i}).replace('<span class="ps">','<span>')}<small>${o.both.length?'Shares '+esc(o.both.slice(0,2).map(E.label).join(', ')):o.c.t.length+o.c.r.length?'Adds '+esc(themes(o.c).slice(0,2).map(E.label).join(', ')):'No theme of its own'}</small></p></article>`).join('')||'<p>No match for that.</p>'}
function picker(){const c=shown,n=c.pairs.length;if(!n)return'';const ls=[...new Set(c.pairs.map(o=>o.l))],mate=P[c.k];
  return`<section class="pr" id="pr"><h3>${ls.length>1?'Pick a second commander':HEAD[ls[0]]||'Pick a partner'}</h3><p>${ls.length>1?`${esc(short(c.n))} has more than one way to pair up. `:HEAD[ls[0]]?'':`Only pairs with other “${esc(ls[0])}” commanders. `}${n==1?'One legal pairing.':`${n} legal pairings, best fits first.`} The symbols show the deck's colours with both. ${/choose a color before the game/.test(c.o)?`${esc(short(c.n))} also adds one colour of your choice, not counted here. `:''}${mate?'The builds below use this pair.':'Choose one and the builds below update.'}</p>
${n>12?`<input id="pq" class="form-control" type="search" placeholder="Name or colours, like Izzet" aria-label="Search partners" value="${esc(pq)}">`:''}<div class="g${more||pq?' all':''}" id="pg">${pickList()}</div>
<div class="acts2">${n>6?`<button class="btn btn-soft" data-more>${more?'Show fewer':`Show all ${n}`}</button>`:''}${mate?`<button class="btn btn-soft" data-solo>Play ${esc(short(c.n))} alone</button>`:''}</div></section>`}
/* Deciding from the details: the same three choices, always in reach until the commander has been swiped */
const open2=()=>!m.seen.has(shown.k);
function decide(a){if(busy||!open2())return;const c=shown,k=c.k;$('dlg').close();
  if(cur?.c.k==k)swipe(a,true);
  else{E.learn(m,k,a);hist.push([k,a]);save();deal(cur);tell(a?`${short(c.n)} is in your matches`:`Passed on ${short(c.n)}`)}}   // a commander opened from a link or from the similar ones: the card in your hand stays
function tell(t){const e=$('say');clearTimeout(e.t);e.textContent=t;e.t=setTimeout(()=>{e.textContent=''},2600)}
const choice=()=>open2()?`<div class="pick" role="group" aria-label="Swipe ${esc(short(shown.n))}"><button data-pick="0">${$('no').innerHTML}Pass</button><button data-pick="2">${$('sup').innerHTML}Must brew</button><button data-pick="1">${$('yes').innerHTML}</button></div>`:'';
$('dlg').addEventListener('keydown',e=>{const a={ArrowLeft:0,ArrowRight:1}[e.key];
  if(a===undefined||!open2()||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,.g:not(.one)'))return;e.preventDefault();e.stopPropagation();decide(a)});   // in a row of cards the arrows scroll it
function show(c,match){if(c!==shown){roll=tab=0;more=wide=false;pq=''}shown=c;isM=!!match;draw();if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
/* What the second face is, and a way to see it */
function other(c){const f=c.f;if(!f)return'';const n=`<b>${esc(f.n)}</b>`,see=(d,l)=>pics?`<button class="btn btn-soft" ${d}>${l}</button>`:'';
  const t={meld:`Melds with <b>${esc(f.w||'its other half')}</b> into ${n}. You need both cards.`,flip:`Flips upside down into ${n}.`,adventure:`Has an Adventure, ${n}, on the same card.`,prepare:`Has a spell, ${n}, on the same card.`,modaldfc:`Two playable sides: cast it as ${n} instead.`}[f.l]||`Can transform into ${n}.`;
  return`<div class="other"><p>${two2(c)}${t}</p>${f.k?see(`${zc(c)} data-on="1"`,'See '+esc(short(f.n))):''}${f.ws?see(zd(f.ws,f.w),'See '+esc(short(f.w))):''}</div>`}
const two2=c=>P[shown.k]?`${esc(short(c.n))}: `:'';
/* Dragging a card out of the page carries what a card dragged from Scryfall carries, so Moxfield, Archidekt and others take it */
const page=(u,n)=>u?`https://scryfall.com/card/${esc(u)}/${slug(n.split(' // ')[0])}`:'https://scryfall.com/search?q='+encodeURIComponent('!"'+n+'"');
const MOUSE=matchMedia('(hover:hover) and (pointer:fine)').matches,grab=c=>c.s?` data-drag="${esc(c.s)}" data-page="${c.u?page(c.u,c.n):url(c.s,'normal')}" data-dn="${esc(c.n)}"`:'';
document.addEventListener('dragstart',e=>{const g=e.target.closest?.('[data-drag]');if(!g||!e.dataTransfer)return;const{drag:s,page:p,dn:n}=g.dataset,i=url(s,'normal'),T=e.dataTransfer;
  T.clearData();T.setData('text/uri-list',p);T.setData('text/plain',p);T.setData('text/html',`<a href="${p}"><img src="${i}" alt="${esc(n)}"></a>`);T.effectAllowed='copyLink'});
/* Any card the app proposes is shown as the real card: scan, or its full real text */
function real(c,on){const f=face(c,on),x=c.f?.k||c.sd;
  if(pics&&c.s)return`<a class="shot" href="${page(c.u,c.n)}"${grab(c)} ${zd(c.s,c.n,x,c.f?.n||c.bn)}><img alt="${esc(c.n+(c.o?'. '+c.ty+'. '+c.o:''))}" loading="lazy" src="${url(c.s,'normal')}">${dfc(x)}</a>`;
  return`<div class="turnable"${MOUSE?grab(c)+(c.s?' draggable="true"':''):''} data-face="${on?1:0}" data-nm="${esc(c.n)}">${paper(!c.f||canFlip(c)?f:{...f,o:f.o+`\n${c.f.n} ${c.f.m} ${c.f.ty}\n${c.f.o}`},c.a)}</div>${c.f&&canFlip(c)?`<button class="btn btn-soft w-100" data-side>${c.f.l=='meld'?'Melds into ':'Other side: '}${esc(c.f.n)}</button>`:''}`}
const li=(l,c,mates)=>`<div class="g">${l.map(s=>{const t=full(s.n);return`<article class="cx">${t||pics?real({...t,...(t?{}:{o:'',ty:'',m:''}),n:s.n,s:s.s,u:s.u,sd:s.sd,bn:s.bn}):`<div class="paper"><div class="pn"><b>${esc(s.n)}</b></div><div class="px"><p>Loading its text</p></div></div>`}${pics?'':`<a href="${sf(s.n)}" target="_blank" rel="noopener">See the printed card</a>`}${s.tag?`<p class="mk"><small>${s.tag}</small></p>`:''}${comboTag(s.n,c,mates)}</article>`}).join('')}</div>`;
function draw(){
  const c=duo(shown),two=c.two,all=two||[c],nm=two?short(two[0].n)+' + '+short(two[1].n):short(c.n),g=guest&&guest.k==shown.k&&guest.p==P[shown.k]?guest:null,first=g?.A&&g.B&&!roll?E.builds(m,c,0,g).map(b=>({...b,kind:'shared'})):[],bs=last=[...first,...E.builds(m,c,roll).filter(b=>!first.some(f=>f.A==b.A&&f.B==b.B))].slice(0,3),liked=hist.find(x=>x[0]==c.k&&x[1]),q=cols(c);if(tab>=bs.length)tab=0;
  const W=Math.min(innerWidth,innerWidth<700?innerWidth:880)-100,b=fit2(nm.toUpperCase(),W,innerWidth<700?96:128);
  $('dlg').innerHTML=`<div class="xw"><button class="x" data-x aria-label="Close">×</button><button class="sh" data-share aria-label="Share this idea" title="Share this idea">${SHARE}</button></div>${choice()}<div class="hero" style="background:${COL[q[0]][0]};color:${COL[q[0]][1]}"><p class="hit">${isM?"It's a match":g?'Shared with you':'Build'}</p><h2 id="dn" style="font-size:${b.s.toFixed(1)}px" aria-label="${esc(nm)}">${b.l.map(x=>`<span>${esc(x)}</span>`).join('')}</h2></div><div class="under" style="background:${stripes(c)}"></div>
<div class="in"><div class="g mine${two?'':' one'}">${all.map(o=>`<article class="cx">${real(o)}${comboTag(o.n,c)}${!two&&open2()?'<span class="stamp y" aria-hidden="true">Brew it</span><span class="stamp n" aria-hidden="true">Pass</span>':''}</article>`).join('')}</div>${idRow(c)}${MOUSE?'<p class="tip">Drag any card here straight into your Moxfield or Archidekt deck.</p>':''}${all.map(other).join('')}${picker()}${crowdPart(c,nm)}
${bs.length?`<h3 id="ways">Ways to build it</h3><div class="accordion" id="acc">${bs.map((b,i)=>{const k=block(c,i),mt=new Set([...b.mix,...b.b,...b.a,...all].map(s=>front(s.n)));return`<section class="bld accordion-item"><h4 class="accordion-header"><button class="accordion-button ${i==tab?'':'collapsed'}" style="background:${k[0]};color:${k[1]}" data-tab="${i}" data-bs-toggle="collapse" data-bs-target="#kp${i}" aria-expanded="${i==tab}" aria-controls="kp${i}"><span>${esc(E.label(b.A))} + ${esc(E.label(b.B))}</span><em>${b.bridge}</em></button></h4><div id="kp${i}" class="accordion-collapse collapse ${i==tab?'show':''}" data-bs-parent="#acc"><div class="accordion-body"><p>${pitch(b,c)}</p>
<h5>Do both</h5>${li(b.mix,c,mt)}${b.b.length?`<h5>For ${esc(E.label(b.B))}</h5>${li(b.b,c,mt)}`:''}${b.a.length?`<h5>For ${esc(E.label(b.A))}</h5>${li(b.a,c,mt)}`:''}
<div class="acts2"><button class="btn btn-light" data-copy="${i}">Copy starter list</button><button class="sh" data-share="${i}" aria-label="Share this build" title="Share this build">${SHARE}</button><button class="btn btn-soft" data-roll>Deal new angles</button></div></div></div></section>`}).join('')}</div>`:'<p>Too few on-theme cards in these colours to suggest a build.</p>'}
<h3 class="sub">Similar commanders</h3><div class="g">${E.similar(m,shown).map(x=>`<article class="cx">${real(x)}<button class="btn btn-soft w-100" data-k="${x.k}">Build ${esc(short(x.n))}</button></article>`).join('')}</div>
<h3 class="sub">Look it up</h3><div class="acts2">${all.map(o=>`<a href="${sf(o.n)}" target="_blank" rel="noopener">${two?esc(short(o.n))+' on ':''}Scryfall</a>${o.bg?'':`<a href="https://edhrec.com/commanders/${slug(o.n)}" target="_blank" rel="noopener">${two?esc(short(o.n))+' on ':''}EDHREC</a>`}`).join('')}${liked?'<button class="btn btn-soft" data-un>Unmatch</button>':''}</div>${credits(c)}</div>`;
  const own=$('dlg').querySelector('.mine.one .cx');if(own&&open2())drag(own,decide)}
function turnSide(sd){const a=sd.closest('.cx'),v=a.querySelector('.turnable'),on=v.dataset.face!='1',c=full(v.dataset.nm);spin(v,()=>{v.innerHTML=paper(face(c,on),c.a);v.dataset.face=on?1:0;sd.textContent=on?'Back to '+c.n:(c.f.l=='meld'?'Melds into ':'Other side: ')+c.f.n})}
$('dlg').onclick=async e=>{const t=e.target,b=t.closest('button'),z=t.closest('[data-z]');
  if(z){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();zoom(z.dataset);return}
  const cb=t.closest('[data-combo]');if(cb){const n=cb.dataset.combo,c=duo(shown);$('zoom').innerHTML=comboList(n,c,true);$('zoom').classList.add('list');$('zoom').showModal();$('zoom').scrollTop=0;$('zoom').querySelector('h3').focus();return}
  const sd=t.closest('[data-side]');if(sd){turnSide(sd);return}
  if(t===$('dlg')){const r=t.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)t.close();return}
  if(!b)return;const s=b.dataset;
  if('x'in s)$('dlg').close();
  else if(s.pick)decide(+s.pick);
  else if('share'in s)share(b,last[s.share||tab]);
  else if(s.tab)tab=+s.tab;
  else if('roll'in s){roll++;isM=false;draw();$('ways')?.scrollIntoView();$('dlg').querySelector('.show [data-roll]')?.focus({preventScroll:true})}
  else if(s.mate){if(P[shown.k]==s.mate)delete P[shown.k];else P[shown.k]=s.mate;repick()}
  else if('solo'in s){delete P[shown.k];repick()}
  else if('more'in s){more=!more;const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y;$('dlg').querySelector('[data-more]').focus({preventScroll:true})}
  else if('wide'in s){wide=!wide;const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y;$('dlg').querySelector('[data-wide]')?.focus({preventScroll:true})}
  else if('un'in s){hist=hist.filter(x=>x[0]!=shown.k);hist.push([shown.k,0]);m=E.replay(hist);save();$('dlg').close();side()}
  else if(s.k)show(D.by.get(s.k));
  else if(s.copy){const o=last[s.copy],txt=[...(duo(shown).two||[shown]).map(x=>'1 '+x.n),...[...o.mix,...o.b,...o.a].map(x=>'1 '+x.n)].join('\n');try{await navigator.clipboard.writeText(txt);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}setTimeout(()=>{if(b.isConnected)b.textContent='Copy starter list'},1800)}};

function repick(){roll=0;pq='';isM=false;save();draw();side();$('dlg').scrollTop=0;$('dlg').querySelector('[data-mate][aria-pressed=true],[data-mate]')?.focus({preventScroll:true})}
$('dlg').oninput=e=>{if(e.target.id=='pq'){pq=e.target.value;$('pg').classList.toggle('all',!!(more||pq));$('pg').innerHTML=pickList()}};
let zs=null,zon=false;
const ztx=n=>{const c=full(n)||full(n.split(' // ')[0]);return c?lines(face(c,zon&&!!c.f).o):''};
function zdraw(){const{z,n,x,bn}=zs;$('zoom').innerHTML=`<img class="${zon&&x=='f'?'r180':''}" alt="${esc(zon?bn:n)}" src="${scan(z,x,zon,'large')}"><div class="ztx">${ztx(n)}</div><div class="acts2">${x?`<button class="btn btn-light" data-over>${x.length>1?(zon?'Back to '+esc(short(n)):'See the meld'):'Turn over'}</button>`:''}<button class="btn btn-soft">Close</button><a class="btn btn-soft" href="${sf(n)}" target="_blank" rel="noopener">Scryfall</a></div>`}
let zlist='';
function zoom(d){if(!d.z)return;zlist=$('zoom').open&&$('zoom').classList.contains('list')?$('zoom').innerHTML:'';$('zoom').classList.remove('list');zs=d;zon=!!d.on||(!$('dlg').open&&turned&&d.z==cur?.c.s);zdraw();if(!$('zoom').open)$('zoom').showModal()}
$('zoom').onclick=e=>{const Z=$('zoom');
  if(Z.classList.contains('list')){const z=e.target.closest('[data-z]'),sd=e.target.closest('[data-side]');
    if(z){e.preventDefault();zoom(z.dataset)}else if(sd)turnSide(sd);else if(e.target==Z||e.target.closest('[data-shut]'))Z.close();return}
  if(zlist&&!e.target.closest('a,[data-over]')){Z.innerHTML=zlist;zlist='';Z.classList.add('list');return}   // a card opened from the combo list goes back to it
  if(e.target.closest('[data-over]'))spin($('zoom').querySelector('img'),()=>{zon=!zon;const i=$('zoom').querySelector('img');i.src=scan(zs.z,zs.x,zon,'large');i.className=zon&&zs.x=='f'?'r180':'';i.alt=zon?zs.bn:zs.n;$('zoom').querySelector('.ztx').innerHTML=ztx(zs.n);if(zs.x.length>1)$('zoom').querySelector('[data-over]').textContent=zon?'Back to '+short(zs.n):'See the meld'});else if(!e.target.closest('a,.ztx'))$('zoom').close()};
$('v-swipe').onclick=e=>{if(e.target.closest('[data-clear]')){$('fclear').click();return}if(e.target.closest('[data-flip]')){flip();return}const z=e.target.closest('[data-z]');if(z&&!busy&&!z.closest('.under')){zoom(z.dataset);return}
  if(e.target.closest('[data-pair]')&&cur&&!busy){show(cur.c);$('pr').scrollIntoView()}};

/* ---- controls ---- */
$('no').onclick=()=>swipe(0);$('yes').onclick=()=>swipe(1);$('sup').onclick=()=>swipe(2);$('undo').onclick=undo;$('peek').onclick=()=>cur&&show(cur.c);
addEventListener('keydown',e=>{if($('dlg').open||$('zoom').open||$('filters').classList.contains('show')||!D||/SELECT|INPUT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const a={ArrowLeft:()=>swipe(0),ArrowRight:()=>swipe(1),ArrowUp:()=>swipe(2),z:undo,Z:undo,f:flip,F:flip}[e.key]||(e.key=='Enter'&&e.target.tagName!='BUTTON'?()=>$('peek').click():null);if(a){e.preventDefault();a()}});
const closeF=()=>bootstrap.Offcanvas.getInstance($('filters'))?.hide();
const CNAME={...CN,c:'Colourless'},MODE={mix:'Any mix',exact:'Exactly these',plus:'Plus others'};
$('cols').innerHTML=[...'wubrgc'].map(c=>{const l=CNAME[c]+(c=='c'?' only':'');return`<button data-c="${c}" aria-label="${l}" title="${l}">${pip(c)}</button>`}).join('');
/* Every control keeps its place: what does not apply is dimmed, never removed, so nothing shifts under a thumb */
function filters(){const k=F.colors,on=!!k||F.pool!='all',f=filt(),n=D?D.cmd.filter(c=>!m.seen.has(c.k)&&E.allowed(c,f)).length:0,off=!k||k=='c';
  $('fb').className='btn '+(on?'btn-light':'btn-soft');$('fbt').textContent=on?'Filters on':'Filters';$('fclear').disabled=!on;
  $('cols').classList.toggle('some',!!k);for(const b of $('cols').children)b.setAttribute('aria-pressed',k.includes(b.dataset.c));
  for(const b of $('modes').children){const v=b.dataset.m==F.mode;b.disabled=off;b.setAttribute('aria-pressed',v&&!off);b.className='btn '+(v&&!off?'btn-light':'btn-soft')}
  const one=k.length==1&&CNAME[k];
  $('fsay').innerHTML=`<span>${!k?'Every colour':k=='c'?'Colourless only':F.mode=='plus'?(one?one+', alone or with others':'All of these colours, others welcome'):one?one+' and nothing else':F.mode=='exact'?'All of these colours, nothing else':'Only these colours, in any mix'}</span><span>${D?n.toLocaleString('en')+' left to swipe':''}</span>`;
  $('pool').value=F.pool}
/* A card that still fits stays in your hand. One that does not is swapped once the tapping stops, so three colours is one change and not three. */
let swapT=0;
function refilter(){filters();if(!D)return;save();clearTimeout(swapT);if(busy)return;
  if(cur&&E.allowed(cur.c,filt())){nxt=E.next(m,filt(),[cur.c.k]);const d=$('deck');d.querySelector('.mc.under')?.remove();if(nxt){const u=cardEl(nxt,true);d.lastElementChild.before(u);fade(u,0,1)}return}
  swapT=setTimeout(()=>deal(null,true),cur?450:0)}
$('cols').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c,h=F.colors.includes(c);
  F.colors=c=='c'?(h?'':'c'):[...'wubrg'].filter(x=>x==c?!h:F.colors.includes(x)).join('');refilter()};
$('fb').addEventListener('click',filters);
$('modes').onclick=e=>{const b=e.target.closest('button');if(b){F.mode=b.dataset.m;refilter()}};
$('fclear').onclick=()=>{F={colors:'',mode:F.mode,pool:'all'};refilter();$('cols').firstElementChild.focus()};
$('pool').onchange=e=>{F.pool=e.target.value;refilter()};
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.body.dataset.v=b.dataset.v;requestAnimationFrame(fitBig);closeF();scrollTo(0,0);for(const x of $('nav').children){x.setAttribute('aria-pressed',x===b);$('v-'+x.dataset.v).hidden=x!==b}};
filters();

async function data(){
  const inl=$('cards');if(inl)return JSON.parse(inl.textContent);
  const r=await fetch('cards.json');if(!r.ok)throw 0;const rd=r.body.getReader(),p=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);n+=value.length;$('pct').textContent=(n/1e6).toFixed(1)+' MB'}
  return JSON.parse(await new Blob(p).text())}
data().then(async rows=>{D=E.load(rows);pics=await probe();document.body.classList.toggle('pics',pics);
  try{const s=JSON.parse(localStorage.getItem(KEY));if(s){hist=unpack(s.h);epoch=s.e|0;P=unpair(s.p);if(s.f&&typeof s.f.colors=='string')F={colors:s.f.mode?s.f.colors:s.f.colors=='wubrg'?'':s.f.colors,mode:MODE[s.f.mode]?s.f.mode:'mix',pool:s.f.pool||'all'}}}catch{}
  m=E.replay(hist);filters();if(!$('pool').value){F.pool='all';filters()}deal();arrive();sync();loadText();loadCombos();loadDecks()
}).catch(()=>{$('load').textContent='The card list did not load. Reload the page to try again.'});
}
