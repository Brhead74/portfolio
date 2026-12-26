import AsymmetricalGallery from "../_componnents/AsymmetricalGallery";
import ProjectsHero from "./ProjectsHero";
import { data } from "../data";
import { AUTHOR, pageMetadata } from "../site";

import "../page.css";
import "./projects.css";

export const metadata = pageMetadata({
  title: `Mes projets // ${AUTHOR}`,
  description: `${data.length} projets de jeu vidéo, de VR, de 3D et de web : ${data.map((p) => p.titre).join(", ")}.`,
  path: "/projects",
  preview: "projets",
  alt: `Les projets de ${AUTHOR}`,
});

export default function Projects() {
  return (
    <main className="page-shell">
      <ProjectsHero />

      <section className="projects-list">
        <div className="projects-list-inner">
          <AsymmetricalGallery />
        </div>
      </section>
    </main>
  );
}
