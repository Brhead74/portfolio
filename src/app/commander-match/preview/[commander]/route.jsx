import { readIdea } from "../../idea";
import { poster } from "../poster";

export async function GET(request, { params }) {
  const idea = readIdea((await params).commander, Object.fromEntries(new URL(request.url).searchParams));
  if (!idea) return new Response("Unknown commander", { status: 404 });
  return poster({
    names: idea.names,
    line: idea.ideas.slice(0, 2).join(" + ") || "Deck ideas",
    foot: idea.shared ? "A deck idea from Commander Match" : "Deck ideas on Commander Match",
    colours: idea.colours,
    cards: idea.cards,
  });
}
