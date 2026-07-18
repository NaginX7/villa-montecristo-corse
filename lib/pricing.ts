// Tarification du séjour, mois par mois.
// Le prix total additionne le tarif de chaque nuit : un séjour à cheval sur
// deux mois est donc facturé au plus juste (ex. 28 juin → 3 juillet).

export const CLEANING_FEE = 150; // € — forfait ménage, ajouté à chaque séjour
export const MIN_NIGHTS = 6;

// Tarifs par nuit, en euros. Clé = mois (0 = janvier ... 11 = décembre).
// La villa est FERMÉE de décembre à avril : ces mois n'ont volontairement
// aucun tarif, et sont bloqués dans le calendrier (voir lib/availability.ts).
export const NIGHTLY_RATES: Readonly<Record<number, number>> = {
  4: 271, // mai
  5: 306, // juin
  6: 460, // juillet
  7: 543, // août
  8: 235, // septembre
  9: 235, // octobre
  10: 188, // novembre
};

export const OPEN_SEASON_LABEL = 'de mai à novembre';

export function isMonthOpen(month: number): boolean {
  return Object.prototype.hasOwnProperty.call(NIGHTLY_RATES, month);
}

export function isDateOpen(date: Date): boolean {
  return isMonthOpen(date.getMonth());
}

export function pricePerNight(date: Date): number {
  return NIGHTLY_RATES[date.getMonth()] ?? 0;
}

// Tarif le plus bas de la saison — alimente le « à partir de » du site.
export const PRICE_FROM = Math.min(...Object.values(NIGHTLY_RATES));

// Nombre de nuits entre deux dates (départ exclu).
export function nightsBetween(checkIn: Date, checkOut: Date): number {
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const a = Date.UTC(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate());
  const b = Date.UTC(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate());
  return Math.max(0, Math.round((b - a) / MS_PER_DAY));
}

export type PriceBreakdown = {
  nights: number;
  accommodation: number; // somme des nuits
  cleaningFee: number;
  total: number;
  averagePerNight: number;
  // Nuits tombant dans un mois de fermeture : si > 0, le séjour n'est pas réservable.
  closedNights: number;
  // Estimation du même séjour via une plateforme (frais de service ~20 %)
  platformTotal: number;
  savings: number;
};

export function calcPrice(checkIn: Date | null, checkOut: Date | null): PriceBreakdown {
  const empty: PriceBreakdown = {
    nights: 0,
    accommodation: 0,
    cleaningFee: CLEANING_FEE,
    total: 0,
    averagePerNight: 0,
    closedNights: 0,
    platformTotal: 0,
    savings: 0,
  };

  if (!checkIn || !checkOut) return empty;

  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) return empty;

  let accommodation = 0;
  let closedNights = 0;
  const cursor = new Date(checkIn);
  for (let i = 0; i < nights; i++) {
    if (isDateOpen(cursor)) {
      accommodation += pricePerNight(cursor);
    } else {
      closedNights++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const total = accommodation + CLEANING_FEE;
  // Sur les plateformes, les frais de service voyageur tournent autour de 20 %.
  const platformTotal = Math.round(total * 1.2);
  const savings = platformTotal - total;
  const openNights = nights - closedNights;

  return {
    nights,
    accommodation,
    cleaningFee: CLEANING_FEE,
    total,
    averagePerNight: openNights > 0 ? Math.round(accommodation / openNights) : 0,
    closedNights,
    platformTotal,
    savings,
  };
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
