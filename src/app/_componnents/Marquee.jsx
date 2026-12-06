'use client';
import "./Marquee.css";
import { useLocale } from "../i18n/LocaleContext";

// The row is rendered twice so the -50% translate loops; the copy is aria-hidden.
const Marquee = () => {
  const { t } = useLocale();
  const words = t("home.marquee");
  if (!Array.isArray(words) || words.length === 0) return null;

  const list = (hidden) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {words.map((word, i) => (
        <li key={`${word}-${i}`} className={`marquee-pill tone-${i % 3}`}>
          <span className="marquee-dot" aria-hidden="true" />
          {word}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="marquee" role="presentation">
      <div className="marquee-track">
        {list(false)}
        {list(true)}
      </div>
    </div>
  );
};

export default Marquee;
