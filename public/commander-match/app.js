{
const $=i=>document.getElementById(i),E=Engine,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const GR={w:'#77601d',u:'#0f4c81',b:'#33293c',r:'#8c2417',g:'#1c5a36',c:'#474d54'};
const PC={w:'#fbeea6',u:'#5db4f0',b:'#17121a',r:'#f4694a',g:'#4fbf6b'};
const ORD='wubrg',ids=c=>[...ORD].filter(x=>c.i.includes(x)),CN={w:'White',u:'Blue',b:'Black',r:'Red',g:'Green'};
const NAME={uw:'Azorius',bu:'Dimir',br:'Rakdos',gr:'Gruul',gw:'Selesnya',bw:'Orzhov',ru:'Izzet',bg:'Golgari',rw:'Boros',gu:'Simic',buw:'Esper',bru:'Grixis',bgr:'Jund',grw:'Naya',guw:'Bant',bgw:'Abzan',ruw:'Jeskai',bgu:'Sultai',brw:'Mardu',gru:'Temur'};
const idName=c=>{const n=c.i.length;return n==0?'Colourless':n==1?'Mono-'+CN[c.i].toLowerCase():n==5?'Five-colour':n==4?'Four-colour (no '+CN[[...ORD].find(x=>!c.i.includes(x))].toLowerCase()+')':NAME[[...c.i].sort().join('')]};
const BR={w:'#a5862b',u:'#1b6fb8',b:'#3d3148',r:'#c2371f',g:'#25804a'};
const blend=(c,P,dir)=>{const a=ids(c).map(x=>P[x]);if(!a.length)a.push(GR.c);if(a.length==1)a.push(a[0]);return`linear-gradient(${dir},${a.join(',')})`};
const pips=c=>`<span class="ps">${(ids(c).length?ids(c):['c']).map(pip).join('')}</span>`;
const askFor=c=>{const p=c.pairs||[];if(!p.length)return'';const n=p.length,l=p[0].l;   // what this commander still needs beside it
  if(l=='Partner with'&&n==1)return'Partner: '+short(p[0].c.n);
  return({Background:'Pick a Background',Doctor:'Pick a Doctor',Companion:'Pick a companion','Background chooser':'Pick a commander'}[l]||'Pick a partner')+` (${n})`};
const idRow=(c,ask)=>`<div class="band" style="background:${blend(c,BR,'90deg')}">${pips(c)}<span>${idName(c)}</span>${ask&&askFor(c)?`<button data-pair>${esc(askFor(c))}</button>`:c.i.length>1&&c.i.length<4?`<small>${ids(c).map(x=>CN[x]).join(', ')}</small>`:''}</div>`;
const pip=s=>{s=s.toLowerCase();const h=s.split('/').filter(x=>PC[x]),bg=h.length>1?`linear-gradient(135deg,${PC[h[0]]} 50%,${PC[h[1]]} 50%)`:PC[h[0]]||'#cfc8bd';
  return`<span class="pip" style="background:${bg}${h.includes('b')?';color:#fff;box-shadow:0 0 0 1.5px #fff':''}">${esc(h.length>1?'':s.toUpperCase().replace('/P','').slice(0,3))}</span>`};
const mana=t=>esc(t).replace(/\{([^}]+)\}/g,(_,s)=>pip(s));
const short=n=>n.split(',')[0];

/* ---- illustrated land for each colour, layered by colour identity ---- */
const PAL={w:['#fff1c4','#e7b95a','#b98a3b'],u:['#cfe9f7','#4f93c2','#1f5c8f'],b:['#9a7fa6','#4d3a5c','#241a2e'],r:['#ffd08a','#d2512e','#7c1f17'],g:['#dcecc0','#5f9a57','#1f5a38'],c:['#dfe2e4','#969ea5','#596067']};
const land={
 r(y,R,s){let d=`M0 300V${y}`,x=0;while(x<400){const w=40+R()*60;d+=`L${x+w/2} ${y-(35+R()*75)*s}L${x+w} ${y-R()*18}`;x+=w}return d+'V300Z'},
 g(y,R,s){let d=`M0 300V${y}`,x=0;while(x<400){const w=16+R()*20,h=(35+R()*45)*s;d+=`L${x} ${y}L${x+w*.3} ${y-h*.45}H${x+w*.2}L${x+w/2} ${y-h}L${x+w*.8} ${y-h*.45}H${x+w*.7}L${x+w} ${y}`;x+=w}return d+'V300Z'},
 u(y,R){let d=`M0 300V${y}`;for(let x=0;x<400;x+=50)d+=`q12 ${-9-R()*9} 25 0t25 0`;return d+'V300Z'},
 w(y,R,s){const x=70+R()*230,h=60*s;return`M0 300V${y}Q100 ${y-34*s} 200 ${y-8}T400 ${y-14}V300ZM${x} ${y+8}v${-h}l9 -16 9 16v14h16v${-h*.62}l11 -20 11 20v${h*.62}h14v${-h*.4}l8 -14 8 14v${h}z`},
 b(y,R,s){let d=`M0 300V${y}Q90 ${y-20} 180 ${y}T400 ${y-6}V300Z`;for(let i=0;i<4;i++){const x=20+i*100+R()*50,h=(60+R()*50)*s;d+=`M${x} ${y+8}q5 ${-h*.5} -2 ${-h}l5 ${h*.32} 15 ${-h*.26}-12 ${h*.42} 20 -8 -19 18q-2 ${h*.3} 2 ${h*.3}z`}return d},
 c(y,R,s){let d=`M0 300V${y}H400V300Z`;for(let i=0;i<5;i++){const x=10+i*80+R()*40,h=(25+R()*85)*s,w=12+R()*18;d+=`M${x} ${y+2}l3 ${-h}h${w-6}l3 ${h}z`}return d}};
