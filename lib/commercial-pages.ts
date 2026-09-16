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
// encore ici produirait un lien mort. Les 3 pages restantes (bord de mer,
// grande capacité, animaux acceptés) rejoindront cette liste une fois créées.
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
];
