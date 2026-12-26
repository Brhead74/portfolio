import { notFound } from "next/navigation";
import CommanderMatch from "../CommanderMatch";
import { readIdea } from "../idea";
import { PAINT, SIZE } from "../preview/poster";
import { site } from "../site";

const read = async ({ params, searchParams }) => readIdea((await params).commander, await searchParams);

// One address per commander: /commander-match/yurlok-of-scorch-thrash
export async function generateMetadata(props) {
  const idea = await read(props);
  if (!idea) return {};

  const { title, description, path } = idea;
  const image = { url: idea.preview, ...SIZE, alt: title };
  return {
    ...site,
    title: `${title} | Commander Match`,
    description,
    applicationName: "Commander Match",
    // Every shared build of a commander counts as the same page for search engines.
    alternates: { canonical: path },
    openGraph: { title, description, url: idea.link, siteName: "Commander Match", type: "website", locale: "en_CA", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

// Discord also uses this colour for the edge of the link preview.
export async function generateViewport(props) {
  const idea = await read(props);
  return { themeColor: PAINT[idea?.colours.find((k) => k !== "b") ?? idea?.colours[0] ?? "c"][0] };
}

export default async function SharedIdeaPage(props) {
  const idea = await read(props);
  if (!idea) notFound();
  return <CommanderMatch query={idea.query} />;
}
