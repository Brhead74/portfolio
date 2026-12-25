"""Turns the open card index into cards.json: tagged commanders + support cards + theme affinity."""
import os,json,re,collections,hashlib,math,sys
D=sys.argv[1]; TODAY=sys.argv[2]
S=json.load(open(D+'/sets.json',encoding='utf-8')); cards=[json.loads(l) for l in open(D+'/cards.jsonl',encoding='utf-8')]
sid={}
for l in open(D+'/scryfall_ids.txt',encoding='utf-8'):
    a=l.rstrip('\n').split('\t'); sid[a[0],a[1]]=a[2]
ban={}
for h in json.load(open(D+'/banlist_history.json',encoding='utf-8'))['commander']: ban.update(h['changes'])
T=[ # key,label,regex on lower-case oracle text (reminder text removed, own name -> ~)
('tokens','Tokens',r'creates? [^.]*creature token|creature tokens you control|for each token|tokens you control|populate|would create|tokens would be created|created a token'),
('counters','Counters',r'\+1/\+1 counter|counters would be put|kinds? of counters?|move [^.]*counters?|remove a counter|creature you control with a counter|a counter on it'),
('aristo','Aristocrats',r'sacrifice (a|another|one or more|x|two|three|any number of)( other)? (nontoken )?(creature|permanent)|whenever [^.]*(creature|creatures)[^.]* (you control )?(dies|die)\b|whenever you sacrifice|creatures? dying|creature died this turn|sacrificed a permanent|\bdevour\b|\bexploits?\b|is put into your graveyard this turn|persistplan|\bpersist\b|\bundying\b|when it\'s put into (a|the|your) graveyard'),
('grave','Reanimator',r'(return|put|cast|play)[^.]*(creature|permanent|card)s?[^.]*from (your|a|any) graveyard[^.]*|graveyard to the battlefield|escape|unearth|creature card in your graveyard'),
('selfmill','Self-mill',r'(?<!opponent )(?<!player )\bmills? (a|x|two|three|four|five|that many) card|cards? in your graveyard|threshold|delirium|surveil|put into your graveyard from|\bdelve\b|graveyard\. you may play'),
('mill','Mill opponents',r'(opponent|player)s? mills?\b|(opponent|player)[^.]*puts? the top[^.]*library into (their|his or her) graveyard|would mill'),
('lands','Landfall & lands',r'land(s)? (you control )?enters|landfall|additional land|play lands from|search your library for [^.]*land card|sacrifice a land|lands you control|\b(swamps|forests|islands|plains|mountains) you control|(plains|forest|island|swamp|mountain)(land)?cycling|basic (forest|land) card'),
('spells','Spellslinger',r'instant (or|and|and/or) sorcery|noncreature spell|magecraft|prowess|storm\b|(?<!didn\'t )casts? a spell(?! from| this way|, if|[^.]*mana (was )?spent)|(first|second) spell|\blesson|dualcast'),
('artifacts','Artifacts',r'artifact(s)? (you control|spell|card|enters|creature)|(another|an|for each|nontoken) artifact|affinity for artifacts|metalcraft|improvise'),
('equip','Equipment',r'\bequip|equipped'),
('ench','Enchantress',r'enchantment (spell|card|you control|enters)|enchantments you control|(an|another|each) enchantment|\baura(s)?\b|constellation|\bshrine|\bsagas?\b'),
('voltron','Voltron',r'(~|target creature|equipped creature|enchanted creature|it)[^.]{0,40}double strike|^double strike|\n[^.\n]{0,30}\bdouble strike\b(?=[^.\n]{0,20}(\n|$))|~ gets \+|modified|commander damage|enchanted or equipped|~ (has|gains) (hexproof|indestructible|trample)(?! as long as it\'s untapped)'),
('lifegain','Lifegain',r'you gain [^.]*life|gained life|you gain life|would gain life|gained \d+ or more life|your life total(?! is less)(?!s? becomes? half)'),
('drain','Group slug',r'(each opponent|each player|opponents) loses? [^.]*life|damage to each opponent|damage to each player|whenever an opponent [^.,]*, [^.]*(loses \d|damage)|deals \d+ damage to that player|loses? unspent mana causes|that player loses|end step[^\n]*loses'),
('discard','Discard',r'(opponent|player)s? discards?|whenever (you|a player|an opponent) discards?|discard (a|your) (card|hand)|madness|hellbent|cards in hand|\bconnives?\b|when you cycle|\bcycling \{|discarded a card'),
('draw','Card draw engines',r'each draw |whenever you draw|draw (two|three|four|x|that many|cards equal)|second card|each player draws|draws? an additional|whenever [^.]*draw a card|draw (seven|a card for each)|(at the beginning|whenever|: )[^.\n]*draws? a card|(end step|this turn|life)[^\n]*draw a card|draw a card for each|maximum hand size|number of cards in your hand|draws? two cards|whenever [^\n]*draw a card|\{t\}: [^\n]*draws? a card'),
('blink','Blink & ETB',r'exile [^.]*(then )?return (it|that card|them|those cards|~)[^.]*battlefield|enters(-the-battlefield| the battlefield)? [^.]*trigger[^.]* additional|whenever (another|a|one or more)( nontoken| other)? creatures? (you control )?enters?|return (?!a land)[^.]*you control to (its|their) owner|entering causes|exile (?!~:)[^\n]*\. (you may )?return (it|that card|them|those cards|~)[^.]*battlefield|exile (~|any number of)[^\n]*return (it|those|that|them)|\bairbend'),
('attack','Attack triggers',r'attacking causes|whenever (~|you|a creature you control|one or more creatures( you control)?|another creature)[^.]* attacks?|attacking creatures|combat damage to (a|one or more) (player|opponent)|raid|myriad|melee'),
('xcombat','Extra combats',r'additional combat|additional (upkeep|beginning|turn|end step)|extra turn'),
('treasure','Treasure',r'treasure'),
('theft','Theft',r"gain control|you don't own|opponent's library|(they|that player|opponent) owns?|cards? exiled this way[^.]*opponent|exile the top [^.]*(opponent|each player)[^.]*library"),
('copy','Copies & clones',r'\bcop(y|ies)\b'),
('big','Big stompy',r'power (4|5|6|7) or greater|greatest power|total power|mana value (4|5|6|7) or greater|base power|fight|power is greater|that creature\'s power|double (the|its|target)[^.]*power|by their power'),
('impulse','Cast from exile',r'exile the top [^.]*card|play (it|that card|those cards|them) (this turn|until)|from exile|foretell|\bplot|suspend|adventure|time counter'),
('topdeck','Top-deck magic',r'top (card )?of your library|\bscry|look at the top|cascade|discover|reveal the top|\bmiracle'),
('walkers','Superfriends',r'planeswalker(s)? (you control|spell|card)|loyalty (counter|abilit)|a planeswalker'),
('legends','Legends matter',r'legendary (creature|permanent|spell|card)|historic|\blegend|the ring tempts|ring-bearer|\bstoried\b'),
('energy','Energy',r'\{e\}|energy counter'),
('poison','Poison & proliferate',r'poison|infect|toxic|proliferate|corrupted|-1/-1 counter'),
('stax','Stax & taxes',r"(can't|cannot) (cast|attack|untap|search|play|activate)|cost(s)? \{\d\} more|don't untap|skip (their|your)|unless (they|that player) pay|players can't|cast spells only|(?<!~ )enters? tapped(?! and)|cause abilities to trigger|unless you pay \{1\}|end the turn"),
('politics','Goad & politics',r'\bgoad|monarch|\bvote|initiative|tempting offer|attacks? (one of )?your opponents|target opponent may|council|must be blocked|blocks this turn|attacks that player|becomes blocked|player attacks'),
('hug','Group hug',r'and that player each|you and target (player|opponent) each|each player (may )?(draw|put|search|create|gain|add)|each opponent (may )?(draws?|creates?|gains?)|target opponent (draws?|gains?|creates?)|any player may'),
('vehicles','Vehicles',r'vehicle|\bcrew|\bpilot|\bstation\b'),
('facedown','Face-down',r'face[- ]down (creature|permanent|spell|attacking|2/2)|(battlefield|cast)[^.]* face[- ]down|(turn|turned|turns)[^.]* face up|morph|manifest|disguise|cloak'),
('abilities','Activated abilities',r'activated abilit|untap (target|another|all|each|up to)|abilities (you activate|cost)|becomes? (un)?tapped|\b(is|are) tapped, |untap two'),
('evasive','Unblockable & ninjas',r"can't be blocked|ninjutsu|menace|shadow|skulk|fear\b|intimidate|\bhorsemanship\b|can't block|(forest|plains|island|swamp|mountain)walk\b"),
('clues','Clues, Food & friends',r'\b(clue|food|blood|map|junk)\b|investigate'),
('xspell','X spells',r'\{x\}|\bx spell|mana cost contains'),
('dice','Dice & coins',r'\broll|\bdice|\bdie roll|d20|d6|flip a coin|coin'),
('ramp','Big mana',r'adds? (an additional|two mana|three mana|x mana|that much|an amount|\{.\}\{.\})|adds? [^.]*for each|double the amount of|unspent|additional mana|tap a land for mana|lose this mana|\bfirebending|spells? [^.]*cost \{[^.]*\} less|assist\b|convoke'),
('cheat','Cheat into play',r'put (a|an|any number of|that|target|up to)[^.]*(from your hand|from among them|card)[^.]*onto the battlefield|without paying|rather than pay|you may pay \{w\}|search your library[^.]*(creature|permanent|artifact|enchantment|dragon) card[^.]*onto the battlefield'),
('flash','Instant-speed tricks',r'\bflash\b|opponent[\'s]* turn|not your turn|each opponent.s turn'),
('tough','Toughness & walls',r'toughness (rather|greater)|defender|equal to (its|their|~.s) toughness|total toughness|toughness \d or greater'),
('counterm','Removal & control',r'counter (target|that)|return target (nonland )?(permanent|creature|spell)(?! card)|destroy (all|target)|exile (up to \w+ (other )?target|target|another target) (?![^.]*\bcards?\b)|destroy (up to|each|that creature)|return (up to|another|x target)[^.]*to (its|their) owner|tap (up to|target|all)[^.]*(opponent|creature)|stun counter|exile all'),
# new themes go at the end, so the numbers of the older ones never change
('dorks','Mana creatures',r'mana abilit|taps? an? (nonland permanent|creature) for mana|creatures?[^.]*(have|has|gains?) [^.]*: add|taps? an? (untapped )?creature[^.]*(for mana|: add)|creatures? (spells? )?[^.]*mana (from|produced by) creatures'),
('anthem','Team buffs',r'(creatures|creature tokens|\w+s) you control (get \+|have (?!base)|gain )|each (other )?[^.]*creature you control (gets|has)|other [^.]*creatures? (you control )?gets? \+'),
('burn','Burn & damage boosts',r'(deals?|dealt)[^.]* (twice|double|that much damage plus)|noncombat damage|damage plus|deals? (x|\d+|that much) damage to (any|target|each|up to|another|one)|(?<!combat )damage equal to|double all damage|damage divided|damage to target'),
('protect','Protection',r'hexproof|indestructible|\bward\b|protection from|shroud|prevent (all|the next)|phases? out'),
('pump','Pump one creature',r"target [^.]*creature[^.]*gets? \+|gains haste and gets|double the power|\bmentor\b|exchange [^.]*power|switch [^.]*power|gets \+\d/\+\d (until|for)"),
('tutor','Tutors & toolbox',r'search(es)? (your|their|that player.s) library[^.]* for (a|any number of|up to \w+)( \w+)?( \w+)? ?cards?(?! named)(?<!land card)|sidekick|companion —'),
('kindred','Pick a tribe',r'creature types?\b|of the chosen type|\bchangeling'),
('dungeon','Dungeons',r'\bdungeon|venture into|\binitiative'),
('weaken','Weaken their board',r'gets? -(\d|x)|(your opponents|an opponent|opponent|they) controls? (get|have|lose|enter)|loses all abilities|(player|opponents?|they|controller)( may| each)? sacrifices? a[^.]*(creature|permanent)|that player sacrifices|each (player|opponent)( who[^.,]*)? sacrifices'),
]
RX=[(k,re.compile(r)) for k,_,r in T]
types=collections.Counter(s for c in cards if 'Creature' in c[1]['t'] and not c[1].get('fu') for s in c[1].get('tb',[]))
IRR={'Elf':'elves','Dwarf':'dwarves','Wolf':'wolves','Werewolf':'werewolves','Ally':'allies','Harpy':'harpies','Mercenary':'mercenaries','Fungus':'fungi|funguses','Mouse':'mice','Pegasus':'pegasi','Cyclops':'cyclopes','Octopus':'octopuses','Sphinx':'sphinxes','Phoenix':'phoenixes','Fox':'foxes','Ox':'oxen','Fish':'fish','Merfolk':'merfolk','Faerie':'faeries','Zombie':'zombies'}
TR={t:re.compile(r'(?<!non-)\b(%s|%s)\b'%(t.lower(),IRR.get(t,t.lower()+'s'))) for t,n in types.items() if n>=12 and t not in('Time','Lord','The','Doctor','Equipment','Saga','Aura','Vehicle','Treasure','Shrine','Clue','Food','Construct','Officer')}
SUBT={s for c in cards for s in c[1].get('tb',[])}|{s+'s' for c in cards for s in c[1].get('tb',[])}
KW={'The','Whenever','When','Each','Creature','Creatures','Other','Partner','Commander','Legendary','Artifact','Enchantment','Land','Storm','Rebel','Shadow','Flash','Fear','Exile','Return','Draw','Double','Target','First','Choose'}
def clean(n,o):
    o=re.sub(r'\([^)]*\)','',o).replace('−','-')
    names={n,n.split(',')[0],n.split(' // ')[0]}|({n.split(' ')[0]} if ',' not in n and ' the ' in n else set())
    for x in sorted(names,key=lambda x:(-len(x),x)): o=o.replace(x,'~')
    # "Captain Archer" is Captain Jonathan Archer, not an Archer: runs of words from the name are the name, unless all of them are plain types
    w=[x for x in re.split(r'[^\w’\'-]+',n.split(' // ')[0].split(',')[0]) if x[:1].isupper() and len(x)>2]
    if len(w)>1: o=re.sub(r'\b(?:%s)(?: (?:%s))*\b'%('|'.join(map(re.escape,w)),'|'.join(map(re.escape,w))),lambda h:h[0] if all(x in SUBT or x in KW for x in h[0].split()) else '~',o)
    o=re.sub(r'this creature|this vehicle','~',o.lower())
    # a card that forbids or removes a thing is not about that thing
    o=re.sub(r"creatures you control can't have -1/-1 counters[^.\n]*",'persistplan',o)
    return NEG.sub('',o)
