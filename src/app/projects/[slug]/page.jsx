import { data } from '../../data';
import '../project.css';
import { slugify } from '../../_componnents/utils';
import ProjectDetailView from './ProjectDetailView';
import { AUTHOR, pageMetadata } from '../../site';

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
    const project = data.find((p) => slugify(p.titre) === slug);

    if (!project) {
        return <div style={{ padding: '2rem' }}>Projet introuvable / Project not found.</div>;
    }

    return <ProjectDetailView project={project} />;
}
