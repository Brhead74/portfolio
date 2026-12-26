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
import Header from "./_componnents/Header";
import Footer from "./_componnents/Footer";
import { LocaleProvider } from "./i18n/LocaleContext";

export const metadata = {
  title: "Max.C // Portfolio",
  description: "Portfolio de créateur multimédia",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <noscript>
          <style>{`.card { opacity: 1 !important; translate: 0 0 !important; }`}</style>
        </noscript>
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
