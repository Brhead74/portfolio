'use client';
import Breadcrumb from '../../_componnents/Breadcrumb';
import { normalizeSrc, videoPattern } from '../../_componnents/utils';
import { useLocale, localize } from '../../i18n/LocaleContext';

// #t=0.1 makes phones show a first picture of the video before it plays.
const Media = ({ src, alt, focus }) =>
    videoPattern.test(src) ? (
        <video src={`${src}#t=0.1`} aria-label={alt} controls playsInline preload="metadata" className="step-media" />
    ) : (
        <img src={src} alt={alt} loading="lazy" className="step-media" style={focus ? { objectPosition: focus } : undefined} />
    );

const Paragraphs = ({ of }) => (of || []).map((text) => <p key={text}>{text}</p>);

// Loops and Laps: the line makes a loop between its steps.
const Loop = () => (
    <svg className="step-loop" viewBox="0 0 60 96" aria-hidden="true">
        <path d="M30 0C31 22 34 34 45 44C62 60 52 80 33 77C12 74 8 52 24 45C38 39 31 70 30 96" />
    </svg>
);

// For a project without a story: its description, then its other pictures and facts.
const defaultStory = (project, t) => {
    const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
    const shots = [...list(project.src), ...list(project.src2), ...list(project.behindTheScenes)]
        .map(normalizeSrc)
        .filter(Boolean)
        .map((src) => ({ src, alt: project.titre }));
    const about = (lang) => [project.longDescription?.[lang]?.lead, project.longDescription?.[lang]?.body].filter(Boolean);
    return {
        type: (project.stack || []).join(', '),
        steps: [
            { title: t('projectDetail.about'), text: { fr: about('fr'), en: about('en') }, media: shots.slice(0, 1) },
            { title: t('projectDetail.tidbits'), text: project.tidbits, media: shots.slice(1) },
        ],
    };
};

const ProjectDetailView = ({ slug, project, story, next }) => {
    const { t, locale } = useLocale();
    const { team, tools, type, steps } = story || defaultStory(project, t);

    const items = [
        { label: t('projectDetail.breadcrumbHome'), href: '/' },
        { label: t('projectDetail.breadcrumbAll'), href: '/projects' },
        { label: project.titre },
    ];

    const facts = [
        { label: t('projectDetail.team'), value: localize(team, locale) },
        { label: t('projectDetail.tools'), value: localize(tools, locale) },
        { label: t('projectDetail.type'), value: localize(type, locale) },
        {
            label: t('projectDetail.inspiredBy'),
            value: project.inspiredBy && (
                <a href={project.inspiredBy.url} target="_blank" rel="noopener noreferrer">{project.inspiredBy.label}</a>
            ),
        },
    ].filter((fact) => fact.value);

    // A page of this site opens in the same tab.
    const outside = /^https?:/.test(project.link || '');

    return (
        <>
            <main className={`project-page is-${slug}`}>
                <Breadcrumb items={items} />

                <div className="project-layout">
                    <aside className="project-summary">
                        <div className="project-heading">
                            <h1 className="project-title">{project.titre}</h1>
                        </div>
                        <p className="project-sub">{localize(project.details, locale)}</p>
                        <dl className="project-facts">
                            {facts.map((fact) => (
                                <div key={fact.label}>
                                    <dt>{fact.label}</dt>
                                    <dd>{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                        {project.link && (
                            <a
                                href={project.link}
                                {...(outside ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                className="button button-primary project-visit"
                            >
                                {t('projectDetail.visitProject')}
                            </a>
                        )}
                    </aside>

                    <ol className="project-steps">
                        {steps.map((step, i) => {
                            const media = step.media || [];
                            return (
                                <li key={i} className={`project-step${step.dropped ? ' is-dropped' : ''}`}>
                                    <span className="step-node" aria-hidden="true">{i + 1}</span>
                                    {slug === 'loops-and-laps' && i < steps.length - 1 && <Loop />}
                                    <h2 className="step-title">{localize(step.title, locale)}</h2>
                                    {step.question && <p className="step-question">{localize(step.question, locale)}</p>}
                                    <Paragraphs of={localize(step.text, locale)} />
                                    {step.dropped && <s className="step-dropped">{localize(step.dropped, locale)}</s>}
                                    <Paragraphs of={localize(step.after, locale)} />
                                    {media.length > 0 && (
                                        <div className={`step-gallery${media.length > 1 ? ' is-pair' : ''}`}>
                                            {media.map((m) => (
                                                <Media key={m.src} src={m.src} alt={localize(m.alt, locale)} focus={m.focus} />
                                            ))}
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                        {/* the line ends on the next project */}
                        {next && (
                            <li className="project-step is-end">
                                <span className="step-node" aria-hidden="true">→</span>
                                <a className="project-next" href={next.href}>
                                    <span>
                                        <small>{t('projectDetail.next')}</small>
                                        {next.titre}
                                    </span>
                                    <img src={next.src} alt="" loading="lazy" />
                                </a>
                            </li>
                        )}
                    </ol>
                </div>
            </main>
        </>
    );
};

export default ProjectDetailView;
