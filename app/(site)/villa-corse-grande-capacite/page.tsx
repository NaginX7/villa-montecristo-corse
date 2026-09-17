import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { villaData } from '@/lib/content';
import { getPricingConfig } from '@/lib/db/settings';
import { listPublishedArticles } from '@/lib/db/articles';
import { priceFrom, formatEuro, MONTH_NAMES } from '@/lib/pricing';
import { pickRelatedArticles } from '@/lib/blog';
import { faqJsonLd, breadcrumbJsonLd, accommodationJsonLd } from '@/lib/seo';
import { PhotoGrid } from '@/components/PhotoGrid';
import { FaqAccordion } from '@/components/blog/FaqAccordion';
import { OpenBookingButton } from '@/components/OpenBookingButton';
import { RelatedOffers } from '@/components/commercial/RelatedOffers';
import { Footer } from '@/components/Footer';

const PATH = '/villa-corse-grande-capacite';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

export const metadata: Metadata = {
  title: 'Villa en Corse pour 10 à 11 personnes – Villa Monte-Cristo',
  description:
    'Villa Monte-Cristo, Talasani (Haute-Corse) : 4 chambres de plain-pied pour 11 voyageurs, jardin clos, piscine chauffée. Idéale entre familles ou amis.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Villa en Corse pour 10 à 11 personnes',
    description:
      '4 chambres de plain-pied pour 11 voyageurs, jardin clos de 10 ares, piscine chauffée. Réservation directe, sans commission.',
    url: `${siteUrl}${PATH}`,
    type: 'website',
    images: [
      {
        url: '/images/salle-a-manger-jardin.jpg',
        width: 1200,
        height: 630,
        alt: 'Grande table à manger de la Villa Monte-Cristo, idéale pour un groupe',
      },
    ],
  },
};

export const dynamic = 'force-dynamic';

const GALLERY = [
  {
    src: '/images/chambre-double-bleue.jpg',
    alt: 'Chambre double aux tons bleus, une des trois chambres doubles de la villa',
  },
  {
    src: '/images/chambre-double-terracotta.jpg',
    alt: 'Chambre double aux murs terracotta pour un séjour à plusieurs familles',
  },
  {
    src: '/images/chambre-double-vert-sauge.jpg',
    alt: 'Chambre double vert sauge, troisième chambre double de la villa',
  },
  {
    src: '/images/chambre-enfants-lits-superposes.jpg',
    alt: 'Chambre enfants avec deux lits superposés et un lit simple',
  },
  villaData.images.gallery.find((p) => p.src === '/images/salle-a-manger-jardin.jpg')!,
  villaData.images.gallery.find((p) => p.src === '/images/jardin-aire-de-jeux.jpg')!,
];

const RASSURANCE = [
  { label: '11 voyageurs', sub: '4 chambres, plain-pied' },
  { label: '3 doubles + enfants', sub: '2 lits superposés, 1 lit simple' },
  { label: '140 m² + jardin', sub: '10 ares clos' },
  { label: 'Sans commission', sub: 'réservation en direct' },
];

const FAITS = [
  'Trois chambres avec un lit double',
  'Une chambre enfants : 2 lits superposés + 1 lit simple',
  'Deux salles de bain',
  'Grande table à manger, intérieure et extérieure',
];

const PETITS = [
  {
    title: 'Équipement bébé complet',
    text: 'Lit parapluie, chaise haute et baignoire bébé disponibles sur demande, sans supplément.',
  },
  {
    title: 'Aire de jeux au jardin',
    text: 'Un espace dédié aux enfants dans le jardin clos, à l’abri de la route et de la piscine.',
  },
];

const EQUIPEMENTS = [
  {
    title: 'Piscine & extérieur',
    text: 'Piscine chauffée, jardin clos de 10 ares, terrasse, transats, aire de jeux, barbecue.',
  },
  {
    title: 'Confort intérieur',
    text: '140 m² de plain-pied, 4 chambres, climatisation dans toute la maison, WiFi fibre 418 Mbit/s.',
  },
  {
    title: 'Familles & animaux',
    text: 'Lits superposés, équipement bébé complet, animaux bienvenus, parking gratuit clôturé.',
  },
];

const REVIEWS = villaData.reviews.filter((r) =>
  ['Mirlinda', 'Theresa', 'Dominique'].includes(r.author)
);

