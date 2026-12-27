/* Commander Match recommender. No DOM in here, so it also runs in Node (see simulate.js).
   Tinder's published ideas, adapted to one brewer and 3,700 cards:
   1. Vectors (TinVec): every commander is a vector of themes, tribes, colours and curve.
   2. Taste model: online logistic regression, updated after every swipe, newest swipes loudest.
   3. Neighbours: closeness to individual likes, so liking Goblins AND Enchantress is not averaged into mush.
   4. Exploration: Thompson-style noise plus one wildcard in five, so the deck never collapses to one taste.
   5. Diversity: a candidate too close to the last few shown loses points. */
const Engine=(()=>{
const LR=.55,DECAY=.9985;
let D,df,N,F;                                   // data, document frequency, commander count, feature count
const colorName={w:'White',u:'Blue',b:'Black',r:'Red',g:'Green'};
const sig=x=>1/(1+Math.exp(-x));
const dot=(a,b)=>{let s=0;for(const k in a)if(b[k])s+=a[k]*b[k];return s};
function rng(seed){let a=seed|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=r=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2832*r());

function load(rows){
  const fid={};F=0;
  const h=rows[0],cmd=[],sup=[],extra=[];
  for(const x of rows.slice(1))Array.isArray(x)?sup.push({n:x[0],i:x[1],ty:x[2],v:x[3],d:x[4],t:x[5],r:x[6],s:x[7],sd:x[8]||'',bn:x[9]||'',g:x[10]||[],u:x[11]||'',tu:x[12]||0}):(x.bg?extra:cmd).push(x);
  D={themes:h.themes.map(t=>({k:t[0],l:t[1]})),aff:h.aff,cmd,sup,by:new Map(cmd.map(c=>[c.k,c])),any:new Map([...cmd,...extra].map(c=>[c.k,c])),name:new Map([...cmd,...extra].map(c=>[c.n,c]))};
  N=cmd.length;df={};
  const raw=c=>{const o={};c.t.forEach((t,i)=>o['t'+t]=Math.min(1.1,.6+.14*(c.ts?.[i]??2)));for(const[i,k]of c.w||[])o['w'+i]=.22*k;for(const t of c.r)o['r'+t]=.9;
    for(const x of c.i)o['c'+x]=.5;if(!c.i)o.c0=.8;
    o['n'+Math.min(4,c.i.length)]=.3;o['v'+(c.v<=2?0:c.v<=4?1:c.v<=6?2:3)]=.3;return o};
  const R=cmd.map(raw);for(const o of R)for(const k in o)df[k]=(df[k]||0)+1;
  const vec=o=>{let s=0;for(const k in o){if('trw'.includes(k[0]))o[k]*=Math.min(1.6,.55+.25*Math.log(N/(df[k]||1)));s+=o[k]**2}
    s=Math.sqrt(s)||1;for(const k in o)o[k]/=s;return o};D.vec=c=>vec(raw(c));
  cmd.forEach((c,i)=>{const o=vec(R[i]);c.x=o;c.ix=i;
    const ks=Object.keys(o);c.xi=Uint16Array.from(ks,k=>fid[k]??=F++);c.xv=Float32Array.from(ks,k=>o[k]);
    c.pr=Math.min(1,Math.log2(1+c.q+c.d)/4)-(c.t.length+c.r.length?0:.15)});   // prior: reprints and precon seats
  extra.forEach(c=>{c.x=D.vec(c);c.pr=Math.min(1,Math.log2(1+c.q+c.d)/4)});link([...cmd,...extra]);
  const m=Math.max(...sup.map(s=>s.d));sup.forEach(s=>s.pp=Math.log1p(s.d)/Math.log1p(m));
  D.need=h.need||{};D.lift=h.lift||{};D.wn=(h.wants||[]).length;
  const gd=[];sup.forEach(s=>s.g.forEach(i=>gd[i]=(gd[i]||0)+1));      // wants no official deck has tested: the rarer the answer, the more it counts
  for(let i=0;i<D.wn;i++)D.lift['w'+i]??=.3+.25*Math.log(sup.length/(20+(gd[i]||0)));
  D.auto=sup.map(s=>s.d).sort((a,b)=>b-a)[16];      // Sol Ring, Command Tower and co: not worth suggesting
  return D}

/* Every way to run two commanders. g = what a card offers, want = what it may be paired with.
   The variants never mix: Partner only goes with Partner, Friends forever only with Friends forever... */
function link(all){
  const named=new Map(all.map(c=>[c.n,c.k])),has={};
  const put=(c,g,want,label)=>{(has[g]??=[]).push(c);c.pw.push([want,label])};
  for(const c of all){c.pw=[];
    for(const l of c.o.split('\n//')[0].split('\n')){let q;
      if(q=l.match(/^Partner with ([^(]+)/)){const k=named.get(q[1].trim());if(k)c.pw.push(['='+k,'Partner with'])}
      else if(q=l.match(/^Partner\s*[—–-]\s*([^(]+)/)){const v=q[1].trim();put(c,'v'+v,'v'+v,v)}
      else if(/^Partner\s*(\(|$)/.test(l))put(c,'p','p','Partner');
      else if(/^Friends forever/.test(l))put(c,'vFriends forever','vFriends forever','Friends forever');
      else if(/^Choose a Background/.test(l))put(c,'chooser','bg','Background');
      else if(/^Doctor.s companion/.test(l))put(c,'comp','doc','Doctor')}
    if(/— (.* )?Background\b/.test(c.ty))put(c,'bg','chooser','Background chooser');
    if(/— Time Lord Doctor$/.test(c.ty))put(c,'doc','comp','Companion')}
  for(const c of all){const seen=new Set([c.k]);c.pairs=[];
    for(const[w,l]of c.pw)for(const o of w[0]=='='?[all.find(x=>x.k==w.slice(1))]:has[w]||[])if(!seen.has(o.k)){seen.add(o.k);c.pairs.push({c:o,l})}
    delete c.pw}}
/* Two commanders as one: joint colours, joint themes */
function pair(a,b){
  const u=(x,y)=>[...new Set([...x,...y])],c={...a,n:a.n,i:u(a.i,b.i).sort().join(''),t:u(a.t,b.t),ts:u(a.t,b.t).map(t=>Math.max(a.ts?.[a.t.indexOf(t)]||0,b.ts?.[b.t.indexOf(t)]||0)),r:u(a.r,b.r),w:[...(a.w||[]),...(b.w||[])],v:Math.max(a.v,b.v),two:[a,b]};
  c.x=D.vec(c);return c}
/* Best partners first: themes that feed each other, your taste, and new colours to play with */
function partners(m,c){
  return c.pairs.map(({c:o,l})=>{
    const both=o.t.filter(t=>c.t.includes(t)),kin=o.r.filter(r=>c.r.includes(r)),s=[];
    for(const a of c.t)for(const b of o.t)s.push(a==b?1.3:Math.max(0,D.aff[a][b])*.5);
    s.sort((a,b)=>b-a);const syn=((s[0]||0)+(s[1]||0)*.5)/1.5+kin.length*.8,extra=[...o.i].filter(x=>!c.i.includes(x)).length;
    return{c:o,l,both:[...kin.map(r=>'r'+r),...both.map(t=>'t'+t)],i:[...new Set(c.i+o.i)].sort().join(''),
      s:syn+2.2*dot(o.x,m.w)+.5*o.pr+.15*Math.min(2,extra)+(l=='Partner with'?3:0)}}).sort((a,b)=>b.s-a.s)}

const fresh=()=>({w:{},n:{},b:0,likes:[],nopes:[],seen:new Set(),count:0});
/* a: 1 like, 2 super like, 0 pass */
function learn(m,k,a){
  const c=D.by.get(k);if(!c)return;
  for(const f in m.w)m.w[f]*=DECAY;
  const p=sig(m.b+3*dot(c.x,m.w)),y=a?1:0,g=(y-p)*LR*(a==2?2:1);
  for(const f in c.x){m.w[f]=(m.w[f]||0)+g*c.x[f]*3*.5;m.n[f]=(m.n[f]||0)+1}
  m.b+=g*.15;m.seen.add(k);m.count++;(a?m.likes:m.nopes).push({k,a})}
function replay(hist){const m=fresh();for(const[k,a]of hist)learn(m,k,a);return m}

/* Two closest likes and passes per commander, kept up to date one swipe at a time */
function near(m,c){
  const z=m.z||(m.z={done:[0,0],v:[0,1].map(()=>[new Float32Array(N),new Float32Array(N)])});
  [m.likes,m.nopes].forEach((list,q)=>{const[A,B]=z.v[q];
    for(;z.done[q]<list.length;z.done[q]++){const l=list[z.done[q]],o=D.by.get(l.k),g=l.a==2?1.15:1,d=new Float32Array(F);
      o.xi.forEach((f,i)=>d[f]=o.xv[i]*g);
      for(let i=0;i<N;i++){const x=D.cmd[i],I=x.xi,V=x.xv;let s=0;for(let j=0;j<I.length;j++)s+=d[I[j]]*V[j];
        if(s>A[i]){B[i]=A[i];A[i]=s}else if(s>B[i])B[i]=s}}});
  const p=q=>.65*z.v[q][0][c.ix]+.35*z.v[q][1][c.ix];return 2.2*p(0)-1.1*p(1)}
const raw=(m,c)=>{const r=Math.min(1,m.count/12);
  return 3*dot(c.x,m.w)*.8+r*near(m,c)+.35*c.pr};
/* Fit: where this commander ranks among all of them for you, 0..99 */
let cache={};
function fit(m,c){
  if(cache.m!==m||cache.n!==m.count){const s=[];for(let i=0;i<N;i+=7)s.push(raw(m,D.cmd[i]));s.sort((a,b)=>a-b);cache={m,n:m.count,s}}
  const v=raw(m,c),s=cache.s;let lo=0,hi=s.length;while(lo<hi){const q=lo+hi>>1;s[q]<v?lo=q+1:hi=q}
  return Math.min(99,Math.round(100*lo/s.length))}

function allowed(c,f){
  // colours the player asked for. none: everything. 'c': colourless only.
  // mix: made only of the chosen colours. exact: all of them and nothing else. plus: all of them, others welcome.
  if(f.colors=='c'){if(c.i)return false}
  else if(f.colors){const all=[...f.colors].every(x=>c.i.includes(x)),only=!!c.i&&[...c.i].every(x=>f.colors.includes(x));
    if(f.mode=='exact'?!(all&&only):f.mode=='plus'?!all:!only)return false}
  if(f.pool=='two'&&!c.f?.k)return false;
  if(f.pool=='pair'&&!c.pairs.length)return false;
  if(f.pool=='gems'&&(c.d>0||c.q>3))return false;
  if(f.pool=='new'&&c.y<f.year-1)return false;
  if(f.pool=='classic'&&c.y>2015)return false;
  return true}
function next(m,f={},recent=[],rand=Math.random){
  const pool=D.cmd.filter(c=>!m.seen.has(c.k)&&!recent.includes(c.k)&&allowed(c,f));
  if(!pool.length)return null;
  const last=[...recent,...[...m.seen].slice(-5)].map(k=>D.by.get(k)).filter(Boolean);
  const div=c=>last.reduce((s,l)=>Math.max(s,dot(c.x,l.x)),0);
  const pick=(fn)=>{let b=null,v=-1e9;for(const c of pool){const s=fn(c);if(s>v){v=s;b=c}}return b};
  if(m.count+recent.length<10)                    // cold start: well-known, unlike anything shown
    return{c:pick(c=>1.6*c.pr-2.2*div(c)-(c.t.length?0:2)+.5*rand()),why:'warm'};
  if((m.count+recent.length)%5==4){               // wildcard: the theme you have shown it least
    let t=-1,v=1e9;D.themes.forEach((_,i)=>{const s=(m.n['t'+i]||0)-(m.w['t'+i]||0)*.6+rand()*1.5;if(s<v&&pool.some(c=>c.t.includes(i))){v=s;t=i}});
    if(t>=0){const c=pick(c=>c.t.includes(t)?raw(m,c)*.5+c.pr+.6*rand():-1e8);return{c,why:'wild',t}}}
  if((m.count+recent.length)%5==2){               // deep cut: any of your best fits, however rarely it was printed
    const s=pool.map(c=>[raw(m,c)-.35*c.pr-1.1*div(c),c]).sort((a,b)=>b[0]-a[0]),n=Math.max(5,Math.ceil(s.length*.05));
    return{c:s[Math.floor(rand()*Math.min(n,s.length))][1],why:'fit'}}
  const noise={};const nz=k=>noise[k]??=gauss(rand)*.32/Math.sqrt(1+(m.n[k]||0));
  const c=pick(c=>{let e=0;for(const k in c.x)e+=c.x[k]*nz(k);return raw(m,c)+3*e-1.1*div(c)});
  return{c,why:'fit'}}
function reasons(m,c){return Object.keys(c.x).filter(k=>!'nvw'.includes(k[0])&&(m.w[k]||0)>.08).sort((a,b)=>c.x[b]*m.w[b]-c.x[a]*m.w[a]).slice(0,2).map(label)}
const label=k=>k[0]=='t'?D.themes[k.slice(1)].l:k[0]=='r'?k.slice(1)+' kindred':k=='c0'?'Colourless':k[0]=='c'?colorName[k[1]]:k;
const similar=(m,c,n=3)=>D.cmd.filter(x=>x!==c&&!m.seen.has(x.k)).map(x=>[dot(c.x,x.x)+.12*x.pr+.04*raw(m,x),x]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);

/* How well a card answers what this commander asks for. The weights were learned from official Commander decks (build_data.py). */
function suits(c,s){let v=0;for(const [i,k] of c.w||[])if(s.g.includes(i))v+=Math.max(.1,D.lift['w'+i])*(k>1?1:.6);
  return v+(c.r.some(t=>s.r.includes(t))?Math.max(1,D.lift.r||0):0)}
/* What real players run (decks.json, optional). A commander with too few decks borrows from the most similar ones that have some.
   run: far more common here than in other decks of these colours. gems: a few of these decks play them, hardly anyone else does. */
/* Cards strong in any deck (cEDH staples and such) are only suggested where the deck needs them: one of the commander's three main
   themes asks for the card, or it makes a combo with the commander. The list is cedh.txt, read by build_data.py. */
function needed(c,n){const q=D.need[n];if(q===undefined)return true;if(!q)return false;
  const o=ownCombos(c);if(o?.with.has(n))return true;if(q[0]=='L')return false;return(c.two||[c]).some(o=>q.some(k=>k[0]=='r'?o.r.includes(k.slice(1)):o.t.slice(0,3).includes(+k.slice(1))))}
let CR=null,crowds=new Map(),dull=new Set();
function setDecks(d){CR=d;crowds=new Map();dull=new Set(D.sup.filter(s=>s.tu).map(s=>s.n.split(' // ')[0]))}   // tutors fit every deck: they hide what is special about this one
function crowd(c){
  if(!CR)return null;const key=c.two?c.two[0].k+c.two[1].k:c.k;if(crowds.has(key))return crowds.get(key);
  const ones=c.two||[c],own=ones.filter(o=>CR.c[o.n]),near=own.length?[]:D.cmd.filter(x=>CR.c[x.n]&&!ones.includes(x)).map(x=>[dot(c.x,x.x),x]).filter(x=>x[0]>.5).sort((a,b)=>b[0]-a[0]).slice(0,4);
  const from=own.length?own.map(o=>[1,o]):near,m=new Map();
  for(const[w,o]of from){const e=CR.c[o.n];for(const[i,k,syn,base]of e.l){const[n,s,bn,ci]=CR.cards[i];
    if(dull.has(n)||!needed(c,n)||![...ci].every(x=>c.i.includes(x))||ones.some(y=>y.n.split(' // ')[0]==n))continue;
    const q=m.get(n)||{n,s,sd:bn,k:0,of:0,best:-1,v:0,base};q.v+=w*syn/100;if(syn>q.best){q.best=syn;q.k=k;q.of=e.n;q.by=o;q.base=base}m.set(n,q)}}
  const all=[...m.values()];if(all.length<8){crowds.set(key,null);return null}
  if(!own.length)all.forEach(q=>q.v/=from.reduce((a,x)=>a+x[0],0));else if(own.length>1)all.forEach(q=>q.v=q.v/2+q.best/200);
  all.sort((a,b)=>b.v-a.v);const run=all.filter(q=>q.k/q.of>=.2).slice(0,30),top=new Set(run.slice(0,24)),
    gems=all.filter(q=>!top.has(q)&&q.k/q.of<=.4&&q.base<=30).map(q=>[(q.k-.5)/q.of/(q.base/1000+.012),q]).sort((a,b)=>b[0]-a[0]).slice(0,12).map(x=>x[1]);
  const r={own:!!own.length,from:from.map(([,o])=>({c:o,n:CR.c[o.n].n,by:CR.c[o.n].by||[]})),run:run.slice(0,24),gems,syn:new Map(all.map(q=>[q.n,Math.max(0,q.v)]))};crowds.set(key,r);return r}
/* Known combos (combos.json, optional). own: combos that use the commander, most played first. with: how many of those each card is part of. */
let CO=null,combosOf=new Map(),pool=null;const front=n=>n.split(' // ')[0];
function setCombos(d){combosOf=new Map();CO=d;crowds=new Map();if(!d)return;d.by=new Map();pool=new Map(D.sup.map(s=>[front(s.n),s]));
  d.pc=d.cards.map(x=>pool.get(front(x[0]))||{n:front(x[0]),s:x[2],i:null,ty:'',v:0,d:0,t:[],r:[],g:[],pp:0});
  d.combos.forEach((x,k)=>x[2].forEach(j=>{const n=front(d.cards[j][0]);d.by.has(n)?d.by.get(n).push(k):d.by.set(n,[k])}))}
const within=(ci,c)=>[...ci].every(x=>c.i.includes(x));
function ownCombos(c){if(!CO)return null;const key=c.two?c.two[0].k+c.two[1].k:c.k;let r=combosOf.get(key);if(r)return r;
  const me=(c.two||[c]).map(o=>front(o.n)),ks=[...new Set(me.flatMap(n=>CO.by.get(n)||[]))].filter(k=>within(CO.combos[k][1],c)).sort((a,b)=>a-b),w=new Map();
  for(const k of ks)for(const j of CO.combos[k][2]){const n=front(CO.cards[j][0]);if(!me.includes(n))w.set(n,(w.get(n)||0)+1)}
  combosOf.set(key,r={own:ks,with:w,me});return r}
/* One combo per build, its cards mixed into the lists: the commander's own first, else one whose pieces all serve the two themes. No theme match, no combo. */
function comboFor(c,A,B,has,list,usedK,usedN,exact){
  const o=ownCombos(c);if(!o)return null;const cs=crowd(c)?.syn,memo=new Map(),inB=new Set(list.map(s=>front(s.n)));
  const fit=s=>{const n=front(s.n);let v=memo.get(n);if(v==null){v=.5*Math.max(0,Math.min(3,suits(c,s)))+(has(s,A)?.7:0)+(has(s,B)?.9:0)+3*(cs?.get(n)||0)+(inB.has(n)?.6:0);memo.set(n,v)}return v};
  let best=null;const look=(k,mine)=>{if(usedK.has(k))return;const p=CO.combos[k][2].map(j=>CO.pc[j]).filter(s=>!o.me.includes(front(s.n)));if(!p.length||p.some(s=>D.need[front(s.n)]===0||!mine&&!needed(c,front(s.n))))return;
    if(!mine&&(!p.some(s=>has(s,A))||!p.some(s=>has(s,B))))return;const f=p.map(fit);if(!mine&&Math.min(...f)<.9)return;
    const v=f.reduce((a,b)=>a+b,0)/f.length-.55*Math.log10(1+k/40)-p.filter(s=>usedN.has(front(s.n))).length*.8-(p.length-1)*.25;if(!best||v>best.v)best={k,v,p,mine}};
  if(exact!=null){const k=CO.combos.findIndex(x=>x[0]==exact);if(k<0||!within(CO.combos[k][1],c))return null;look(k,o.own.includes(k));if(!best)return null}
  else o.own.forEach(k=>look(k,true));if(!best){const L=o.near??=CO.combos.map((_,k)=>k).filter(k=>within(CO.combos[k][1],c));for(const k of L)look(k,false)}
  if(!best)return null;usedK.add(best.k);best.p.forEach(s=>usedN.add(front(s.n)));const x=CO.combos[best.k];
  // the commander itself draws, mills or exiles your whole library? Then, and only then, the card that wins from there
  const win=pool.get("Thassa's Oracle");if(win&&best.mine&&within(win.i,c)&&x[3].some(i=>/^(exile your library|(near-)?infinite (self-?mill|card draw))$/i.test(CO.res[i]))&&!best.p.includes(win))best.p=[...best.p,win];
  return{id:x[0],cards:best.p,does:x[3].map(i=>CO.res[i]),mine:best.mine}}
const PLAYED=6,NOBODY=.5,LEAN=5,LEAN_LEAD=2,FAIR=.08;   // set by hiding half of every commander's decks and guessing them
/* A card that nobody plays with this commander (or with its closest neighbours) has to be a clearly better idea than one they do play. */
const played=(c,s)=>{const r=crowd(c);if(!r)return 0;const v=r.syn.get(front(s.n));return v==null?-NOBODY*(r.own?1:.6):PLAYED*v};
const rank=(c,s,q)=>{const v=(q??suits(c,s))+played(c,s)+Math.min(2,.7*Math.log2(1+(ownCombos(c)?.with.get(s.n)||0)));return v+3.5*s.pp-(s.i||v>.5?0:.8)-(s.t.length>5?.3:0)};   // colourless with no link to the plan goes in every deck: a weak idea
/* Builds: cross the commander's own plan (A) with a second theme (B).
   "Bridge" cards carry both tags, so they say how much two plans really overlap. */
/* want: {A,B,x} asks for one exact build, the way a shared link names it (two theme keys, and its combo's id) */
function builds(m,c,roll=0,want){
  const inC=D.sup.filter(s=>s.n!==c.n&&s.n!==c.two?.[1].n&&s.d<=D.auto&&[...s.i].every(x=>c.i.includes(x))&&needed(c,s.n));
  const tb='t'+D.themes.findIndex(t=>t.k=='tutor'),has=(s,k)=>k[0]=='t'?s.t.includes(+k.slice(1))&&(!s.tu||k==tb):s.r.includes(k.slice(1));   // tutors fit every deck, so they only show up in a toolbox build
  const sm=new Map(inC.map(s=>[s,suits(c,s)])),sc=new Map(inC.map(s=>[s,rank(c,s,sm.get(s))])),mean=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:0;
  // how much its players lean on a theme: the ten cards of that theme that they favour most over other decks of these colours
  const syn=crowd(c)?.syn,lean=new Map(),plays=k=>{if(!syn)return 0;let v=lean.get(k);if(v==null)lean.set(k,v=inC.filter(s=>has(s,k)).map(s=>syn.get(front(s.n))||0).sort((a,b)=>b-a).slice(0,10).reduce((a,b)=>a+b,0)/10);return v};
  // a theme leads when the text leans on it, official decks bear it out, and its cards answer this very commander
  const best=(l,n)=>mean(l.map(s=>sm.get(s)).sort((a,b)=>b-a).slice(0,n||Math.max(8,l.length*.2))),
    lead1=k=>{const q=k[0]=='t'?(c.ts?.[c.t.indexOf(+k.slice(1))]??1)**.8*Math.max(.2,.4+(D.lift[k]??.4)):1.6+(D.lift.r||0)*.5;return(q+1.3*best(inC.filter(s=>has(s,k)))+LEAN_LEAD*plays(k))*(k=='t'+c.t[0]&&!c.r.length?1.7:1)*(1+(m.w[k]||0))};   // the card's main theme goes first unless another is clearly stronger
  const own=[...c.t.map(t=>'t'+t),...c.r.map(r=>'r'+r)].filter(k=>inC.filter(s=>has(s,k)).length>=10)
    .map(k=>[k,lead1(k)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  // with two commanders, "lean in" crosses a theme of the first with a theme of the second
  const of=c=>k=>k[0]=='t'?c.t.includes(+k.slice(1)):c.r.includes(k.slice(1));
  const lead=c.two&&own.some(of(c.two[0]))?own.filter(of(c.two[0])):own,mate=c.two?own.filter(of(c.two[1])):own;
  const all=D.themes.map((_,i)=>'t'+i);
  const cnt={};for(const k of all)cnt[k]=inC.filter(s=>has(s,k)).length;
  const A=want?.A||lead[roll%Math.max(1,lead.length)]||all.slice().sort((a,b)=>(m.w[b]||0)-(m.w[a]||0)).find(k=>cnt[k]>=8);
  const aff=k=>A[0]=='t'?D.aff[+A.slice(1)][+k.slice(1)]:0;
  const bridge=k=>inC.filter(s=>has(s,A)&&has(s,k));
  const top=(l,n,skip)=>l.filter(s=>!skip.has(s.n)).sort((a,b)=>sc.get(b)-sc.get(a)).slice(0,n);
  const used=new Set([A]),out=[],ck=new Set(),cn=new Set();
  const add=(kind,score,cand)=>{
    const L=cand.filter(k=>!used.has(k)&&(k[0]=='r'||cnt[k]>=10)).map(k=>({k,br:bridge(k)})).filter((o,i,l)=>o.br.length>=(l.some(q=>q.br.length>=5)?5:2))
      .map(o=>({...o,s:score(o.k,o.br.length)+.6*best(o.br,6)})).sort((a,b)=>b.s-a.s);
    const o=L[kind=='home'?0:Math.min(roll%4,L.length-1)];if(!o)return;
    used.add(o.k);const sk=new Set(),take=(l,n)=>{const r=top(l,n,sk);r.forEach(s=>sk.add(s.n));return r};
    // cards that serve both themes come first, but not as filler: past the third, one that nobody plays here gives its place to a card of a single theme
    const both=top(o.br,5,sk),mix=both.filter((s,i)=>i<3||!syn||syn.has(front(s.n)));mix.forEach(s=>sk.add(s.n));const gap=5-mix.length;
    const b=take(inC.filter(s=>has(s,o.k)),4+(gap>>1)),a=take(inC.filter(s=>has(s,A)),4+gap-(gap>>1));
    // the pieces of one combo take their place in the lists: both themes, the second one, or the main one
    const combo=comboFor(c,A,o.k,has,[...mix,...b,...a],ck,cn,want?.x),all3=[mix,b,a];
    for(const s of combo?.cards||[]){if(all3.some(l=>l.some(x=>front(x.n)==front(s.n))))continue;const l=has(s,A)&&has(s,o.k)?mix:has(s,o.k)?b:a;l.splice(Math.min(1,l.length),0,s)}
    out.push({kind,A,B:o.k,bridge:o.br.length,mix,a,b,x:combo?.id||'',nA:inC.filter(s=>has(s,A)).length,nB:inC.filter(s=>has(s,o.k)).length})};
  const pmi=k=>Math.max(-1,Math.min(2,aff(k))),w=k=>m.w[k]||0;
  if(want){add('home',()=>0,[want.B]);return out}
  if(own.length>1)add('home',(k,n)=>w(k)*2+pmi(k)*.4+c.x[k]*2+LEAN*plays(k),mate.some(k=>k!=A)?mate:own);
  // a theme from outside its own list needs a reason: its players play it, or, with no decks to look at, it goes hand in hand with the main one
  const out1=all.filter(k=>!own.includes(k)&&!c.t.includes(+k.slice(1))&&(D.themes[k.slice(1)].k!='dungeon'||plays(k)>=FAIR)),fair=out1.filter(k=>syn?plays(k)>=FAIR:pmi(k)>=.3),
    off=fair.length>=4?fair:out1.slice().sort((a,b)=>plays(b)*8+pmi(b)-plays(a)*8-pmi(a)).slice(0,6);
  add('twist',(k,n)=>w(k)*2.4+pmi(k)*.5+Math.log(n)*.3+2*LEAN*plays(k),off);
  add('wild',(k,n)=>-(m.n[k]||0)*.12+Math.min(0,w(k))*2+pmi(k)*.6+Math.log(n)*.25+LEAN*plays(k),off);
  if(out.length<3)add('twist',(k,n)=>w(k)*2+pmi(k)*.5+Math.log(n)*.3+LEAN*plays(k),off);
  for(const k of['twist','wild'])if(out.length<3)add(k,k=>pmi(k)*.5+2*LEAN*plays(k),out1);   // too few cards in these colours: any theme that still works
  return out}
function taste(m){const e=Object.entries(m.w).filter(([k])=>k[0]=='t'||k[0]=='r').map(([k,w])=>({k,l:label(k),w,n:m.n[k]||0}));
  e.sort((a,b)=>b.w-a.w);return{up:e.filter(x=>x.w>.05).slice(0,8),down:e.filter(x=>x.w<-.05).slice(-5).reverse(),
    col:[...'wubrg'].map(c=>({c,l:colorName[c],w:m.w['c'+c]||0,n:m.likes.filter(l=>D.by.get(l.k).i.includes(c)).length}))}}
return{load,setDecks,setCombos,crowd,suits,rank,pair,partners,fresh,learn,replay,next,fit,raw,reasons,label,similar,builds,taste,allowed,rng,get data(){return D}}})();
if(typeof module!='undefined')module.exports=Engine;
