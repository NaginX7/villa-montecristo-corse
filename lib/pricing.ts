// Tarification du séjour, mois par mois.
// Le prix total additionne le tarif de chaque nuit : un séjour à cheval sur
// deux mois est donc facturé au plus juste (ex. 28 juin → 3 juillet).

// ⚠️ À CONFIRMER : forfait ménage et séjour minimum n'ont pas encore été
// communiqués par le propriétaire.
export const CLEANING_FEE = 150; // € — PLACEHOLDER
export const MIN_NIGHTS = 2; // PLACEHOLDER (souvent 7 en haute saison)

// Tarif appliqué aux mois non communiqués (novembre → avril).
// ⚠️ À CONFIRMER : la villa est-elle seulement louée hors saison ?
const OFF_SEASON_RATE = 235;

// Tarifs par nuit, en euros. Index 0 = janvier ... 11 = décembre.
export const NIGHTLY_RATES: readonly number[] = [
  OFF_SEASON_RATE, // janvier    — à confirmer
  OFF_SEASON_RATE, // février    — à confirmer
  OFF_SEASON_RATE, // mars       — à confirmer
  OFF_SEASON_RATE, // avril      — à confirmer
  271, // mai
  306, // juin
  460, // juillet
  543, // août
  235, // septembre
  235, // octobre
  OFF_SEASON_RATE, // novembre   — à confirmer
  OFF_SEASON_RATE, // décembre   — à confirmer
];

// Tarif le plus bas de l'année — sert au « à partir de » affiché sur le site.
export const PRICE_FROM = Math.min(...NIGHTLY_RATES);

export function pricePerNight(date: Date): number {
  return NIGHTLY_RATES[date.getMonth()];
}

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
    platformTotal: 0,
    savings: 0,
  };

  if (!checkIn || !checkOut) return empty;

  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) return empty;

  let accommodation = 0;
  const cursor = new Date(checkIn);
  for (let i = 0; i < nights; i++) {
    accommodation += pricePerNight(cursor);
    cursor.setDate(cursor.getDate() + 1);
  }

  const total = accommodation + CLEANING_FEE;
  // Sur les plateformes, les frais de service voyageur tournent autour de 20 %.
  const platformTotal = Math.round(total * 1.2);
  const savings = platformTotal - total;

  return {
    nights,
    accommodation,
    cleaningFee: CLEANING_FEE,
    total,
    averagePerNight: Math.round(accommodation / nights),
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
