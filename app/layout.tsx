import type { Metadata } from 'next';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { villaData } from '@/lib/content';
import { BookingProvider } from '@/components/BookingContext';
import { Nav } from '@/components/Nav';
import { StickyCtaButton } from '@/components/StickyCtaButton';
import { BookingModal } from '@/components/BookingModal';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-jost',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

// Voir next.config.js — indexation désactivée tant que le site est en chantier.
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title:
    'Villa Monte-Cristo – Location villa avec piscine en Corse | Talasani, Moriani-Plage',
  description:
    'Louez en direct la Villa Monte-Cristo à Talasani, Haute-Corse : piscine privée chauffée, jardin clos, 11 voyageurs, plage de Moriani à 500 m. Meilleur prix garanti, sans frais de service.',
  keywords: [
    'location villa Corse',
    'villa piscine Moriani-Plage',
    'location maison Talasani Corse',
    'villa Costa Verde Haute-Corse',
    'location villa proche plage Corse',
    'villa Corse réservation directe',
  ],
  authors: [{ name: 'Villa Monte-Cristo' }],
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Villa Monte-Cristo – Location de villa avec piscine en Corse',
    description:
      'Villa de plain-pied à Talasani, Haute-Corse : piscine privée chauffée, jardin clos, 4 chambres, plage à 500 m. Réservation directe, zéro commission.',
    url: siteUrl,
    siteName: 'Villa Monte-Cristo',
    images: [
      {
        url: villaData.images.og,
        width: 1200,
        height: 630,
        alt: 'Villa Monte-Cristo à Talasani avec piscine privée chauffée dans un jardin clos',
      },
    ],
    locale: 'fr_FR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Villa Monte-Cristo – Location en Corse',
    description:
      'Villa avec piscine à Talasani, Haute-Corse. Réservation directe, meilleur prix garanti.',
    images: [villaData.images.og],
  },
  robots: allowIndexing
    ? { index: true, follow: true }
    : {
        index: false,
        follow: false,
        nocache: true,
        googleBot: { index: false, follow: false },
      },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'LodgingBusiness',
  name: villaData.name,
  description:
    'Villa de plain-pied en location directe à Talasani, Haute-Corse (Costa Verde). Piscine privée chauffée, jardin clos de 10 ares, 4 chambres pour 11 voyageurs, plage de Moriani à 500 m.',
  url: siteUrl,
  telephone: villaData.phone,
  email: villaData.email,
  image: villaData.images.og,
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
  priceRange: '€€€',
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${jost.variable}`}>
      <head>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <BookingProvider>
          <Nav />
          {children}
          <StickyCtaButton />
          <BookingModal />
        </BookingProvider>
        <Analytics />
      </body>
    </html>
  );
}