let gid=0;
function scene(c){
  const R=E.rng(parseInt(c.k,16)),cs=[...(c.i||'c')].sort(()=>R()-.5),at=i=>cs[i%cs.length],id='s'+gid++;
  const sky=PAL[at(0)],night=at(0)=='b',sx=60+R()*280,sy=50+R()*50,sr=night?24:30+R()*16;
  const y=[165,205,250],L=[0,1,2].map(i=>{const k=at(i+(cs.length>1?1:0));return`<path d="${land[k](y[i]+R()*14,R,1-.22*(i==2)+.1*i)}" fill="${PAL[k][i==2?2:1]}"${i==0?' opacity=".62"':''}/>`});
  const f=.75+Math.min(9,+c.p||2)*.11,fx=110+R()*170,ft=/Wizard|Shaman|Cleric|Druid|Warlock|Advisor/.test(c.ty),fw=/Angel|Dragon|Demon|Bird|Faerie|Phoenix|Sphinx/.test(c.ty)||/\bflying/i.test(c.o.slice(0,60)),sw=/Warrior|Knight|Soldier|Samurai|Berserker|Barbarian|Pirate|Assassin|Rogue|Ninja/.test(c.ty);
  const fig=`<g transform="translate(${fx} 238) scale(${f})" fill="#14100f">${fw?'<path d="M0-34C-14-66-44-70-60-56-46-54-44-46-46-38-36-44-30-38-30-30-20-36-8-30 0-22 8-30 20-36 30-30 30-38 36-44 46-38 44-46 46-54 60-56 44-70 14-66 0-34z"/>':''}<path d="M0-58c7 0 9 6 8 12 8 6 10 28 13 50H-20c4-20 4-44 12-50-1-6 1-12 8-12z"/>${ft?'<path d="M17-62h3V4h-3z"/><circle cx="18.500" cy="-66" r="5.500" fill="#ffcf4a"/>':''}${sw?'<path d="m12-22 26-40 3 2-25 41z"/><path d="m12-30 11 7-2 3-11-7z"/>':''}</g>`;
  return`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${night?PAL.b[1]:sky[1]}"/><stop offset=".65" stop-color="${sky[0]}"/></linearGradient></defs><path fill="url(#${id})" d="M0 0h400v300H0z"/><circle cx="${sx}" cy="${sy}" r="${sr*1.7}" fill="#fff" opacity=".16"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${night?'#e9e2ee':'#fff7dc'}"/>${L[0]}${L[1]}${fig}${L[2]}</svg>`}
/* Rose window: rings of panes, alternating the commander's colours */
const GL={w:['#f1d583','#d8b24c','#b98d2e','#fbeec2','#96701f'],u:['#2f86c9','#1d5f9e','#134578','#4aa6de','#0e3158'],b:['#4e3c62','#362842','#6d5788','#241a2e','#8a749d'],r:['#d8432b','#a92b1b','#7e1d14','#ee6a45','#5c130d'],g:['#2f9a58','#1f7443','#155331','#57b873','#0d3a22'],c:['#9aa4ae','#77818b','#57606a','#b9c2ca','#3e464f']};
function rose(c,cy=-60){
  const R=E.rng(parseInt(c.k,16)+7),cs=ids(c).length?ids(c):['c'],P=(r,a)=>(r*Math.sin(a)).toFixed(1)+' '+(cy-r*Math.cos(a)).toFixed(1);
  const rings=[[0,70,8],[70,170,8],[170,275,16],[275,370,16],[370,500,32],[500,680,32],[680,900,32]];let h='';
  rings.forEach(([a,b,n],q)=>{const w=2*Math.PI/n,o=q%2?w/2:0;for(let i=0;i<n;i++){const k=cs[(i+q)%cs.length],s=i*w+o,e=s+w;
    h+=`<path fill="${GL[k][R()*5|0]}" d="M${P(a,s)}L${P(b,s)}A${b} ${b} 0 0 1 ${P(b,e)}L${P(a,e)}${a?`A${a} ${a} 0 0 0 ${P(a,s)}`:''}Z"/>`}});
  for(let i=0;i<16;i++){const k=cs[i%cs.length],a=i*Math.PI/8+Math.PI/16;h+=`<circle fill="${GL[k][3]}" cx="${(435*Math.sin(a)).toFixed(1)}" cy="${(cy-435*Math.cos(a)).toFixed(1)}" r="34"/>`}
  return`<svg viewBox="-460 -500 920 1000" preserveAspectRatio="xMidYMid slice"><g stroke="#14151a" stroke-width="6">${h}</g></svg>`}
