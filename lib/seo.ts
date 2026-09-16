// Petits générateurs de données structurées, partagés par les pages qui en
// ont besoin — évite de recopier le même JSON-LD à chaque nouvelle page.

export type FaqEntry = { q: string; a: string };

/** FAQPage : le texte doit être rigoureusement identique à ce qui est
 *  affiché (via `FaqAccordion`) — Google rapproche les deux. */
export function faqJsonLd(items: FaqEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

/** Accommodation + Offer : données structurées d'une page commerciale. On
 *  utilise `Accommodation` (et non `Product`, réservé par Google aux biens de
 *  retail) et on la relie à la fiche `LodgingBusiness` du site via `isPartOf`. */
export function accommodationJsonLd({
  siteUrl,
  path,
  name,
  description,
  images,
  amenities,
  occupancy,
  priceFrom,
}: {
  siteUrl: string;
  path: string;
  name: string;
  description: string;
  images: string[];
  amenities: string[];
  occupancy: number;
  priceFrom: number;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Accommodation',
    name,
    description,
    url: `${siteUrl}${path}`,
    image: images.map((src) => `${siteUrl}${src}`),
    isPartOf: { '@type': 'LodgingBusiness', name: 'Villa Monte-Cristo', url: siteUrl },
    occupancy: { '@type': 'QuantitativeValue', maxValue: occupancy, unitText: 'Person' },
    amenityFeature: amenities.map((n) => ({
      '@type': 'LocationFeatureSpecification',
      name: n,
      value: true,
    })),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: priceFrom,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: priceFrom,
        priceCurrency: 'EUR',
        unitText: 'NIGHT',
      },
      url: `${siteUrl}${path}`,
      availability: 'https://schema.org/InStock',
    },
  };
}

export function breadcrumbJsonLd(
  siteUrl: string,
  trail: { name: string; path: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: `${siteUrl}${t.path}`,
    })),
  };
}
