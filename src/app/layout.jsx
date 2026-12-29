// Self-hosted fonts (no network call at build time).
// Archivo for headings, Manrope for body (same as the CV).
import "@fontsource/archivo/500.css";
import "@fontsource/archivo/700.css";
import "@fontsource/archivo/800.css";
import "@fontsource/archivo/900.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./trait.css";
import Header from "./_componnents/Header";
import InkFilters from "./_componnents/InkFilters";
import Footer from "./_componnents/Footer";
import { LocaleProvider } from "./i18n/LocaleContext";
import { AUTHOR, pageMetadata, site } from "./site";

// Colours the browser bar on phones like the top of the page.
export const viewport = { themeColor: "#fdfbee" };

// The home page's metadata. Every other page sets its own.
export const metadata = {
  ...site,
  authors: [{ name: AUTHOR, url: "https://www.linkedin.com/in/max-const" }],
  ...pageMetadata({
    title: `${AUTHOR} // Portfolio multimédia`,
    description:
      "Caméraman et étudiant en multimédia à Rouyn-Noranda. Découvre mes projets de jeu vidéo, de VR, de 3D et de web, et mon parcours.",
    path: "/",
    preview: "accueil",
    alt: `${AUTHOR}, portfolio multimédia`,
  }),
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <noscript>
          <style>{`.card { opacity: 1 !important; translate: 0 0 !important; }`}</style>
        </noscript>
        <InkFilters />
        <LocaleProvider>
          <Header />
          {children}
          <Footer />
        </LocaleProvider>
        <Analytics />
      </body>
    </html>
  );
}
