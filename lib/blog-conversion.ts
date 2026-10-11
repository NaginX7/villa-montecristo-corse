// Tunnel de conversion des articles de blog : pour chaque article (identifié
// par son slug), la liste des encarts à insérer en cours de lecture — un
// "Où dormir à proximité" vers une page commerciale, et/ou un rappel plus
// léger vers un autre article ou une page du site. `afterFraction` situe
// l'insertion dans l'article (0.4 = après ~40 % du contenu) ; elle est
// résolue par `ArticleTemplate` à la rupture de section la plus proche, pour
// ne jamais couper un développement en cours.
//
// Les slugs d'articles sont en dur ici par exception : contrairement au
// maillage automatique par mots-clés des pages commerciales, ce tunnel
// encode un choix éditorial délibéré (quelle page commerciale correspond le
// mieux à chaque article) qui ne peut pas se déduire du contenu seul.

export type ConversionInsert =
  | {
      kind: 'nearbyStay';
      afterFraction: number;
      description: string;
      href: string;
      linkLabel: string;
    }
  | {
      kind: 'cta';
      afterFraction: number;
      title: string;
      text: string;
      href: string;
      linkLabel: string;
    };

export const ARTICLE_CONVERSIONS: Record<string, ConversionInsert[]> = {
  'cascade-moriani-guide': [
    {
      kind: 'nearbyStay',
      afterFraction: 0.4,
      description:
        'La Villa Monte-Cristo vous accueille à Talasani, à cinq minutes de Moriani-Plage — d’où la cascade de Bucatoghju se rejoint en environ un quart d’heure.',
      href: '/location-villa-moriani-plage',
      linkLabel: 'Découvrir la villa près de la plage de Moriani',
    },
    {
      kind: 'cta',
      afterFraction: 0.72,
      title: 'Une seconde cascade à quelques kilomètres',
      text: 'La cascade de l’Ucelluline, reliée à Bucatoghju par un sentier de randonnée, mérite elle aussi le détour.',
      href: '/blog/cascade-ucelluline-guide',
      linkLabel: 'Lire le guide de la cascade de l’Ucelluline',
    },
  ],

  'cascade-ucelluline-guide': [
    {
      kind: 'nearbyStay',
      afterFraction: 0.4,
      description:
        'La Villa Monte-Cristo, à Talasani sur la Costa Verde, se trouve dans le même secteur que San-Nicolao et la cascade de l’Ucelluline, à quelques minutes de route.',
      href: '/location-villa-corse-piscine-chauffee',
      linkLabel: 'Voir la villa et sa piscine chauffée',
    },
    {
      kind: 'cta',
      afterFraction: 0.72,
      title: 'Préparer le reste du séjour',
      text: 'Cascades, plages et villages perchés : la Costa Verde et ses environs se découvrent aussi au-delà de la randonnée.',
      href: '/decouvrir-la-region',
      linkLabel: 'Découvrir la région',
    },
  ],

  'marmites-ghisonaccia-guide': [
    {
      kind: 'nearbyStay',
      afterFraction: 0.4,
      description:
        'La Villa Monte-Cristo vous accueille à Talasani, sur la côte orientale, plus au nord sur la même route qui descend vers Ghisonaccia et les gorges du Fiumorbo.',
      href: '/location-villa-corse-piscine-chauffee',
      linkLabel: 'Voir la villa et sa piscine chauffée',
    },
    {
      kind: 'cta',
      afterFraction: 0.6,
      title: 'Un autre visage de l’eau corse : Saint-Florent',
      text: 'À l’opposé du Fiumorbo, le golfe de Saint-Florent offre plages sauvages et désert des Agriates.',
      href: '/blog/visiter-saint-florent',
      linkLabel: 'Lire le guide de Saint-Florent',
    },
    {
      kind: 'cta',
      afterFraction: 0.85,
      title: 'Une baignade en famille ou entre amis',
      text: 'Pour prolonger la journée au bord de l’eau, la villa dispose de 4 chambres et d’un grand jardin clos.',
      href: '/villa-corse-grande-capacite',
      linkLabel: 'Découvrir la villa grande capacité',
    },
  ],

  'visiter-saint-florent': [
    {
      kind: 'nearbyStay',
      afterFraction: 0.4,
      description:
        'La Villa Monte-Cristo vous accueille à Talasani, à 1 h de route de Saint-Florent et du désert des Agriates.',
      href: '/villa-corse-grande-capacite',
      linkLabel: 'Découvrir la villa grande capacité',
    },
    {
      kind: 'cta',
      afterFraction: 0.72,
      title: 'Sur la route du retour',
      text: 'Les marmites du Fiumorbo, à l’autre bout de la côte orientale, offrent une autre baignade en pleine nature.',
      href: '/blog/marmites-ghisonaccia-guide',
      linkLabel: 'Lire le guide des marmites du Fiumorbo',
    },
  ],

  'visiter-porto-vecchio-ville-guide': [
    {
      kind: 'nearbyStay',
      afterFraction: 0.4,
      description:
        'La Villa Monte-Cristo vous accueille à Talasani, sur la côte orientale — une bonne base si votre séjour en Corse vous mène aussi jusqu’à Porto-Vecchio, plus au sud.',
      href: '/villa-corse-grande-capacite',
      linkLabel: 'Découvrir la villa grande capacité',
    },
    {
      kind: 'cta',
      afterFraction: 0.72,
      title: 'Et les plages, dans tout ça ?',
      text: 'Palombaggia, Santa Giulia, Rondinara : le tour des plus belles plages du secteur de Porto-Vecchio.',
      href: '/blog/plages-porto-vecchio-guide',
      linkLabel: 'Lire le guide des plages de Porto-Vecchio',
    },
  ],

  'plages-porto-vecchio-guide': [
    {
      kind: 'nearbyStay',
      afterFraction: 0.4,
      description:
        'La Villa Monte-Cristo vous accueille à Talasani, sur la côte orientale — une bonne base si votre séjour en Corse inclut aussi les plages du sud, du côté de Porto-Vecchio.',
      href: '/villa-corse-animaux-acceptes',
      linkLabel: 'Découvrir la villa avec animaux acceptés',
    },
    {
      kind: 'cta',
      afterFraction: 0.72,
      title: 'Préparer le reste du voyage',
      text: 'Cascades, marmites naturelles, citadelles : retrouvez tous nos guides pour organiser un séjour en Corse.',
      href: '/blog',
      linkLabel: 'Voir tous les articles du blog',
    },
  ],
};

