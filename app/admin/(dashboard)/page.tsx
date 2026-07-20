import { NIGHTLY_RATES, CLEANING_FEE, MIN_NIGHTS, PRICE_FROM, OPEN_SEASON_LABEL, formatEuro } from '@/lib/pricing';
import { villaData } from '@/lib/content';

export const dynamic = 'force-dynamic';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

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

export default function AdminDashboard() {
  // Simples booléens : aucune valeur sensible n'est lue ni affichée.
  const hasDatabase = Boolean(process.env.DATABASE_URL);
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  const icalFeeds = [
    process.env.ICAL_AIRBNB,
    process.env.ICAL_ABRITEL,
    process.env.ICAL_BOOKING,
  ].filter(Boolean).length;
  const indexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

  const openMonths = Object.keys(NIGHTLY_RATES).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow text-terracotta">Tableau de bord</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Bonjour 👋</h1>
        <p className="mt-2 text-ink-mid">
          Vue d’ensemble de {villaData.name} et de sa configuration.
        </p>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { value: formatEuro(PRICE_FROM), label: 'à partir de / nuit' },
          { value: `${MIN_NIGHTS} nuits`, label: 'séjour minimum' },
          { value: formatEuro(CLEANING_FEE), label: 'forfait ménage' },
          { value: `${openMonths.length} mois`, label: 'de saison' },
        ].map((s) => (
          <div key={s.label} className="rounded-ui bg-cream p-5">
            <p className="font-serif text-3xl text-ink">{s.value}</p>
            <p className="mt-1 text-sm text-stone">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-ui bg-cream p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-ink">État du système</h2>
          <div className="mt-4">
            <StatusRow
              label="Base de données"
              status={hasDatabase ? 'ok' : 'todo'}
              detail={
                hasDatabase
                  ? 'Connectée — les modifications peuvent être enregistrées.'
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
            Ouvert {OPEN_SEASON_LABEL}. Les autres mois, la villa est fermée.
          </p>
          <dl className="mt-4">
            {openMonths.map((m) => (
              <div
                key={m}
                className="flex items-baseline justify-between border-b border-ink/10 py-2.5 last:border-0"
              >
                <dt className="text-sm text-ink">{MONTHS[m]}</dt>
                <dd className="font-serif text-lg text-terracotta">
                  {formatEuro(NIGHTLY_RATES[m])}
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
