// Données de contenu de la villa, extraites de l'annonce Airbnb réelle
// (room 624299934351224573) — Talasani, Haute-Corse.
//
// ⚠️ À COMPLÉTER avant mise en ligne : prix par saison (lib/pricing.ts),
//    téléphone et email de contact ci-dessous, et configuration de la 4e chambre.

export type Distance = {
  name: string;
  distance: string;
  type: string;
};

export type Amenity = {
  icon: AmenityIcon;
  name: string;
  desc: string;
};

export type AmenityIcon =
  | 'pool'
  | 'bed'
  | 'kitchen'
  | 'wifi'
  | 'car'
  | 'snow'
  | 'towel'
  | 'concierge';

export type Review = {
  text: string;
  author: string;
  origin: string;
  initials: string;
};

export type VillaImage = {
  src: string;
  alt: string;
};

export type Host = {
  name: string;
  role: string;
  image: VillaImage;
  text: string;
};

export const villaData = {
  name: 'Villa Monte-Cristo',
  shortName: 'Monte-Cristo',
  tagline: 'Villa avec piscine privée chauffée, à 500 m de la mer',
  location: 'Talasani, Haute-Corse',
  city: 'Talasani',
  area: 'Costa Verde',
  region: 'Haute-Corse',
  country: 'France',
  postalCode: '20230',
  maxGuests: 11,
  bedrooms: 4,
  beds: 7,
  bathrooms: 2,
  surface: 140, // m² habitables, de plain-pied
  landSurface: 1000, // m² de terrain clos (10 ares)
  // Les tarifs vivent dans lib/pricing.ts (PRICE_FROM en dérive automatiquement).
  rating: 4.82,
  reviewCount: 33,
  phone: '+33 6 37 11 05 90',
  phoneHref: '+33637110590',
  email: 'resa@villa-montecristo-corse.fr',
  hostName: 'Christophe',
  coHostName: 'Laurence',
  // Position exacte, relevée sur la fiche Google Business de la villa
  // (marqueur du lieu, et non centrage de la carte). Alimente à la fois
  // l'iframe de la section Localisation et le geo du Schema.org.
  coordinates: { lat: 42.4137315, lng: 9.5319918 },
  // Identifiant de la fiche Google Business (CID, converti en décimal depuis
  // le 0x8b0eed2caf098db6 de l'URL Maps). On l'utilise plutôt qu'une recherche
  // par nom : une autre « Villa Montecristo » existe à Corfou, et le CID
  // désigne sans ambiguïté la bonne fiche.
  googleCid: '10020206997116915126',
  googleMapsUrl: 'https://maps.google.com/?cid=10020206997116915126',

  distances: [
    {
      name: 'Plage de Moriani',
      distance: '500 m · à pied',
      type: 'Accès direct par le chemin du hameau',
    },
    {
      name: 'Moriani-Plage',
      distance: '5 min en voiture',
      type: 'Restaurants, bars, commerces, marché',
    },
    {
      name: 'Aéroport de Bastia-Poretta',
      distance: '25 min en voiture',
      type: 'Vols depuis toute l’Europe',
    },
    {
      name: 'Bastia & port des ferries',
      distance: '40 min en voiture',
      type: 'Liaisons continent, vieux port, citadelle',
    },
    {
      name: 'Saint-Florent & Cap Corse',
      distance: '1 h en voiture',
      type: '« Le Saint-Tropez corse », désert des Agriates',
    },
  ] satisfies Distance[],

  amenities: [
    {
      icon: 'pool',
      name: 'Piscine privée chauffée',
      desc: 'Chauffée de mai à septembre (possibilité de chauffe en dehors de ces périodes avec supplément), terrasse et transats, dans un jardin entièrement clos.',
    },
    {
      icon: 'bed',
      name: '4 chambres · 11 couchages',
      desc: 'Lits doubles, chambre enfants avec lits superposés. Idéale familles et groupes.',
    },
    {
      icon: 'kitchen',
      name: 'Cuisine équipée & barbecue',
      desc: 'Plaque induction, four, micro-ondes, deux réfrigérateurs dont un avec congélation, lave-vaisselle, machine expresso. Pergola, table d’été et barbecue en terrasse.',
    },
    {
      icon: 'wifi',
      name: 'WiFi fibre 418 Mbit/s & TV',
      desc: 'Très haut débit (visio, streaming 4K). TV 49" avec Amazon Prime Video.',
    },
    {
      icon: 'car',
      name: 'Parking & borne électrique',
      desc: 'Stationnement gratuit sur place, propriété clôturée, borne de recharge VE (en option).',
    },
    {
      icon: 'snow',
      name: 'Climatisation',
      desc: 'Climatisation pour des journées et des nuits au frais en plein été.',
    },
    {
      icon: 'towel',
      name: 'Plain-pied & familles',
      desc: 'Maison de plain-pied, linge de lit fourni, linge de toilette en option, équipement bébé complet (lit pliant, chaise haute, baignoire, poussette canne, table à langer).',
    },
    {
      icon: 'concierge',
      name: 'Accueil sur place',
      desc: 'Accueil personnalisé, animaux bienvenus, conseils sur la région. Réponse sous quelques heures.',
    },
  ] satisfies Amenity[],

  hosts: [
    {
      name: 'Christophe & Cindy',
      role: 'Vos hôtes',
      image: {
        src: '/images/hotes-christophe-cindy.jpg',
        alt: 'Christophe et Cindy, propriétaires de la Villa Monte-Cristo en Corse',
      },
      text: 'Propriétaires de la villa, ils la louent en direct et répondent personnellement à chaque demande. Quatre années d’accueil, 31 séjours notés 4,81 sur 5 et un taux de réponse de 100 %, généralement en quelques heures.',
    },
    {
      name: 'Laurence',
      role: 'Conciergerie & accueil sur place',
      image: {
        src: '/images/conciergerie-laurence.jpg',
        alt: 'Laurence, conciergerie et accueil des voyageurs à la Villa Monte-Cristo',
      },
      text: 'Elle vous accueille sur place, vous remet les clés et reste joignable pendant tout le séjour. Les voyageurs saluent régulièrement sa réactivité, sa souplesse et ses conseils sur la région.',
    },
  ] satisfies Host[],

  // Avis 5★ AUTHENTIQUES, relevés sur l'annonce Airbnb le 20/07/2026.
  // Ce sont des extraits fidèles : les coupes se font en fin de phrase, sans
  // rien reformuler. N'ajouter ici que des avis réellement publiés — un faux
  // avis est une pratique commerciale trompeuse (sanction DGCCRF).
  reviews: [
    {
      text: 'Un séjour parfait ! La maison est moderne, spacieuse et d’une propreté impeccable. Un véritable lieu adapté aux familles : entre la piscine magnifique, la place de jeux et les nombreux accessoires pour enfants, tout est pensé pour faciliter la vie. Nous recommandons les yeux fermés !',
      author: 'Mirlinda',
      origin: 'Juillet 2026',
      initials: 'M',
    },
    {
      text: 'Nous, 3 adultes, 1 petit enfant et notre chien, nous nous sommes sentis parfaitement à l’aise dans cette belle maison. Le check-in et la communication ont très bien fonctionné. Nous recommandons vivement cette maison et nous la réserverions à nouveau.',
      author: 'Severin',
      origin: 'Berne, Suisse · Juin 2026',
      initials: 'S',
    },
    {
      text: 'Excellent encadrement sur place. Équipement au top dans la maison ainsi que dans la cuisine. Il ne manquait rien. Carton plein et fortement recommandé.',
      author: 'Oliver',
      origin: 'Juin 2026',
      initials: 'O',
    },
    {
      text: 'Très bon séjour en famille. La maison était très propre, spacieuse, agréable, calme et confortable. Le jardin et la terrasse super, la piscine chauffée comme convenu, et une plage accessible à pied.',
      author: 'Aurélie',
      origin: 'Novembre 2025',
      initials: 'A',
    },
    {
      text: 'Magnifique maison, dans un quartier très tranquille. Accueillante, moderne, très bien équipée et soignée — on se sent comme chez soi. La terrasse est super agréable et la piscine extraordinaire. À recommander sans hésitation.',
      author: 'Caroline',
      origin: 'Nendaz, Suisse · Juin 2025',
      initials: 'C',
    },
    {
      text: 'Une très belle et grande villa avec une magnifique piscine, entourée de beaux arbres. Cadre formidable pour un séjour en toute tranquillité, proche de tout. Laurence nous a très bien accueillis. Nous espérons revenir !',
      author: 'Françoise',
      origin: 'Château-d’Oex, Suisse · Juillet 2025',
      initials: 'F',
    },
    {
      text: 'Superbe séjour, logement conforme à la description. Idéal pour un séjour en famille, très grande pièce à vivre avec tout le confort nécessaire. Merci à Laurence pour ses bons conseils.',
      author: 'Dominique',
      origin: 'Mai 2025',
      initials: 'D',
    },
    {
      text: 'Venus en famille à 10, la maison était très agréable, propre et bien aménagée. La piscine chauffée était utilisable en cette fin avril, la terrasse très chouette et la cuisine bien équipée.',
      author: 'Clémence',
      origin: 'Mai 2025',
      initials: 'C',
    },
    {
      text: 'Nous avons passé une super semaine ! Tout y était pour passer une semaine de rêve : une maison adaptée pour notre famille nombreuse, la piscine chauffée, la plage à deux pas, les montagnes à proximité !',
      author: 'Anne Lise',
      origin: 'Avril 2025',
      initials: 'AL',
    },
    {
      text: 'Super vacances dans une grande maison avec piscine et tout ce que vous pourriez souhaiter. Généreusement équipée, il ne manque rien. Beaucoup d’espace, logement décoré avec beaucoup de goût.',
      author: 'Madlen',
      origin: 'Menziken, Suisse · Octobre 2024',
      initials: 'M',
    },
    {
      text: 'Nous étions deux familles et avons passé un agréable séjour à la Villa Montecristo. Christophe et Laurence réagissent très rapidement aux messages et sont facilement accessibles.',
      author: 'Theresa',
      origin: 'Août 2024',
      initials: 'T',
    },
    {
      text: 'Nous avons passé de très belles vacances en famille dans la maison de Christophe à Talasani. La maison est très confortable et spacieuse. Nous avons apprécié la grande table dans la salle à manger et sur la terrasse.',
      author: 'Maria Beata',
      origin: 'Octobre 2023',
      initials: 'MB',
    },
  ] satisfies Review[],

  images: {
    // Monogramme MC. Le relief corse qui traverse les lettres est une découpe
    // transparente : le logo fonctionne donc sur fond clair comme sur fond sombre.
    logo: {
      src: '/images/logo-monte-cristo.png',
      alt: 'Logo Villa Monte-Cristo',
    },
    // Hero : [photo principale, photo haut, photo bas (aussi utilisée en overlay)]
    hero: [
      {
        src: '/images/piscine-villa-exterieur.jpg',
        alt: 'Villa Monte-Cristo à Talasani avec piscine privée chauffée et transats dans un jardin clos',
      },
      {
        src: '/images/salon-cheminee.jpg',
        alt: 'Salon de la villa avec cheminée en pierre, canapés et accès terrasse',
      },
      {
        src: '/images/terrasse-pergola-repas.jpg',
        alt: 'Terrasse couverte sous pergola avec table pour 10 et barbecue',
      },
    ] satisfies VillaImage[],
    about: {
      main: {
        src: '/images/salle-a-manger-jardin.jpg',
        alt: 'Grande salle à manger lumineuse ouverte sur le jardin et la piscine',
      },
      inset: {
        src: '/images/piscine-transats-jardin.jpg',
        alt: 'Piscine privée et transats au calme dans le jardin paysager de la villa',
      },
    },
    // Galerie : les 5 premières en grille asymétrique, le reste en mosaïque. Tout est cliquable.
    gallery: [
      {
        src: '/images/salon-sejour-lumineux.jpg',
        alt: 'Séjour ouvert et lumineux de la villa avec canapés et cheminée',
      },
      {
        src: '/images/cuisine-equipee.jpg',
        alt: 'Cuisine entièrement équipée : plaque induction, four inox, lave-vaisselle',
      },
      {
        src: '/images/chambre-enfants-lits-superposes.jpg',
        alt: 'Chambre enfants avec deux lits superposés et coin lecture',
      },
      {
        src: '/images/terrasse-pergola-repas.jpg',
        alt: 'Espace repas extérieur sous pergola avec barbecue, ouvert sur le jardin',
      },
      {
        src: '/images/piscine-villa-exterieur.jpg',
        alt: 'Piscine privée chauffée devant la façade de la Villa Monte-Cristo',
      },
      {
        src: '/images/piscine-transats-jardin.jpg',
        alt: 'Bains de soleil au bord de la piscine entourée de haies et d’arbres',
      },
      {
        src: '/images/piscine-nuit-bougies.jpg',
        alt: 'Piscine privée chauffée illuminée aux bougies à la tombée de la nuit sous un ciel étoilé, à la Villa Monte-Cristo',
      },
      {
        src: '/images/salon-cheminee.jpg',
        alt: 'Coin salon avec cheminée à bois, TV et grandes baies vers la terrasse',
      },
      {
        src: '/images/salle-a-manger-jardin.jpg',
        alt: 'Salle à manger conviviale aux murs vert d’eau, accès direct au jardin',
      },
      {
        src: '/images/chambre-double-terracotta.jpg',
        alt: 'Chambre double aux murs terracotta avec vue sur la verdure',
      },
      {
        src: '/images/chambre-double-bleue.jpg',
        alt: 'Chambre double aux tons bleus, lit confortable et grande fenêtre',
      },
      {
        src: '/images/chambre-double-vert-sauge.jpg',
        alt: 'Chambre double vert sauge, lumineuse et apaisante',
      },
      {
        src: '/images/salle-de-bain-carreaux-ciment.jpg',
        alt: 'Salle de bain avec douche à l’italienne et carreaux de ciment',
      },
      {
        src: '/images/salle-de-bain-moderne.jpg',
        alt: 'Seconde salle de bain moderne aux tons gris avec grande douche',
      },
      {
        src: '/images/jardin-aire-de-jeux.jpg',
        alt: 'Jardin clos avec aire de jeux pour enfants le long de la villa de plain-pied',
      },
    ] satisfies VillaImage[],
    og: '/images/piscine-villa-exterieur.jpg',
  },
} as const;

export type VillaData = typeof villaData;
