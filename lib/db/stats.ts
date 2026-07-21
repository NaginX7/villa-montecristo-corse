// Statistiques du backoffice : occupation, revenus, conversion des demandes.
//
// Deux sources aux natures différentes :
//  - la base : réservations directes, avec leur prix réel ;
//  - les flux iCal des plateformes : uniquement des dates. Un fichier .ics ne
//    transporte AUCUN montant, le chiffre d'affaires des plateformes est donc
//    une ESTIMATION au tarif du site, jamais un encaissement constaté.
//
// Tout est calculé en JavaScript à partir des lignes brutes : le volume
// (quelques dizaines de séjours par an) ne justifie pas d'agrégats SQL, et
// cela évite de dépendre du comportement du driver, déjà pris en défaut.

import { getDb, isDatabaseConfigured } from './index';
import { bookings } from './schema';
import { getPlatformAvailability, type Platform } from '../ical';
import {
  DEFAULT_PRICING,
  nightsBetween,
  pricePerNight,
  type PricingConfig,
} from '../pricing';

export type Channel = 'direct' | Platform;

export const CHANNEL_LABELS: Record<Channel, string> = {
  direct: 'Réservation directe',
  airbnb: 'Airbnb',
  abritel: 'Abritel',
  booking: 'Booking.com',
};

export type ChannelStat = {
  channel: Channel;
  nights: number;
  revenue: number;
  /** Vrai si le montant est estimé au tarif du site, faute de prix dans l'iCal. */
  estimated: boolean;
};

export type MonthStat = {
  month: number;
  nights: number;
  revenue: number;
  capacity: number;
  /** Séjours ayant au moins une nuit dans le mois. Un séjour à cheval sur
   *  deux mois est donc compté dans chacun : il y occupe bien la villa. */
  bookings: number;
  /** Vrai si une partie du chiffre du mois vient d'une plateforme, donc
   *  estimée. Se calcule par mois : un mois sans séjour plateforme affiche un
   *  montant exact, même si l'année en contient. */
  hasEstimates: boolean;
};