NEG=re.compile(r"(you|players?|creatures?|permanents?)[^.\n]* can't (get|have) [^.\n]*counters?[^.\n]*|if you would get [^.\n]*poison[^.\n]*"
  r"|would deal combat damage to a player, prevent that damage"
  r"|\bloses? (infect|toxic|wither|flying|hexproof|indestructible|shroud|ward|protection|menace|all [^.\n]*types)[^.\n]*"
  r"|(~|\bit|\bhe|\bshe|this token|this permanent|\byou) can't (attack|block|cast (this spell|~)|be sacrificed)( or block| alone)*"
  r"|(that )?(aren't|isn't|isn’t|aren’t) (a )?mana abilit(y|ies)|unless (it's|they're) (a )?mana abilit(y|ies)")
KWT={'counters':r'bolster|renown|adapt \d|monstrosity|evolve|training|\bsupport \d|outlast|reinforce|graft|modular|riot|explores?|unleash|scavenge|increment|endures?|earthbend|level up|bloodthirst',
 'tokens':r'amass|incubate|fabricate|afterlife|\bsquad\b|offspring|mobilize|embalm|eternalize|encore|living weapon|for mirrodin|decayed|myriad|conjure',
 'attack':r'myriad|\bmelee|dethrone|battle cry|exalted|annihilator|battalion|mobilize|\braid —|pack tactics|afflict|\bboast|firebending',
 'aristo':r'casualty|\bevoke|\bemerge\b|afterlife','drain':r'\bextort|afflict|spectacle','facedown':r'manifest dread|cloak a|megamorph','ench':r'\beerie|\bbestow|\brole token|constellation',
 'selfmill':r'collect evidence|\bdelirium|undergrowth|\bdredge|\bforage|\bdescend','impulse':r'\bwarp\b|\bharness|\bplot\b|foretell|suspend|\bairbend','hug':r'\bparley|tempting offer|join forces|\bgift a',
 'spells':r'magecraft|\bheroic|\bvaliant|\bflurry|overload|\bcasualty|\bharmonize|\breplicate|\bdemonstrate|\bsneak attack','vehicles':r'\bsaddle|\bmounts?\b|\bstation\b','discard':r'\bmayhem|\bmadness|\bspecialize',
 'poison':r'\btoxic|\bblight \d|\bwither\b','lands':r'\blandfall|\bdomain\b|\bawaken','artifacts':r'\bimprovise|affinity for artifacts|\bmetalcraft|\bcraft with|teamwork','theft':r'\bingest|\bprocess','treasure':r'\bmutagen'}
