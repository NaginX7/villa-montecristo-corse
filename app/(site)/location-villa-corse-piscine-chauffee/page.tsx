import type { Metadata } from 'next';
import Image from 'next/image';
import { villaData } from '@/lib/content';
import { getPricingConfig } from '@/lib/db/settings';
import { listPublishedArticles } from '@/lib/db/articles';
import { priceFrom } from '@/lib/pricing';
import { pickRelatedArticles } from '@/lib/blog';
import { faqJsonLd, breadcrumbJsonLd, accommodationJsonLd } from '@/lib/seo';
import { AmenityGrid } from '@/components/AmenityGrid';
import { PhotoGrid } from '@/components/PhotoGrid';
import { FaqAccordion } from '@/components/blog/FaqAccordion';
import { BookingAside } from '@/components/blog/BookingAside';
import { RelatedOffers } from '@/components/commercial/RelatedOffers';
import { RelatedArticles } from '@/components/commercial/RelatedArticles';
import { Footer } from '@/components/Footer';

const PATH = '/location-villa-corse-piscine-chauffee';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

export const metadata: Metadata = {
  title: 'Villa avec piscine chauffée en Corse – Villa Monte-Cristo',
  description:
    'Villa Monte-Cristo, Talasani (Haute-Corse) : piscine privée chauffée de mai à septembre, jardin clos, plage à 500 m. Réservation directe, sans commission.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Villa avec piscine chauffée en Corse',
    description:
      'Piscine privée chauffée de mai à septembre, jardin clos de 10 ares, plage à 500 m à pied. Réservation directe, sans commission.',
    url: `${siteUrl}${PATH}`,
    type: 'website',
    images: [
      {
        url: villaData.images.hero[0].src,
        width: 1200,
        height: 630,
        alt: 'Piscine privée chauffée de la Villa Monte-Cristo en Corse',
      },
    ],
  },
};

// Tarifs lus en base à la demande, comme le reste du site.
export const dynamic = 'force-dynamic';

const AMENITIES = villaData.amenities.filter((a) =>
  ['Piscine privée chauffée', 'Cuisine équipée & barbecue', 'Climatisation', 'Parking & borne électrique'].includes(
    a.name
  )
);

const GALLERY = [
  villaData.images.gallery.find((p) => p.src === '/images/piscine-villa-exterieur.jpg')!,
  villaData.images.gallery.find((p) => p.src === '/images/piscine-transats-jardin.jpg')!,
  {
    src: '/images/piscine-nuit-bougies.jpg',
    alt: 'Piscine chauffée illuminée aux bougies le soir, Villa Monte-Cristo en Corse',
  },
  {
    src: '/images/terrasse-pergola-repas.jpg',
    alt: 'Terrasse et coin repas ombragé au bord de la piscine chauffée',
  },
  villaData.images.gallery.find((p) => p.src === '/images/jardin-aire-de-jeux.jpg')!,
  {
    src: '/images/salon-sejour-lumineux.jpg',
    alt: 'Séjour ouvert sur le jardin et la piscine chauffée de la villa',
  },
  {
    src: '/images/salle-a-manger-jardin.jpg',
    alt: 'Salle à manger avec vue sur la piscine chauffée et le jardin clos',
  },
  {
    src: '/images/salon-cheminee.jpg',
    alt: 'Salon avec cheminée pour les soirées fraîches, en complément de la piscine chauffée',
  },
];

const FAQ = [
  {
    q: 'La piscine est-elle vraiment chauffée toute la saison ?',
    a: 'Oui : la piscine privée de la Villa Monte-Cristo est chauffée de mai à septembre. C’est ce qui permet de se baigner confortablement en début et fin de saison, quand la mer en Corse est encore ou déjà fraîche.',
  },
  {
    q: 'Peut-on se baigner dès le mois de mai ou en septembre-octobre ?',
    a: 'Oui, c’est l’intérêt d’une piscine chauffée : plusieurs voyageurs l’ont utilisée dès la fin avril et jusqu’en octobre. C’est aussi la période où les tarifs sont les plus doux, avec des sites naturels moins fréquentés.',
  },
  {
    q: 'Le jardin autour de la piscine est-il sécurisé pour les enfants ?',
    a: 'Le jardin de 10 ares est entièrement clos, ce qui rassure pour la surveillance des enfants aux abords de la piscine. La villa dispose par ailleurs d’une aire de jeux et d’un équipement bébé complet (lit, chaise haute, baignoire).',
  },
  {
    q: 'Y a-t-il un espace repas ou une terrasse près de la piscine ?',
    a: 'Oui, une terrasse couverte avec pergola et des transats bordent directement la piscine, avec un coin repas extérieur et un barbecue à disposition.',
  },
  {
    q: 'La piscine est-elle privée ou partagée avec d’autres locataires ?',
    a: 'La piscine est entièrement privée : elle est réservée aux seuls voyageurs de la Villa Monte-Cristo pendant toute la durée du séjour.',
  },
  {
    q: 'Peut-on profiter de la piscine le soir ?',
    a: 'Tout à fait, le jardin clos et éclairé se prête très bien aux soirées au bord de l’eau, à la belle saison comme lors des soirées plus fraîches de mai ou septembre.',
  },
];

