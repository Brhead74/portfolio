// Downloads the known combos from Commander Spellbook (https://commanderspellbook.com, MIT) and keeps what Commander Match needs.
// Run it from the portfolio folder, again whenever you want newer combos:  node tools/commander-match/combos.mjs
import { createGunzip } from 'node:zlib';
import { Readable } from 'node:stream';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SRC = process.env.COMBOS_URL || 'https://json.commanderspellbook.com/variants.json.gz';   // their official bulk file, made for this
const OUT = process.env.COMBOS_OUT || fileURLToPath(new URL('../../public/commander-match/combos.json', import.meta.url));
const MAX = 3;                       // cards in a combo: longer ones say little about any single card

/* The file is one huge array, too big for a single JSON.parse: cut it into its items as it streams in */
async function* items(stream, key) {
  let buf = '', at = -1, depth = 0, str = false, esc = false, i = 0;
  const dec = new TextDecoder();
  for await (const chunk of stream) {
    buf += dec.decode(chunk, { stream: true });
    if (at < 0) { const p = buf.search(new RegExp(`"${key}"\\s*:\\s*\\[`)); if (p < 0) continue; buf = buf.slice(buf.indexOf('[', p) + 1); at = 0; i = 0; }
    let start = depth ? 0 : -1;
    for (; i < buf.length; i++) {
      const c = buf[i];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; }
      if (c === '"') str = true;
      else if (c === '{' || c === '[') { if (!depth++) start = i; }
      else if (c === '}' || c === ']') { if (!depth) return; if (!--depth) { yield JSON.parse(buf.slice(start, i + 1)); start = -1; } }
    }
    buf = start < 0 ? '' : buf.slice(start); i = buf.length;
  }
}

console.log('Downloading the combos from Commander Spellbook...');
const r = await fetch(SRC, { headers: { 'User-Agent': 'commander-match (portfolio project)' } });
if (!r.ok) { console.error(`The download failed (${r.status}). Try again later.`); process.exit(1); }
// fetch unpacks the file by itself when the server labels it as compressed, so look at the first bytes
const web = Readable.fromWeb(r.body)[Symbol.asyncIterator](), first = (await web.next()).value;
const src = Readable.from((async function* () { yield first; for (let c; !(c = await web.next()).done;) yield c.value; })());
const body = first[0] === 0x1f && first[1] === 0x8b ? src.pipe(createGunzip()) : src;

const cards = [], ix = new Map(), res = [], rx = new Map(), rows = []; let seen = 0;
for await (const v of items(body, 'variants')) {
  seen++;
  if (v.uses.length < 2 || v.uses.length > MAX || v.requires?.length || v.spoiler || !v.legalities?.commander || (v.status && v.status !== 'OK')) continue;
  const c = v.uses.map(({ card: k }) => {
    if (!ix.has(k.id)) { ix.set(k.id, cards.length); cards.push([k.name, k.id, (k.imageUriFrontPng || '').match(/front\/.\/.\/([0-9a-f-]{36})/)?.[1] || '']); }
    return ix.get(k.id); });
  // up to two results, the ones that say most: a win first, then what goes infinite
  const w = n => /win the game|lose the game/i.test(n) ? 0 : /infinite (damage|mana|\w+ mana|turns|life|mill|card draw|creature tokens|combat)/i.test(n) ? 1 : /infinite/i.test(n) ? 2 : 3;
  const p = v.produces.map(x => x.feature.name).map((n, i) => [w(n), i, n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 2)
    .map(([, , n]) => { if (!rx.has(n)) { rx.set(n, res.length); res.push(n); } return rx.get(n); });
  rows.push([v.popularity || 0, v.id, v.identity.replace(/C/g, '').toLowerCase(), c, p]);
}
if (!rows.length) { console.error('No combos found in the file. Its format may have changed.'); process.exit(1); }
rows.sort((a, b) => b[0] - a[0]);    // most played first
const out = { source: 'https://commanderspellbook.com', date: new Date().toISOString().slice(0, 10), cards, res, combos: rows.map(([, ...x]) => x) };
writeFileSync(OUT, JSON.stringify(out));
console.log(`Kept ${rows.length} combos of 2 or 3 cards, out of ${seen}. Saved to ${OUT}`);
