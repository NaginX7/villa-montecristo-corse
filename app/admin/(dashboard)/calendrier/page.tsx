import { isDatabaseConfigured } from '@/lib/db';
import { getCalendarRanges, listBlockedPeriods } from '@/lib/db/bookings';
import { getPlatformAvailability } from '@/lib/ical';
import { CalendarView } from '@/components/admin/CalendarView';
import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

function toISO(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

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

  // Réservations issues des plateformes : lues en direct, jamais stockées.
  let platformRanges: { from: string; to: string }[] = [];
  let platformError = false;
  try {
    const { ranges: p } = await getPlatformAvailability();
    platformRanges = p.map((r) => ({ from: toISO(r.from), to: toISO(r.to) }));
  } catch {
    platformError = true;
  }

  const exportToken = process.env.ICAL_EXPORT_TOKEN ?? null;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

  return (
    <CalendarView
      ranges={ranges}
      platformRanges={platformRanges}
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
