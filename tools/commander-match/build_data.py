"""Turns the open card index into cards.json: tagged commanders + support cards + theme affinity."""
import json,re,collections,hashlib,math,sys
D=sys.argv[1]; TODAY=sys.argv[2]
S=json.load(open(D+'/sets.json',encoding='utf-8')); cards=[json.loads(l) for l in open(D+'/cards.jsonl',encoding='utf-8')]
sid={}
for l in open(D+'/scryfall_ids.txt',encoding='utf-8'):
    a=l.rstrip('\n').split('\t'); sid[a[0],a[1]]=a[2]
ban={}
for h in json.load(open(D+'/banlist_history.json',encoding='utf-8'))['commander']: ban.update(h['changes'])
T=[ # key,label,regex on lower-case oracle text (reminder text removed, own name -> ~)
('tokens','Tokens',r'creates? [^.]*creature token|creature tokens you control|for each token|tokens you control|populate|would create'),
('counters','+1/+1 counters',r'\+1/\+1 counter'),
('aristo','Aristocrats',r'sacrifice (a|another|one or more|x|two|three|any number of)( other)? (nontoken )?(creature|permanent)|whenever [^.]*(creature|creatures)[^.]* (you control )?(dies|die)\b|whenever you sacrifice'),
('grave','Reanimator',r'(return|put|cast|play)[^.]*(creature|permanent|card)s?[^.]*from (your|a|any) graveyard[^.]*|graveyard to the battlefield|escape|unearth|creature card in your graveyard'),
('selfmill','Self-mill',r'(?<!opponent )(?<!player )\bmills? (a|x|two|three|four|five|that many) card|cards? in your graveyard|threshold|delirium|surveil|put into your graveyard from'),
('mill','Mill opponents',r'(opponent|player)s? mills?\b|(opponent|player)[^.]*puts? the top[^.]*library into (their|his or her) graveyard'),
('lands','Landfall & lands',r'land(s)? (you control )?enters|landfall|additional land|play lands from|search your library for [^.]*land card|sacrifice a land|lands you control'),
('spells','Spellslinger',r'instant (or|and|and/or) sorcery|noncreature spell|magecraft|prowess|storm\b'),
('artifacts','Artifacts',r'artifact(s)? (you control|spell|card|enters|creature)|(another|an|for each|nontoken) artifact|affinity for artifacts|metalcraft|improvise'),
('equip','Equipment',r'\bequip|equipped'),
('ench','Enchantress',r'enchantment (spell|card|you control|enters)|enchantments you control|(an|another|each) enchantment|\baura(s)?\b|constellation|\bshrine'),
('voltron','Voltron',r'double strike|~ gets \+|modified|commander damage|enchanted or equipped|~ (has|gains) (hexproof|indestructible|trample)'),
('lifegain','Lifegain',r'you gain [^.]*life|gained life|you gain life|would gain life'),
('drain','Group slug',r'(each opponent|each player|opponents) loses? [^.]*life|damage to each opponent|damage to each player|whenever an opponent (casts|draws|loses|taps|sacrifices)|deals \d+ damage to (that player|any target)'),
('discard','Discard',r'(opponent|player)s? discards?|whenever (you|a player|an opponent) discards?|discard (a|your) (card|hand)|madness|hellbent|cards in hand'),
('draw','Card draw engines',r'whenever you draw|draw (two|three|four|x|that many|cards equal)|second card|each player draws|draws? an additional|whenever [^.]*draw a card'),
('blink','Blink & ETB',r'exile [^.]*(then )?return (it|that card|them|those cards|~)[^.]*battlefield|enters(-the-battlefield| the battlefield)? [^.]*trigger[^.]* additional|whenever (another|a|one or more)( nontoken| other)? creatures? (you control )?enters?|return [^.]*you control to (its|their) owner'),
('attack','Attack triggers',r'whenever (~|you|a creature you control|one or more creatures( you control)?|another creature)[^.]* attacks?|attacking creatures|combat damage to (a|one or more) (player|opponent)|raid|myriad|melee'),
('xcombat','Extra combats',r'additional combat|additional (upkeep|beginning|turn|end step)|extra turn'),
('treasure','Treasure',r'treasure'),
('theft','Theft',r"gain control|you don't own|opponent's library|(they|that player|opponent) owns?|cards? exiled this way[^.]*opponent|exile the top [^.]*(opponent|each player)[^.]*library"),
('copy','Copies & clones',r'\bcop(y|ies)\b'),
('big','Big stompy',r'power (4|5|6|7) or greater|greatest power|total power|mana value (4|5|6|7) or greater|base power|fight|power is greater'),
('impulse','Cast from exile',r'exile the top [^.]*card|play (it|that card|those cards|them) (this turn|until)|from exile|foretell|\bplot|suspend|adventure|time counter'),
('topdeck','Top-deck magic',r'top (card )?of your library|\bscry|look at the top|cascade|discover|reveal the top'),
('walkers','Superfriends',r'planeswalker(s)? (you control|spell|card)|loyalty (counter|abilit)|a planeswalker'),
('legends','Legends matter',r'legendary (creature|permanent|spell|card)|historic|\blegend|\bparty\b'),
('energy','Energy',r'\{e\}|energy counter'),
('poison','Poison & proliferate',r'poison|infect|toxic|proliferate|corrupted|-1/-1 counter'),
('stax','Stax & taxes',r"(can't|cannot) (cast|attack|untap|search|play|activate)|cost(s)? \{\d\} more|don't untap|skip (their|your)|unless (they|that player) pay"),
('politics','Goad & politics',r'\bgoad|monarch|\bvote|initiative|tempting offer|attacks? (one of )?your opponents|target opponent may|council'),
('hug','Group hug',r'each player (may )?(draw|put|search|create|gain|add)|each opponent (may )?(draws?|creates?|gains?)|target opponent (draws?|gains?|creates?)|any player may'),
('vehicles','Vehicles',r'vehicle|\bcrew|\bpilot|\bstation\b'),
('facedown','Face-down',r'face[- ]down|face up|morph|manifest|disguise|cloak'),
('abilities','Activated abilities',r'activated abilit|untap (target|another|all|each|up to)|abilities (you activate|cost)'),
('evasive','Unblockable & ninjas',r"can't be blocked|ninjutsu|menace|shadow|skulk|fear\b|intimidate"),
('clues','Clues, Food & friends',r'\b(clue|food|blood|map|junk)\b|investigate'),
('xspell','X spells',r'\{x\}|\bx spell|mana cost contains'),
('dice','Dice & coins',r'\broll|\bdice|\bdie roll|d20|d6|flip a coin|coin'),
('ramp','Big mana',r'adds? (an additional|two mana|three mana|x mana|that much|an amount|\{.\}\{.\})|adds? [^.]*for each|double the amount of|unspent|additional mana'),
('cheat','Cheat into play',r'put (a|an|any number of|that|target|up to)[^.]*(from your hand|from among them|card)[^.]*onto the battlefield|without paying'),
('flash','Instant-speed tricks',r'\bflash\b|opponent[\'s]* turn|not your turn|each opponent.s turn'),
('tough','Toughness & walls',r'toughness (rather|greater)|defender|equal to (its|their|~.s) toughness|total toughness|toughness \d or greater'),
('counterm','Removal & control',r'counter (target|that)|return target (nonland )?(permanent|creature|spell)|destroy (all|target)'),
# new themes go at the end, so the numbers of the older ones never change
('dorks','Mana creatures',r'mana abilit|creatures?[^.]*(have|has|gains?) [^.]*: add|taps? an? (untapped )?creature[^.]*(for mana|: add)|creatures? (spells? )?[^.]*mana (from|produced by) creatures'),
('anthem','Team buffs',r'(creatures|creature tokens|\w+s) you control (get \+|have (?!base)|gain )|each (other )?[^.]*creature you control (gets|has)|other [^.]*creatures? (you control )?gets? \+'),
('burn','Burn & damage boosts',r'(deals?|dealt)[^.]* (twice|double|that much damage plus)|noncombat damage|damage plus|deals? (x|\d+|that much) damage to (any|target|each|up to|another|one)|damage equal to'),
('protect','Protection',r'hexproof|indestructible|\bward\b|protection from|shroud|prevent (all|the next)|phases? out'),
('weaken','Weaken their board',r'gets? -(\d|x)|(your opponents|an opponent|opponent|they) controls? (get|have|lose|enter)|loses all abilities|sacrifices? a[^.]*(creature|permanent)|that player sacrifices|each (player|opponent) sacrifices'),
]
RX=[(k,re.compile(r)) for k,_,r in T]
types=collections.Counter(s for c in cards if 'Creature' in c[1]['t'] and not c[1].get('fu') for s in c[1].get('tb',[]))
IRR={'Elf':'elves','Dwarf':'dwarves','Wolf':'wolves','Werewolf':'werewolves','Ally':'allies','Harpy':'harpies','Mercenary':'mercenaries','Fungus':'fungi|funguses','Mouse':'mice','Pegasus':'pegasi','Cyclops':'cyclopes','Octopus':'octopuses','Sphinx':'sphinxes','Phoenix':'phoenixes','Fox':'foxes','Ox':'oxen','Fish':'fish','Merfolk':'merfolk','Faerie':'faeries','Zombie':'zombies'}
TR={t:re.compile(r'\b(%s|%s)\b'%(t.lower(),IRR.get(t,t.lower()+'s'))) for t,n in types.items() if n>=12 and t not in('Time','Lord','The','Doctor','Hero','Villain','Equipment','Saga','Aura','Vehicle','Treasure','Shrine','Clue','Food','Ally','Construct','Officer')}
def clean(n,o):
    o=re.sub(r'\([^)]*\)','',o).replace('−','-')
    names={n,n.split(',')[0],n.split(' // ')[0]}|({n.split(' ')[0]} if ',' not in n and ' the ' in n else set())
    for x in sorted(names,key=lambda x:(-len(x),x)): o=o.replace(x,'~')
    return re.sub(r'this creature|this vehicle','~',o.lower())
