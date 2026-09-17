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

const PATH = '/villa-corse-animaux-acceptes';
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

export const metadata: Metadata = {
  title: 'Villa Corse avec chien : animaux acceptés',
  description:
    'Location villa en Corse avec chien et animaux acceptés : jardin clos de 10 ares, maison de plain-pied, piscine chauffée. Réservation directe, sans commission.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Location villa en Corse avec chien et animaux acceptés',
    description:
      'Jardin clos de 10 ares, maison de plain-pied, animaux bienvenus. Piscine chauffée, réservation directe sans commission.',
    url: `${siteUrl}${PATH}`,
    type: 'website',
    images: [
      {
        url: '/images/piscine-transats-jardin.jpg',
        width: 1200,
        height: 630,
        alt: 'Jardin clos de la Villa Monte-Cristo, adapté à un séjour avec un chien',
      },
    ],
  },
};

export const dynamic = 'force-dynamic';

const GALLERY = [
  villaData.images.gallery.find((p) => p.src === '/images/jardin-aire-de-jeux.jpg')!,
  villaData.images.gallery.find((p) => p.src === '/images/piscine-transats-jardin.jpg')!,
  {
    src: '/images/terrasse-pergola-repas.jpg',
    alt: 'Terrasse et jardin clos de la villa, adaptés à un séjour avec un animal',
  },
  {
    src: '/images/salon-sejour-lumineux.jpg',
    alt: 'Séjour de plain-pied de la villa, sans escalier, pratique avec un animal',
  },
  villaData.images.gallery.find((p) => p.src === '/images/cuisine-equipee.jpg')!,
  {
    src: '/images/conciergerie-laurence.jpg',
    alt: 'Laurence, qui accueille les voyageurs et leurs animaux sur place',
  },
];

const RASSURANCE = [
  { label: 'Animaux bienvenus', sub: 'à signaler à la réservation' },
  { label: 'Jardin clos', sub: '10 ares, tout le pourtour' },
  { label: 'Plain-pied', sub: 'sans escalier' },
  { label: 'Sans commission', sub: 'réservation en direct' },
];

const FAITS = [
  'Jardin entièrement clos de 10 ares',
  'Maison de plain-pied, sans escalier',
  'Accueil sur place par Laurence',
  'Piscine chauffée dans le même jardin',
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
  ['Severin', 'Madlen', 'Oliver'].includes(r.author)
);

const FAQ = [
  {
    q: 'Combien d’animaux peut-on emmener ?',
    a: 'Merci de nous indiquer le nombre et le type d’animaux au moment de la demande de réservation, afin que nous puissions vous confirmer les conditions d’accueil.',
  },
  {
    q: 'Le jardin est-il vraiment entièrement clos ?',
    a: 'Oui, le jardin de 10 ares est clos sur tout son pourtour. C’est ce qui permet à un chien d’y évoluer en liberté, en toute sécurité, pendant votre séjour.',
  },
  {
    q: 'Y a-t-il des frais supplémentaires pour un animal ?',
    a: 'Signalez-nous simplement votre animal au moment de la réservation ; nous vous confirmerons les conditions avant de valider votre séjour.',
  },
  {
    q: 'Faut-il signaler la présence d’un animal à la réservation ?',
    a: 'Oui, merci de nous le préciser dès votre demande, en direct auprès des propriétaires — sans passer par un formulaire automatisé de plateforme.',
  },
  {
    q: 'La villa convient-elle à un chien qui a besoin d’espace ?',
    a: 'Le jardin clos de 10 ares offre largement de quoi se dépenser, et la maison est entièrement de plain-pied — pratique aussi pour un chien âgé qui ne monterait plus d’escaliers.',
  },
  {
    q: 'Y a-t-il des lieux de promenade à proximité ?',
    a: 'Le chemin du hameau qui mène à la plage de Moriani (500 m) offre une première balade facile. Pour l’accès des animaux à la plage elle-même, mieux vaut vous renseigner sur place, les règles pouvant varier selon la saison.',
  },
  {
    q: 'Quelle est la période d’ouverture de la villa ?',
    a: 'La villa se loue de mai à novembre. La piscine est chauffée de mai à septembre.',
  },
  {
    q: 'Pourquoi réserver en direct plutôt que par une plateforme ?',
    a: 'En réservant en direct, vous échangez avec les propriétaires avant même de réserver — utile pour organiser sereinement un séjour avec un animal — et vous ne payez aucune commission de plateforme.',
  },
];

