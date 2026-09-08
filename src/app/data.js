// Fields that read the same regardless of language (titles, image/video
// paths, external links) stay plain strings/arrays. Fields with real prose
// carry a { fr, en } pair — read them through localize() from i18n/LocaleContext.
export const data = [
    {
        src: "/public1.png",
        src2: ["/Magma.png", "/public.jpg"],
        // Behind-the-scenes shots (physical pieces, in-game map, print slicer)
        // are kept separate from the main gameplay media — they read as
        // supporting "making of" detail, not more screenshots of the game.
        behindTheScenes: ["/magma-pieces.jpg", "/magma-carte.png", "/magma-impression.png"],
        titre: "Alerte Magma",
        details: {
            fr: "Reprise phy-gitale compétitive de Fire Tower, en équipe de quatre.",
            en: "A competitive phy-gital take on Fire Tower, built by a four-person team.",
        },
        longDescription: {
            fr: {
                lead: "Réalisé avec Delphine Grenier, Audrey Barette et Andy Zubka.",
                body: "Le jeu garde la formule de l'original — éliminer les tours adverses avant la sienne — et y ajoute une couche numérique : une TV affiche l'état de la partie en direct, pendant qu'Unity et une capture de données en Python pilotent la logique derrière des pièces physiques modélisées et imprimées en 3D.",
            },
            en: {
                lead: "Made with Delphine Grenier, Audrey Barette, and Andy Zubka.",
                body: "It keeps the original's core — burn down the other towers before yours goes — and adds a digital layer on top: a TV displays the live game state while Unity and a Python data-capture pipeline drive the logic behind physical pieces that were 3D-modeled and printed.",
            },
        },
        stack: ["Jeu", "Game design", "Unity", "Python", "Impression 3D"],
        inspiredBy: {
            label: "Fire Tower",
            url: "https://www.runawayparade.com/firetower",
        },
        tidbits: {
            fr: [
                "Équipe de quatre : Delphine Grenier, Audrey Barette, Andy Zubka et Maxime Constantineau.",
                "Reprise phy-gitale de Fire Tower — même formule compétitive, éliminer les tours adverses avant la sienne.",
                "Une TV affiche l'état de la partie en direct, pilotée par Unity et une capture de données en Python.",
                "Pièces physiques modélisées et imprimées en 3D.",
                "Le prototype visait le tout-physique avec des cartes imprimées, mais les tests ont mené à l'abandon de cette piste — remplacée par un site web qui envoie les données au jeu, auquel les joueurs se connectent par QR code en début de partie.",
            ],
            en: [
                "Four-person team: Delphine Grenier, Audrey Barette, Andy Zubka, and Maxime Constantineau.",
                "A phy-gital take on Fire Tower — same competitive core, burn down the other towers before yours goes.",
                "A TV shows the live game state, driven by Unity and a Python data-capture pipeline.",
                "Physical pieces were 3D-modeled and printed.",
                "The prototype first went fully physical with printed cards, but testing led to scrapping that approach — replaced by a website that sends data to the game, which players join via a QR code at the start.",
            ],
        },
    },
    {
        src: "/GOat.png",
        src2: ["/Goat2.mp4", "/Goat1.mp4"],
        titre: "Yokai Rush",
        details: {
            fr: "Prototype de jeu d'action, développé en équipe.",
            en: "An action game prototype, built as a team.",
        },
        longDescription: {
            fr: {
                lead: "Un travail centré sur le game design et les effets visuels (VFX).",
                body: "",
            },
            en: {
                lead: "A focus on game design and visual effects (VFX).",
                body: "",
            },
        },
        stack: ["Jeu", "Game design", "VFX"],
        tidbits: {
            fr: [
                "Prototype de jeu d'action développé en équipe.",
                "Travail centré sur le game design et les effets visuels (VFX).",
            ],
            en: [
                "Action game prototype developed as a team.",
                "Focus on game design and visual effects (VFX).",
            ],
        },
    },
    {
        src: "/loop1.png",
        src2: ["/loop2.png", "/loop3.png"],
        titre: "Loops and Laps",
        details: {
            fr: "Course infinie sous Unity, en équipe de quatre, pour le GMTK Game Jam 2025 sur le thème « loop ».",
            en: "An infinite racer built in Unity by a four-person team, for the 2025 GMTK Game Jam on the theme \"loop.\"",
        },
        longDescription: {
            fr: {
                lead: "Réalisé avec Karim Dion, Pier-Charles Martin et Normal Canard, sous le nom d'équipe Wannabeez.",
                body: "On y incarne Laps, une petite souris mécanique prise dans une boucle avec Loops, le gardien de l'horloge — il faut manger un maximum de fromage avant de se faire rattraper.",
            },
            en: {
                lead: "Made with Karim Dion, Pier-Charles Martin, and Normal Canard, under the team name Wannabeez.",
                body: "You play as Laps, a small mechanical mouse stuck in a loop with Loops, the guardian of the clock — the goal is to eat as much cheese as possible before getting caught.",
            },
        },
        stack: ["Jeu", "UI", "VFX", "Unity"],
        link: "https://wannabeez.itch.io/loops-and-laps",
        tidbits: {
            fr: [
                "Fait pour le GMTK Game Jam 2025, sur le thème « loop ».",
                "Jouable au clavier — WASD ou ZQSD.",
                "Suivi en jeu du meilleur score et du meilleur tour.",
                "Jouable en ligne sur itch.io.",
            ],
            en: [
                "Made for the 2025 GMTK Game Jam, on the theme \"loop.\"",
                "Playable with WASD or ZQSD.",
                "Tracks your high score and best lap in-game.",
                "Playable online on itch.io.",
            ],
        },
    },
    {
        src: "/PromInHeaven.png",
        src2: ["/PromInHeaven2.png", "/PromInHeaven.mp4", "/PromInHeavenInterior.mp4"],
        titre: "Promenade dans l'après",
        details: {
            fr: "Une visite VR de l'après et l'exploration des souvenirs d'un monde vide.",
            en: "A VR walk through the aftermath, exploring the memories of an empty world.",
        },
        longDescription: {
            fr: {
                lead: "Un monde post-apocalyptique construit entièrement en 3D.",
                body: "Travail approfondi sur l'ambiance et les effets visuels, pour renforcer l'immersion dans cette exploration de souvenirs.",
            },
            en: {
                lead: "A post-apocalyptic world built entirely in 3D.",
                body: "In-depth work on atmosphere and visual effects, to reinforce immersion in this exploration of memories.",
            },
        },
        stack: ["Jeu", "VR", "VFX", "3D", "Experimentation"],
        tidbits: {
            fr: [
                "Expérience VR narrative centrée sur l'exploration de souvenirs.",
                "Univers post-apocalyptique construit en 3D.",
                "Travail approfondi sur l'ambiance et les effets visuels.",
            ],
            en: [
                "Narrative VR experience centered on exploring memories.",
                "Post-apocalyptic world built in 3D.",
                "In-depth work on atmosphere and visual effects.",
            ],
        },
    },
    {
        src: "/horror_vr.png",
        src2: ["/glauque1.mp4", "/glauque2.mp4"],
        titre: "Scène Glauque",
        details: {
            fr: "Création de scène et effets visuels pour une ambiance VR.",
            en: "Scene and visual-effects creation for a VR atmosphere.",
        },
        longDescription: {
            fr: {
                lead: "Une ambiance volontairement sombre et inconfortable.",
                body: "Travail sur l'éclairage et les effets visuels pour renforcer l'immersion.",
            },
            en: {
                lead: "A deliberately dark, uncomfortable atmosphere.",
                body: "Work on lighting and visual effects to reinforce immersion.",
            },
        },
        stack: ["Jeu", "VR", "VFX"],
        tidbits: {
            fr: [
                "Scène VR à l'ambiance délibérément sombre et inconfortable.",
                "Création de l'éclairage et des effets visuels pour renforcer l'immersion.",
            ],
            en: [
                "VR scene with a deliberately dark, uncomfortable atmosphere.",
                "Lighting and visual-effects creation to reinforce immersion.",
            ],
        },
    },
    {
        src: "/NuitBlanche.png",
        src2: "/MapRN.png",
        titre: "Nuit Blanche RN 2026",
        details: {
            fr: "Site vitrine pour l'événement Nuit Blanche à Rouyn-Noranda.",
            en: "Showcase website for the Nuit Blanche event in Rouyn-Noranda.",
        },
        longDescription: {
            fr: {
                lead: "Construit en HTML, CSS et JavaScript, sans framework.",
                body: "Déployé et accessible en ligne via GitHub Pages.",
            },
            en: {
                lead: "Built with HTML, CSS, and JavaScript, no framework.",
                body: "Deployed and available online via GitHub Pages.",
            },
        },
        stack: ["Web", "HTML", "CSS", "JavaScript"],
        link: "https://dgrcodes.github.io/nuitblanche_siteweb/",
        tidbits: {
            fr: [
                "Site vitrine développé pour l'événement Nuit Blanche à Rouyn-Noranda.",
                "Construit en HTML/CSS/JavaScript, sans framework.",
                "Déployé et accessible en ligne via GitHub Pages.",
            ],
            en: [
                "Showcase website built for the Nuit Blanche event in Rouyn-Noranda.",
                "Built with HTML/CSS/JavaScript, no framework.",
                "Deployed and available online via GitHub Pages.",
            ],
        },
    },
]
