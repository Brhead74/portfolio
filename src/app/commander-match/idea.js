// Reads a shared Commander Match link on the server, so the link preview shows
// the commander's real card. The app itself reads the same link in the browser.
import cards from "../../../public/commander-match/cards.json";

const front = (name) => name.split(" // ")[0];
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
for (const row of rows) {
  if (!Array.isArray(row) && row.n) commanders.set(slug(row.n), row);
}

const one = (value) => (typeof value === "string" ? value.slice(0, 80) : "");
const label = (key) =>
  themes.get(key) ?? (/^[A-Z][A-Za-z'-]{1,30}$/.test(key) ? `${key.replace(/-/g, " ")} kindred` : "");

export function readIdea(name, params = {}) {
  const commander = commanders.get(name);
  if (!commander) return null;

  const mate = commanders.get(one(params.with));
  const build = one(params.b).split(".").map(label);
  const names = [commander, mate].filter(Boolean).map((c) => front(c.n)).join(" + ");
  const query = new URLSearchParams({ c: name });
  for (const key of ["with", "b", "x"]) {
    if (one(params[key])) query.set(key, one(params[key]));
  }

  return {
    title: build.length === 2 && build.every(Boolean) ? `${names}: ${build.join(" + ")}` : names,
    image: commander.s
      ? `https://cards.scryfall.io/normal/front/${commander.s[0]}/${commander.s[1]}/${commander.s}.jpg`
      : null,
    query: query.toString(),
  };
}
