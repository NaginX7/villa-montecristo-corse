import { isDatabaseConfigured } from '@/lib/db';
import { getCalendarRanges, listBlockedPeriods } from '@/lib/db/bookings';
import { getPlatformReservations } from '@/lib/ical';
import { CalendarView, type CalendarStay } from '@/components/admin/CalendarView';
import { ComingSoon } from '@/components/admin/ComingSoon';
import { anchorId } from '@/lib/anchor';

export const dynamic = 'force-dynamic';

export default async function CalendrierPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ComingSoon
        title="Calendrier"
        intro="Une vue consolidée de toutes vos disponibilités, quelle que soit leur origine."
        features={[
          'Voir les nuits réservées en direct, sur Airbnb, Abritel et Booking',
          'Bloquer des dates à la main (travaux, séjour personnel)',
          'Publier votre calendrier pour que les plateformes bloquent vos réservations directes',
        ]}
      />
    );
  }

  const [ranges, blocks] = await Promise.all([
    getCalendarRanges(),
    listBlockedPeriods(),
  ]);

  // Réservations des plateformes, avec le nom du voyageur quand il est fourni.
  let platformError = false;
  let platformStays: CalendarStay[] = [];
  try {
    const { reservations } = await getPlatformReservations();
    platformStays = reservations.map((r) => ({
      id: anchorId('res', r.id),
      from: r.from,
      to: r.to,
      channel: r.platform,
      label: r.guestName ?? 'Séjour réservé',
      href: `/admin/reservations?onglet=plateformes#${anchorId('res', r.id)}`,
    }));
  } catch {
    platformError = true;
  }

  const directStays: CalendarStay[] = ranges
    .filter((r) => r.origin === 'direct')
    .map((r) => ({
      id: `booking-${r.bookingId}`,
      from: r.from,
      to: r.to,
      channel: 'direct',
      label: r.label,
      href: `/admin/reservations?onglet=directes#booking-${r.bookingId}`,
    }));

  const manualStays: CalendarStay[] = ranges
    .filter((r) => r.origin === 'manual')
    .map((r) => ({
      id: `block-${r.bookingId}`,
      from: r.from,
      to: r.to,
      channel: 'manual',
      label: r.label,
      href: null, // les blocages se gèrent sur cette page même
    }));

  const exportToken = process.env.ICAL_EXPORT_TOKEN ?? null;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

  return (
    <CalendarView
      stays={[...directStays, ...platformStays, ...manualStays]}
      platformError={platformError}
      blocks={blocks.map((b) => ({
        id: b.id,
        startDate: String(b.startDate),
        endDate: String(b.endDate),
        reason: b.reason,
      }))}
      exportUrl={exportToken ? `${siteUrl}/api/ical/${exportToken}` : null}
    />
  );
}
