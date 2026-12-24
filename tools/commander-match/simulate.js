// Pretend brewers with hidden tastes swipe 60 cards. Does the engine beat random order?
const E=require('../../public/commander-match/engine.js'),D=E.load(JSON.parse(require('fs').readFileSync(__dirname+'/../../public/commander-match/cards.json')));
const R=E.rng(7),pick=a=>a[Math.floor(R()*a.length)];let hit={e:[0,0,0],r:[0,0,0]},U=60,wt=0;const uniq=[];
for(let u=0;u<U;u++){
  const th=new Set;while(th.size<4)th.add(Math.floor(R()*D.themes.length));const cols=new Set;while(cols.size<2)cols.add(pick([...'wubrg']));
  const like=c=>{let s=-2.2;for(const t of c.t)if(th.has(t))s+=2.8;for(const x of c.i)s+=cols.has(x)?.5:-.25;return R()<1/(1+Math.exp(-s))};
  const m=E.fresh(),tg=new Set;
  for(let i=0;i<60;i++){const o=E.next(m,{},[],R);const a=like(o.c)?1:0;E.learn(m,o.c.k,a);o.c.t.forEach(t=>tg.add(t));hit.e[i/20|0]+=a;hit.r[i/20|0]+=like(pick(D.cmd))}
  uniq.push(tg.size)}
const f=a=>a.map(x=>(100*x/U/20).toFixed(0)+'%').join(' ');
console.log('like rate, swipes 1-20 / 21-40 / 41-60\n engine',f(hit.e),'\n random',f(hit.r),'\n themes seen of',D.themes.length,':',uniq.reduce((a,b)=>a+b)/U);
const m=E.fresh();const find=n=>D.cmd.find(c=>c.n==n);
for(const n of ['Krenko, Mob Boss','Prosper, Tome-Bound','Meren of Clan Nel Toth','Korvold, Fae-Cursed King'])E.learn(m,find(n).k,1);
for(const n of ['Derevi, Empyrial Tactician','Krenko, Mob Boss','Atraxa, Praetors\' Voice','Sythis, Harvest\'s Hand','Kozilek, the Great Distortion','Isamaru, Hound of Konda']){const c=find(n);console.log('\n'+n,E.fit(m,c),'| like it:',E.similar(m,c).map(x=>x.n).join('; '));
  for(const b of E.builds(m,c))console.log(' ',b.kind,E.label(b.A),'x',E.label(b.B),b.bridge,'|',b.mix.map(s=>s.n).join(', '),'| B:',b.b.map(s=>s.n).join(', '),'| A:',b.a.map(s=>s.n).join(', '))}
let bad=0,few=0;const t=Date.now();for(let i=0;i<D.cmd.length;i+=5){const b=E.builds(m,D.cmd[i]);if(!b.length)bad++;if(b.length<3)few++}
console.log('\ncommanders sampled with no build',bad,'fewer than 3',few,'ms each',(Date.now()-t)/(D.cmd.length/5));
