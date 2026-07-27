// FAQ de la page d'accueil.
//
// Source unique pour l'affichage ET les données structurées : Google exige que
// le texte du schéma FAQPage corresponde à ce qui est visible sur la page.

export type HomeFaqItem = {
  q: string;
  a: string;
  /** L'unique réponse contenant un lien vers le blog (le mot « notre blog »). */
  blogLink?: boolean;
};

export const HOME_FAQ: HomeFaqItem[] = [
  {
    q: 'Où se situe exactement la Villa Monte-Cristo ?',
    a: 'La villa se trouve à Talasani, en Haute-Corse, au cœur de la Costa Verde, sur la côte est de l’île. Elle est nichée au bout d’une impasse dans un hameau calme. La plage de Moriani est à 500 mètres, accessible à pied par le chemin du hameau, et Moriani-Plage (commerces, restaurants, marché) est à 5 minutes en voiture. L’aéroport de Bastia-Poretta est à environ 25 minutes.',
  },
  {
    q: 'La piscine est-elle vraiment chauffée ?',
    a: 'Oui. La piscine privée est chauffée de mai à septembre et se trouve dans un jardin entièrement clos de 10 ares, avec terrasse et transats. Plusieurs voyageurs l’ont utilisée dès la fin avril lors de séjours en début de saison.',
  },
  {
    q: 'Combien de personnes la villa peut-elle accueillir ?',
    a: 'La villa accueille jusqu’à 11 voyageurs dans 4 chambres, sur 140 m² de plain-pied. Elle dispose de lits doubles et d’une chambre enfants avec lits superposés, ce qui la rend idéale pour les familles comme pour les groupes d’amis. Un équipement bébé complet (lit, chaise haute, baignoire) est fourni sur demande.',
  },
  {
    q: 'Les animaux de compagnie sont-ils acceptés ?',
    a: 'Oui, les animaux sont les bienvenus à la Villa Monte-Cristo. Le jardin étant entièrement clos, la villa se prête bien aux séjours avec un chien. Merci simplement de nous le signaler au moment de la réservation.',
  },
  {
    q: 'Pourquoi réserver en direct plutôt que sur Airbnb ou Booking ?',
    a: 'En réservant en direct, vous ne payez aucune commission de plateforme ni frais de service : vous économisez jusqu’à 20 % par rapport aux plateformes, à séjour identique. Vous échangez aussi directement avec les propriétaires, sans intermédiaire ni réponse automatique, et bénéficiez d’avantages réservés à nos hôtes en direct (priorité sur les meilleures semaines, flexibilité horaire, petites attentions).',
  },
  {
    q: 'Quelle est la période d’ouverture ?',
    a: 'La villa se loue de mai à novembre. Les mois de mai, juin, septembre et octobre offrent un très bon compromis : météo agréable, piscine chauffée, sites naturels et villages plus calmes, et des tarifs souvent plus doux qu’en plein été. Pour juillet et août, nous vous conseillons de réserver le plus tôt possible, ces semaines partant rapidement.',
  },
  {
    q: 'Comment se passe l’arrivée et la remise des clés ?',
    a: 'Vous êtes accueilli sur place par Laurence, qui vous remet les clés, vous présente la maison et reste joignable pendant toute la durée de votre séjour. Pas de boîte à clés ni de standard : un accueil par une personne qui connaît la villa et la région, et de bons conseils pour votre séjour.',
  },
  {
    q: 'La villa est-elle adaptée aux familles avec enfants ?',
    a: 'Tout à fait. Maison de plain-pied (pas d’escalier), jardin clos, aire de jeux, chambre enfants avec lits superposés, équipement bébé complet et piscine dans un espace clôturé : la villa est pensée pour les familles. Nos voyageurs soulignent régulièrement à quel point tout est prévu pour faciliter la vie avec des enfants.',
  },
  {
    q: 'Y a-t-il le WiFi, la climatisation et un parking ?',
    a: 'Oui aux trois. La villa dispose du WiFi fibre très haut débit (418 Mbit/s, idéal pour la visio ou le streaming 4K), de la climatisation, et d’un parking gratuit sur la propriété clôturée. Une borne de recharge pour véhicule électrique est disponible en option.',
  },
  {
    q: 'Que peut-on visiter autour de la villa ?',
    a: 'La villa est idéalement placée sur l’axe nord-sud de l’île. À proximité immédiate : la plage de Moriani (la plus longue de Corse), les cascades de l’Ucelluline et de Bucatoghju, les villages perchés de la Costa Verde et la Castagniccia. Un peu plus loin : Bastia et le Cap Corse (40 min), Saint-Florent et le désert des Agriates (1 h). Retrouvez nos guides détaillés sur notre blog.',
    blogLink: true,
  },
];

/** Données structurées FAQPage, générées depuis la même source que l'affichage. */
export function homeFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQ.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