def tags(n,d,o):
    x=clean(n,o); return [k for k,r in RX if (r.search(x) or k=='dorks' and 'Creature' in d['t'] and re.search(r'\{t\}[^.:]*: add',x)) and not(k=='ramp' and d['t']==['Land'])]
def tribes(n,d,o):
    x=clean(n,o)
    # "2/2 black Zombie creature token" counts; so does "other Elves"
    return [t for t,r in TR.items() if r.search(x)]
def paper(p): return 'P' not in p.get('!','') and 'o' not in p.get('!','') and 'token' not in S[p['_s']].get('types',[])
byname={c[0]:c[1] for c in cards}; pr={}; loc={}
for n,d in cards:
    for s,p in d['*']:
        loc[s,p['n']]=n
    pr[n]=[dict(p,_s=s) for s,p in d['*']]
pop=collections.Counter()
for dk in json.load(open(D+'/deck_index.json',encoding='utf-8')):
    if dk['type']=='Commander Deck' or dk.get('format')=='commander':
        pop.update({loc.get((e[1],e[2])) for z in dk['cards'].values() for e in z})
date=lambda p:p.get('d') or S[p['_s']]['release_date']
def text(n,d):
    o=d.get('o','')
    for b in d.get('ns',[]):
        if b!=n and b in byname: o+='\n//\n'+b+'\n'+byname[b].get('o','')
    return o
