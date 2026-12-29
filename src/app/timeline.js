// Timeline entries, newest first.
// type: "project" | "contract" | "school"
// slug: optional, links to /projects/<slug> (slugify(titre) from data.js)
// link: optional external URL
// hidden: true keeps an entry out of the site without deleting it.
const entries = [
  {
    period: "En cours",
    type: "school",
    title: "Bac en multimédia",
    org: "Rouyn-Noranda",
    description: {
      fr: "Entente DEC-BAC pour finir en deux ans. Je suis en deuxième année.",
      en: "DEC-BAC agreement to finish in two years. I'm in my second year.",
    },
  },
  {
    period: "En cours",
    type: "project",
    hidden: true,
    title: "Projet avec l'université",
    org: "Bac, Rouyn-Noranda",
    description: {
      fr: "Projet réalisé dans le cadre du bac.",
      en: "Project done as part of the bachelor's.",
    },
  },
  {
    period: "En cours",
    type: "contract",
    title: "Caméraman",
    org: "Équipe de junior majeur de Rouyn-Noranda",
    description: {
      fr: "Je filme pour l'équipe de junior majeur de la ville.",
      en: "I film for the city's junior major team.",
    },
  },
  {
    period: "2026",
    type: "project",
    title: "Alerte Magma",
    org: "Projet d'équipe",
    slug: "alerte-magma",
    description: {
      fr: "Reprise phy-gitale de Fire Tower : TV en direct, Unity, Python et pièces imprimées en 3D.",
      en: "Phy-gital take on Fire Tower: live TV, Unity, Python and 3D-printed pieces.",
    },
    stack: ["Unity", "Python", "Impression 3D"],
  },
  {
    period: "2026",
    type: "project",
    hidden: true,
    title: "Nuit Blanche RN 2026",
    org: "Rouyn-Noranda",
    slug: "nuit-blanche-rn-2026",
    link: "https://dgrcodes.github.io/nuitblanche_siteweb/",
    description: {
      fr: "Site vitrine de l'événement, en HTML, CSS et JavaScript, déployé sur GitHub Pages.",
      en: "Showcase site for the event, in HTML, CSS and JavaScript, deployed on GitHub Pages.",
    },
    stack: ["Web", "HTML", "CSS", "JavaScript"],
  },
  {
    period: "2025",
    type: "project",
    title: "Loops and Laps",
    org: "GMTK Game Jam 2025",
    slug: "loops-and-laps",
    link: "https://wannabeez.itch.io/loops-and-laps",
    description: {
      fr: "Course infinie sous Unity, en équipe de quatre, sur le thème « loop ».",
      en: "Infinite racer in Unity, four-person team, on the theme \"loop.\"",
    },
    stack: ["Unity", "UI", "VFX"],
  },
  {
    period: "2025",
    type: "project",
    hidden: true,
    title: "Promenade dans l'après",
    org: "Expérience VR",
    slug: "promenade-dans-l-apres",
    description: {
      fr: "Visite VR d'un monde post-apocalyptique construit en 3D.",
      en: "VR walk through a post-apocalyptic world built in 3D.",
    },
    stack: ["VR", "3D", "VFX"],
  },
  {
    period: "2024",
    type: "project",
    hidden: true,
    title: "Yokai Rush",
    org: "Projet d'équipe",
    slug: "yokai-rush",
    description: {
      fr: "Prototype de jeu d'action centré sur le game design et les VFX.",
      en: "Action game prototype focused on game design and VFX.",
    },
    stack: ["Game design", "VFX"],
  },
  {
    period: "2022",
    type: "school",
    title: "Technique multimédia",
    org: "Cégep de Saint-Jérôme",
    description: {
      fr: "Mon DEC, avant le déménagement à Rouyn-Noranda.",
      en: "My DEC, before moving to Rouyn-Noranda.",
    },
  },
  // Contract template:
  // {
  //   period: "2025-2026",
  //   type: "contract",
  //   title: "Titre du mandat",
  //   org: "Nom du client",
  //   link: "https://client.example",
  //   description: { fr: "Ce que tu as livré.", en: "What you delivered." },
  //   stack: ["Web", "Unity"],
  // },
];

export const timeline = entries.filter((entry) => !entry.hidden);
