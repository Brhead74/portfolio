"use client";
import { useLocale } from "../i18n/LocaleContext";
import "./commander-match.css";

// The app is static (public/commander-match). The iframe keeps its global
// styles and keyboard shortcuts apart from the rest of the portfolio.
const APP_URL = "/commander-match/index.html";

const text = {
  fr: {
    intro: "Swipe des commandants Magic : l'appli apprend tes goûts et propose des decks. Interface en anglais.",
    open: "Ouvrir en plein écran",
  },
  en: {
    intro: "Swipe through Magic commanders. The app learns your taste and pitches decks.",
    open: "Open full screen",
  },
};

export default function CommanderMatch() {
  const { locale } = useLocale();
  const t = text[locale] ?? text.fr;

  return (
    <main className="cmatch">
      <div className="cmatch-bar">
        <p>{t.intro}</p>
        <a href={APP_URL}>{t.open}</a>
      </div>
      <iframe className="cmatch-frame" src={APP_URL} title="Commander Match" allow="clipboard-write" />
    </main>
  );
}
