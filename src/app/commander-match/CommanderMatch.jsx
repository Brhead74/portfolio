import "./commander-match.css";

// The app is static (public/commander-match). The iframe keeps its global
// styles and keyboard shortcuts apart from the rest of the portfolio.
const APP_URL = "/commander-match/index.html";

// query: what a shared link points to, see idea.js
export default function CommanderMatch({ query }) {
  const src = query ? `${APP_URL}?${query}` : APP_URL;

  return (
    <main className="cmatch">
      <iframe className="cmatch-frame" src={src} title="Commander Match" allow="clipboard-write; web-share" />
    </main>
  );
}
