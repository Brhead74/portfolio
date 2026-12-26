// The pictures that LinkedIn, Messenger or Discord show for a link to the
// portfolio. Drawn once at build time from data.js: a new project gets its own.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { data } from "../../data";
import { slugify } from "../../_componnents/utils";
import { AUTHOR } from "../../site";
import { compress } from "../compress";

export const dynamic = "force-static";
export const dynamicParams = false;

const SIZE = { width: 1200, height: 630 };
const PAPER = "#fdfbee";
const INK = "#15181d";
const TEAL = "#78cddc";
const TEAL_STRONG = "#0d7a9c";

const HOME = "accueil";
const ALL = "projets";

export function generateStaticParams() {
  return [HOME, ALL, ...data.map((project) => slugify(project.titre))].map((page) => ({ page }));
}

const root = (...path) => join(process.cwd(), ...path);
const font = (family, weight) =>
  readFile(root("node_modules/@fontsource", family, "files", `${family}-latin-${weight}-normal.woff`));

// Cropped to its place, so the picture stays light.
async function picture(src, width, height) {
  const file = await readFile(root("public", src));
  try {
    const { default: sharp } = await import("sharp");
    const jpeg = await sharp(file).resize(width, height, { fit: "cover" }).flatten({ background: PAPER }).jpeg({ quality: 92 }).toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return `data:image/${src.endsWith("png") ? "png" : "jpeg"};base64,${file.toString("base64")}`;
  }
}

const Title = ({ children, size }) => (
  <div style={{ fontFamily: "Archivo", fontSize: size, lineHeight: 1, letterSpacing: "-0.03em" }}>{children}</div>
);

// Cream panel in the corner, over the work itself.
const Panel = ({ title, line }) => (
  <div style={{ position: "absolute", left: 0, bottom: 0, maxWidth: 820, display: "flex", flexDirection: "column", background: PAPER, color: INK, padding: "34px 48px 36px 56px", borderTopRightRadius: 28 }}>
    <Title size={title.length > 18 ? 58 : 72}>{title}</Title>
    <div style={{ display: "flex", alignItems: "center", marginTop: 18, fontSize: 27 }}>
      <div style={{ width: 40, height: 6, background: TEAL_STRONG, marginRight: 16 }} />
      {line}
    </div>
  </div>
);

async function home() {
  const portrait = `data:image/png;base64,${(await readFile(root("public/portrait-max.png"))).toString("base64")}`;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, color: INK, fontFamily: "Manrope" }}>
      <div style={{ position: "absolute", right: 34, top: 46, width: 530, height: 520, border: `4px solid ${TEAL}`, borderRadius: "42% 58% 53% 47% / 58% 44% 56% 42%", display: "flex" }} />
      <div style={{ position: "absolute", right: 60, top: 84, width: 480, height: 440, background: TEAL, borderRadius: "61% 39% 65% 35% / 44% 54% 46% 56%", display: "flex" }} />
      <img src={portrait} width={470} height={426} style={{ position: "absolute", right: 66, top: 96 }} />
      <div style={{ position: "absolute", left: 56, top: 0, height: 630, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Title size={74}>Maxime</Title>
        <Title size={74}>Constantineau</Title>
        <div style={{ width: 64, height: 8, background: TEAL_STRONG, margin: "34px 0 26px" }} />
        <div style={{ fontSize: 34, lineHeight: 1.35 }}>Caméra, jeu vidéo, VR, 3D et web</div>
        <div style={{ fontSize: 27, lineHeight: 1.5, color: "#565c66" }}>Portfolio multimédia, Rouyn-Noranda</div>
      </div>
    </div>
  );
}

async function all() {
  const shots = await Promise.all(data.slice(0, 6).map((project) => picture(project.src, 400, 315)));
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexWrap: "wrap", background: INK, fontFamily: "Manrope" }}>
      {shots.map((src, i) => (
        <img key={i} src={src} width={400} height={315} />
      ))}
      <Panel title="Mes projets" line={AUTHOR} />
    </div>
  );
}

async function one(project) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: INK, fontFamily: "Manrope" }}>
      <img src={await picture(project.src, SIZE.width, SIZE.height)} width={SIZE.width} height={SIZE.height} />
      <Panel title={project.titre} line={`${AUTHOR}, ${project.stack.slice(0, 3).join(", ")}`} />
    </div>
  );
}

export async function GET(request, { params }) {
  const { page } = await params;
  const project = data.find((p) => slugify(p.titre) === page);
  const [archivo, manrope, scene] = await Promise.all([
    font("archivo", 900),
    font("manrope", 700),
    page === HOME ? home() : page === ALL ? all() : one(project),
  ]);
  const { type, data: body } = await compress(
    new ImageResponse(scene, {
      ...SIZE,
      fonts: [
        { name: "Archivo", data: archivo, weight: 900 },
        { name: "Manrope", data: manrope, weight: 700 },
      ],
    }),
  );
  return new Response(body, { headers: { "Content-Type": type } });
}