function glass(c){const g=$('glass'),old=g.lastElementChild;g.insertAdjacentHTML('beforeend',rose(c));const n=g.lastElementChild;
  if(old){n.style.opacity=0;void n.getBoundingClientRect();n.style.opacity=1;for(const x of[...g.children])if(x!==n)setTimeout(()=>x.remove(),460)}}

/* Real card scans show wherever the page may load Scryfall images; drawings and text stand in where it may not. */
let pics=false;
const url=(s,v,side='front')=>`https://cards.scryfall.io/${v}/${side}/${s[0]}/${s[1]}/${esc(s)}.jpg`;
/* Second faces. x: 'b' = printed on the back, 'f' = same image upside down, an id = the melded card, '' = nothing to turn over */
const scan=(s,x,on,v='normal')=>!on||x=='f'?url(s,v):x=='b'?url(s,v,'back'):url(x,v);
const FLIP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.500-3.500L3 10M3 4v6h6M4 13a8 8 0 0 0 14.500 3.500L21 14M21 20v-6h-6"/></svg>';
const canFlip=c=>!!c.f?.k||c.f?.l=='meld';
const zd=(s,n,x,bn)=>`data-z="${esc(s)}" data-n="${esc(n)}"${x?` data-x="${esc(x)}" data-bn="${esc(bn)}"`:''}`,zc=c=>zd(c.s,c.n,c.f?.k,c.f?.n);
const dfc=x=>x?`<span class="dfc" title="Has another side">${FLIP}</span>`:'';
const face=(c,on)=>on?{...c,p:null,h:null,...c.f,k:c.k,i:c.f.i}:{...c,o:c.o.split('\n//\n')[0]};
const art=c=>pics&&c.s?`<img alt="" loading="lazy" src="${url(c.s,'art_crop')}">`:scene(c);
const probe=()=>new Promise(r=>{const i=new Image(),d=v=>r(v);i.onload=()=>d(true);i.onerror=()=>d(false);setTimeout(d,4000,false);i.src=url(D.cmd[0].s,'small')});

/* ---- state ---- */
const KEY='commander-match-1';let hist=[],epoch=0,P={},m=E.fresh(),D,cur=null,nxt=null,F={colors:'wubrg',pool:'all'},store=null,busy=false,sinceMatch=9;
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
const filt=()=>({colors:F.colors.length==5?null:F.colors,pool:F.pool,year:2026});
const lines=o=>o.split('\n').filter(Boolean).map(l=>`<p>${mana(l)}</p>`).join('');
const PART={adventure:'Adventure',prepare:'Spell on the same card',meld:'Melds into',flip:'Flips into'};
const oracle=c=>lines(face(c).o)+(c.f?`<h4>${PART[c.f.l]?PART[c.f.l]+': ':'Other side: '}${esc(c.f.n)} ${mana(c.f.m)}</h4><p>${esc(c.f.ty)}${c.f.p!=null?` ${esc(c.f.p)}/${esc(c.f.h)}`:''}</p>${lines(c.f.o)}`:'');
const themes=c=>[...c.r.slice(0,3).map(r=>'r'+r),...c.t.map(t=>'t'+t)];
function why(o){
  if(o.why=='wild')return`Wildcard: testing whether you like ${esc(E.label('t'+o.t))}.`;
  if(o.why=='warm')return'Getting to know you. The first ten are deliberately all over the place.';
  const r=E.reasons(m,o.c);return r.length?'Picked because you like '+esc(r.join(' and '))+'.':'Picked as a change of pace.'}
