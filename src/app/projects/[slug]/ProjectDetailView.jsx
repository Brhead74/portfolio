'use client';
import Breadcrumb from '../../_componnents/Breadcrumb';
import { normalizeSrc, videoPattern } from '../../_componnents/utils';
import { useLocale, localize } from '../../i18n/LocaleContext';

const ProjectDetailView = ({ project }) => {
    const { t, locale } = useLocale();

    const gather = (v) => (Array.isArray(v) ? v : v ? [v] : []);
    const media = [...gather(project.src), ...gather(project.src2)].map(normalizeSrc).filter(Boolean);
    const [heroMedia, ...restMedia] = media;
    const bts = gather(project.behindTheScenes).map(normalizeSrc).filter(Boolean);

    const details = localize(project.details, locale);
    const { lead: aboutLead, body: aboutBody } = localize(project.longDescription, locale) || {};
    const tidbits = localize(project.tidbits, locale) || [];

    const items = [
        { label: t('projectDetail.breadcrumbHome'), href: '/' },
        { label: t('projectDetail.breadcrumbAll'), href: '/projects' },
        { label: project.titre },
    ];

    return (
        <main className="project-page">
            <Breadcrumb items={items} />
            <section className="project-hero">
                <h1 className="project-hero-title">{project.titre}</h1>
                <p className="project-hero-sub">{details}</p>
            </section>

            <section className="project-content">
                <div className="project-media-column">
                    {heroMedia && (
                        videoPattern.test(heroMedia) ? (
                            <video src={heroMedia} controls className="project-large-image project-media-hero" />
                        ) : (
                            <img src={heroMedia} alt={`${project.titre} 1`} className="project-large-image project-media-hero" />
                        )
                    )}

                    {restMedia.length > 0 && (
                        <div className="project-media-grid">
                            {restMedia.map((src, i) => (
                                videoPattern.test(src) ? (
                                    <video key={i} src={src} controls className="project-large-image" />
                                ) : (
                                    <img key={i} src={src} alt={`${project.titre} ${i + 2}`} className="project-large-image" />
                                )
                            ))}
                        </div>
                    )}

                    {bts.length > 0 && (
                        <div className="project-bts">
                            <p className="project-meta-label">{t('projectDetail.behindTheScenes')}</p>
                            <div className="project-bts-grid">
                                {bts.map((src, i) => (
                                    videoPattern.test(src) ? (
                                        <video key={i} src={src} controls className="project-bts-image" />
                                    ) : (
                                        <img key={i} src={src} alt={`${project.titre} — ${t('projectDetail.behindTheScenes')} ${i + 1}`} className="project-bts-image" />
                                    )
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <aside className="project-info">
                    <div className="project-about">
                        <p className="kicker">{t('projectDetail.about')}</p>
                        <p className="project-about-lead">{aboutLead}</p>
                        {aboutBody && <p className="project-about-text">{aboutBody}</p>}
                    </div>

                    <div className="project-meta">
                        <div className="project-meta-block">
                            <p className="project-meta-label">{t('projectDetail.stack')}</p>
                            <div className="project-stack">
                                {(project.stack || []).map((s, idx) => {
                                    const tag = String(s).trim();
                                    const label = tag === 'Jeu' ? t('common.jeuTag') : tag;
                                    return <span className="stack-item" key={idx}>{label}</span>;
                                })}
                            </div>
                        </div>

                        {project.link && (
                            <a href={project.link} target="_blank" rel="noopener noreferrer" className="project-visit-link">
                                {t('projectDetail.visitProject')} <span aria-hidden="true">→</span>
                            </a>
                        )}

                        {project.inspiredBy && (
                            <a href={project.inspiredBy.url} target="_blank" rel="noopener noreferrer" className="project-visit-link project-visit-link-muted">
                                {t('projectDetail.inspiredBy')} {project.inspiredBy.label} <span aria-hidden="true">→</span>
                            </a>
                        )}

                        {tidbits.length > 0 && (
                            <div className="project-meta-block">
                                <p className="project-meta-label">{t('projectDetail.tidbits')}</p>
                                <ul className="project-tidbits-list">
                                    {tidbits.map((tidbit, idx) => (
                                        <li key={idx}>{tidbit}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </aside>
            </section>
        </main>
    );
};

export default ProjectDetailView;
