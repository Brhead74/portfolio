import { notFound } from "next/navigation";
import CommanderMatch from "../CommanderMatch";
import { readIdea } from "../idea";

// One address per commander: /commander-match/yurlok-of-scorch-thrash
export async function generateMetadata({ params, searchParams }) {
  const idea = readIdea((await params).commander, await searchParams);
  if (!idea) return {};

  const description = "A Commander deck idea from Commander Match. Open it to see the build and the cards.";
  const images = idea.image
    ? [{ url: idea.image, width: 488, height: 680, alt: idea.title }]
    : undefined;

  return {
    title: `${idea.title} // Commander Match`,
    description,
    openGraph: { title: idea.title, description, siteName: "Commander Match", type: "website", images },
    twitter: { card: "summary_large_image", title: idea.title, description, images },
  };
}

export default async function SharedIdeaPage({ params, searchParams }) {
  const idea = readIdea((await params).commander, await searchParams);
  if (!idea) notFound();
  return <CommanderMatch query={idea.query} />;
}