const chips=c=>`<div class="chips">${themes(c).map(k=>`<span class="badge rounded-pill ${(m.w[k]||0)>.15?'on':''}">${esc(E.label(k))}</span>`).join('')||'<span class="badge rounded-pill">Blank slate</span>'}</div>`;
const fitTxt=c=>m.count>=10?`<span class="fit">${E.fit(m,c)}% fit.</span> `:'';
/* The part of a card that turns over: the scan, or the drawn version where images can't load */
function turn(o,on){const c=o.c,f=face(c,on);
  if(pics&&c.s)return`<img class="scan${on&&c.f.k=='f'?' r180':''}" draggable="false" ${zc(c)} alt="${esc(f.n+'. '+f.ty+'. '+f.o)}" src="${scan(c.s,c.f?.k,on)}">`;
  return`<div class="art">${scene(f)}<div class="shade"></div><span class="cost">${mana(f.m)}</span><h2>${esc(f.n)}</h2></div>${idRow(c,true)}
<div class="txt" tabindex="0"><div class="ty"><span>${esc(f.ty)}</span>${f.p!=null?`<b>${esc(f.p)}/${esc(f.h)}</b>`:''}</div>${chips(c)}<p class="why">${fitTxt(c)}${why(o)}</p><div class="or">${on||canFlip(c)?lines(f.o):oracle(c)}</div><p class="by">First printed ${c.y}. Art by ${esc(c.a)}.</p></div>`}
function cardEl(o,under){
  const c=o.c,e=document.createElement('article'),pic=pics&&c.s;e.className='mc'+(under?' under':'')+(pic?' pic':'');if(under)e.inert=true;
  e.innerHTML=`<div class="turn"><div class="turn" data-t>${turn(o)}</div>${canFlip(c)?`<button class="flipb" data-flip aria-label="${c.f.l=='meld'?'See what it melds into':'Show the other side'}: ${esc(c.f.n)}">${FLIP}${c.f.l=='meld'?'Meld':'Flip'}</button>`:''}</div>
${pic?`${idRow(c,true)}<div class="ft">${chips(c)}<p class="why">${fitTxt(c)}${why(o)}</p></div>`:''}<span class="stamp y">Brew it</span><span class="stamp n">Pass</span><span class="stamp s">Must brew</span>`;
  return e}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* turn something over: edge-on, swap, back again */
async function spin(e,swap){if(calm()){swap();return}
  await e.animate([{transform:'perspective(900px) rotateY(0)'},{transform:'perspective(900px) rotateY(90deg)'}],{duration:150,easing:'ease-in'}).finished;swap();
  e.animate([{transform:'perspective(900px) rotateY(-90deg)'},{transform:'perspective(900px) rotateY(0)'}],{duration:190,easing:'ease-out'})}
let turned=false,turning=false;
async function flip(){if(!cur||busy||turning||!canFlip(cur.c))return;const o=cur,t=$('deck').lastElementChild.querySelector('[data-t]');turning=true;
  try{await spin(t,()=>{if(cur===o){turned=!turned;t.innerHTML=turn(o,turned)}})}finally{turning=false}}
function deal(keep){
  cur=keep||E.next(m,filt());nxt=cur&&E.next(m,filt(),[cur.c.k]);busy=false;
  const d=$('deck');d.replaceChildren();
  if(!cur){d.innerHTML='<div id="empty"><h2>No commanders left here</h2><p>Open the filters and allow more colours or a wider pool.</p></div>'}
  else{if(nxt)d.append(cardEl(nxt,true));const e=cardEl(cur);d.append(e);drag(e);turned=false;glass(cur.c);if(pics&&canFlip(cur.c))new Image().src=scan(cur.c.s,cur.c.f.k,true)}
  for(const i of['no','yes','sup','peek'])$(i).disabled=!cur;side()}
function swipe(a){
  if(!cur||busy)return;busy=true;const o=cur,e=$('deck').lastElementChild,f=E.fit(m,o.c),n=nxt;
  e.classList.remove('back');e.querySelector('.stamp.'+'nys'[a]).style.opacity=1;void e.offsetWidth;e.classList.add('go');
  e.style.transform=a==2?'translateY(-120%)':`translateX(${a?130:-130}%) rotate(${a?18:-18}deg)`;e.style.opacity=.2;
  E.learn(m,o.c.k,a);hist.push([o.c.k,a]);save();sinceMatch++;
  const match=a==2||a==1&&m.count>10&&f>=88&&sinceMatch>=5;
  // the card already peeking underneath stays next, so what you saw is what you get
  setTimeout(()=>{deal(n);if(match){sinceMatch=0;show(o.c,true)}},calm()?0:260)}
function undo(){if(!hist.length||busy)return;const[k]=hist.pop();m=E.replay(hist);save();deal({c:D.by.get(k),why:m.count<10?'warm':'fit'})}
function drag(e){
  let x0,y0,t0,dx=0,dy=0,ax='',id=null;const st=c=>e.querySelector('.stamp.'+c).style,up=e.classList.contains('pic'),lim=v=>Math.max(0,Math.min(1,v/90));
  e.onpointerdown=v=>{if(busy||v.button||id!==null)return;x0=v.clientX;y0=v.clientY;t0=v.timeStamp;id=v.pointerId;ax='';dx=dy=0};
  e.onpointermove=v=>{if(id!==v.pointerId)return;dx=v.clientX-x0;dy=v.clientY-y0;
    if(!ax){const h=Math.abs(dx)>=Math.abs(dy);if(Math.max(Math.abs(dx),Math.abs(dy))<8||!h&&!(up&&dy<0))return;ax=h?'x':'y';e.setPointerCapture(id);e.classList.remove('back')}
    if(ax=='y'){e.style.transform=`translateY(${Math.min(0,dy)}px)`;st('s').opacity=lim(-dy);return}
    e.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;st('y').opacity=lim(dx);st('n').opacity=lim(-dx)};
  const end=v=>{if(id!==v.pointerId)return;id=null;if(!ax)return;
    const d=ax=='x'?Math.abs(dx):-dy,flick=d>40&&d/(v.timeStamp-t0)>.55,far=d>Math.min(95,e.clientWidth*.26);   // a quick flick counts as much as a long drag
    if(v.type=='pointerup'&&(far||flick))swipe(ax=='y'?2:dx>0?1:0);else{e.classList.add('back');e.style.transform='';for(const c of'yns')st(c).opacity=0}};
  e.onpointerup=end;e.onpointercancel=end}

