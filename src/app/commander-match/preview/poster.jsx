// The picture that chat apps show for a Commander Match link: the app's colour
// poster with the commander's real card, whole and uncropped.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cardImage } from "../idea";

export const SIZE = { width: 1200, height: 630 };
const INK = "#1b171f";
const CREAM = "#f3e4ad";
export const PAINT = {
  w: [CREAM, INK, "#dcc47a"],
  u: ["#1f66b8", "#ffffff", "#143f77"],
  b: ["#2a2430", "#ffffff", INK],
  r: ["#d3341c", "#ffffff", "#9c2110"],
  g: ["#1c7a43", "#ffffff", "#11532c"],
  c: ["#a9b1ba", INK, "#7f8993"],
};

const font = (file) => readFile(join(process.cwd(), "src/app/commander-match/preview/fonts", file));
let fonts;
const loadFonts = () =>
  (fonts ??= Promise.all([
    font("anton-latin-400-normal.woff"),
    font("anton-latin-ext-400-normal.woff"),
    font("familjen-grotesk-latin-600-normal.woff"),
  ]).then(([latin, ext, body]) => [
    { name: "Anton", data: latin, weight: 400 },
    { name: "Anton Ext", data: ext, weight: 400 },
    { name: "Familjen", data: body, weight: 600 },
  ]));

async function loadCard(id) {
  try {
    const answer = await fetch(cardImage(id), {
      headers: { "User-Agent": "CommanderMatch/1.0", Accept: "image/jpeg" },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!answer.ok) return null;
    return `data:image/jpeg;base64,${Buffer.from(await answer.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

// Widths of Anton's capitals, as a share of the font size.
const WIDTH = {" ": 0.234, "\"": 0.429, "&": 0.52, "'": 0.214, "+": 0.355, ",": 0.236, "-": 0.311, ".": 0.229, "/": 0.405, "0": 0.494, "1": 0.331, "2": 0.494, "3": 0.494, "5": 0.494, "6": 0.494, "7": 0.494, "9": 0.494, "A": 0.485, "B": 0.479, "C": 0.474, "D": 0.493, "E": 0.412, "F": 0.399, "G": 0.485, "H": 0.499, "I": 0.227, "J": 0.466, "K": 0.472, "L": 0.397, "M": 0.746, "N": 0.498, "O": 0.486, "P": 0.472, "Q": 0.494, "R": 0.477, "S": 0.461, "T": 0.396, "U": 0.474, "V": 0.469, "W": 0.712, "X": 0.484, "Y": 0.446, "Z": 0.41};
const measure = (text) =>
  [...text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")].reduce((sum, c) => sum + (WIDTH[c] ?? 0.5), 0);

// Biggest size at which every name fits its column without splitting a word.
function fit(texts, width, height) {
  for (let size = 150; ; size -= 2) {
    const room = width / size;
    const lines = texts.flatMap((text) => {
      const out = [""];
      for (const word of text.split(" ")) {
        const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
        if (measure(next) > room && out.at(-1)) out.push(word);
        else out[out.length - 1] = next;
      }
      return out;
    });
    const fits = lines.every((l) => measure(l) <= room) && lines.length * size * 1.08 <= height;
    if (fits || size <= 24) return { size, lines };
  }
}

// PNG art is heavy for chat apps, so send a JPEG. sharp comes with Next.
async function compress(image) {
  const png = Buffer.from(await image.arrayBuffer());
  try {
    const { default: sharp } = await import("sharp");
    return { type: "image/jpeg", data: await sharp(png).jpeg({ quality: 86, chromaSubsampling: "4:4:4" }).toBuffer() };
  } catch {
    return { type: "image/png", data: png };
  }
}

export async function poster({ names, line, foot, colours, cards }) {
  const [type, ...art] = await Promise.all([loadFonts(), ...cards.map(loadCard)]);
  const scans = art.filter(Boolean);
  const hues = colours.length ? colours : ["c"];
  const [ground, text, shade] = PAINT[hues[0]];
  const bars = hues.length > 1 ? hues.slice(1).map((k) => PAINT[k][0]) : [shade];

  const cardWidth = scans.length > 1 ? 300 : 384;
  const cardHeight = Math.round((cardWidth * 88) / 63);
  const artWidth = scans.length ? scans.length * cardWidth + (scans.length - 1) * 20 + 56 : 0;
  const textWidth = SIZE.width - artWidth - 56 - 44;
  const name = fit(names.map((n, i) => (i ? `+ ${n}` : n).toUpperCase()), textWidth, 370);

  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: ground, color: text, fontFamily: "Familjen", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: SIZE.width, height: 150, background: INK, display: "flex" }} />
        <div style={{ position: "absolute", left: 0, bottom: 150, width: artWidth ? SIZE.width - artWidth : SIZE.width, height: 18, display: "flex" }}>
          {bars.map((c) => (
            <div key={c} style={{ flex: 1, background: c }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 56, top: 40, width: textWidth, height: 400, display: "flex", flexDirection: "column", justifyContent: "flex-end", fontFamily: "Anton, Anton Ext", fontSize: name.size, lineHeight: 1.08 }}>
          {name.lines.map((l) => (
            <div key={l} style={{ whiteSpace: "nowrap" }}>{l}</div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 56, bottom: 0, width: textWidth, height: 150, display: "flex", flexDirection: "column", justifyContent: "center", color: "#ffffff" }}>
          <div style={{ fontFamily: "Anton, Anton Ext", fontSize: measure(line.toUpperCase()) * 40 > textWidth ? 28 : 40, lineHeight: 1.2, color: CREAM }}>{line}</div>
          <div style={{ fontSize: 26, marginTop: 6 }}>{foot}</div>
        </div>
        {scans.length > 0 && (
          <div style={{ position: "absolute", right: 56, top: 0, height: SIZE.height, display: "flex", alignItems: "center", gap: 20 }}>
            {scans.map((src, i) => (
              <img key={i} src={src} width={cardWidth} height={cardHeight} style={{ borderRadius: cardWidth * 0.048, boxShadow: `0 0 0 6px ${INK}` }} />
            ))}
          </div>
        )}
      </div>
    ),
    { ...SIZE, fonts: type },
  );
  // Keep a finished picture for a month; retry soon if Scryfall did not answer.
  const complete = scans.length === cards.length;
  const { type: contentType, data } = await compress(image);
  return new Response(data, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": complete ? "public, max-age=86400, s-maxage=2592000" : "public, max-age=60, s-maxage=60",
    },
  });
}
