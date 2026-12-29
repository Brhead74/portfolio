// The story told on each project page, step by step. One entry per project,
// keyed by its slug (slugify(titre) from data.js).
//
// team, tools, type: the facts beside the story. Leave one out to hide it.
// steps: title, question (optional) and text are { fr, en }; text is a list of paragraphs.
//   dropped: what was abandoned, shown crossed out (optional)
//   after:   paragraphs under the crossed-out label (optional)
//   media:   one to two files from /public, with a description for each (optional);
//            focus says which part to keep when the picture is cropped, such as "top"
//
// A project that isn't listed here still gets a page, made from its description in data.js.
export const stories = {
  "alerte-magma": {
    team: { fr: "Delphine Grenier, Audrey Barette, Andy Zubka et moi", en: "Delphine Grenier, Audrey Barette, Andy Zubka and me" },
    tools: { fr: "Unity, Python, impression 3D", en: "Unity, Python, 3D printing" },
    type: { fr: "Jeu, game design", en: "Game, game design" },
    steps: [
      {
        title: { fr: "L'idée", en: "The idea" },
        question: { fr: "Comment ajouter du numérique à un jeu de table ?", en: "How do you add a digital side to a tabletop game?" },
        text: {
          fr: [
            "Reprendre Fire Tower avec la même formule compétitive : éliminer les tours adverses avant la sienne.",
            "Comme le but du jeu existait déjà, la vraie question était ailleurs : qu'est-ce qui reste un objet sur la table, et qu'est-ce qui passe à l'écran ?",
          ],
          en: [
            "Take Fire Tower and keep its competitive core: burn down the other towers before yours goes.",
            "Since the goal of the game already existed, the real question was elsewhere: what stays an object on the table, and what moves to the screen?",
          ],
        },
        media: [{ src: "/Magma.png", alt: { fr: "L'île vue de haut, avec les quatre tours et la lave au centre", en: "The island from above, with the four towers and the lava in the centre" } }],
      },
      {
        title: { fr: "Ce qui n'a pas marché", en: "What didn't work" },
        question: { fr: "Est-ce que tout peut rester physique ?", en: "Can everything stay physical?" },
        text: {
          fr: ["Le prototype visait le tout-physique. Les tests ont mené à l'abandon de cette piste."],
          en: ["The prototype first went fully physical. Testing led us to drop that approach."],
        },
        dropped: { fr: "Cartes imprimées", en: "Printed cards" },
        // TODO Maxime : ce qui bloquait avec les cartes pendant les tests
        after: {
          fr: ["On avait misé sur des cartes imprimées, dans la même logique que les pièces. C'est en testant le prototype qu'on a changé d'idée."],
          en: ["We had bet on printed cards, in the same spirit as the pieces. Testing the prototype is what changed our minds."],
        },
      },
      {
        title: { fr: "La solution", en: "The fix" },
        question: { fr: "Par quoi remplacer les cartes ?", en: "What could replace the cards?" },
        text: {
          fr: [
            "Un site web envoie les données au jeu. Les joueurs s'y connectent par QR code en début de partie.",
            "On n'a pas tout rendu numérique pour autant. Les pièces sont restées sur la table : le site remplace seulement les cartes et fait le lien entre les joueurs et le jeu.",
          ],
          en: [
            "A website sends data to the game. Players join it with a QR code at the start.",
            "That didn't make everything digital. The pieces stayed on the table: the site only replaces the cards and links the players to the game.",
          ],
        },
        media: [{ src: "/public.jpg", alt: { fr: "La table de jeu pendant une partie", en: "The game table during a match" } }],
      },
      {
        title: { fr: "La fabrication", en: "Making it" },
        question: { fr: "Qu'est-ce qu'on garde dans les mains ?", en: "What stays in the players' hands?" },
        // TODO Maxime : les essais d'impression, et ce qui a changé d'une version à l'autre
        text: {
          fr: ["Des pièces physiques modélisées et imprimées en 3D. Chacune existe d'abord à l'écran, comme la montagne ci-dessous, avant de passer à l'imprimante."],
          en: ["Physical pieces, modeled and printed in 3D. Each one exists on screen first, like the mountain below, before going to the printer."],
        },
        media: [
          { src: "/magma-pieces.jpg", alt: { fr: "Pièces violettes imprimées en 3D", en: "Purple 3D-printed pieces" } },
          { src: "/magma-impression.png", alt: { fr: "Une montagne prête à imprimer en 3D", en: "A mountain ready to print in 3D" } },
        ],
      },
      {
        title: { fr: "Le résultat", en: "The result" },
        question: { fr: "Comment suivre la partie d'un coup d'œil ?", en: "How do you follow the match at a glance?" },
        // TODO Maxime : ce que tu as fait dans l'équipe, et ce que tu referais autrement
        text: {
          fr: [
            "Une TV affiche l'état de la partie en direct, pilotée par Unity et une capture de données en Python.",
            "Les pièces, le site et l'écran forment un seul jeu : on joue sur la table, et la logique tourne derrière.",
          ],
          en: [
            "A TV shows the live game state, driven by Unity and a Python data-capture pipeline.",
            "The pieces, the site and the screen make a single game: you play on the table while the logic runs behind it.",
          ],
        },
        media: [{ src: "/public1.png", alt: { fr: "Des joueurs autour de la table interactive", en: "Players around the interactive table" } }],
      },
    ],
  },

  "commander-match": {
    team: { fr: "Idée, direction et tests par moi, code écrit à l'aide de l'IA Claude", en: "Idea, direction and testing by me, code written with the help of the AI Claude" },
    tools: { fr: "Next.js, JavaScript, Bootstrap", en: "Next.js, JavaScript, Bootstrap" },
    type: { fr: "Web, interface", en: "Web, interface" },
    steps: [
      {
        title: { fr: "L'idée", en: "The idea" },
        question: { fr: "Comment trouver son prochain deck ?", en: "How do you find your next deck?" },
        text: {
          fr: ["Un « Tinder » des commandants Magic. On swipe, et l'appli retient les thèmes et les couleurs qui reviennent.", "Elle est pensée d'abord pour le téléphone, avec les vraies cartes et leur vrai texte."],
          en: ["A \"Tinder\" for Magic commanders. You swipe, and the app picks up on the themes and colours that keep coming back.", "It's designed for phones first, with the real cards and their real text."],
        },
        media: [{ src: "/CommanderMatch.jpg", alt: { fr: "Trois commandants dans l'appli", en: "Three commanders in the app" } }],
      },
      {
        title: { fr: "Ce qui n'a pas marché", en: "What didn't work" },
        question: { fr: "Est-ce que le texte d'une carte dit comment la jouer ?", en: "Does a card's text tell you how to play it?" },
        text: {
          fr: ["Au départ, les thèmes venaient surtout du texte des cartes. En testant, plusieurs commandants connus se retrouvaient avec le mauvais plan de jeu."],
          en: ["At first, the themes came mostly from the text on the cards. In testing, several well-known commanders ended up with the wrong game plan."],
        },
        dropped: { fr: "Se fier au texte seul", en: "Trusting the text alone" },
      },
      {
        title: { fr: "La solution", en: "The fix" },
        question: { fr: "Qui sait vraiment comment un commandant se joue ?", en: "Who really knows how a commander is played?" },
        text: {
          fr: ["Les joueurs. Les suggestions s'appuient maintenant sur près de 6 000 decks publics d'Archidekt et sur les combos de Commander Spellbook."],
          en: ["The players. Suggestions now draw on nearly 6,000 public Archidekt decks and on combos from Commander Spellbook."],
        },
        media: [{ src: "/CommanderMatch2.jpg", focus: "top", alt: { fr: "La fiche de Krenko, avec les cartes que les joueurs utilisent", en: "Krenko's page, with the cards players run" } }],
      },
      {
        title: { fr: "Le résultat", en: "The result" },
        question: { fr: "Et après le match ?", en: "And after the match?" },
        text: {
          fr: ["Plus de 3 700 commandants à découvrir, dont les cartes à deux faces et les duos de partenaires. Chaque commandant aimé vient avec trois façons de le monter.", "Chaque idée se partage par un lien, et les cartes se glissent directement dans Moxfield."],
          en: ["Over 3,700 commanders to discover, including double-faced cards and partner pairs. Each commander you like comes with three ways to build it.", "Every idea can be shared with a link, and cards drag straight into Moxfield."],
        },
        media: [{ src: "/CommanderMatch.mp4", focus: "top", alt: { fr: "Un swipe dans l'appli", en: "Swiping in the app" } }],
      },
    ],
  },

  "loops-and-laps": {
    team: { fr: "Karim Dion, Pier-Charles Martin, Normal Canard et moi (Wannabeez)", en: "Karim Dion, Pier-Charles Martin, Normal Canard and me (Wannabeez)" },
    tools: { fr: "Unity", en: "Unity" },
    type: { fr: "Jeu, interface, VFX", en: "Game, interface, VFX" },
    // TODO Maxime : une étape « Ce qui n'a pas marché », si quelque chose a sauté pendant le jam
    steps: [
      {
        title: { fr: "Le thème", en: "The theme" },
        question: { fr: "Que faire avec le mot « loop » ?", en: "What do you do with the word \"loop\"?" },
        text: {
          fr: ["C'était le thème du GMTK Game Jam 2025. Notre réponse : une course infinie dans les rouages d'une horloge."],
          en: ["That was the theme of the 2025 GMTK Game Jam. Our answer: an infinite race through the gears of a clock."],
        },
        media: [{ src: "/loop1.png", alt: { fr: "Le circuit en bois et en engrenages, vu de loin", en: "The track of wood and gears, seen from afar" } }],
      },
      {
        title: { fr: "Le jeu", en: "The game" },
        question: { fr: "Qui court, et pourquoi ?", en: "Who's running, and why?" },
        text: {
          fr: ["On incarne Laps, une petite souris mécanique prise dans une boucle avec Loops, le gardien de l'horloge.", "Il faut manger un maximum de fromage avant de se faire rattraper."],
          en: ["You play as Laps, a small mechanical mouse stuck in a loop with Loops, the guardian of the clock.", "The goal is to eat as much cheese as possible before getting caught."],
        },
        media: [{ src: "/loop2.png", alt: { fr: "Laps poursuivie par Loops", en: "Laps chased by Loops" } }],
      },
      {
        title: { fr: "Le résultat", en: "The result" },
        question: { fr: "Qu'est-ce qui donne envie de refaire un tour ?", en: "What makes you want one more lap?" },
        text: {
          fr: ["Le jeu garde le meilleur score et le meilleur tour. Il se joue en ligne sur itch.io, au clavier (WASD ou ZQSD)."],
          en: ["The game tracks your high score and best lap. It's playable online on itch.io, with WASD or ZQSD."],
        },
        media: [{ src: "/loop3.png", alt: { fr: "Laps dans un virage, avec le fromage à ramasser", en: "Laps in a turn, with cheese to pick up" } }],
      },
    ],
  },

  "promenade-dans-l-apres": {
    type: { fr: "VR, 3D, VFX, expérimentation", en: "VR, 3D, VFX, experimentation" },
    // TODO Maxime : les outils, l'équipe, et ce qui a changé en cours de route
    steps: [
      {
        title: { fr: "L'idée", en: "The idea" },
        question: { fr: "Que reste-t-il d'un monde vide ?", en: "What is left of an empty world?" },
        text: {
          fr: ["Une visite VR de l'après, où l'on explore les souvenirs d'un monde vide."],
          en: ["A VR walk through the aftermath, exploring the memories of an empty world."],
        },
        media: [{ src: "/PromInHeaven.png", alt: { fr: "Une passerelle au-dessus des nuages", en: "A walkway above the clouds" } }],
      },
      {
        title: { fr: "Le monde", en: "The world" },
        text: {
          fr: ["Un univers post-apocalyptique construit entièrement en 3D."],
          en: ["A post-apocalyptic universe built entirely in 3D."],
        },
        media: [
          { src: "/PromInHeaven2.png", alt: { fr: "Un jardin en spirale", en: "A spiral garden" } },
          { src: "/PromInHeavenInterior.mp4", alt: { fr: "Visite d'une cour intérieure", en: "Walking through an inner courtyard" } },
        ],
      },
      {
        title: { fr: "L'ambiance", en: "The atmosphere" },
        question: { fr: "Comment donner envie de rester ?", en: "What makes you want to stay?" },
        text: {
          fr: ["Un travail approfondi sur l'ambiance et les effets visuels, pour renforcer l'immersion dans cette exploration de souvenirs."],
          en: ["In-depth work on atmosphere and visual effects, to reinforce immersion in this exploration of memories."],
        },
        media: [{ src: "/PromInHeaven.mp4", alt: { fr: "L'arrivée aux portes dorées", en: "Arriving at the golden gates" } }],
      },
    ],
  },

  "nuit-blanche-rn-2026": {
    tools: { fr: "HTML, CSS, JavaScript", en: "HTML, CSS, JavaScript" },
    type: { fr: "Web", en: "Web" },
    // TODO Maxime : l'équipe, et ce qui a changé en cours de route
    steps: [
      {
        title: { fr: "Le mandat", en: "The brief" },
        text: {
          fr: ["Un site vitrine pour l'événement Nuit Blanche, à Rouyn-Noranda."],
          en: ["A showcase website for the Nuit Blanche event in Rouyn-Noranda."],
        },
        media: [{ src: "/NuitBlanche.png", alt: { fr: "La page d'accueil du site, avec la date de l'événement", en: "The site's home page, with the date of the event" } }],
      },
      {
        title: { fr: "La carte", en: "The map" },
        question: { fr: "Où aller pendant la nuit ?", en: "Where do you go during the night?" },
        text: {
          fr: ["Une carte interactive montre les lieux participants. On choisit un endroit pour voir ce qui s'y passe."],
          en: ["An interactive map shows the venues. Pick a place to see what's happening there."],
        },
        media: [{ src: "/MapRN.png", focus: "left", alt: { fr: "La carte interactive de l'événement", en: "The event's interactive map" } }],
      },
      {
        title: { fr: "Le résultat", en: "The result" },
        text: {
          fr: ["Un site construit en HTML, CSS et JavaScript, sans framework. Il est en ligne sur GitHub Pages."],
          en: ["A site built with HTML, CSS and JavaScript, no framework. It's online on GitHub Pages."],
        },
      },
    ],
  },

  "yokai-rush": {
    team: { fr: "Projet d'équipe", en: "Team project" },
    type: { fr: "Jeu, game design, VFX", en: "Game, game design, VFX" },
    // TODO Maxime : les coéquipiers, les outils, et ce qui a changé en cours de route
    steps: [
      {
        title: { fr: "L'idée", en: "The idea" },
        text: {
          fr: ["Un prototype de jeu d'action, développé en équipe."],
          en: ["An action game prototype, built as a team."],
        },
        media: [{ src: "/GOat.png", alt: { fr: "Le héros devant un colosse de pierre", en: "The hero facing a stone colossus" } }],
      },
      {
        title: { fr: "Le jeu en action", en: "The game in action" },
        text: {
          fr: ["Un travail centré sur le game design et les effets visuels (VFX)."],
          en: ["A focus on game design and visual effects (VFX)."],
        },
        media: [
          { src: "/Goat2.mp4", alt: { fr: "Le héros traverse un champ", en: "The hero crossing a field" } },
          { src: "/Goat1.mp4", alt: { fr: "Le héros sur un chemin de terre", en: "The hero on a dirt path" } },
        ],
      },
    ],
  },
};