/* ---- side panels ---- */
const duo=c=>P[c.k]?E.pair(c,D.any.get(P[c.k])):c;
function side(){
  $('undo').disabled=!hist.length;
  const L=hist.filter(x=>x[1]).reverse();$('cnt').textContent=L.length||'';$('none').hidden=!!L.length;
  $('list').innerHTML=L.slice(0,150).map(([k,a])=>{const c=duo(D.by.get(k));return`<button class="m" data-k="${k}" style="border-image:${blend(c,BR,'180deg')} 1"><span class="th">${art(c)}</span><span><b>${a==2?'<span class="star">★</span> ':''}${esc(c.two?short(c.two[0].n)+' + '+short(c.two[1].n):c.n)}</b><small>${pips(c).replace('<span class="ps">','<span>')} ${esc(themes(c).slice(0,2).map(E.label).join(', ')||'Blank slate')}</small></span></button>`}).join('');
  const t=E.taste(m),mx=Math.max(.6,...t.up.map(x=>x.w),...t.down.map(x=>-x.w)),bar=(x,d)=>`<div class="lean"><span>${esc(x.l)}</span><div class="progress"><div class="progress-bar ${d?'bg-secondary':'bg-warning'}" style="width:${Math.max(4,100*Math.abs(x.w)/mx)}%"></div></div></div>`;
  $('taste').innerHTML=(m.count?`<p>${m.count} swiped, ${L.length} liked.${m.count<10?` ${10-m.count} more before it starts steering.`:''}</p>`:'<p>Nothing yet. Swipe ten commanders and it starts steering toward what you like.</p>')
   +(t.up.length?'<h3 class="sub">You lean toward</h3>'+t.up.map(x=>bar(x,'')).join(''):'')+(t.down.length?'<h3 class="sub">You tend to pass on</h3>'+t.down.map(x=>bar(x,'dn')).join(''):'')
   +(L.length?`<h3 class="sub">Colours in your likes</h3><p>${t.col.map(c=>pip(c.c)+' '+c.n).join('&ensp;')}</p>`:'')+(m.count?'<button class="btn btn-outline-light mt-2" id="reset">Start over</button>':'')}
$('taste').onclick=e=>{if(e.target.id!='reset')return;const b=e.target;if(b.dataset.s){hist=[];P={};epoch++;m=E.fresh();save();deal()}else{b.dataset.s=1;b.textContent='Erase all swipes?'}};
$('list').onclick=e=>{const b=e.target.closest('.m');if(b)show(D.by.get(b.dataset.k))};

/* ---- match sheet ---- */
let roll=0,tab=0,more=false,pq='',shown=null,isM=false,last=[];
const KIND={home:'Lean in',twist:'The twist',wild:'The wildcard'};
const sf=n=>'https://scryfall.com/search?q='+encodeURIComponent('!"'+n+'"');
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 -]/g,'').trim().replace(/\s+/g,'-');
function pitch(b,c){const A=esc(E.label(b.A)),B=esc(E.label(b.B)),n=`${b.bridge} cards in these colours do both jobs`;
  if(c.two&&b.kind=='home'){const has=(o,k)=>k[0]=='t'?o.t.includes(+k.slice(1)):o.r.includes(k.slice(1)),[x,y]=c.two;
    if(has(x,b.A)&&has(y,b.B))return`${esc(short(x.n))} brings ${A}, ${esc(short(y.n))} brings ${B}. ${n}.`}
  if(b.kind=='home')return`Both halves come straight from the card's own text. ${n}, so the deck stays focused.`;
  if(b.kind=='wild')return`${(m.n[b.B]||0)<4?`${B} is a theme you have hardly seen here`:`An odd pairing on purpose`}. ${n}${b.bridge>=8?', enough of a core to test it':', so expect to brew hard'}.`;
  return`${B} is not the obvious plan for ${esc(c.two?'this pair':short(c.n))}. ${(m.w[b.B]||0)>.15?'But you keep liking it, and ':''}${n}.`}
