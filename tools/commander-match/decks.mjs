// Learns from real player decks: reads public Commander decks on Archidekt and writes public/commander-match/decks.json
// Run it from the portfolio folder:   node tools/commander-match/decks.mjs
//   node tools/commander-match/decks.mjs "Yurlok of Scorch Thrash" "Muldrotha, the Gravetide"   those commanders first
//   node tools/commander-match/decks.mjs --commanders 500 --decks 40                            more of everything
//   node tools/commander-match/decks.mjs --build                                                no download, only rebuild the file
// Stop it whenever you like with Ctrl+C: everything read so far is kept, and the next run carries on from there.
// Archidekt's staff allow reading their public API (archidekt.com/forum/thread/2832338). It goes slowly on purpose, please keep it so.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = p => fileURLToPath(new URL(p, import.meta.url)), env = process.env;
const API = env.DECKS_API || 'https://archidekt.com/api/decks/', APP = env.DECKS_APP || here('../../public/commander-match/'), KEEP = env.DECKS_DIR || here('./.decks/'), PLAYED = env.DECKS_PLAYED || here('./played.json');
const GAP = +(env.DECKS_GAP || 2500), JITTER = GAP / 5, LONG = GAP * 72;         // 2.5 to 3 seconds between requests, 3 minutes off when asked to slow down
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : +args.splice(i, 2)[1] || d; };
const MAX_C = opt('commanders', 300), MAX_D = opt('decks', 24), only = args.includes('--build'), asked = args.filter(a => !a.startsWith('--'));
const front = n => n.split(' // ')[0], plain = s => front(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// A starting order: commanders many people play. Edit freely, one name per line.
const POPULAR = existsSync(here('./popular.txt')) ? readFileSync(here('./popular.txt'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean) : [];

const rows = JSON.parse(readFileSync(APP + 'cards.json', 'utf8')), cmd = rows.slice(1).filter(x => !Array.isArray(x)), known = new Set(rows.filter(Array.isArray).map(s => front(s[0])));
const byName = new Map(cmd.map(c => [plain(c.n), c]));
mkdirSync(KEEP, { recursive: true }); writeFileSync(KEEP + '.gitignore', '*\n');        // raw decks stay on this computer
const load = (f, d) => { try { return JSON.parse(readFileSync(KEEP + f, 'utf8')); } catch { return d; } };
const put = (f, x) => { const t = JSON.stringify(x); writeFileSync(f + '.tmp', t); try { renameSync(f + '.tmp', f); } catch { writeFileSync(f, t); } };      // OneDrive can hold a file for a moment
const lines = f => existsSync(KEEP + f) ? readFileSync(KEEP + f, 'utf8').split('\n').flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } }) : [];
const decks = new Map(), of = new Map(), keep = d => { if (decks.has(d.id)) return; decks.set(d.id, d); for (const n of new Set(d.c.map(plain))) of.has(n) ? of.get(n).push(d) : of.set(n, [d]); };
lines('decks.jsonl').forEach(keep);
const facts = new Map(lines('cards.jsonl').map(c => [c.n, c])), lists = load('lists.json', {});