export default async function PiscineChaufeePage() {
  const [pricing, articles] = await Promise.all([
    getPricingConfig(),
    listPublishedArticles(),
  ]);
  const related = pickRelatedArticles(
    articles,
    ['piscine', 'baignade', 'cascade', 'plage'],
    3
  );

  const jsonLd = accommodationJsonLd({
    siteUrl,
    path: PATH,
    name: 'Villa Monte-Cristo — Piscine privée chauffée',
    description: metadata.description as string,
    images: [villaData.images.hero[0].src, '/images/piscine-nuit-bougies.jpg'],
    amenities: AMENITIES.map((a) => a.name),
    occupancy: villaData.maxGuests,
    priceFrom: priceFrom(pricing),
  });

  const breadcrumb = breadcrumbJsonLd(siteUrl, [
    { name: 'Accueil', path: '/' },
    { name: 'Villa avec piscine chauffée', path: PATH },
  ]);

  const faq = faqJsonLd(FAQ);

  return (
    <main>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }}
      />

      {/* Hero */}
      <section className="relative isolate flex min-h-[60vh] items-end overflow-hidden bg-maquis">
        <Image
          src={villaData.images.hero[0].src}
          alt=""
          aria-hidden
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/45 to-ink/30"
          aria-hidden
        />
        <div className="relative mx-auto w-full max-w-container px-5 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48">
          <p className="eyebrow text-gold">Villa Monte-Cristo · Talasani, Haute-Corse</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight text-cream sm:text-5xl lg:text-6xl">
            Villa en Corse avec <em className="italic text-gold">piscine privée chauffée</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/85">
            Une piscine chauffée de mai à septembre, au cœur d’un jardin clos de 10 ares
            — pour en profiter bien au-delà des seules semaines de plein été.
          </p>
        </div>
      </section>

      <div className="bg-cream pb-24 pt-16 sm:pt-20">
        <div className="mx-auto grid max-w-container grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div className="min-w-0">
            <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Une piscine chauffée, pas une piscine ordinaire
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              En Corse, la mer reste fraîche jusque tard au printemps et se rafraîchit
              vite en septembre. La piscine de la Villa Monte-Cristo, elle, est chauffée
              de mai à septembre : c’est cette différence qui change tout un séjour hors
              plein été. Elle permet de se baigner dès l’arrivée, sans attendre que le
              soleil ait fait son œuvre sur l’eau de mer, et de prolonger les baignades
              jusqu’aux derniers jours de vacances de septembre.
            </p>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              Plusieurs voyageurs en ont profité dès la fin avril lors de séjours en
              intersaison — la piscine chauffée devient alors l’un des arguments qui
              fait la différence entre un séjour où l’on regarde l’eau et un séjour où
              l’on s’y baigne vraiment, matin et soir.
            </p>

            <h2 className="mt-14 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Le jardin, prolongement naturel de la piscine
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La piscine se trouve dans un jardin entièrement clos de 10 ares, avec une
              terrasse couverte sous pergola, des transats et un coin repas extérieur
              équipé d’un barbecue. C’est un espace pensé pour vivre dehors : petit
              déjeuner en terrasse, sieste au bord de l’eau, repas du soir dehors tant
              que la météo le permet. Le jardin étant clos, les enfants peuvent y jouer
              librement près de la piscine, sous la surveillance des adultes.
            </p>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              Le soir, le jardin éclairé et la piscine illuminée aux bougies offrent un
              cadre différent, plus intime — l’un des moments que nos voyageurs
              mentionnent le plus souvent dans leurs avis.
            </p>

            <h2 className="mt-14 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Et le reste de la maison, pour les jours plus frais
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              Une piscine chauffée n’empêche pas d’avoir, certains jours de mai ou
              d’octobre, besoin d’un intérieur confortable : la villa dispose de la
              climatisation pour les journées chaudes et d’une cheminée pour les soirées
              plus fraîches. La cuisine équipée et le barbecue permettent de cuisiner
              aussi bien dedans que dehors, et le parking gratuit sur la propriété
              clôturée facilite l’arrivée avec armes et bagages.
            </p>

            <div className="mt-14">
              <p className="eyebrow text-terracotta">Équipements</p>
              <div className="mt-6">
                <AmenityGrid items={AMENITIES} />
              </div>
            </div>

            <div className="mt-14">
              <p className="eyebrow text-terracotta">Galerie</p>
              <h2 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">
                La piscine et le jardin, en images
              </h2>
              <div className="mt-6">
                <PhotoGrid photos={GALLERY} />
              </div>
            </div>

            <section className="mt-14 scroll-mt-28">
              <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">
                Questions fréquentes sur la piscine chauffée
              </h2>
              <FaqAccordion items={FAQ} />
            </section>

            <RelatedOffers currentPath={PATH} />
            <RelatedArticles articles={related} />
          </div>

          <BookingAside priceFrom={priceFrom(pricing)} />
        </div>
      </div>

      <Footer />
    </main>
  );
}
