'use client';
import { useMemo, useState } from "react";
import "./Timeline.css";
import { timeline } from "../timeline";
import { localize, useLocale } from "../i18n/LocaleContext";

const TYPE_ORDER = ["school", "project", "contract"];

const Timeline = () => {
  const { t, locale } = useLocale();
  const [filter, setFilter] = useState("all");

  const types = TYPE_ORDER.filter((type) => timeline.some((e) => e.type === type));

  // Group consecutive entries that share a period so each year is shown once.
  const groups = useMemo(() => {
    const out = [];
    timeline
      .filter((e) => filter === "all" || e.type === filter)
      .forEach((entry) => {
        const last = out[out.length - 1];
        if (last && last.period === entry.period) last.entries.push(entry);
        else out.push({ period: entry.period, entries: [entry] });
      });
    return out;
  }, [filter]);

  return (
    <section id="timeline" className="timeline-section" aria-labelledby="timeline-heading">
      <header className="timeline-head">
        <p className="slash-label">/ {t("timeline.label")}</p>
        <h2 id="timeline-heading" className="timeline-title">{t("timeline.title")}</h2>
        <p className="timeline-order">{t("timeline.order")}</p>

        <div className="timeline-filters" role="group" aria-label={t("timeline.filterLabel")}>
          {["all", ...types].map((type) => (
            <button
              key={type}
              type="button"
              className="timeline-filter"
              aria-pressed={filter === type}
              onClick={() => setFilter(type)}
            >
              {t(`timeline.filters.${type}`)}
            </button>
          ))}
        </div>
      </header>

      <div className="timeline-me" aria-hidden="true">
        <img src="/max-debout.webp" width={445} height={730} alt="" loading="lazy" />
      </div>

      <ol className="timeline-groups">
        {groups.map((group) => (
          <li key={group.period} className="timeline-group">
            <h3 className="timeline-year">{group.period}</h3>

            <ol className="timeline-entries">
              {group.entries.map((entry) => {
                const href = entry.slug ? `/projects/${entry.slug}` : entry.link;
                const external = !entry.slug && entry.link;
                return (
                  <li key={entry.title} className={`timeline-entry is-${entry.type}`}>
                    <span className="timeline-node" aria-hidden="true" />
                    <p className="timeline-meta">
                      <span className="timeline-type">{t(`timeline.types.${entry.type}`)}</span>
                      {entry.org && <span className="timeline-org">{entry.org}</span>}
                    </p>
                    <h4 className="timeline-entry-title">
                      {href ? (
                        <a
                          href={href}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                          {entry.title}
                        </a>
                      ) : (
                        entry.title
                      )}
                    </h4>
                    <p className="timeline-desc">{localize(entry.description, locale)}</p>
                    {entry.stack?.length > 0 && (
                      <ul className="timeline-stack">
                        {entry.stack.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Timeline;
