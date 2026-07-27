import { MONTH_NAMES, formatEuro, openSeasonLabel, priceFrom } from '@/lib/pricing';
import { villaData } from '@/lib/content';
import { isDatabaseConfigured } from '@/lib/db';
import { getPricingConfig } from '@/lib/db/settings';
import { getStats } from '@/lib/db/stats';
import { DashboardKpis, type KpiSet } from '@/components/admin/DashboardKpis';

export const dynamic = 'force-dynamic';

type Status = 'ok' | 'todo' | 'off';

function StatusRow({
  label,
  status,
  detail,
}: {
  label: string;
  status: Status;
  detail: string;
}) {
  const badge = {
    ok: { text: 'Actif', className: 'bg-maquis/15 text-maquis' },
    todo: { text: 'À configurer', className: 'bg-terracotta/15 text-terracotta-dark' },
    off: { text: 'Désactivé', className: 'bg-ink/10 text-ink-mid' },
  }[status];

  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ink/10 py-3.5 last:border-0">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-sm text-stone">{detail}</p>
      </div>
      <span
        className={`rounded-ui px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.1em] ${badge.className}`}
      >
        {badge.text}
      </span>
    </div>
  );
}

export default async function AdminDashboard() {
  // Simples booléens : aucune valeur sensible n'est lue ni affichée.
  const hasDatabase = isDatabaseConfigured();
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  const icalFeeds = [
    process.env.ICAL_AIRBNB,
    process.env.ICAL_ABRITEL,
    process.env.ICAL_BOOKING,
  ].filter(Boolean).length;
  const indexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

  // Stockage d'images (Vercel Blob). On distingue trois cas : le bon jeton est
  // présent, un jeton existe mais sous un nom préfixé (que @vercel/blob ne lit
  // pas), ou rien du tout.
  const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const prefixedBlobKey = Object.keys(process.env).find(
    (k) => k !== 'BLOB_READ_WRITE_TOKEN' && k.endsWith('BLOB_READ_WRITE_TOKEN')
  );

  // Tarifs réellement en vigueur, et non les valeurs par défaut du code.
  const pricing = await getPricingConfig();
  const openMonths = Object.keys(pricing.nightlyRates)
    .map(Number)
    .sort((a, b) => a - b);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const stats = await getStats(currentYear, pricing);
  const thisMonth = stats.byMonth[currentMonth];

  const monthKpis: KpiSet = {
    revenue: thisMonth.revenue,
    occupancyRate:
      thisMonth.capacity > 0
        ? Math.round((thisMonth.nights / thisMonth.capacity) * 100)
        : null,
    bookings: thisMonth.bookings,
    nights: thisMonth.nights,
    // Propre au mois : un mois sans séjour plateforme affiche un montant exact.
    hasEstimates: thisMonth.hasEstimates,
  };

  const yearKpis: KpiSet = {
    revenue: stats.revenue,
    occupancyRate: stats.occupancyRate,
    bookings: stats.confirmedCount,
    nights: stats.nightsBooked,
    hasEstimates: stats.byChannel.some((c) => c.estimated),
  };

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow text-terracotta">Tableau de bord</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Bonjour 👋</h1>
        <p className="mt-2 text-ink-mid">
          Vue d’ensemble de {villaData.name} et de sa configuration.
        </p>
      </div>

      <DashboardKpis
        month={monthKpis}
        year={yearKpis}
        monthLabel={`${MONTH_NAMES[currentMonth]} ${currentYear}`}
        yearLabel={`Année ${currentYear}`}
      />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-ui bg-cream p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-ink">État du système</h2>
          <div className="mt-4">
            <StatusRow
              label="Base de données"
              status={hasDatabase ? 'ok' : 'todo'}
              detail={
                hasDatabase
                  ? 'Connectée — réservations et tarifs sont enregistrés.'
                  : 'Requise pour gérer réservations, tarifs et contenu.'
              }
            />
            <StatusRow
              label="Emails de réservation"
              status={hasResend ? 'ok' : 'todo'}
              detail={
                hasResend
                  ? `Les demandes partent vers ${villaData.email}.`
                  : 'Clé Resend absente : aucune demande ne vous parviendra.'
              }
            />
            <StatusRow
              label="Synchronisation des calendriers"
              status={icalFeeds > 0 ? 'ok' : 'todo'}
              detail={
                icalFeeds > 0
                  ? `${icalFeeds} plateforme${icalFeeds > 1 ? 's' : ''} synchronisée${icalFeeds > 1 ? 's' : ''}.`
                  : 'Aucun flux iCal renseigné (Airbnb, Abritel, Booking).'
              }
            />
            <StatusRow
              label="Stockage d’images (Blob)"
              status={hasBlob ? 'ok' : 'todo'}
              detail={
                hasBlob
                  ? 'Connecté — l’upload d’images fonctionne.'
                  : prefixedBlobKey
                    ? `Jeton trouvé sous « ${prefixedBlobKey} » : renommez-le exactement BLOB_READ_WRITE_TOKEN, puis redéployez.`
                    : 'Aucun jeton Blob. Créez un store et connectez-le au projet.'
              }
            />
            <StatusRow
              label="Indexation Google"
              status={indexing ? 'ok' : 'off'}
              detail={
                indexing
                  ? 'Le site est référençable par les moteurs de recherche.'
                  : 'Site en chantier : invisible sur Google. Volontaire.'
              }
            />
          </div>
        </div>

        <div className="rounded-ui bg-cream p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-ink">Tarifs de la saison</h2>
          <p className="mt-1 text-sm text-stone">
            Ouvert {openSeasonLabel(pricing)}, à partir de{' '}
            {formatEuro(priceFrom(pricing))} la nuit.
          </p>
          <dl className="mt-4">
            {openMonths.map((m) => (
              <div
                key={m}
                className="flex items-baseline justify-between border-b border-ink/10 py-2.5 last:border-0"
              >
                <dt className="text-sm text-ink">{MONTH_NAMES[m]}</dt>
                <dd className="font-serif text-lg text-terracotta">
                  {formatEuro(pricing.nightlyRates[m])}
                  <span className="ml-1 text-xs text-stone">/ nuit</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
