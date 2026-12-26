// Reads a Commander Match link on the server: the names, themes and colours that
// the page's metadata and preview image need. The app reads the same link itself.
import cards from "../../../public/commander-match/cards.json";

export const front = (name) => name.split(" // ")[0];
const slug = (name) =>
  front(name)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/\s+/g, "-");

const [header, ...rows] = cards;
const themes = new Map(header.themes);
const commanders = new Map();
const tribes = new Map();
for (const row of rows) {
  if (!Array.isArray(row) && row.n) commanders.set(slug(row.n), row);
  for (const tribe of (Array.isArray(row) ? row[6] : row.r) || []) {
    tribes.set(tribe.replace(/ /g, "-"), `${tribe} kindred`);
  }
}

const COLOURS = { w: "White", u: "Blue", b: "Black", r: "Red", g: "Green" };
const one = (value) => (typeof value === "string" ? value.slice(0, 80) : "");
const label = (key) => themes.get(key) ?? tribes.get(key) ?? "";
const list = (words) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

export function cardImage(id) {
  return `https://cards.scryfall.io/normal/front/${id[0]}/${id[1]}/${id}.jpg`;
}

export function readIdea(name, params = {}) {
  const commander = commanders.get(name);
  if (!commander) return null;

  const mate = commanders.get(one(params.with));
  const pair = [commander, mate].filter(Boolean);
  const names = pair.map((c) => front(c.n));
  const colours = Object.keys(COLOURS).filter((k) => pair.some((c) => c.i.includes(k)));

  const build = one(params.b).split(".").map(label);
  const shared = build.length === 2 && build.every(Boolean);
  // Without a shared build, show what the commander itself is best at.
  const known = [
    ...new Set(pair.flatMap((c) => [...c.t.map((i) => header.themes[i][1]), ...c.r.map((r) => `${r} kindred`)])),
  ];
  const ideas = shared ? build : known.slice(0, 3);

  const query = new URLSearchParams({ c: name });
  for (const key of ["with", "b", "x"]) {
    if (one(params[key])) query.set(key, one(params[key]));
  }
  // Only what was recognised goes into the image address.
  const art = new URLSearchParams();
  if (mate) art.set("with", one(params.with));
  if (shared) art.set("b", one(params.b));

  const link = new URLSearchParams(query);
  link.delete("c");

  const who = list(names);
  const hue = colours.length ? `${list(colours.map((k) => COLOURS[k].toLowerCase()))}` : "colourless";
  return {
    title: shared ? `${names.join(" + ")}: ${build.join(" + ")}` : `${names.join(" + ")} deck ideas`,
    description: shared
      ? `A ${hue} Commander deck built around ${who}, mixing ${list(build)}. See the cards, the combos and what other players run.`
      : `Ways to build ${who} in Commander (${hue})${ideas.length ? `: ${list(ideas)}` : ""}. See real cards, known combos and what other players run.`,
    names,
    ideas,
    shared,
    colours,
    cards: pair.map((c) => c.s).filter(Boolean),
    path: `/commander-match/${name}${mate ? `?with=${one(params.with)}` : ""}`,
    link: `/commander-match/${name}${link.size ? `?${link}` : ""}`,
    preview: `/commander-match/preview/${name}${art.size ? `?${art}` : ""}`,
    query: query.toString(),
  };
}