export function getArticleConversions(slug: string): ConversionInsert[] {
  return ARTICLE_CONVERSIONS[slug] ?? [];
}

// Grappes thématiques du blog : quels articles sont les plus pertinents à
// suggérer en fin de lecture (bloc « Poursuivez la lecture »). Comme pour les
// encarts ci-dessus, c'est un choix éditorial — la proximité géographique ou
// thématique entre deux guides ne se déduit pas de mots-clés communs (une
// cascade et sa voisine à 500 m ne partagent pas forcément de vocabulaire) —
// donc elle est encodée ici plutôt que calculée. `listPublishedArticles` reste
// le filet de sécurité : un article qui n'a pas encore de frère déclaré, ou
// dont un frère est dépublié, retombe sur les articles les plus récents.
const ARTICLE_SIBLINGS: Record<string, string[]> = {
  'cascade-moriani-guide': ['cascade-ucelluline-guide'],
  'cascade-ucelluline-guide': ['cascade-moriani-guide'],
  'marmites-ghisonaccia-guide': ['visiter-saint-florent'],
  'visiter-saint-florent': ['marmites-ghisonaccia-guide'],
  'visiter-porto-vecchio-ville-guide': ['plages-porto-vecchio-guide'],
  'plages-porto-vecchio-guide': ['visiter-porto-vecchio-ville-guide'],
};

export function getArticleSiblings(slug: string): string[] {
  return ARTICLE_SIBLINGS[slug] ?? [];
}
