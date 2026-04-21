const storyData = {
    start: {
        title: "Comment te rends-tu à l'école ?",
        text: "Contexte: Tu es un élève du secondaire. Il y a une grosse tempête de neige, mais l'école est ouverte. Tu dois t'y rendre.",
        choices: [
            { letter: 'A', text: 'Tes parents te conduisent', next: 'choice_transport_a', points: 0 },
            { letter: 'B', text: 'À pied', next: 'choice_transport_bc', points: 1 },
            { letter: 'C', text: 'À vélo', next: 'choice_transport_bc', points: 1 },
            { letter: 'D', text: 'En transports en commun', next: 'choice_transport_d', points: 5 }
        ]
    },

    choice_transport_a: {
        text: "La voiture tombe en panne. Tu es coincé.",
        choices: [
            { letter: 'A', text: 'Essayer de réparer', next: 'end_bad', points: -5 },
            { letter: 'B', text: 'Appeler à l\'aide', next: 'end_bad', points: -5 },
            { letter: 'C', text: 'Attendre', next: 'end_bad', points: -5 },
            { letter: 'D', text: 'Marcher vers l\'école', next: 'arrive_latecold', points: 1 }
        ]
    },

    choice_transport_bc: {
        title: "Voyage Difficile",
        text: "Tu arrives en retard et tu as froid, mais tu es en sécurité. Tu enters enfin à l'école.",
        choices: [
            { letter: 'A', text: 'Continuer', next: 'at_school', points: 0 }
        ]
    },

    choice_transport_d: {
        title: "Arrivée sans problème",
        text: "Tu arrives sans problème grâce aux transports en commun. Bien joué!",
        choices: [
            { letter: 'A', text: 'Continuer', next: 'at_school', points: 0 }
        ]
    },

    arrive_latecold: {
        title: "Arrivée Difficile",
        text: "Tu arrives en retard et tu as froid, mais tu as réussi à te rendre.",
        choices: [
            { letter: 'A', text: 'Continuer', next: 'at_school', points: 0 }
        ]
    },

    // At school
        title: "À l'école...",
        text: "Les cours sont annulés. Tu es seul dans le bâtiment. Que fais-tu ?",
        choices: [
            { letter: 'A', text: 'Tu essaies de rentrer chez toi', next: 'frostbite_choice', points: 0 },
            { letter: 'B', text: 'Tu restes à l\'école', next: 'stay_at_school', points: 0 }
        ]
    },

    // Path A: Try to go home - Frostbite
        title: "Soins d'Urgence",
        text: "Tu souffres d'engelures (frostbite). Que choisis-tu pour te soigner ?",
        choices: [
            { letter: 'A', text: 'Une bougie et un briquet', next: 'end_bad', points: -5 },
            { letter: 'B', text: 'Une plante médicinale', next: 'end_good_frostbite', points: 5 },
            { letter: 'C', text: 'Des bottes', next: 'end_okay', points: 1 },
            { letter: 'D', text: 'Une veste', next: 'end_bad', points: -3 }
        ]
    },

    // Path B: Stay at school
        title: "Exploration de l'école",
        text: "Où vas-tu ?",
        choices: [
            { letter: 'A', text: 'La cafétéria', next: 'end_bad', points: -3 },
            { letter: 'B', text: 'La classe de M. Lesage', next: 'mr_lesage', points: 5 },
            { letter: 'C', text: 'Le gymnase', next: 'end_bad', points: -3 },
            { letter: 'D', text: 'La classe de Mme Nash', next: 'end_bad', points: -4 }
        ]
    },

    // M. Lesage path
    mr_lesage: {
        text: "M. Lesage est là ! Il t'aide et te donne un Hot Pocket à manger. Après avoir fini son travail, il te ramène chez toi en motoneige.",
        choices: [
            { letter: 'A', text: 'Accepter l\'aide', next: 'end_great', points: 20 }
        ]
    },

    // End States
    end_bad: {
        text: "Tu es coincé dehors. Tu dois recommencer...",
        choices: [],
        isEnd: true,
        endType: 'bad'
    },

    end_good_frostbite: {
        title: "Fin Heureuse",
        text: "La plante fonctionne et te soigne complètement! Tu rentres chez toi en sécurité.",
        choices: [],
        isEnd: true,
        endType: 'good'
    },

    end_okay: {
        title: "Fin Neutre",
        text: "Tu réussis à rentrer partiellement protégé. C'est pas terrible, mais tu as survécu.",
        choices: [],
        isEnd: true,
        endType: 'okay'
    },

    end_great: {
        title: "Fin Heureuse!",
        text: "Tu es sauvé! M. Lesage te ramène chez toi en motoneige. Excellent travail!",
        choices: [],
        isEnd: true,
        endType: 'great'
    }
};