del KWT['treasure']
KWT={k:re.compile(v) for k,v in KWT.items()}
# What opponents cast or control, and what gets destroyed or punished, is not your own deck's plan.
THEIRS=re.compile(r"(an|each|your|one or more|another) opponents? casts? [^,.\n]*"
  r"|((noncreature|creature|instant|sorcery|artifact|enchantment|planeswalker|and|or),? )*\bspells? (your|an) opponents? cast[^.\n]*"
  r"|(opponents?|that player|target player|players?)\b[^.\n]{0,70} can't (cast|activate|play)[^.\n]*"
  r"|whenever (a|another) player casts [^,.\n]*, (they|that player) loses?[^.\n]*|whenever (a|another) player casts [^,.\n]*, ~ deals [^.\n]* to that player"
  r"|\b(players?|you|opponents?|battle)( and/or| or|,) (a |an |one or more )?planeswalkers?( (they|that player|you|an opponent|defending player) controls?)?"
  r"|target (creature|player|opponent|permanent|attacking|artifact|tapped)[^.,\n]*? (or|and/or) planeswalkers?|creatures? (and/or|or|and) planeswalkers? (dealt|an opponent|your opponents|you don't)[^.,\n]*"
  r"|\b(artifacts?|enchantments?|planeswalkers?|lands?)\b[^.,\n]{0,40} (an opponent|your opponents|opponents|you don't|that player|defending player|they) controls?|(an opponent|defending player|that player) controls [^.,\n]*"
  r"|\bdestroy (up to |target|all |each |that)(?![^.,\n]*you control)[^.,\n]*")
OWN={'spells','artifacts','ench','walkers','legends','big','xspell','manyspells','artifact','enchant','walker','legend','sevenmana'}
def mine(k,x): return THEIRS.sub('',x) if k in OWN else x
def tags(n,d,o):
    x0=clean(n,o); X={0:x0,1:THEIRS.sub('',x0)}; own=lambda k:X[k in OWN]
    return [k for k,r in RX for x in [own(k)] if (r.search(x) or k in KWT and KWT[k].search(x) or k=='dorks' and 'Creature' in d['t'] and re.search(r'\{t\}[^.:]*: add',x)) and not(k=='ramp' and d['t']==['Land'])]
