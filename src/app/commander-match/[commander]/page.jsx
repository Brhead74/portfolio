import { notFound } from "next/navigation";
import CommanderMatch from "../CommanderMatch";
import { readIdea } from "../idea";
import { SIZE } from "../preview/poster";

const read = async ({ params, searchParams }) => readIdea((await params).commander, await searchParams);

// One address per commander: /commander-match/yurlok-of-scorch-thrash
export async function generateMetadata(props) {
  const idea = await read(props);
  if (!idea) return {};

  const { title, description, path } = idea;
  const image = { url: idea.preview, ...SIZE, alt: title };
  return {
    title: `${title} | Commander Match`,
    description,
    applicationName: "Commander Match",
    // Every shared build of a commander counts as the same page for search engines.
    alternates: { canonical: path },
    openGraph: { title, description, url: idea.link, siteName: "Commander Match", type: "website", locale: "en_CA", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SharedIdeaPage(props) {
  const idea = await read(props);
  if (!idea) notFound();
  return <CommanderMatch query={idea.query} />;
}