/* Partner picker: every legal second commander, best fits first */
const HEAD={'Partner with':'Its partner',Partner:'Pick a partner',Background:'Pick a Background',Doctor:'Pick a Doctor',Companion:'Pick a Doctor\'s companion','Background chooser':'Pick a commander'};
function pickList(){const c=shown,all=E.partners(m,c),q=pq.trim().toLowerCase(),l=q?all.filter(o=>(o.c.n+' '+(o.c.f?.n||'')).toLowerCase().includes(q)||idName({i:o.i}).toLowerCase().includes(q)):all;
  let v=more||q?l:l.slice(0,6);const cur=all.find(o=>o.c.k==P[c.k]);if(cur&&!q&&!v.includes(cur))v=[cur,...v.slice(0,5)];
  return v.map(o=>`<button data-mate="${o.c.k}" aria-pressed="${P[c.k]==o.c.k}">${pics&&o.c.s?`<img alt="" loading="lazy" src="${url(o.c.s,'normal')}">`:scene(o.c)}${pics?dfc(o.c.f?.k):''}<span><b>${esc(o.c.n)}</b>${pips({i:o.i}).replace('<span class="ps">','<span>')}<small>${o.both.length?'Shares '+esc(o.both.slice(0,2).map(E.label).join(', ')):o.c.t.length+o.c.r.length?'Adds '+esc(themes(o.c).slice(0,2).map(E.label).join(', ')):'No theme of its own'}</small></span></button>`).join('')||'<p>No match for that.</p>'}