def tribes(n,d,o,care=False):
    x=clean(n,o)
    if not care: return [t for t,r in TR.items() if r.search(x)]
    # On a commander a type is a theme only when the text rewards having more of it. Making one, being one or turning into one is not enough.
    y=re.sub(r"creates? [^.\n]*?tokens?( named [^.,\n]*)?|except [^.\n]*|becomes? (a|an|\d+/\d+)[^.\n]*|(it's|they're|is|are) (a |an |\d+/\d+ )[^.\n]*in addition[^.\n]*|protection from [^.\n]*|amass \w+|(base power|each) [^.\n]*become [^.\n]*|you own named [^.\n]*|partner with [^\n]*",'',x)
    return [t for t,r in TR.items() if r.search(y)]
# What a commander asks for, and which cards answer it: key, words on the commander, words on the card, facts about the card.
# This is finer than a theme: "power 4 or greater" wants big bodies, not every card that says "power".
def num(x):
    try: return int(x)
    except (TypeError,ValueError): return -1
cr=lambda d:'Creature' in d['t']
pt=lambda f:lambda d:cr(d) and f(num(d.get('p')),num(d.get('to')),d.get('v',0))
sub=lambda *a:lambda d:bool(set(a)&set(d.get('tb',[])))
typ=lambda *a:lambda d:bool(set(a)&set(d['t']))
W=[
('manacr',r'mana abilit|nonland permanent for mana|taps? an? [^.]*creature[^.]*(for mana|: add)|creatures?[^.]*have "\{t\}: add|mana from creatures',None,lambda d:cr(d) and re.search(r'\{t\}[^.:]*: add',d['_x'])),
('sevenmana',r'at least (five|six|seven|eight|ten) mana|miracle \{0\}|mana value (5|6|7|8) or greater',None,lambda d:d.get('v',0)>=7 or '{x}' in d.get('m','').lower()),
('bigpower',r'that creature\'s power|double (the|its|target)[^.]*power|power (3|4|5|6|7) or greater|greatest power|total power|power among',None,pt(lambda p,h,v:p>=5 or p==4 and v<=4)),
('hugehit',r'that creature\'s power|double the power|(another )?target creature you control (gains|gets)',None,lambda d:cr(d) and num(d.get('p'))>=4 and re.search(r'trample|double strike|haste|infect|toxic|whenever ~ (attacks|deals)|equal to ~\'s power',d['_x'])),
('tribepick',r'creature types?\b|chosen type',r'chosen type|creature type|\bchangeling',None),
('persist',r'persistplan',r'\bpersist\b|enters with [^.]*-1/-1 counters?',None),
('sacoutlet',r'persistplan',r'sacrifice (a|another) (creature|permanent)( you control)?:',None),
('smallpower',r'power (1|2|3) or less',None,pt(lambda p,h,v:0<=p<=2 and v<=3)),
('tough',r'toughness (rather|greater)|(equal to|total) [^.]*toughness|defender',None,pt(lambda p,h,v:h>=p+3 or h>=5)),
('diespay',r'(another|a|an|one or more|nontoken|other)[^.]*(creatures?|permanents?)[^.]*(dies|die|leaves? the battlefield|put into a graveyard from the battlefield)|whenever you sacrifice|creatures? died this turn|creatures? dying',r'sacrifice (a|an|another) [^.:]*:|, sacrifice (a|an|another) (creature|permanent)[^.]*:|when(ever)? ~ dies, create',None),
('fodder',r'sacrifice (a|an|another|x|two|three|any number of|one or more) [^.]*(creature|permanent|artifact|token)',r'creates? (two|three|four|x|a number of|that many)[^.]* tokens?|when(ever)? ~ (dies|leaves)|return ~ from your graveyard|at the beginning of [^.]*create a',None),
('ownrecur',r'return [^.]*creature cards? [^.]*from your graveyard to the battlefield|creature cards? in your graveyard|graveyard[^.]*onto the battlefield|escape|cast [^.]*creature[^.]*from your graveyard',r'mills? |put [^.]*into your graveyard|surveil|entomb|discard (a|two|three) cards?[^.]*draw|draw [^.]*discard',lambda d:cr(d) and d.get('v',0)>=5 and re.search(r'when(ever)? ~ (enters|dies)',d['_x'])),
('yardsize',r'cards? in your graveyard|cards? (put|leave)[^.]*your graveyard|threshold|delirium|descend|from your graveyard',r'\bmills? |put [^.]*into your graveyard|surveil|\bdredge|discard your hand',None),
('spells',r'instant (or|and|and/or) sorcery|noncreature spell|magecraft|prowess|storm\b|(first|second|third) (noncreature )?spell',r'copy target (instant|sorcery)|instant and sorcery spells',lambda d:typ('Instant','Sorcery')(d) and d.get('v',0)<=3),
('manyspells',r'(second|third|two or more|another) spells? (you cast |each |this turn)|spells? you\'ve cast this turn|whenever you cast your (first|second)',r'costs? \{1\} less to cast|untap up to|flashback',lambda d:d.get('v',0)<=1 and not typ('Land')(d)),
('artifact',r'artifacts?\b(?! token| or enchantment)',r'artifacts? you control|affinity for artifacts|artifact spells?',lambda d:typ('Artifact')(d) and not typ('Land')(d)),
('equip',r'\bequip|equipped',r'\bequip(ment)?s?\b',sub('Equipment')),
('aura',r'\baura|enchanted creature',r'\bauras?\b[^.]*(you control|spells?|cards?)',sub('Aura')),
('enchant',r'enchantments?\b(?! or artifact)|constellation|\bshrine',r'enchantments? (you control|spells?)|constellation|whenever [^.]*enchantment',lambda d:typ('Enchantment')(d) and not sub('Aura')(d)),
('legend',r'legendary|historic|\blegend',r'legendary (creature|permanent|spell|card)s?',lambda d:'Legendary' in d.get('tp',[]) and cr(d)),
('walker',r'planeswalkers?|loyalty',r'planeswalkers? (you control|spells?|cards?)|loyalty',typ('Planeswalker')),
('land',r'landfall|lands? (you control )?enters|additional land|lands? from|play lands?|whenever [^.]*land',r'additional land|search your library for [^.]*(land|forest|plains|island|swamp|mountain)[^.]*battlefield|lands? (card )?from your (graveyard|hand)[^.]*battlefield|landfall|play lands from',None),
('vehicle',r'vehicles?|\bcrew|\bpilot',r'\bcrews?\b|vehicles?',sub('Vehicle')),
('tokenpay',r'(creature )?tokens? (you control|would)|would create|create one or more|populate|for each (creature|token)|number of creatures you control|creatures you control (get|have|gain)',r'creates? (two|three|four|five|x|a number of|that many)[^.]* tokens?|(whenever|at the beginning)[^.]*,[^.]*create[^.]*creature token|twice that many[^.]*token|populate',None),
('countp1',r'\+1/\+1 counters?',r'\+1/\+1 counters? on (each|target|another|up to|a creature)|(additional|twice that many|that many plus)[^.]*counters?|proliferate|double the number of',None),
('counters',r'proliferate|counters? (of any kind|on (it|them|permanents))|(poison|loyalty|charge|oil|experience|time|energy|-1/-1) counters?',r'proliferate|(additional|twice that many)[^.]*counters?|move [^.]*counters?',None),
('poison',r'poison|infect|toxic|corrupted',r'poison|infect|toxic|corrupted|proliferate',None),
('minus',r'-1/-1 counter',r'-1/-1 counter|proliferate',None),
('energy',r'\{e\}|energy',r'\{e\}|energy counter',None),
('drawpay',r'whenever [^.]*draws? |second card|cards? in your hand|maximum hand size|drawn this turn',r'draws? (two|three|four|seven|x|that many|an additional)|whenever [^.]*draw a card|at the beginning of [^.]*draw|no maximum hand size',None),
('oppdraw',r'(opponent|each player|player)s? draws?',r'(each|target|that) (player|opponent)s? (may )?draws?|draws? an additional card',None),
('discpay',r'discards?\b|madness|hellbent',r'discards? (a|two|three|their|your|that|x)',None),
('etbcr',r'(another|a|one or more|each|nontoken|other)[^.]*creatures?[^.]*enters?\b',r'creates? (two|three|x|that many)[^.]*creature tokens?|(exile|return)[^.]*creature[^.]*(battlefield under|owner\'s hand)',None),
('etbval',r'entering causes|enters[^.]*(additional time|trigger)|exile [^.]*(you control|permanent|creature)[^.]*return|return [^.]*you control[^.]*to (its|their) owner',r'enters[^.]*trigger[^.]*additional',lambda d:(cr(d) or typ('Enchantment')(d)) and re.search(r'when(ever)? ~ enters,',d['_x'])),
('selfetb',r'when(ever)? ~ enters(?!( or attacks)| under)',r'exile (target|another target|up to one)[^.]*creature[^.]*(you control)?[^.]*return|enters[^.]*additional time|return (target|a) creature you control to',None),
('oneatk',r'whenever ~ (attacks|deals combat damage|becomes blocked|enters or attacks)|commander damage|double strike',r'(target|equipped|enchanted) creature[^.]*(can\'t be blocked|haste|double strike|protection from|hexproof|shroud|trample)|creatures you control have haste|additional combat phase',None),
('teamatk',r'attacking causes|(one or more|a|another|other|attacking) creatures?[^.]*(attacks?|combat damage)|attack with (two|three|x|one or more)|\braid|\bmyriad|\bmelee|\bbattalion|pack tactics',r'creatures you control (get|have|gain)[^.]*(\+\d|trample|flying|menace|haste|double strike|can\'t be blocked|deathtouch)|additional combat phase|whenever [^.]*creatures? you control (attacks?|deals combat)|tokens?[^.]*attacking',None),
('evade',r'combat damage to (a|one or more|an) (player|opponent)|ninjutsu|can\'t be blocked|unblockable',r'can\'t be blocked|ninjutsu|\bmenace\b',lambda d:cr(d) and d.get('v',0)<=2 and re.search(r'\bflying\b|shadow|skulk|fear|menace|can\'t be blocked',d['_x'])),
('xcombat',r'additional combat|untap (all|each) [^.]*(attack|creature)',r'additional combat phase|double strike',None),
('tapself',r'(^|\n)[^\n.:]*\{t\}[^\n.:]*:(?! add)|~ becomes (un)?tapped|inspired',r'untap (target|another target|up to one|enchanted|equipped|that|all) [^.]*(creature|permanent)|equipped creature has[^.]*haste|activated abilities[^.]*(cost|as though)|untap (equipped|enchanted) creature|creatures you control have haste',None),
('activated',r'activated abilit|abilities (you activate|cost)|activate [^.]*abilit',r'activated abilit|abilities[^.]*cost[^.]*less',lambda d:cr(d) and re.search(r'\n?[^\n.:"]*\{[^\n.:"]*:(?! add)',d['_x'])),
('lifepay',r'(whenever|if) you (would )?gain[^.]*life|gained [^.]*life|your life total|life than',r'lifelink|you gain (\d|x|that much|life)|gain that much life',None),
('losslife',r'(opponent|player)s?[^.]*(loses?|lost)[^.]*life|whenever you (lose|pay) life|life (you lost|paid)|lost life this turn',r'(each|target|that) (opponent|player) loses|loses? \d+ life|pay \d+ life',None),
('burnpay',r'noncombat damage|source you control would deal|(whenever|if)[^.]*(is|are|was) dealt damage|deals? (that much|double|twice)|whenever [^.]*deals damage to an opponent|deals? (\d+|that much|x) damage to (each|that|any|target)',r'deals? (\d+|x|that much) damage to (each|any target|target (player|opponent)|that player)|damage[^.]*(plus|double|twice)|noncombat damage',None),
('topdeck',r'top (card )?of your library|\bscry|reveal the top|look at the top|miracle|cascade|discover|top (two|three|four|five|x|seven) cards of your library',r'\bscry|look at the top [^.]*(card|cards) of your library|top of your library in any order|on top of your library|play with the top',None),
('exilecast',r'from exile|exile the top[^.]*(may (play|cast)|you may)|from anywhere other than|play (it|that card|those cards|cards exiled)|foretell|\bplot|suspend|adventure|time counter',r'exile the top[^.]*(may (play|cast))?[^.]*\.? ?(until|you may|this turn)|foretell|\bplot\b|suspend|adventure|from exile|\bairbend|rebound',lambda d:d['l']=='adventure'),
('treasure',r'treasure',r'treasure',None),('food',r'\bfoods?\b',r'\bfoods?\b',None),('clue',r'\bclues?\b|investigate',r'\bclues?\b|investigate',None),('blood',r'\bblood tokens?',r'\bblood tokens?',None),
('oppmill',r'(opponent|player)s?[^.]*mills?|opponents?\' graveyards?|in (their|an opponent\'s|all) graveyards?',r'(opponent|player)s? mills?|exile [^.]*graveyard|library into (their|his or her) graveyard',None),
('steal',r'gain control|you don\'t own|opponents? owns?|exiled this way|(opponent|player)\'s library',r'gain control of|you don\'t own|cast [^.]*(opponent|that player|they own)|(opponent|player)\'s library[^.]*(cast|play)',None),
('copyperm',r'copy of|cop(y|ies) (target|that|it|of)',r'copy of|copies of|\bcopy (target|that|it)\b',None),
('dice',r'\broll|\bdice\b|d20|flip a coin|coin',r'\brolls?\b|\bdice\b|d20|flip a coin|coins?\b',None),
('goad',r'\bgoad|attacks? (one of )?your opponents|attacks? (a player|an opponent) other than|monarch|\bvot(e|es|ing)\b|initiative',r'\bgoad|monarch|\bvot(e|es|ing)\b|attacks? (each|another|other) |can\'t attack you|council|tempting offer|initiative',None),
('oppturn',r'opponents?\'s? turn|not your turn|each (other )?player\'s|as though (it|they) had flash|\bflash\b',r'as though (it|they) had flash|during each other player|each opponent\'s turn',lambda d:'\nflash' in '\n'+d['_x'] and cr(d)),
('colourless',r'colorless|\{c\}|eldrazi',r'colorless|\{c\}\{c\}',lambda d:not d['ci'] and not typ('Land')(d) and d.get('v',0)>=5 and cr(d)),
('multicol',r'multicolored|for each color|all five colors|of each color|converge|domain',r'multicolored|any color|for each color',lambda d:len(d.get('c',''))>=2),
('xspell',r'\{x\} in|contains? \{x\}|with \{x\}',None,lambda d:'{x}' in d.get('m','').lower()),
('facedown',r'face[- ]down|face up|\bmorph|manifest|disguise|cloak',r'face[- ]down|face up|\bmorph|manifest|disguise|cloak',None),
('flyers',r'creatures?[^.]*with flying|flying creatures?',r'with flying|gain flying|have flying',lambda d:cr(d) and re.search(r'(^|\n|, )flying',d['_x'])),
('cheap',r'mana value (1|2|3) or less',None,lambda d:d.get('v',0)<=3 and not typ('Land','Instant','Sorcery')(d)),
('hugeCheat',r'(put|cast) [^.]*(from your hand|creature card)[^.]*(onto the battlefield|without paying)|without paying (its|their) mana cost',r'on top of your library|search your library for [^.]*creature card',lambda d:cr(d) and d.get('v',0)>=7),
('devotion',r'devotion',None,lambda d:max([d.get('m','').lower().count('{'+z+'}') for z in 'wubrg'])>=2 and not typ('Instant','Sorcery')(d)),
('blockers',r'\bblocks?\b|blocking creature',r'\bblocks?\b[^.]*(able|additional|each)|must be blocked|\blure',None),
('grow',r'~\'s power|~ gets \+|power is equal|equal to ~\'s power',r'(target|equipped|enchanted) creature gets \+(\d|x)|double [^.]*power|power[^.]*damage to|equal to its power',None),
('extraup',r'(beginning of (your|each) (upkeep|end step)|at the beginning of combat)',r'additional (upkeep|beginning|end step|combat)|extra turn|end step[^.]*additional',None),
]
WR=[(k,re.compile(a),re.compile(b) if b else None,f) for k,a,b,f in W]
def wants(n,d,o):
    # a word in "whenever", "if" or "for each" is a request; the same word elsewhere may only be an effect
    x=clean(n,o); r=[]
    whole=x
    for i,(k,a,_,_) in enumerate(WR):
        x=mine(k,whole)
        h=[m for m in a.finditer(x)]
        if not h: continue
        s=1
        for m in h:
            line=x[max(x.rfind('\n',0,m.start()),x.rfind('.',0,m.start()))+1:m.end()]
            if re.search(r'whenever|\bif\b|for each|as long as|number of|equal to|would|at least|you control',line): s=2
        r.append([i,s])
    return r