/* ---- reading ---- */
let last = 0, slow = 0, stop = false;
process.on('SIGINT', () => { if (stop) process.exit(1); stop = true; console.log('\nStopping after this one...'); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(path) {
  for (let tries = 0; ;) {
    await sleep(Math.max(0, last + GAP + Math.random() * JITTER - Date.now())); last = Date.now();
    let r; try { r = await fetch(API + path, { headers: { accept: 'application/json', 'user-agent': 'CommanderMatch/1.0 (student project, github.com/Brhead74/portfolio)' }, signal: AbortSignal.timeout(30000) }); } catch (e) { r = { status: 0, e }; }
    if (r.status == 200) { try { const j = await r.json(); slow = 0; return j; } catch { r = { status: 0 }; } }
    if (r.status == 404) return null;
    if (r.status == 429) { if (++slow > 3) throw Error('Archidekt keeps asking to slow down. Run this again tomorrow, it will carry on.'); console.log('  Archidekt asked to slow down, waiting ' + Math.round(LONG * slow / 60000) + ' min'); await sleep(LONG * slow); continue; }
    if (r.status == 401 || r.status == 403) throw Error(`Archidekt refused (${r.status}). Stopping here.`);
    if (++tries > 3) throw Error(`Archidekt is not answering (${r.status || r.e?.message || 'bad answer'}). Try again later.`);
    await sleep(GAP * 4 * tries);
  }
}
const BASIC = /^(Snow-Covered )?(Plains|Island|Swamp|Mountain|Forest|Wastes)$/, ORDER = ['Kindred', 'Tribal', 'Enchantment', 'Artifact', 'Land', 'Creature'], CI = { White: 'w', Blue: 'u', Black: 'b', Red: 'r', Green: 'g' };
const typeLine = o => [...(o.superTypes || []), ...[...(o.types || [])].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))].join(' ') + (o.subTypes?.length ? ' — ' + o.subTypes.join(' ') : '');
/* A deck as Archidekt sends it -> what we keep: its commanders and the cards really in it */
function trim(d) {
  const out = new Set((d.categories || []).filter(c => !c.includedInDeck || /^(maybe|side)board$/i.test(c.name)).map(c => c.name)), lead = new Set(['Commander', ...(d.categories || []).filter(c => c.isPremier).map(c => c.name)]);
  const c = [], l = [], f = []; let n = 0;
  for (const x of d.cards || []) {
    const o = x.card?.oracleCard, cat = x.categories?.[0] || ''; if (!o?.name || x.deletedAt || out.has(cat)) continue;
    n += x.quantity || 1; if (lead.has(cat)) { c.push(front(o.name)); continue; }
    if (o.legalities?.commander && o.legalities.commander != 'legal' || BASIC.test(o.name)) continue;
    l.push(front(o.name)); f.push([o, x.card]);
  }
  return { ok: !d.private && !d.unlisted && n >= 95 && n <= 101 && c.length && c.length < 3 && l.length >= 40, d: { id: d.id, u: d.owner?.username || '', at: (d.updatedAt || '').slice(0, 10), c, l }, f };
}
const GOOD = { expansion: 0, core: 0, commander: 0, draft_innovation: 0, masters: 1 };         // prefer an ordinary printing for the picture
function learnCard(o, k) {
  const n = front(o.name), q = GOOD[k.edition?.editiontype] ?? 2, h = facts.get(n); if (!k.uid || k.lang && k.lang != 'en' || h && h.q <= q) return;
  const F = o.faces || [], a = F[0] || o, b = F[1], two = /^(transform|modal_dfc|reversible_card|double_faced_token)$/.test(o.layout), t = f => typeLine(f.types ? f : o);
  const c = { n, q, s: k.uid, i: (o.colorIdentity || []).map(x => CI[x]).filter(Boolean).sort().join(''), L: (o.types || []).includes('Land') ? 1 : 0, m: (a.manaCost || o.manaCost || '').toLowerCase(), ty: t(a), o: a.text ?? o.text ?? '', a: k.artist || '' };
  if (o.power || a.power) { c.p = a.power || o.power; c.h = a.toughness || o.toughness; }
  if (b) c.f = { l: o.layout == 'modal_dfc' ? 'modaldfc' : o.layout, k: two ? 'b' : '', n: b.name, m: (b.manaCost || '').toLowerCase(), ty: typeLine(b.types ? b : { types: [] }), o: b.text || '', ...(b.power ? { p: b.power, h: b.toughness } : {}) };
  facts.set(n, c); appendFileSync(KEEP + 'cards.jsonl', JSON.stringify(c) + '\n');
}
const leads = c => { const p = plain(c.n); return d => d.c.some(x => plain(x) == p); };
/* Copies of one list, like an untouched precon, count once */
const same = (a, b) => { const s = new Set(a.l); let n = 0; for (const x of b.l) if (s.has(x)) n++; return n / Math.max(a.l.length, b.l.length) > .92; };
const own = c => { const r = [], u = new Set(); for (const d of of.get(plain(c.n)) || []) { if (u.has(d.u) || r.some(x => same(x, d))) continue; u.add(d.u); r.push(d); } return r; };

async function more(c, want) {
  const L = lists[c.k] ??= { ids: [], page: 0, end: false }, mine = () => own(c).length;
  let miss = 0;
  while (!stop && mine() < want && miss < 25) {
    if (!L.ids.length) {
      if (L.end || L.page >= 3) return; L.page++;
      const j = await get(`v3/?commanderName=${encodeURIComponent(front(c.n))}&deckFormat=3&size=100&orderBy=-viewCount&page=${L.page}`);
      L.ids = (j?.results || []).filter(r => !r.private && !r.unlisted && r.size == 100).map(r => r.id).filter(i => !decks.has(i)); L.end = !j?.next; put(KEEP + 'lists.json', lists); continue;
    }
    const id = L.ids.shift(), j = await get(id + '/'); if (!j) { miss++; continue; }
    const t = trim(j); if (!t.ok) { miss++; continue; }
    for (const [o, k] of t.f) learnCard(o, k);
    keep(t.d); appendFileSync(KEEP + 'decks.jsonl', JSON.stringify(t.d) + '\n'); if (!leads(c)(t.d)) miss++;
  }
  put(KEEP + 'lists.json', lists);
}

