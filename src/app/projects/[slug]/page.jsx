import { data } from '../../data';
import '../project.css';
import { slugify } from '../../_componnents/utils';
import { stories } from '../steps';
import ProjectDetailView from './ProjectDetailView';
import { AUTHOR, pageMetadata } from '../../site';

// A project that is hidden or doesn't exist gives a real 404.
export const dynamicParams = false;

export async function generateStaticParams() {
    return data.map((item) => ({ slug: slugify(item.titre || '') }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const project = data.find((p) => slugify(p.titre) === slug);
    if (!project) return {};

    return pageMetadata({
        title: `${project.titre} // ${AUTHOR}`,
        description: `${project.details.fr} ${project.longDescription.fr.lead}`,
        path: `/projects/${slug}`,
        preview: slug,
        alt: `${project.titre}, un projet de ${AUTHOR}`,
    });
}

export default async function ProjectPage({ params }) {
    const { slug } = await params;
    const index = data.findIndex((p) => slugify(p.titre) === slug);
    const project = data[index];

    if (!project) {
        return <div style={{ padding: '2rem' }}>Projet introuvable / Project not found.</div>;
    }

    const { titre, src } = data[(index + 1) % data.length];
    const next = { titre, src, href: `/projects/${slugify(titre)}` };

    return <ProjectDetailView slug={slug} project={project} story={stories[slug]} next={next} />;
}
