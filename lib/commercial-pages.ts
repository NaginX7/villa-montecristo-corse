// Les 4 pages commerciales : chacune cible une intention de recherche
// distincte. Centralisées ici pour nourrir le menu « Séjours » du header, la
// colonne du footer, la section « Nos séjours » de l'accueil, et le maillage
// croisé entre ces pages elles-mêmes.

export type CommercialPage = {
  path: string;
  /** Libellé court, pour le menu et le footer. */
  navLabel: string;
  /** Titre de carte, pour l'accueil et le maillage croisé. */
  title: string;
  /** Accroche d'une ligne. */
  pitch: string;
  image: { src: string; alt: string };
};

// Liste volontairement limitée aux pages réellement publiées : elle nourrit
// le menu, le footer et le maillage croisé, donc un chemin qui n'existe pas
// encore ici produirait un lien mort.
export const COMMERCIAL_PAGES: CommercialPage[] = [
  {
    path: '/location-villa-corse-piscine-chauffee',
    navLabel: 'Piscine chauffée',
    title: 'Villa avec piscine chauffée',
    pitch: 'Une piscine privée chauffée de mai à septembre, dans un jardin clos.',
    image: {
      src: '/images/piscine-villa-exterieur.jpg',
      alt: 'Piscine privée chauffée de la Villa Monte-Cristo en Corse',
    },
  },
  {
    path: '/location-villa-moriani-plage',
    navLabel: 'Bord de mer à Moriani',
    title: 'À deux pas de la plage de Moriani',
    pitch: 'La plage de Moriani à 500 m à pied, sur la Costa Verde.',
    image: {
      src: '/images/jardin-aire-de-jeux.jpg',
      alt: 'Jardin de la villa proche de la plage de Moriani, Costa Verde',
    },
  },
  {
    path: '/villa-corse-grande-capacite',
    navLabel: 'Grande capacité (11 pers.)',
    title: 'Villa pour 10 à 11 personnes',
    pitch: '4 chambres de plain-pied, pensées pour plusieurs familles ou un grand groupe.',
    image: {
      src: '/images/salle-a-manger-jardin.jpg',
      alt: 'Grande table à manger de la villa, idéale pour un séjour en groupe',
    },
  },
  {
    path: '/villa-corse-animaux-acceptes',
    navLabel: 'Animaux acceptés',
    title: 'Séjour avec votre chien',
    pitch: 'Jardin clos de 10 ares et accueil sur place, pour partir sereinement avec un animal.',
    image: {
      src: '/images/piscine-transats-jardin.jpg',
      alt: 'Jardin clos de la Villa Monte-Cristo, adapté à un séjour avec un chien',
    },
  },
];