export default async function AnimauxAcceptesPage() {
  const [pricing, articles] = await Promise.all([
    getPricingConfig(),
    listPublishedArticles(),
  ]);
  const related = pickRelatedArticles(articles, ['jardin', 'nature', 'randonnee', 'plage'], 3);
  const openMonths = Object.keys(pricing.nightlyRates)
    .map(Number)
    .sort((a, b) => a - b);

  const jsonLd = accommodationJsonLd({
    siteUrl,
    path: PATH,
    name: 'Villa Monte-Cristo — Animaux acceptés',
    description: metadata.description as string,
    images: ['/images/piscine-transats-jardin.jpg', '/images/jardin-aire-de-jeux.jpg'],
    amenities: EQUIPEMENTS.flatMap((e) => e.text.split(', ')),
    occupancy: villaData.maxGuests,
    priceFrom: priceFrom(pricing),
  });
  const breadcrumb = breadcrumbJsonLd(siteUrl, [
    { name: 'Accueil', path: '/' },
    { name: 'Villa animaux acceptés', path: PATH },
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
              Location villa en Corse avec{' '}
              <em className="italic text-terracotta">chien et animaux acceptés</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-mid">
              Un jardin entièrement clos de 10 ares, une maison de plain-pied et un
              accueil sur place par les propriétaires : de quoi partir sereinement en
              vacances avec votre chien.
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
              src="/images/piscine-transats-jardin.jpg"
              alt="Jardin clos de la Villa Monte-Cristo, adapté à un séjour avec un chien"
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
            Une villa de 140 m², pensée pour un séjour serein avec un animal
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-x-14 gap-y-6 leading-[1.75] text-ink-mid md:grid-cols-2">
            <p>
              La Villa Monte-Cristo est une maison de vacances indépendante à Talasani,
              en Haute-Corse. Entièrement de plain-pied, elle déploie 140 m²
              habitables et quatre chambres pour jusqu’à onze voyageurs — humains et
              leurs compagnons à quatre pattes bienvenus.
            </p>
            <p>
              Le terrain, clos sur tout son pourtour, occupe dix ares : de quoi laisser
              un chien évoluer en liberté, loin de la route, pendant que vous profitez
              du jardin, de la terrasse ou de la piscine chauffée.
            </p>
            <p>
              La villa se trouve au bout d’une impasse, dans un hameau calme de la
              Costa Verde, à 500 mètres de la plage de Moriani.
            </p>
            <p>
              Location en direct auprès des propriétaires, sans intermédiaire : vous
              échangez avec Laurence avant même de réserver, pour organiser votre
              séjour avec votre animal en toute tranquillité.
            </p>
          </div>
        </div>
      </section>

      {/* Jardin clos */}
      <section id="galerie" className="bg-sand py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-start gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <PhotoGrid photos={GALLERY} />

          <div>
            <p className="eyebrow text-terracotta">Pour la liberté de votre chien</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Un jardin clos de 10 ares, idéal avec un chien
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              Le jardin est fermé sur tout son pourtour : c’est le premier critère à
              vérifier avant de partir en vacances avec un chien, et celui de la villa
              y répond pleinement. Il abrite aussi la piscine privée chauffée, une
              terrasse et une aire de jeux.
            </p>
            <p className="mt-4 leading-[1.75] text-ink-mid">
              L’absence totale d’escalier — la maison est entièrement de plain-pied —
              facilite le quotidien avec un animal, y compris un chien âgé ou peu à
              l’aise dans les marches. Et plutôt qu’une boîte à clés anonyme, c’est
              Laurence qui vous accueille sur place et reste joignable pendant tout
              votre séjour.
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

      {/* Équipements */}
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Équipements</p>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Tout est prévu pour un séjour sans logistique
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {EQUIPEMENTS.map((e) => (
              <div
                key={e.title}
                className="rounded-ui border border-ink/10 bg-sand p-6 sm:p-8"
              >
                <h3 className="font-serif text-2xl text-ink">{e.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-mid">{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Localisation */}
      <section className="bg-sand py-20 sm:py-24">
        <div className="mx-auto grid max-w-container grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow text-terracotta">Localisation</p>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Un hameau calme, à 500 mètres de la plage
            </h2>
            <p className="mt-5 leading-[1.75] text-ink-mid">
              La villa est nichée au bout d’une impasse à Talasani, en Haute-Corse. Le
              chemin du hameau qui mène à la plage de Moriani offre une première
              balade facile avec un animal.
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
        <section className="bg-cream py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Aux alentours</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Pour préparer votre séjour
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
                  className="group rounded-ui border border-ink/10 bg-sand p-6 transition-colors hover:bg-sand-dark sm:p-8"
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
        <section className="bg-sand py-20 sm:py-24">
          <div className="mx-auto max-w-container px-5 sm:px-8">
            <p className="eyebrow text-terracotta">Avis voyageurs</p>
            <h2 className="mt-4 max-w-3xl font-serif text-3xl leading-tight text-ink sm:text-4xl">
              Ce que disent nos voyageurs
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {REVIEWS.map((r) => (
                <figure
                  key={r.author}
                  className="relative flex h-full flex-col rounded-ui bg-cream p-8"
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
      <section className="bg-cream py-20 sm:py-24">
        <div className="mx-auto max-w-container px-5 sm:px-8">
          <p className="eyebrow text-terracotta">Tarifs</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-ink sm:text-4xl">
            Des tarifs dégressifs selon la saison
          </h2>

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
                commission de plateforme ni frais de service — et vous pouvez leur
                parler de votre animal avant même de réserver.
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
      <section className="bg-sand py-20 sm:py-24">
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