/* A tutor goes in any deck, so it says nothing about this one. Same rule in build_data.py. */
const FETCH = /search your library(,? (and\/or |graveyard|hand|,| )+)? for (?!(a|an|up to \w+|two|three|four|x|any number of)?( \w+)? ?(basic|snow|land|forest|plains|island|swamp|mountain|desert|gate|cave|town)[^.]*\bcards?\b)[^.]*\bcards?\b(?! named)/i;
function tutor(f) {
  const L = f.o.replace(/\([^)]*\)/g, '').split('\n').filter(l => l.trim()), s = L.filter(l => FETCH.test(l)); if (!s.length) return false;
  if (/Instant|Sorcery/.test(f.ty)) return true;
  if (/Planeswalker|Class|Saga/.test(f.ty) || s.some(l => /^\s*(\S+ — )?whenever/i.test(l))) return false;
  return L.filter(l => !s.includes(l) && /[.:]/.test(l)).join('').length < 75;
}

/* ---- decks.json: what players run with each commander, and how much more than everyone else does ---- */
function build() {
  const all = [...decks.values()], sets = cmd.map(c => ({ c, d: own(c) })).filter(x => x.d.length >= 5), id = new Map(), cards = [], x = {}, out = {};
  const ci = d => [...new Set(d.c.flatMap(n => [...(byName.get(plain(n))?.i || '')]))].join(''), info = all.map(d => ({ d, i: ci(d), s: new Set(d.l), c: new Set(d.c.map(plain)) }));
  const seen = new Map(); info.forEach((d, i) => d.s.forEach(n => seen.has(n) ? seen.get(n).push(i) : seen.set(n, [i])));
  for (const { c, d } of sets) {
    const n = d.length, p = plain(c.n), k = new Map(), l = []; for (const y of d) for (const z of new Set(y.l)) k.set(z, (k.get(z) || 0) + 1);
    const others = new Map();                                                           // decks of other commanders that could play a card of these colours
    for (const [name, v] of k) {
      const f = facts.get(name); if (v < 2 || !f || f.L || tutor(f)) continue;
      if (!others.has(f.i)) others.set(f.i, info.filter(y => !y.c.has(p) && [...f.i].every(z => y.i.includes(z))).length);
      const run = seen.get(name).filter(i => !info[i].c.has(p) && [...f.i].every(z => info[i].i.includes(z))).length, base = (run + .6) / (others.get(f.i) + 20), syn = v / (n + 1) - base;
      if (syn < .04) continue; l.push([name, v, Math.round(100 * syn), Math.round(1000 * base)]);
    }
    l.sort((a, b) => b[2] - a[2]); const top = l.slice(0, 50), gems = l.slice(50).sort((a, b) => a[3] - b[3] || b[1] - a[1]).slice(0, 20);
    out[c.n] = { n, by: d.map(y => [y.id, y.u]), l: [...top, ...gems].map(([name, ...r]) => { if (!id.has(name)) { const f = facts.get(name); id.set(name, cards.length); cards.push([name, f.s, f.f?.k || '', f.i]); if (!known.has(name)) { const { n, q, s, L, ...t } = f; x[name] = t; } } return [id.get(name), ...r]; }) };
  }
  // how many decks run each card, for build_data.py: it decides which cards the builds may suggest and how popular they are
  const run = {}, cis = {}; for (const [n, v] of [...seen].sort((a, b) => b[1].length - a[1].length)) if (v.length >= 3) run[n] = v.length;
  for (const d of info) { const k = [...d.i].sort().join(''); cis[k] = (cis[k] || 0) + 1; }
  put(PLAYED, { decks: all.length, ci: cis, cards: run });
  if (!sets.length) { console.log('Not enough decks yet for the app: it needs at least 5 for a commander.'); return; }
  put(APP + 'decks.json', { date: new Date().toISOString().slice(0, 10), decks: all.length, cards, x, c: out });
  console.log(`decks.json: ${sets.length} commanders, ${all.length} decks, ${Object.keys(x).length} cards the app did not know`);
}

if (!only) {
  const find = a => byName.get(plain(a)) || cmd.find(c => plain(c.n).startsWith(plain(a)));
  const first = asked.map(a => find(a) || (console.log('Not a commander I know: ' + a), null)).filter(Boolean), pop = POPULAR.map(a => byName.get(plain(a))).filter(Boolean);
  const rest = cmd.slice().sort((a, b) => b.q + 2 * b.d - a.q - 2 * a.d), order = [...new Set([...first, ...pop, ...rest])].slice(0, Math.max(MAX_C, first.length)), t0 = Date.now();
  console.log(`${order.length} commanders, up to ${MAX_D} decks each. Already have ${decks.size} decks. Ctrl+C to pause.`);
  try {
    for (const want of [...new Set([Math.min(8, MAX_D), Math.min(16, MAX_D), MAX_D])]) for (const [i, c] of order.entries()) {        // a little of everyone first, then deeper
      if (stop) break; const had = own(c).length; if (had >= want) continue;
      await more(c, want); const now = own(c).length;
      if (now > had) console.log(`${want} each, ${i + 1}/${order.length}  ${front(c.n)}: ${now} decks  (${Math.round((Date.now() - t0) / 60000)} min)`);
      if (i % 20 == 19) build();
    }
  } catch (e) { console.log(e.message); put(KEEP + 'lists.json', lists); process.exitCode = 1; }
}
build();