def gives(n,d,o):
    e=dict(d,_x=clean(n,o)); return [i for i,(k,_,b,f) in enumerate(WR) if b and b.search(e['_x']) or f and f(e)]
# generic things nearly every deck does count for less than a real plan
PRI=dict(attack=.62,counterm=.45,abilities=.6,protect=.7,weaken=.65,pump=.7,burn=.8,draw=.85,counters=.92,tutor=.6,flash=.6,evasive=.75,stax=.8,anthem=.9,big=.9,topdeck=.9,xcombat=1.4,energy=1.4,poison=1.3,vehicles=1.2,equip=1.2,ench=1.15,walkers=1.05,kindred=1.2,facedown=1.2,mill=1.2,dungeon=1.2,dice=1.2,blink=1.1,lands=1.1,discard=.95,xspell=.5,cheat=1,voltron=.9)
def order(n,d,o,tg):
    # the theme a card builds on first, the one it merely brushes against last
    x=clean(n,o); RD=dict(RX); sc={}
    for t in tg:
        v=0; hit=lambda q:RD[t].search(q) or t in KWT and KWT[t].search(q)
        for l in re.split(r'\n|(?<=\.) ',mine(t,x)):
            if not hit(l): continue
            if len(l)<45 and not re.search(r'[.:]',l): v+=.3 if t not in KWT or not KWT[t].search(l) else 1; continue
            # what sets the card off, or what it counts, says more than what it hands out
            ask=' '.join(re.findall(r'(?:whenever|\bif|as long as|for each|number of|equal to|would|at least|sacrifice|other)[^,:.]*',l))
            v+=2.4 if ask and hit(ask) else 1.4 if re.search(r'whenever|at the beginning|\{t\}|:|you control',l) else 1
        sc[t]=(v or 1)*PRI.get(t,1)
    q=sorted(tg,key=lambda t:-sc[t]); return q,[round(min(4,sc[t]),1) for t in q]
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
HAND=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'themes.json'),encoding='utf-8'))   # commander -> themes, best first; *Type is a creature type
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
    first=min(map(date,ps)); tg,ts=order(n,d,o,tags(n,d,o))
    # a keyword in passing, or protecting only itself, is no theme once the card has a real one
    x=clean(n,o); weak=lambda t,v:v<=.42 and t not in('poison','spells','energy') or t=='protect' and not re.search(r'(target|other|creatures?|permanents?|artifacts?|you|spells?|planeswalkers?|equipped|enchanted)[^.\n]*(hexproof|indestructible|ward|protection|shroud|phase|prevent)|(phase|prevent)[^.\n]*(target|creature|you|permanent)',x)
    kp=[(t,v) for t,v in zip(tg,ts) if not weak(t,v)] or list(zip(tg,ts)); tg,ts=[t for t,_ in kp],[v for _,v in kp]
    tr=tribes(n,d,o,True)
    if n in HAND:   # read one by one: the rules above miss the point of these
        tr=[t[1:] for t in HAND[n] if t[0]=='*']; tg=[t for t in HAND[n] if t[0]!='*']; ts=[round(3*.75**i,1) for i in range(len(tg))]
    elif not tg and not tr:   # next to no text: go by the body, its keywords and what it is
        own=sorted((t for t in d.get('tb',[]) if t in TR),key=lambda t:types[t])
        if num(d.get('p'))>=5: tg.append('big')
        if re.search(r'flying|trample|strike|haste|vigilance|lifelink|deathtouch|menace|reach|rampage',o.lower()): tg.append('voltron')
        ts=[1]*len(tg); tr=own[:1]
    if first>TODAY: continue
    out.append(dict(k=k,n=n,m=d.get('m',''),v=d.get('v',0),i=d['ci'],ty=' '.join(['Legendary']+d['t'])+(' — '+' '.join(d['tb']) if d.get('tb') else ''),
      o=o,p=d.get('p'),h=d.get('to'),a=p.get('a',''),s=sid.get((p['_s'],p['n']),''),u=p['_s']+'/'+p['n'],y=int(first[:4]),q=len(ps),d=pop[n],t=tg,ts=ts,r=tr,w=wants(n,d,o),**({'bg':1} if bg else {}),**({'L':d['ly']} if d.get('ly') is not None else {}),**({'f':side(n,d,p)} if side(n,d,p) else {})))
