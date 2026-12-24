// Videos shown in the hero. Files live in /public.
//
// The current files are raw exports (TaverneEquipe is 87 MB, TaverneProjets
// is 488 MB) and are git-ignored, so they only play locally. For production,
// compress to a short H.264 mp4 (about 10 s, under 15 MB), drop it in
// /public and point `src` at it. If a file is missing, the hero falls back
// to the drawn portrait.
export const heroVideos = [
  {
    id: "equipe",
    src: "/TaverneEquipe.mp4",
    label: { fr: "Équipe", en: "Team" },
  },
  {
    id: "projets",
    src: "/TaverneProjets.mp4",
    label: { fr: "Projets", en: "Projects" },
  },
];