function picker(){const c=shown,n=c.pairs.length;if(!n)return'';const ls=[...new Set(c.pairs.map(o=>o.l))],mate=P[c.k];
  return`<section class="pr" id="pr"><h3>${ls.length>1?'Pick a second commander':HEAD[ls[0]]||'Pick a partner'}</h3><p>${ls.length>1?`${esc(short(c.n))} has more than one way to pair up. `:HEAD[ls[0]]?'':`Only pairs with other “${esc(ls[0])}” commanders. `}${n==1?'One legal pairing.':`${n} legal pairings, best fits first.`} The symbols show the deck's colours with both. ${/choose a color before the game/.test(c.o)?`${esc(short(c.n))} also adds one colour of your choice, not counted here. `:''}${mate?'The builds below use this pair.':'Choose one and the builds below update.'}</p>
${n>12?`<input id="pq" class="form-control" type="search" placeholder="Name or colours, like Izzet" aria-label="Search partners" value="${esc(pq)}">`:''}<div class="pg${more||pq?' all':''}" id="pg">${pickList()}</div>
<div class="acts2">${n>6?`<button class="btn btn-outline-dark" data-more>${more?'Show fewer':`Show all ${n}`}</button>`:''}${mate?`<button class="btn btn-outline-dark" data-solo>Play ${esc(short(c.n))} alone</button>`:''}</div></section>`}
function show(c,match){if(c!==shown){roll=tab=0;more=false;pq=''}shown=c;isM=!!match;draw();if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
/* What the second face is, and a way to see it */
function other(c){const f=c.f;if(!f)return'';const n=`<b>${esc(f.n)}</b>`,see=(d,l)=>pics?`<button class="btn btn-dark" ${d}>${l}</button>`:'';
  const t={meld:`Melds with <b>${esc(f.w||'its other half')}</b> into ${n}. You need both cards.`,flip:`Flips upside down into ${n}.`,adventure:`Has an Adventure, ${n}, on the same card.`,prepare:`Has a spell, ${n}, on the same card.`,modaldfc:`Two playable sides: cast it as ${n} instead.`}[f.l]||`Can transform into ${n}.`;
  return`<div class="other"><p>${two2(c)}${t}</p>${f.k?see(`${zc(c)} data-on="1"`,'See '+esc(short(f.n))):''}${f.ws?see(zd(f.ws,f.w),'See '+esc(short(f.w))):''}</div>`}
const two2=c=>P[shown.k]?`${esc(short(c.n))}: `:'';
const thumb=s=>`<button ${zd(s.s,s.n,s.sd,s.bn)}>${s.s?`<img alt="" loading="lazy" src="${url(s.s,'normal')}">${dfc(s.sd)}`:''}${esc(s.n)}</button>`;
const li=l=>pics?`<div class="g">${l.map(thumb).join('')}</div>`:`<div class="list-group list-group-flush">${l.map(s=>`<a class="list-group-item list-group-item-action" href="${sf(s.n)}" target="_blank" rel="noopener">${esc(s.n)}${s.bn?` // ${esc(s.bn)}`:''}</a>`).join('')}</div>`;
/* How much two plans overlap: only A, both, only B */
function mixbar(b){const a=b.nA-b.bridge,c=b.nB-b.bridge,t=a+c+b.bridge,w=v=>`${Math.max(14,100*v/t)}%`,A=esc(E.label(b.A)),B=esc(E.label(b.B));
  return`<div class="mixbar"><div class="progress-stacked progress" role="img" aria-label="${a} cards for ${A} only, ${b.bridge} for both, ${c} for ${B} only"><div class="progress-bar bg-secondary" style="flex:0 1 ${w(a)}">${a}</div><div class="progress-bar bg-warning text-dark" style="flex:1 0 ${w(b.bridge)}">${b.bridge}</div><div class="progress-bar bg-dark" style="flex:0 1 ${w(c)}">${c}</div></div><div class="key"><span>${A}</span><span>Do both</span><span>${B}</span></div></div>`}
function draw(){
  const c=duo(shown),two=c.two,all=two||[c],nm=two?short(two[0].n)+' + '+short(two[1].n):c.n,bs=last=E.builds(m,c,roll),liked=hist.find(x=>x[0]==c.k&&x[1]);if(tab>=bs.length)tab=0;
  $('dlg').innerHTML=`<button class="x" data-x aria-label="Close">×</button><div class="hero">${rose(c,0)}${pics&&c.s?`<div class="duo${two?' two':''}">${all.map(o=>`<img alt="${esc(o.n+'. '+o.o)}" src="${url(o.s,'normal')}" ${zc(o)}>`).join('')}</div>`:''}<div>${isM?'<p class="hit">It\'s a match</p>':''}<h2 id="dn">${esc(nm)}</h2>${all.map(o=>`<p class="tl">${esc(o.ty)}</p>`).join('')}</div></div>${idRow(c)}
<div class="in">${all.map(other).join('')}${pics?'':`<div class="or">${all.map(o=>(two?`<h4>${esc(o.n)}</h4>`:'')+oracle(o)).join('')}</div>`}${picker()}
${bs.length?`<h3 id="ways">Ways to build it</h3><ul class="nav nav-pills nav-justified" id="kinds" role="tablist">${bs.map((b,i)=>`<li class="nav-item" role="presentation"><button class="nav-link ${i==tab?'active':''}" id="kt${i}" data-tab="${i}" data-bs-toggle="pill" data-bs-target="#kp${i}" role="tab" aria-controls="kp${i}" aria-selected="${i==tab}">${bs.findIndex(x=>x.kind==b.kind)<i?'Another twist':KIND[b.kind]}</button></li>`).join('')}</ul><div class="tab-content">`:''}
${bs.map((b,i)=>`<section class="bld tab-pane ${i==tab?'show active':''}" id="kp${i}" role="tabpanel" aria-labelledby="kt${i}" tabindex="0"><h3>${esc(E.label(b.A))} × ${esc(E.label(b.B))}</h3><p>${pitch(b,c)}</p>${mixbar(b)}
<div class="${pics?'':'cols'}"><div><h4>Do both</h4>${li(b.mix)}</div>${b.b.length?`<div><h4>For ${esc(E.label(b.B))}</h4>${li(b.b)}</div>`:''}${b.a.length?`<div><h4>For ${esc(E.label(b.A))}</h4>${li(b.a)}</div>`:''}</div>
<div class="acts2"><button class="btn btn-warning" data-copy="${i}">Copy starter list</button><button class="btn btn-dark" data-roll>Deal new angles</button></div></section>`).join('')||'<p>Too few on-theme cards in these colours to suggest a build.</p>'}${bs.length?'</div>':''}
<h3 class="sub">Look it up</h3><div class="acts2">${all.map(o=>`<a href="${sf(o.n)}" target="_blank" rel="noopener">${two?esc(short(o.n))+' on ':''}Scryfall</a>${o.bg?'':`<a href="https://edhrec.com/commanders/${slug(o.n)}" target="_blank" rel="noopener">${two?esc(short(o.n))+' on ':''}EDHREC</a>`}`).join('')}${liked?'<button class="btn btn-outline-danger" data-un>Unmatch</button>':''}</div>
<h3 class="sub">Similar commanders you haven't swiped</h3><div class="acts2">${E.similar(m,shown).map(x=>`<button class="btn btn-outline-dark" data-k="${x.k}">${esc(x.n)}</button>`).join('')}</div></div>`}
$('dlg').onclick=async e=>{const t=e.target,b=t.closest('button'),z=t.closest('[data-z]');
  if(z){zoom(z.dataset);return}
  if(t===$('dlg')){const r=t.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)t.close();return}
  if(!b)return;const s=b.dataset;
  if('x'in s)$('dlg').close();
  else if(s.tab)tab=+s.tab;
  else if('roll'in s){roll++;isM=false;draw();$('ways')?.scrollIntoView();$('dlg').querySelector('.bld.active [data-roll]')?.focus({preventScroll:true})}
  else if(s.mate){if(P[shown.k]==s.mate)delete P[shown.k];else P[shown.k]=s.mate;repick()}
  else if('solo'in s){delete P[shown.k];repick()}
  else if('more'in s){more=!more;const y=$('dlg').scrollTop;draw();$('dlg').scrollTop=y;$('dlg').querySelector('[data-more]').focus({preventScroll:true})}
  else if('un'in s){hist=hist.filter(x=>x[0]!=shown.k);hist.push([shown.k,0]);m=E.replay(hist);save();$('dlg').close();side()}
  else if(s.k)show(D.by.get(s.k));
  else if(s.copy){const o=last[s.copy],txt=[...(duo(shown).two||[shown]).map(x=>'1 '+x.n),...[...o.mix,...o.b,...o.a].map(x=>'1 '+x.n)].join('\n');try{await navigator.clipboard.writeText(txt);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}setTimeout(()=>{if(b.isConnected)b.textContent='Copy starter list'},1800)}};

