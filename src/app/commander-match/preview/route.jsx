import { readIdea } from "../idea";
import { poster } from "./poster";

export const dynamic = "force-dynamic";

// The app's own link: two well-known commanders as the example cards.
export async function GET() {
  const cards = ["atraxa-praetors-voice", "krenko-mob-boss"].flatMap((name) => readIdea(name)?.cards ?? []);
  return poster({
    names: ["Commander Match"],
    line: "Swipe commanders, get deck ideas",
    foot: "For Magic: The Gathering players",
    colours: ["r", "w", "u", "b", "g"],
    cards,
  });
}