out=[]; seen=set()
def typeline(d): return ' '.join(d.get('tp',[])+d['t'])+(' — '+' '.join(d['tb']) if d.get('tb') else '')
def side(n,d,p):
    # second face. k says how to show it: b = printed on the back, f = same image upside down, an id = the melded card, '' = both parts are on the front
    o=[b for b in d.get('ns',[]) if b!=n and b in byname]
    if not o or d['l'] not in('transform','modaldfc','flip','meld','adventure','prepare','split','aftermath'): return None
    q=o[-1]; e=byname[q]
    k={'transform':'b','modaldfc':'b','flip':'f'}.get(d['l'],'')
    if d['l']=='meld': k=next((sid[p['_s'],x] for x in p.get('o',[]) if (p['_s'],x) in sid and loc.get((p['_s'],x))==q),'')
    f=dict(k=k,l=d['l'],n=q,m=e.get('m',''),ty=typeline(e),o=e.get('o',''),i=e.get('c',''))
    if e.get('p') is not None: f['p']=e['p']; f['h']=e.get('to')
    if e.get('ly') is not None: f['L']=e['ly']
    w=(d.get('rl') or [None])[0]
    if d['l']=='meld' and w in byname:
        wp=[x for x in pr[w] if x['_s']==p['_s']] or pr[w]; f['w']=w; f['ws']=sid.get((wp[0]['_s'],wp[0]['n']),'')
    return f
def best(ps): return min(ps,key=lambda p:(('promo' in S[p['_s']].get('types',[]) or p['_s'] in('prm','sld')),bool(set(p.get('fe',[]))&{'inverted','showcase','extendedart','etched'}),bool(p.get('p')),date(p)))
for n,d in cards:
    bg='Background' in d.get('tb',[]) and not d.get('cm')   # second commanders only: kept, but never dealt
    if not (d.get('cm') or bg) or d.get('fu') or ban.get(n,'legal')!='legal': continue
    ps=[p for p in pr[n] if paper(p)]
    if not ps or d['l']=='token': continue
    if d['t']==['Universewalker']: continue
    p=best(ps); o=text(n,d); k=hashlib.md5(n.encode()).hexdigest()[:6]
    assert k not in seen,n; seen.add(k)
    first=min(map(date,ps)); tg=tags(n,d,o); tr=[t for t in tribes(n,d,o)]
    if first>TODAY: continue
    out.append(dict(k=k,n=n,m=d.get('m',''),v=d.get('v',0),i=d['ci'],ty=' '.join(['Legendary']+d['t'])+(' — '+' '.join(d['tb']) if d.get('tb') else ''),
      o=o,p=d.get('p'),h=d.get('to'),a=p.get('a',''),s=sid.get((p['_s'],p['n']),''),y=int(first[:4]),q=len(ps),d=pop[n],t=tg,r=tr,**({'bg':1} if bg else {}),**({'L':d['ly']} if d.get('ly') is not None else {}),**({'f':side(n,d,p)} if side(n,d,p) else {})))