const FAQ = [
  {
    q: 'Comment se répartissent les 11 couchages dans les 4 chambres ?',
    a: 'Trois chambres disposent chacune d’un lit double, et la chambre enfants réunit deux lits superposés et un lit simple. Soit 6 places dans les chambres doubles et 5 dans la chambre enfants, pour 11 voyageurs au total.',
  },
  {
    q: 'La maison est-elle adaptée aux jeunes enfants et aux bébés ?',
    a: 'Oui : équipement bébé complet sur demande (lit parapluie, chaise haute, baignoire), aire de jeux dans le jardin clos, et une maison de plain-pied sans le moindre escalier.',
  },
  {
    q: 'Y a-t-il assez d’espace extérieur pour un grand groupe ?',
    a: 'Le jardin clos occupe 10 ares, avec une terrasse, des transats et une piscine chauffée. La table extérieure sous pergola permet à onze personnes de prendre leurs repas ensemble.',
  },
  {
    q: 'Peut-on louer la villa à plusieurs familles pour partager les frais ?',
    a: 'C’est exactement l’usage pour lequel la villa est pensée : plusieurs voyageurs l’ont déjà réservée à deux familles. Avec 11 voyageurs possibles, le coût par personne devient vite raisonnable.',
  },
  {
    q: 'La maison est-elle de plain-pied, sans escalier ?',
    a: 'Oui, entièrement. Les 4 chambres, le séjour, la cuisine et l’accès au jardin et à la piscine se font tous de plain-pied — pratique avec des enfants, des grands-parents ou des bagages.',
  },
  {
    q: 'Le jardin est-il sécurisé pour les enfants ?',
    a: 'Le jardin de 10 ares est entièrement clos sur son pourtour, ce qui permet aux enfants d’y jouer librement pendant que les adultes profitent de la piscine ou de la terrasse.',
  },
  {
    q: 'Quelle est la période d’ouverture de la villa ?',
    a: 'La villa se loue de mai à novembre. La piscine est chauffée de mai à septembre, ce qui prolonge la saison pour les séjours en groupe.',
  },
  {
    q: 'Pourquoi réserver en direct plutôt que par une plateforme ?',
    a: 'En réservant en direct, vous ne payez aucune commission de plateforme ni frais de service — un écart qui compte d’autant plus pour un séjour à plusieurs familles.',
  },
];