sup=[]; full={}
# A land that only makes mana belongs in any deck of its colours: not an idea worth a slot
MANA=re.compile(r"[^.\n]*enters? tapped[^.\n]*\.?|(as|when) ~ enters, (you may|if|you gain 1 life|scry 1|surveil 1|it deals 1 damage)[^.\n]*\.?|if you (do|don't)[^.\n]*\.?|~ deals 1 damage to you\.?|\{[^\n:]*\}[^\n:]*: add [^.\n]*\.?|(basic )?[a-z ]*cycling[^.\n]*|spend this mana only[^.\n]*\.?|if ~ has a [^.\n]*\.?|this land|you gain 1 life\.?|(\{t\}, )?(pay 1 life, )?sacrifice ~: search your library for an? (basic land|[a-z]+ or [a-z]+) card[^\n]*|\{t\}, pay 1 life, sacrifice ~: search[^\n]*|\{t\}, sacrifice ~: search[^\n]*",re.I)
plainland=lambda n,o:not re.search(r'[a-z]{3}',MANA.sub('',clean(n,o).replace('this land','~')))
# How many real player decks run each card (written by decks.mjs). Without it the pool is only what official decks play.
_p=os.path.join(os.path.dirname(os.path.abspath(__file__)),os.environ.get('PLAYED','played.json'))
PL=json.load(open(_p,encoding='utf-8')) if os.path.exists(_p) else {'decks':0,'cards':{}}
# Every card of a known combo belongs in the pool too, however rare: it is what makes the combo work
_c=next((x for x in ('combos.json',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/commander-match/combos.json')) if os.path.exists(x)),None)
PIECE={c[0].split(' // ')[0] for c in json.load(open(_c,encoding='utf-8'))['cards']} if _c else set()
# A tutor goes in any deck, so it says nothing about this one. Spells that fetch a nonland card, and permanents that do little else. Same rule in decks.mjs.
FETCH=re.compile(r"search your library(,? (and/or |graveyard|hand|,| )+)? for (?!(a|an|up to \w+|two|three|four|x|any number of)?( \w+)? ?(basic|snow|land|forest|plains|island|swamp|mountain|desert|gate|cave|town)[^.]*\bcards?\b)[^.]*\bcards?\b(?! named)",re.I)
def tutor(t,o):
    L=[l for l in re.sub(r'\([^)]*\)','',o).split('\n') if l.strip()]; f=[l for l in L if FETCH.search(l)]
    if not f: return False
    if 'Instant' in t or 'Sorcery' in t: return True
    if 'Planeswalker' in t or 'Class' in t or 'Saga' in t or any(re.match(r'\s*(\S+ — )?whenever',l,re.I) for l in f): return False
    return sum(len(l) for l in L if l not in f and ('.' in l or ':' in l))<75
played=lambda n:PL['cards'].get(n.split(' // ')[0],0)
co=collections.Counter(); one=collections.Counter(); N=0
CN={c['n'] for c in out}
for n,d in cards:
    if d.get('fu') or d['t']==['Land'] and not d.get('o') or d['l']=='token' or d.get('s'): continue
    if not any(paper(p) for p in pr[n]) or ban.get(n,'legal') not in('legal',): continue
    o=text(n,d); tg=tags(n,d,o)
    if d['t']==['Land'] and plainland(n,o) and n.split(' // ')[0] not in PIECE: continue
    if d.get('v',0)>=8 and 'ramp' not in tg and 'Land' not in d['t']: tg.append('ramp')   # what all that mana is for
    N+=1; one.update(tg)
    for i,a in enumerate(tg):
        for b in tg[i+1:]: co[a,b]+=1
    tr=tribes(n,d,o)
    if n.split(' // ')[0] in PIECE or (tg or tr) and (pop[n]>=1 or played(n)>=3 or re.search(r'\bpersist\b',clean(n,o))) and not set(d['t'])&{'Conspiracy','Plane','Scheme','Phenomenon'}:
        t0=[x for x in ('Creature','Instant','Sorcery','Land','Artifact','Enchantment','Planeswalker','Battle') if x in d['t']]
        q=best([p for p in pr[n] if paper(p)]); f=side(n,d,q)
        e=dict(m=d.get('m',''),ty=typeline(d),o=d.get('o',''),i=d.get('c',''),a=q.get('a',''))
        if d.get('p') is not None: e['p']=d['p']; e['h']=d.get('to')
        if d.get('ly') is not None: e['L']=d['ly']
        if f: e['f']={k:v for k,v in f.items() if k not in('w','ws')}
        full[n]=e
        gv=gives(n,d,o)
        sup.append([n,d['ci'],(t0 or ['Other'])[0],d.get('v',0),pop[n],tg,tr+[t for t in d.get('tb',[]) if 'Creature' in d['t'] and t in TR and t not in tr],*(lambda p:[sid.get((p['_s'],p['n']),'')]+(lambda f:[f['k'],f['n']] if f and f['k'] else [0,0])(side(n,d,p)))(best([p for p in pr[n] if paper(p)])),gv,q['_s']+'/'+q['n'],int(tutor(typeline(d),d.get('o','')))])
keys=[t[0] for t in T]; aff=[[0]*len(keys) for _ in keys]
for i,a in enumerate(keys):
    for j,b in enumerate(keys):
        if i==j: continue
        c=co[a,b]+co[b,a]; e=one[a]*one[b]/N; aff[i][j]=round(math.log2((c+3)/(e+3)),2)
ix={k:i for i,k in enumerate(keys)}
for s in sup: s[5]=[ix[t] for t in s[5]]
for c in out: c['t']=[ix[t] for t in c['t']]
sup.sort(key=lambda s:-s[4]); out.sort(key=lambda c:c['n'])
# How much does each kind of match really count? Ask the official Commander decks: how much likelier is a card
# that answers a want (or shares a theme) to be in that commander's own list than any other card in its colours?
def learn():
    C={c['n']:c for c in out}; decks={}
    for dk in json.load(open(D+'/deck_index.json',encoding='utf-8')):
        if dk['type']!='Commander Deck': continue
        z=[loc.get((e[1],e[2])) for e in dk['cards'].get('Commander',[])]; l={loc.get((e[1],e[2])) for e in dk['cards'].get('Main Deck',[])}
        if len(z)==1 and z[0] in C and len(l)>45: decks.setdefault(z[0],l)
    hit=collections.defaultdict(lambda:[0,0,0,0])
    for n,l in decks.items():
        c=C[n]; ask={'w%d'%i for i,_ in c['w']}|{'t%d'%t for t in c['t']}|({'r'} if c['r'] else set()); got=[collections.Counter(),collections.Counter()]; N=[0,0]
        for x in sup:
            if not pop[x[0]] or x[2]=='Land' or not set(x[1])<=set(c['i']) or x[4]-(x[0] in l)<=0: continue
            q=0 if x[0] in l else 1; N[q]+=1
            got[q].update(ask&({'w%d'%i for i in x[10]}|{'t%d'%t for t in x[5]}|({'r'} if set(x[6])&set(c['r']) else set())))
        for f in ask:
            h=hit[f]; h[0]+=got[0][f]; h[1]+=N[0]; h[2]+=got[1][f]; h[3]+=N[1]
    print('learned from',len(decks),'official decks')
    # little evidence leans to 1.6 times likelier
    KEYS=[w[0] for w in W]; rare={'w%d'%KEYS.index('persist'):2.6}   # no official deck is built on this one: set by hand
    return {**rare,**{f:round(math.log((a+4)/((b+1)/(m+1)*y+2.5)),2) for f,(a,y,b,m) in sorted(hit.items())}}
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
# one array, one record per line; first record is the header
lift=learn()
# popularity from here on: official decks and player decks on one scale
MIX=float(os.environ.get('MIX','.7')); OFF=max(pop.values())
can=lambda ci:sum(v for k,v in PL.get('ci',{}).items() if set(ci)<=set(k))   # decks that could run it
if PL['decks']:
    rate={s[0]:played(s[0])/(can(s[1])+40) for s in sup}; BIG=max(rate.values())
    for s in sup: s[4]=round((1-MIX)*s[4]+MIX*OFF*rate[s[0]]/BIG,1)
    sup.sort(key=lambda s:-s[4])
# Cards that are strong anywhere: the themes that really need them (cedh.txt, next to this file)
_n=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cedh.txt'); need={}
if os.path.exists(_n):
    for l in open(_n,encoding='utf-8'):
        if l.strip() and l[0]!='#':
            a,t=l.rstrip('\n').rsplit(':',1); t=t.split()
            for x in t: assert x in('never','emptylibrary') or x[0]=='*' or x in ix,(a,x)
            need[a]=0 if 'never' in t else ['L' if x=='emptylibrary' else 'r'+x[1:] if x[0]=='*' else 't%d'%ix[x] for x in t]
lines=[J(dict(themes=[[t[0],t[1]] for t in T],aff=aff,wants=[w[0] for w in W],lift=lift,need=need))]+[J(c) for c in out]+[J(s) for s in sup]
open('cards.json','w',encoding='utf-8').write('[\n'+',\n'.join(lines)+'\n]\n')
print(len(out),'commanders',len(sup),'support',len(open('cards.json',encoding='utf-8').read())/1e6,'MB')
cnt=collections.Counter(t for c in out for t in c['t']); print([(keys[t],n) for t,n in cnt.most_common()])
print('untagged',sum(not c['t'] for c in out), 'no id',sum(not c['s'] for c in out),'avg',sum(len(c['t']) for c in out)/len(out))
print(collections.Counter(t for c in out for t in c['r']).most_common(40))
for q in ['Krenko, Mob Boss','Atraxa, Praetors\' Voice','Meren of Clan Nel Toth','Yuriko, the Tiger\'s Shadow','The Ur-Dragon','Omnath, Locus of Creation','Golos, Tireless Pilgrim','Esika, God of the Tree']:
    print(q,[([keys[t] for t in c['t']],c['r'],c['y'],c['q'],c['s'][:4]) for c in out if c['n']==q])
top=sorted(((aff[i][j],keys[i],keys[j]) for i in range(len(keys)) for j in range(i)),reverse=True); print(top[:25])
print(max(c['y'] for c in out),[c['n'] for c in out if c['y']==2026][:10],[c['n'] for c in out if ',' not in c['n']][:15])

try:   # cards named in the known combos (tools/combos.mjs) need their text too
    want={x[0].split(' // ')[0] for x in json.load(open('combos.json',encoding='utf-8'))['cards']}-{n.split(' // ')[0] for n in full}-{n.split(' // ')[0] for n in CN}
    for n,d in cards:
        if n.split(' // ')[0] in want and d['l']!='token' and not d.get('s'):
            q=best(pr[n]); f=side(n,d,q); e=dict(m=d.get('m',''),ty=typeline(d),o=d.get('o',''),i=d.get('c',''),a=q.get('a',''))
            if d.get('p') is not None: e['p']=d['p']; e['h']=d.get('to')
            if d.get('ly') is not None: e['L']=d['ly']
            if f: e['f']={k:v for k,v in f.items() if k not in('w','ws')}
            full[n]=e
except FileNotFoundError: pass
open('text.json','w',encoding='utf-8').write('{\n'+',\n'.join(J(k)+':'+J(v) for k,v in full.items())+'\n}\n')   # rules text of the suggested cards, loaded after the first swipe card