sup=[]; full={}
co=collections.Counter(); one=collections.Counter(); N=0
CN={c['n'] for c in out}
for n,d in cards:
    if d.get('fu') or d['t']==['Land'] and not d.get('o') or d['l']=='token' or d.get('s'): continue
    if not any(paper(p) for p in pr[n]) or ban.get(n,'legal') not in('legal',): continue
    o=text(n,d); tg=tags(n,d,o); N+=1; one.update(tg)
    for i,a in enumerate(tg):
        for b in tg[i+1:]: co[a,b]+=1
    tr=tribes(n,d,o)
    if (tg or tr) and pop[n]>=1 and not set(d['t'])&{'Conspiracy','Plane','Scheme','Phenomenon'}:
        t0=[x for x in ('Creature','Instant','Sorcery','Land','Artifact','Enchantment','Planeswalker','Battle') if x in d['t']]
        q=best([p for p in pr[n] if paper(p)]); f=side(n,d,q)
        e=dict(m=d.get('m',''),ty=typeline(d),o=d.get('o',''),i=d.get('c',''),a=q.get('a',''))
        if d.get('p') is not None: e['p']=d['p']; e['h']=d.get('to')
        if d.get('ly') is not None: e['L']=d['ly']
        if f: e['f']={k:v for k,v in f.items() if k not in('w','ws')}
        full[n]=e
        sup.append([n,d['ci'],(t0 or ['Other'])[0],d.get('v',0),pop[n],tg,tr,*(lambda p:[sid.get((p['_s'],p['n']),'')]+(lambda f:[f['k'],f['n']] if f and f['k'] else [])(side(n,d,p)))(best([p for p in pr[n] if paper(p)]))])
keys=[t[0] for t in T]; aff=[[0]*len(keys) for _ in keys]
for i,a in enumerate(keys):
    for j,b in enumerate(keys):
        if i==j: continue
        c=co[a,b]+co[b,a]; e=one[a]*one[b]/N; aff[i][j]=round(math.log2((c+3)/(e+3)),2)
ix={k:i for i,k in enumerate(keys)}
for s in sup: s[5]=[ix[t] for t in s[5]]
for c in out: c['t']=[ix[t] for t in c['t']]
sup.sort(key=lambda s:-s[4]); out.sort(key=lambda c:c['n'])
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
# one array, one record per line; first record is the header
lines=[J(dict(themes=[[t[0],t[1]] for t in T],aff=aff))]+[J(c) for c in out]+[J(s) for s in sup]
open('cards.json','w',encoding='utf-8').write('[\n'+',\n'.join(lines)+'\n]\n')
print(len(out),'commanders',len(sup),'support',len(open('cards.json',encoding='utf-8').read())/1e6,'MB')
cnt=collections.Counter(t for c in out for t in c['t']); print([(keys[t],n) for t,n in cnt.most_common()])
print('untagged',sum(not c['t'] for c in out), 'no id',sum(not c['s'] for c in out),'avg',sum(len(c['t']) for c in out)/len(out))
print(collections.Counter(t for c in out for t in c['r']).most_common(40))
for q in ['Krenko, Mob Boss','Atraxa, Praetors\' Voice','Meren of Clan Nel Toth','Yuriko, the Tiger\'s Shadow','The Ur-Dragon','Omnath, Locus of Creation','Golos, Tireless Pilgrim','Esika, God of the Tree']:
    print(q,[([keys[t] for t in c['t']],c['r'],c['y'],c['q'],c['s'][:4]) for c in out if c['n']==q])
top=sorted(((aff[i][j],keys[i],keys[j]) for i in range(len(keys)) for j in range(i)),reverse=True); print(top[:25])
print(max(c['y'] for c in out),[c['n'] for c in out if c['y']==2026][:10],[c['n'] for c in out if ',' not in c['n']][:15])

open('text.json','w',encoding='utf-8').write('{\n'+',\n'.join(J(k)+':'+J(v) for k,v in full.items())+'\n}\n')   # rules text of the suggested cards, loaded after the first swipe card
