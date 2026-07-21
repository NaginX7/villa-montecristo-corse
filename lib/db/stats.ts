// Statistiques du backoffice : occupation, revenus, conversion des demandes.
//
// Tout est calculé en JavaScript à partir des lignes brutes : le volume
// (quelques dizaines de séjours par an) ne justifie pas d'agrégats SQL, et
// cela évite de dépendre du comportement du driver, déjà pris en défaut.

import { getDb, isDatabaseConfigured } from './index';
import { bookings } from './schema';
import { DEFAULT_PRICING, nightsBetween, type PricingConfig } from '../pricing';

export type MonthStat = {
  month: number;
  nights: number;
  revenue: number;
  /** Nuits disponibles dans le mois, hors fermeture saisonnière. */
  capacity: number;
};

export type Stats = {
  year: number;
  availableYears: number[];
  /** Réservations confirmées uniquement. */
  confirmedCount: number;
  nightsBooked: number;
  revenue: number;
  /** Taux d'occupation sur les seuls mois d'ouverture. */
  occupancyRate: number;
  averageStay: number;
  /** Demandes reçues via le site, tous statuts confondus. */
  requestsReceived: number;
  requestsConfirmed: number;
  requestsPending: number;
  conversionRate: number;
  /** Commission qu'auraient prélevée les plateformes (~15 %) sur le direct. */
  commissionSaved: number;
  byMonth: MonthStat[];
};

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export async function getStats(
  year: number,
  pricing: PricingConfig = DEFAULT_PRICING
): Promise<Stats> {
  const empty: Stats = {
    year,
    availableYears: [year],
    confirmedCount: 0,
    nightsBooked: 0,
    revenue: 0,
    occupancyRate: 0,
    averageStay: 0,
    requestsReceived: 0,
    requestsConfirmed: 0,
    requestsPending: 0,
    conversionRate: 0,
    commissionSaved: 0,
    byMonth: [],
  };

  if (!isDatabaseConfigured()) return empty;

  const db = getDb();
  const rows = await db
    .select({
      status: bookings.status,
      source: bookings.source,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
      totalPrice: bookings.totalPrice,
      createdAt: bookings.createdAt,
    })
    .from(bookings);

  // Années présentes en base, pour proposer un sélecteur pertinent.
  const years = new Set<number>([new Date().getFullYear()]);
  for (const r of rows) years.add(parseISO(String(r.checkIn)).getFullYear());

  const byMonth: MonthStat[] = Array.from({ length: 12 }, (_, month) => ({
    month,
    nights: 0,
    revenue: 0,
    capacity: Object.prototype.hasOwnProperty.call(pricing.nightlyRates, month)
      ? daysInMonth(year, month)
      : 0,
  }));

  let nightsBooked = 0;
  let revenue = 0;
  let confirmedCount = 0;
  let requestsReceived = 0;
  let requestsConfirmed = 0;
  let requestsPending = 0;
  let directRevenue = 0;

  for (const r of rows) {
    const checkIn = parseISO(String(r.checkIn));
    const checkOut = parseISO(String(r.checkOut));
    const inYear = checkIn.getFullYear() === year;

    // Conversion : on compte les demandes reçues via le site, par année de séjour.
    if (r.source === 'direct' && inYear) {
      requestsReceived++;
      if (r.status === 'confirmed') requestsConfirmed++;
      if (r.status === 'pending') requestsPending++;
    }

    if (r.status !== 'confirmed' || !inYear) continue;

    confirmedCount++;
    const nights = nightsBetween(checkIn, checkOut);
    nightsBooked += nights;
    const price = r.totalPrice ?? 0;
    revenue += price;
    if (r.source === 'direct' || r.source === 'manual') directRevenue += price;

    // Répartition nuit par nuit : un séjour à cheval sur deux mois est ventilé
    // au prorata plutôt qu'attribué entièrement au mois d'arrivée.
    const perNight = nights > 0 ? price / nights : 0;
    const cursor = new Date(checkIn);
    for (let i = 0; i < nights; i++) {
      if (cursor.getFullYear() === year) {
        const m = cursor.getMonth();
        byMonth[m].nights += 1;
        byMonth[m].revenue += perNight;
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  const capacity = byMonth.reduce((sum, m) => sum + m.capacity, 0);

  return {
    year,
    availableYears: [...years].sort((a, b) => b - a),
    confirmedCount,
    nightsBooked,
    revenue: Math.round(revenue),
    occupancyRate: capacity > 0 ? Math.round((nightsBooked / capacity) * 100) : 0,
    averageStay: confirmedCount > 0 ? Math.round(nightsBooked / confirmedCount) : 0,
    requestsReceived,
    requestsConfirmed,
    requestsPending,
    conversionRate:
      requestsReceived > 0
        ? Math.round((requestsConfirmed / requestsReceived) * 100)
        : 0,
    // ~15 % : ordre de grandeur de la commission hôte prélevée par les
    // plateformes. Volontairement prudent, la commission voyageur en plus.
    commissionSaved: Math.round(directRevenue * 0.15),
    byMonth: byMonth.map((m) => ({ ...m, revenue: Math.round(m.revenue) })),
  };
}