function repick(){roll=0;pq='';isM=false;save();draw();side();$('dlg').scrollTop=0;$('dlg').querySelector('[data-mate][aria-pressed=true],[data-mate]')?.focus({preventScroll:true})}
$('dlg').oninput=e=>{if(e.target.id=='pq'){pq=e.target.value;$('pg').classList.toggle('all',!!(more||pq));$('pg').innerHTML=pickList()}};
let zs=null,zon=false;
function zdraw(){const{z,n,x,bn}=zs;$('zoom').innerHTML=`<img class="${zon&&x=='f'?'r180':''}" alt="${esc(zon?bn:n)}" src="${scan(z,x,zon,'large')}"><div class="acts2">${x?`<button class="btn btn-warning" data-over>${x.length>1?(zon?'Back to '+esc(short(n)):'See the meld'):'Turn over'}</button>`:''}<button class="btn btn-light">Close</button><a class="btn btn-dark" href="${sf(n)}" target="_blank" rel="noopener">Scryfall</a></div>`}
function zoom(d){if(!d.z)return;zs=d;zon=!!d.on||(!$('dlg').open&&turned&&d.z==cur?.c.s);zdraw();$('zoom').showModal()}
$('zoom').onclick=e=>{if(e.target.closest('[data-over]'))spin($('zoom').querySelector('img'),()=>{zon=!zon;const i=$('zoom').querySelector('img');i.src=scan(zs.z,zs.x,zon,'large');i.className=zon&&zs.x=='f'?'r180':'';i.alt=zon?zs.bn:zs.n;if(zs.x.length>1)$('zoom').querySelector('[data-over]').textContent=zon?'Back to '+short(zs.n):'See the meld'});else if(!e.target.closest('a'))$('zoom').close()};
$('deck').onclick=e=>{if(e.target.closest('[data-flip]')){flip();return}const z=e.target.closest('[data-z]');if(z&&!busy&&!z.closest('.under')){zoom(z.dataset);return}
  if(e.target.closest('[data-pair]')&&cur&&!busy){show(cur.c);$('pr').scrollIntoView()}};

/* ---- controls ---- */
$('no').onclick=()=>swipe(0);$('yes').onclick=()=>swipe(1);$('sup').onclick=()=>swipe(2);$('undo').onclick=undo;$('peek').onclick=()=>cur&&show(cur.c);
addEventListener('keydown',e=>{if($('dlg').open||$('zoom').open||$('filters').classList.contains('show')||!D||/SELECT|INPUT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const a={ArrowLeft:()=>swipe(0),ArrowRight:()=>swipe(1),ArrowUp:()=>swipe(2),z:undo,Z:undo,f:flip,F:flip}[e.key]||(e.key=='Enter'&&e.target.tagName!='BUTTON'?()=>$('peek').click():null);if(a){e.preventDefault();a()}});
const closeF=()=>bootstrap.Offcanvas.getInstance($('filters'))?.hide();
function filters(){const on=F.colors.length<5||F.pool!='all';$('fb').className='btn '+(on?'btn-warning':'btn-outline-light');$('fb').textContent=on?'Filters on':'Filters';$('cols').innerHTML=[...'wubrg'].map(c=>`<button data-c="${c}" aria-pressed="${F.colors.includes(c)}" aria-label="${{w:'White',u:'Blue',b:'Black',r:'Red',g:'Green'}[c]}">${pip(c)}</button>`).join('');$('pool').value=F.pool}
$('cols').onclick=e=>{const b=e.target.closest('button');if(!b||!D)return;const c=b.dataset.c;F.colors=[...'wubrg'].filter(x=>x==c?!F.colors.includes(x):F.colors.includes(x)).join('');filters();$('cols').querySelector(`[data-c=${c}]`).focus();save();deal()};
$('pool').onchange=e=>{F.pool=e.target.value;filters();if(D){save();deal()}};
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.body.dataset.v=b.dataset.v;closeF();scrollTo(0,0);for(const x of $('nav').children){x.setAttribute('aria-pressed',x===b);$('v-'+x.dataset.v).hidden=x!==b}};
filters();

async function data(){
  const inl=$('cards');if(inl)return JSON.parse(inl.textContent);
  const r=await fetch('cards.json');if(!r.ok)throw 0;const rd=r.body.getReader(),p=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;p.push(value);n+=value.length;$('pct').textContent=(n/1e6).toFixed(1)+' MB'}
  return JSON.parse(await new Blob(p).text())}
data().then(async rows=>{D=E.load(rows);pics=await probe();document.body.classList.toggle('pics',pics);
  try{const s=JSON.parse(localStorage.getItem(KEY));if(s){hist=unpack(s.h);epoch=s.e|0;P=unpair(s.p);if(s.f&&typeof s.f.colors=='string')F={colors:s.f.colors,pool:s.f.pool||'all'}}}catch{}
  m=E.replay(hist);filters();if(!$('pool').value){F.pool='all';filters()}deal();sync()
}).catch(()=>{$('load').textContent='The card list did not load. Reload the page to try again.'});
}
