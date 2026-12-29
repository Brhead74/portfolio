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
      <svg className="pitch-rink" viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
        <circle cx="200" cy="200" r="150" />
        <circle cx="200" cy="200" r="13" fill="currentColor" />
        <path d="M160 152v30h-34M240 152v30h34M160 248v-30h-34M240 248v-30h34M174 52V26M226 52V26M174 348v26M226 348v26" />
      </svg>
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