export default async function GrandeCapacitePage() {
  const [pricing, articles] = await Promise.all([
    getPricingConfig(),
    listPublishedArticles(),
  ]);
  const related = pickRelatedArticles(articles, ['famille', 'enfant', 'groupe', 'plage'], 3);
  const openMonths = Object.keys(pricing.nightlyRates)
    .map(Number)
    .sort((a, b) => a - b);

  const jsonLd = accommodationJsonLd({
    siteUrl,
    path: PATH,
    name: 'Villa Monte-Cristo — Grande capacité, 11 voyageurs',
    description: metadata.description as string,
    images: ['/images/salle-a-manger-jardin.jpg', '/images/chambre-enfants-lits-superposes.jpg'],
    amenities: EQUIPEMENTS.flatMap((e) => e.text.split(', ')),
    occupancy: villaData.maxGuests,
    priceFrom: priceFrom(pricing),
  });
  const breadcrumb = breadcrumbJsonLd(siteUrl, [
    { name: 'Accueil', path: '/' },
    { name: 'Villa grande capacité', path: PATH },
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
      <section className="bg-cream pb-16 pt-28 sm:pt-32">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-terracotta">Talasani · Haute-Corse</p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
              Villa en Corse pour{' '}
              <em className="italic text-terracotta">10 à 11 personnes</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-mid">
              Une maison de plain-pied de 140 m², quatre chambres et un jardin clos de
              10 ares : pensée pour accueillir confortablement plusieurs familles ou un
              grand groupe d’amis.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <OpenBookingButton className="btn-primary">
                Vérifier les disponibilités
              </OpenBookingButton>
              <a href="#galerie" className="btn-outline">
                Voir la villa en photos
              </a>
            </div>
            <p className="mt-5 text-sm text-stone">
              À partir de {formatEuro(priceFrom(pricing))} / nuit · Réponse sous 2 h ·
              Sans commission
            </p>
          </div>

          <div className="relative aspect-[4/3.4] overflow-hidden rounded-ui lg:aspect-[536/470]">
            <Image
              src="/images/salle-a-manger-jardin.jpg"
              alt="Grande table à manger de la Villa Monte-Cristo, ouverte sur le jardin"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Réassurance */}
      <section className="bg-maquis py-8">
        <div className="mx-auto grid max-w-container grid-cols-2 gap-8 px-5 sm:px-8 lg:grid-cols-4">
          {RASSURANCE.map((r) => (
            <div key={r.label}>
              <p className="font-serif text-lg text-cream sm:text-xl">{r.label}</p>
              <p className="mt-1 text-sm text-cream/60">{r.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* La Villa */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">La villa</p>
          <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Une villa de 140 m², pensée pour les grands groupes
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-x-14 gap-y-6 leading-[1.75] text-ink-mid md:grid-cols-2">
            <p>
              La Villa Monte-Cristo est une maison de vacances indépendante à Talasani,
              en Haute-Corse. Entièrement de plain-pied, elle déploie 140 m²
              habitables et quatre chambres pouvant accueillir jusqu’à onze voyageurs
              — une configuration adaptée aussi bien aux familles nombreuses qu’aux
              groupes d’amis.
            </p>
            <p>
              Le terrain, clos sur tout son pourtour, occupe dix ares et abrite la
              piscine privée chauffée, une large terrasse, un coin repas ombragé et une
              aire de jeux pour les enfants : assez d’espace pour que chacun trouve sa
              place.
            </p>
            <p>
              La plage de Moriani est à 500 mètres à pied, ce qui simplifie les allées
              et venues quand on est nombreux — pas besoin d’organiser un convoi de
              voitures pour aller à la mer.
            </p>
            <p>
              Location en direct auprès des propriétaires, sans intermédiaire : vous
              échangez avec Laurence, qui vous accueille sur place. Ni commission de
              plateforme, ni frais de service.
            </p>
          </div>
        </div>
      </section>

      {/* Chambres */}
      <section id="galerie" className="bg-sand py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-start gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <PhotoGrid photos={GALLERY} />

          <div>
            <p className="eyebrow text-terracotta">Espaces et couchages</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Quatre chambres, jusqu’à onze voyageurs
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              Trois chambres disposent chacune d’un lit double. La quatrième, pensée
              pour les enfants, réunit deux lits superposés et un lit simple. De quoi
              accueillir confortablement 11 voyageurs, sans lit d’appoint improvisé
              dans le salon.
            </p>
            <p className="mt-4 leading-[1.75] text-ink-mid">
              L’absence totale d’escalier — la maison est entièrement de plain-pied —
              simplifie le quotidien avec de jeunes enfants ou des grands-parents. Deux
              salles de bain permettent au groupe de s’organiser sans attente le matin.
            </p>
            <ul className="mt-6 space-y-2.5">
              {FAITS.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-ink">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pour les tout-petits */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Familles nombreuses</p>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Pensée aussi pour les tout-petits
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PETITS.map((p) => (
              <div
                key={p.title}
                className="rounded-ui border border-ink/10 bg-sand p-6 sm:p-8"
              >
                <h3 className="font-serif text-2xl text-ink">{p.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-mid">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Équipements */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Équipements</p>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Tout est prévu pour un séjour sans logistique
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {EQUIPEMENTS.map((e) => (
              <div
                key={e.title}
                className="rounded-ui border border-ink/10 bg-cream p-6 sm:p-8"
              >
                <h3 className="font-serif text-2xl text-ink">{e.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-mid">{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Localisation */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-terracotta">Localisation</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              À 500 mètres de la plage, au calme d’un hameau corse
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La villa est nichée au bout d’une impasse à Talasani, en Haute-Corse. La
              plage de Moriani se rejoint à pied par le chemin du hameau.
            </p>
            <ul className="mt-8 divide-y divide-ink/10 border-t border-ink/10">
              {villaData.distances.slice(0, 4).map((d) => (
                <li key={d.name} className="flex items-baseline justify-between gap-6 py-4">
                  <div>
                    <p className="text-base text-ink">{d.name}</p>
                    <p className="text-sm text-stone">{d.type}</p>
                  </div>
                  <p className="whitespace-nowrap font-serif text-lg text-terracotta">
                    {d.distance}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative aspect-square overflow-hidden rounded-ui border border-ink/10 shadow-sm lg:aspect-[4/5]">
            <iframe
              title={`Carte de localisation de la ${villaData.name} à ${villaData.city}`}
              src={`https://maps.google.com/maps?cid=${villaData.googleCid}&z=12&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full grayscale-[0.2]"
            />
          </div>
        </div>
      </section>

      {/* Aux alentours */}
      {related.length > 0 && (
        <section className="bg-sand py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Aux alentours</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Pour préparer votre séjour en groupe
            </h2>
            <p className="mt-5 max-w-3xl leading-[1.75] text-ink-mid">
              Séjourner sur la côte orientale, c’est pouvoir rayonner dans toute la
              Haute-Corse. Nos guides détaillés pour préparer votre séjour.
            </p>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {related.map((a) => (
                <Link
                  key={a.slug}
                  href={`/blog/${a.slug}`}
                  className="group rounded-ui border border-ink/10 bg-cream p-6 transition-colors hover:bg-cream/60 sm:p-8"
                >
                  <p className="eyebrow text-stone">{a.category}</p>
                  <p className="mt-2 font-serif text-2xl text-ink transition-colors group-hover:text-terracotta">
                    {a.title}
                  </p>
                  <p className="mt-3 text-sm font-medium text-terracotta">
                    Lire le guide →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Avis voyageurs */}
      {REVIEWS.length > 0 && (
        <section className="bg-cream py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Avis voyageurs</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Ce que disent les familles et les groupes
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {REVIEWS.map((r) => (
                <figure
                  key={r.author}
                  className="relative flex h-full flex-col rounded-ui bg-sand p-8"
                >
                  <span
                    className="pointer-events-none absolute right-6 top-2 font-serif text-7xl leading-none text-terracotta/30"
                    aria-hidden
                  >
                    ”
                  </span>
                  <span className="text-terracotta" aria-hidden>
                    ★★★★★
                  </span>
                  <blockquote className="mt-4 flex-1 font-serif text-xl italic leading-relaxed text-ink-mid">
                    {r.text}
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terracotta text-sm font-medium text-cream">
                      {r.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-ink">
                        {r.author}
                      </span>
                      <span className="block text-xs text-stone">{r.origin}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tarifs & CTA */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Tarifs</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Des tarifs dégressifs selon la saison
          </h2>
          <p className="mt-4 max-w-2xl leading-[1.75] text-ink-mid">
            À plusieurs familles, le prix par foyer devient vite raisonnable — sans
            aucune commission de plateforme à ajouter.
          </p>

          <div className="mt-10 border-t border-ink/10">
            <div className="flex items-center gap-4 border-b border-ink/10 py-4 text-xs font-medium uppercase tracking-[0.14em] text-stone">
              <p className="flex-1">Période</p>
              <p className="w-32 text-right">Nuitée</p>
              <p className="w-40 text-right">{pricing.minNights} nuits (mini.)</p>
            </div>
            {openMonths.map((m) => (
              <div key={m} className="flex items-center gap-4 border-b border-ink/10 py-4">
                <p className="flex-1 text-ink">{MONTH_NAMES[m]}</p>
                <p className="w-32 text-right font-medium text-ink">
                  {formatEuro(pricing.nightlyRates[m])}
                </p>
                <p className="w-40 text-right font-medium text-terracotta">
                  {formatEuro(pricing.nightlyRates[m] * pricing.minNights)}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-stone">
            Le ménage de fin de séjour ({formatEuro(pricing.cleaningFee)}), les draps et
            le linge de maison sont inclus dans ces montants. Aucune commission ni
            frais de service ne s’ajoutent.
          </p>

          <div className="mt-14 flex flex-col items-start gap-8 rounded-ui bg-maquis p-8 text-cream sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="max-w-lg">
              <p className="eyebrow text-gold">Réservation en direct</p>
              <h3 className="mt-3 font-serif text-3xl">Le meilleur prix, garanti</h3>
              <p className="mt-3 leading-relaxed text-cream/75">
                En réservant directement auprès des propriétaires, vous ne payez ni
                commission de plateforme ni frais de service — jusqu’à 20 %
                d’économie à séjour identique.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-4 sm:items-end">
              <p className="font-serif text-4xl">
                {formatEuro(priceFrom(pricing))}
                <span className="ml-2 text-base text-cream/60">/ nuit</span>
              </p>
              <OpenBookingButton className="btn-primary">
                Demander mes dates
              </OpenBookingButton>
              <p className="text-xs text-cream/55">Réponse sous 2 h · Sans engagement</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Questions fréquentes</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Ce que l’on nous demande le plus souvent
          </h2>
          <FaqAccordion items={FAQ} />
        </div>
      </section>

      <div className="mx-auto max-w-container px-5 sm:px-8">
        <RelatedOffers currentPath={PATH} />
      </div>

      <Footer />
    </main>
  );
}
