import CommanderMatch from "./CommanderMatch";
import { site } from "./site";

const title = "Commander Match: swipe Magic commanders, get deck ideas";
const description =
  "Swipe through every Magic: The Gathering commander. Commander Match learns what you like and suggests decks with real cards, known combos and picks from player decks.";
const image = { url: "/commander-match/preview", width: 1200, height: 630, alt: "Commander Match: swipe commanders, get deck ideas" };

export const metadata = {
  ...site,
  title,
  description,
  applicationName: "Commander Match",
  authors: [{ name: "Maxime Constantineau" }],
  alternates: { canonical: "/commander-match" },
  openGraph: { title, description, url: "/commander-match", siteName: "Commander Match", type: "website", locale: "en_CA", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

// Discord also uses this colour for the edge of the link preview.
export const viewport = { themeColor: "#d3341c" };

export default function CommanderMatchPage() {
  return <CommanderMatch />;
}