export type Stats = {
  year: number;
  availableYears: number[];
  confirmedCount: number;
  nightsBooked: number;
  revenue: number;
  occupancyRate: number;
  averageStay: number;
  requestsReceived: number;
  requestsConfirmed: number;
  requestsPending: number;
  conversionRate: number;
  commissionSaved: number;
  byMonth: MonthStat[];
  byChannel: ChannelStat[];
  /** Nuits fermées par l'hôte sur une plateforme : exclues de l'occupation. */
  blockedNights: number;
  /** Vrai si au moins un flux plateforme n'a pas répondu. */
  platformsIncomplete: boolean;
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
  const byMonth: MonthStat[] = Array.from({ length: 12 }, (_, month) => ({
    month,
    nights: 0,
    revenue: 0,
    capacity: Object.prototype.hasOwnProperty.call(pricing.nightlyRates, month)
      ? daysInMonth(year, month)
      : 0,
    bookings: 0,
    hasEstimates: false,
  }));

  const channels = new Map<Channel, ChannelStat>();
  const bump = (
    channel: Channel,
    nights: number,
    revenue: number,
    estimated: boolean
  ) => {
    const current = channels.get(channel) ?? {
      channel,
      nights: 0,
      revenue: 0,
      estimated,
    };
    current.nights += nights;
    current.revenue += revenue;
    channels.set(channel, current);
  };

  const years = new Set<number>([new Date().getFullYear()]);
  let nightsBooked = 0;
  let revenue = 0;
  let confirmedCount = 0;
  let requestsReceived = 0;
  let requestsConfirmed = 0;
  let requestsPending = 0;
  let directRevenue = 0;
  let blockedNights = 0;

  /** Ventile un séjour nuit par nuit : un séjour à cheval sur deux mois est
   *  réparti au prorata plutôt qu'attribué au seul mois d'arrivée. */
  const spread = (
    from: Date,
    nights: number,
    perNight: number,
    estimated: boolean
  ) => {
    const cursor = new Date(from);
    // Un séjour n'est compté qu'une fois par mois, même s'il y occupe
    // plusieurs nuits.
    const touched = new Set<number>();
    for (let i = 0; i < nights; i++) {
      if (cursor.getFullYear() === year) {
        byMonth[cursor.getMonth()].nights += 1;
        byMonth[cursor.getMonth()].revenue += perNight;
        touched.add(cursor.getMonth());
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    for (const m of touched) {
      byMonth[m].bookings += 1;
      if (estimated) byMonth[m].hasEstimates = true;
    }
  };

  // ---- Réservations directes (base de données) ----
  if (isDatabaseConfigured()) {
    const rows = await getDb()
      .select({
        status: bookings.status,
        source: bookings.source,
        checkIn: bookings.checkIn,
        checkOut: bookings.checkOut,
        totalPrice: bookings.totalPrice,
      })
      .from(bookings);

    for (const r of rows) {
      const checkIn = parseISO(String(r.checkIn));
      const checkOut = parseISO(String(r.checkOut));
      years.add(checkIn.getFullYear());
      const inYear = checkIn.getFullYear() === year;

      if (r.source === 'direct' && inYear) {
        requestsReceived++;
        if (r.status === 'confirmed') requestsConfirmed++;
        if (r.status === 'pending') requestsPending++;
      }

      if (r.status !== 'confirmed' || !inYear) continue;

      confirmedCount++;
      const nights = nightsBetween(checkIn, checkOut);
      const price = r.totalPrice ?? 0;
      nightsBooked += nights;
      revenue += price;
      directRevenue += price;
      bump('direct', nights, price, false);
      spread(checkIn, nights, nights > 0 ? price / nights : 0, false);
    }
  }

  // ---- Réservations des plateformes (flux iCal) ----
  let platformsIncomplete = false;
  try {
    const { ranges, sources } = await getPlatformAvailability();
    platformsIncomplete = sources.some((s) => !s.ok);

    for (const range of ranges) {
      // Bornes incluses côté iCal : +1 pour obtenir le nombre de nuits.
      const nights = nightsBetween(range.from, range.to) + 1;
      if (nights <= 0) continue;

      // On ne compte que les nuits tombant dans l'année demandée : un séjour
      // du 28 décembre au 3 janvier concerne deux exercices.
      let nightsThisYear = 0;
      let estimatedRevenue = 0;
      const cursor = new Date(range.from);
      for (let i = 0; i < nights; i++) {
        if (cursor.getFullYear() === year) {
          nightsThisYear++;
          estimatedRevenue += pricePerNight(cursor, pricing);
        }
        years.add(cursor.getFullYear());
        cursor.setDate(cursor.getDate() + 1);
      }
      if (nightsThisYear === 0) continue;

      // Une date fermée par l'hôte n'est pas une vente : elle ne doit gonfler
      // ni l'occupation ni le chiffre d'affaires.
      if (range.kind === 'blocked') {
        blockedNights += nightsThisYear;
        continue;
      }

      confirmedCount++;
      nightsBooked += nightsThisYear;
      revenue += estimatedRevenue;
      bump(range.platform, nightsThisYear, estimatedRevenue, true);
      spread(
        range.from,
        nights,
        nightsThisYear > 0 ? estimatedRevenue / nightsThisYear : 0,
        true
      );
    }
  } catch (err) {
    console.error('[stats] flux plateformes indisponibles', err);
    platformsIncomplete = true;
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
    // plateformes, appliqué au seul chiffre d'affaires encaissé en direct.
    commissionSaved: Math.round(directRevenue * 0.15),
    byMonth: byMonth.map((m) => ({ ...m, revenue: Math.round(m.revenue) })),
    byChannel: [...channels.values()]
      .map((c) => ({ ...c, revenue: Math.round(c.revenue) }))
      .sort((a, b) => b.nights - a.nights),
    blockedNights,
    platformsIncomplete,
  };
}
