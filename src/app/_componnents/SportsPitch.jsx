'use client';
import "./SportsPitch.css";
import { data } from "../data";
import { timeline } from "../timeline";
import { useLocale } from "../i18n/LocaleContext";

// Figures are counted from data.js / timeline.js so they stay true as content changes.
const projectCount = data.length;
const vrCount = data.filter((p) => p.stack?.includes("VR")).length;
const jamCount = timeline.filter((e) => /jam/i.test(e.org || "")).length;

const SportsPitch = () => {
  const { t } = useLocale();

  const stats = [
    { value: projectCount, label: t("pitch.stats.projects") },
    { value: vrCount, label: t("pitch.stats.vr") },
    { value: jamCount, label: t("pitch.stats.jams") },
    { value: t("pitch.stats.yearValue"), label: t("pitch.stats.year") },
  ];

  return (
    <section id="camera" className="pitch-section" aria-labelledby="pitch-heading">
      <div className="pitch-inner">
        <p className="pitch-tags">
          <span className="pitch-tag">{t("pitch.tag")}</span>
          <span className="pitch-tag is-live">{t("pitch.status")}</span>
        </p>
        <h2 id="pitch-heading" className="pitch-title">{t("pitch.title")}</h2>
        <p className="pitch-dek">{t("pitch.dek")}</p>

        <dl className="pitch-stats">
          {stats.map((s) => (
            <div key={s.label} className="pitch-stat">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default SportsPitch;
