import type { FeedSource, PlatformReservation } from '@/lib/ical';
import { formatEuro } from '@/lib/pricing';
import { anchorId } from '@/lib/anchor';

const PLATFORM_LABELS: Record<string, string> = {
  airbnb: 'Airbnb',
  abritel: 'Abritel',
  booking: 'Booking.com',
};

const PLATFORM_STYLES: Record<string, string> = {
  airbnb: 'bg-sea/15 text-sea',
  abritel: 'bg-maquis/15 text-maquis',
  booking: 'bg-ink/10 text-ink-mid',
};

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatLong(iso: string): string {
  return parseISO(iso).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function todayISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Prix estimé au tarif du site : les calendriers iCal ne transportent
 *  aucun montant. */
function estimate(
  from: string,
  nights: number,
  rates: Record<number, number>
): number | null {
  let total = 0;
  const cursor = parseISO(from);
  for (let i = 0; i < nights; i++) {
    const rate = rates[cursor.getMonth()];
    if (rate == null) return null; // séjour hors saison tarifée
    total += rate;
    cursor.setDate(cursor.getDate() + 1);
  }
  return total;
}

export function PlatformBookings({
  reservations,
  sources,
  hasError,
  nightlyRates,
}: {
  reservations: PlatformReservation[];
  sources: FeedSource[];
  hasError: boolean;
  nightlyRates: Record<number, number>;
}) {
  const today = todayISO();
  const failed = sources.filter((s) => !s.ok);

  if (hasError || (sources.length === 0 && reservations.length === 0)) {
    return (
      <p className="rounded-ui bg-terracotta/10 px-5 py-4 text-sm text-terracotta-dark">
        Aucun calendrier de plateforme n’est configuré, ou aucun n’a répondu.
        Renseignez ICAL_AIRBNB, ICAL_ABRITEL ou ICAL_BOOKING pour voir ces
        réservations.
      </p>
    );
  }

  const upcoming = reservations.filter((r) => r.to >= today);
  const past = reservations.filter((r) => r.to < today).reverse();

  return (
    <div className="space-y-8">
      {failed.length > 0 && (
        <p className="rounded-ui bg-terracotta/10 px-5 py-4 text-sm text-terracotta-dark">
          {failed.map((f) => f.name).join(', ')} n’a pas répondu : cette liste peut
          être incomplète.
        </p>
      )}

      <p className="rounded-ui bg-sand px-5 py-4 text-sm text-ink-mid">
        Ces séjours sont lus dans les calendriers des plateformes. Un fichier iCal ne
        transmet ni le prix, ni le nombre de voyageurs, ni les coordonnées complètes :
        les montants ci-dessous sont des{' '}
        <strong className="font-medium">estimations</strong> au tarif du site. Ouvrez
        la réservation sur la plateforme pour le détail exact.
      </p>

      {reservations.length === 0 ? (
        <p className="rounded-ui bg-sand px-5 py-4 text-sm text-ink-mid">
          Aucune réservation trouvée dans les calendriers connectés.
        </p>
      ) : (
        <>
          {upcoming.length > 0 && (
            <Section
              title="À venir et en cours"
              items={upcoming}
              rates={nightlyRates}
              today={today}
            />
          )}
          {past.length > 0 && (
            <Section
              title="Séjours passés"
              items={past}
              rates={nightlyRates}
              today={today}
              muted
            />
          )}
        </>
      )}
    </div>
  );
}

function Section({
  title,
  items,
  rates,
  today,
  muted = false,
}: {
  title: string;
  items: PlatformReservation[];
  rates: Record<number, number>;
  today: string;
  muted?: boolean;
}) {
  return (
    <section>
      <h2 className="eyebrow text-stone">
        {title} · {items.length}
      </h2>
      <div className={`mt-4 space-y-4 ${muted ? 'opacity-70' : ''}`}>
        {items.map((r) => (
          <Card key={r.id} r={r} rates={rates} today={today} />
        ))}
      </div>
    </section>
  );
}

function Card({
  r,
  rates,
  today,
}: {
  r: PlatformReservation;
  rates: Record<number, number>;
  today: string;
}) {
  const price = estimate(r.from, r.nights, rates);
  const inProgress = r.from <= today && r.to >= today;
  const label = PLATFORM_LABELS[r.platform] ?? r.platform;

  return (
    <article
      id={anchorId('res', r.id)}
      className="booking-card scroll-mt-28 rounded-ui bg-cream p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-ui px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.1em] ${
                PLATFORM_STYLES[r.platform] ?? 'bg-ink/10 text-ink-mid'
              }`}
            >
              {label}
            </span>
            {inProgress && (
              <span className="rounded-ui bg-maquis/15 px-2.5 py-1 text-[0.7rem] font-medium uppercase tracking-[0.1em] text-maquis">
                En cours
              </span>
            )}
            {r.guestName && (
              <h3 className="font-serif text-xl text-ink">{r.guestName}</h3>
            )}
          </div>

          <p className="mt-3 text-ink-mid">
            Du <strong className="font-medium">{formatLong(r.from)}</strong> au{' '}
            <strong className="font-medium">{formatLong(r.checkOut)}</strong>
          </p>
          <p className="mt-1 text-sm text-stone">
            {r.nights} nuit{r.nights > 1 ? 's' : ''}
            {r.phoneHint && ` · téléphone se terminant par ${r.phoneHint}`}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <a
            href={r.reservationUrl ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-ui border border-terracotta/40 px-4 py-2 text-xs uppercase tracking-[0.1em] text-terracotta-dark transition-colors hover:bg-terracotta/10"
          >
            Voir la réservation
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path
                d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          {r.urlIsGeneric && (
            <span className="max-w-[13rem] text-right text-[0.7rem] leading-snug text-stone">
              {label} ne fournit pas de lien direct : ouvre le tableau de bord.
            </span>
          )}
          {price != null && (
            <p className="mt-1 text-right">
              <span className="font-serif text-2xl text-ink">~{formatEuro(price)}</span>
              <span className="block text-[0.7rem] text-stone">estimé</span>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
