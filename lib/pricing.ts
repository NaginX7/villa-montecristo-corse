// Calcul du prix d'un séjour selon la saison.
// Les tarifs sont par nuit, en euros.

export const CLEANING_FEE = 150; // ménage de fin de séjour, inclus dans le total
export const MIN_NIGHTS = 2;

export type SeasonKey = 'basse' | 'moyenne' | 'haute';

export const SEASON_RATES: Record<SeasonKey, number> = {
  basse: 190,
  moyenne: 320,
  haute: 490,
};

export const SEASON_LABELS: Record<SeasonKey, string> = {
  basse: 'Basse saison',
  moyenne: 'Moyenne saison',
  haute: 'Haute saison',
};

// Saison déterminée par le mois (0 = janvier ... 11 = décembre).
export function seasonForDate(date: Date): SeasonKey {
  const month = date.getMonth();
  if (month === 6 || month === 7) return 'haute'; // juillet, août
  if (month === 5 || month === 8) return 'moyenne'; // juin, septembre
  return 'basse';
}

export function pricePerNight(date: Date): number {
  return SEASON_RATES[seasonForDate(date)];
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
  // Estimation de ce que coûterait le même séjour via une plateforme (commission ~20 %)
  platformTotal: number;
  savings: number;
};

// Calcule le prix total en additionnant le tarif de chaque nuit (le tarif
// peut changer si le séjour est à cheval sur deux saisons).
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
  // Sur les plateformes, frais de service ~20 % à la charge du voyageur.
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
