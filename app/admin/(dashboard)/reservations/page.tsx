import Link from 'next/link';
import { isDatabaseConfigured } from '@/lib/db';
import { listBookings } from '@/lib/db/bookings';
import { getPlatformReservations } from '@/lib/ical';
import { getPricingConfig } from '@/lib/db/settings';
import { BookingsTable } from '@/components/admin/BookingsTable';
import { PlatformBookings } from '@/components/admin/PlatformBookings';

export const dynamic = 'force-dynamic';

type Tab = 'directes' | 'plateformes';

export default async function ReservationsPage({
  searchParams,
}: {
  searchParams: { onglet?: string };
}) {
  const tab: Tab = searchParams.onglet === 'plateformes' ? 'plateformes' : 'directes';

  const bookings = isDatabaseConfigured() ? await listBookings() : [];
  const pending = bookings.filter((b) => b.status === 'pending').length;

  // Les flux sont interrogés dans les deux cas, pour afficher le compteur de
  // l'onglet. Ils sont mis en cache 30 min : aucun appel superflu.
  let platform: Awaited<ReturnType<typeof getPlatformReservations>> = {
    reservations: [],
    sources: [],
  };
  let platformError = false;
  try {
    platform = await getPlatformReservations();
  } catch {
    platformError = true;
  }

  const pricing = await getPricingConfig();

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'directes', label: 'Directes', count: bookings.length },
    { key: 'plateformes', label: 'Via plateformes', count: platform.reservations.length },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-terracotta">Backoffice</p>
        <h1 className="mt-3 font-serif text-4xl text-ink">Réservations</h1>
        <p className="mt-2 text-ink-mid">
          {tab === 'directes'
            ? bookings.length === 0
              ? 'Aucune demande reçue via le site pour le moment.'
              : `${bookings.length} demande${bookings.length > 1 ? 's' : ''} au total${
                  pending > 0 ? ` · ${pending} en attente de réponse` : ''
                }.`
            : 'Séjours vendus sur Airbnb, Abritel et Booking, lus depuis leurs calendriers.'}
        </p>
      </div>

      {/* Sous-onglets */}
      <div className="flex gap-1 border-b border-ink/10">
        {tabs.map((t) => {
          const active = t.key === tab;
          return (
            <Link
              key={t.key}
              href={`/admin/reservations?onglet=${t.key}`}
              scroll={false}
              className={`-mb-px border-b-2 px-4 py-2.5 text-sm transition-colors ${
                active
                  ? 'border-terracotta font-medium text-ink'
                  : 'border-transparent text-stone hover:text-ink-mid'
              }`}
            >
              {t.label}
              <span
                className={`ml-2 rounded-ui px-1.5 py-0.5 text-xs ${
                  active ? 'bg-terracotta/15 text-terracotta-dark' : 'bg-ink/5 text-stone'
                }`}
              >
                {t.count}
              </span>
            </Link>
          );
        })}
      </div>

      {tab === 'directes' ? (
        bookings.length === 0 ? (
          <p className="rounded-ui bg-sand px-5 py-4 text-sm text-ink-mid">
            Les demandes envoyées depuis le formulaire du site apparaîtront ici.
          </p>
        ) : (
          <BookingsTable bookings={bookings} />
        )
      ) : (
        <PlatformBookings
          reservations={platform.reservations}
          sources={platform.sources}
          hasError={platformError}
          nightlyRates={pricing.nightlyRates}
        />
      )}
    </div>
  );
}
