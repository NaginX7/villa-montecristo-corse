import { villaData } from '@/lib/content';
import { PRICE_FROM } from '@/lib/pricing';
import { BookingProvider } from '@/components/BookingContext';
import { Nav } from '@/components/Nav';
import { BookingModal } from '@/components/BookingModal';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

// Données structurées : uniquement sur le site public, jamais dans le backoffice.
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LodgingBusiness',
  name: villaData.name,
  // Graphies alternatives recherchées par les voyageurs (sans tiret, avec
  // espace, ou avec la faute « Christo ») : lève l'ambiguïté d'entité pour
  // Google sans dupliquer le nom officiel affiché sur le site.
  alternateName: ['Villa Montecristo', 'Villa Monte Cristo', 'Villa Monte Christo'],
  description:
    'Villa de plain-pied en location directe à Talasani, Haute-Corse (Costa Verde). Piscine privée chauffée, jardin clos de 10 ares, 4 chambres pour 11 voyageurs, plage de Moriani à 500 m.',
  url: siteUrl,
  telephone: villaData.phone,
  email: villaData.email,
  // URLs absolues : Google ignore les images de schéma en chemin relatif.
  image: [
    villaData.images.og,
    villaData.images.hero[1].src,
    villaData.images.hero[2].src,
  ].map((src) => `${siteUrl}${src}`),
  // Profil faisant autorité pour la même entité — lève l'ambiguïté avec la
  // « Villa Montecristo » de Corfou et rattache la fiche Google Business.
  sameAs: [villaData.googleMapsUrl],
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Talasani',
    addressRegion: 'Haute-Corse',
    postalCode: villaData.postalCode,
    addressCountry: 'FR',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: villaData.coordinates.lat,
    longitude: villaData.coordinates.lng,
  },
  priceRange: `À partir de ${PRICE_FROM} € / nuit`,
  numberOfRooms: villaData.bedrooms,
  occupancy: {
    '@type': 'QuantitativeValue',
    maxValue: villaData.maxGuests,
    unitText: 'Person',
  },
  amenityFeature: [
    'Piscine privée chauffée',
    'Jardin clos',
    'Climatisation',
    'WiFi fibre',
    'Parking gratuit',
    'Barbecue / cuisine d’été',
    'Accès plage à pied',
    'Animaux acceptés',
  ].map((name) => ({
    '@type': 'LocationFeatureSpecification',
    name,
    value: true,
  })),
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: villaData.rating.toString(),
    reviewCount: villaData.reviewCount.toString(),
  },
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <BookingProvider>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav />
      {children}
      {/* Le bouton flottant « Réserver » n'est monté que sur la page d'accueil
          (voir app/(site)/page.tsx). Sur un article, l'encart sticky joue déjà
          ce rôle : deux appels à l'action superposés feraient doublon. */}
      <BookingModal />
    </BookingProvider>
  );
}
