// Tarification du séjour, mois par mois.
//
// Les tarifs sont modifiables depuis le backoffice : toutes les fonctions
// acceptent donc une configuration. `DEFAULT_PRICING` sert de repli si la base
// est absente ou injoignable — le site continue alors d'afficher des prix
// cohérents plutôt que de tomber en panne.

export type PricingConfig = {
  /** Tarif par nuit, en euros. Clé = mois (0 = janvier ... 11 = décembre).
   *  Un mois absent signifie que la villa est FERMÉE. */
  nightlyRates: Record<number, number>;
  cleaningFee: number;
  minNights: number;
};

export const DEFAULT_PRICING: PricingConfig = {
  nightlyRates: {
    4: 271, // mai
    5: 306, // juin
    6: 460, // juillet
    7: 543, // août
    8: 235, // septembre
    9: 235, // octobre
    10: 188, // novembre
  },
  cleaningFee: 150,
  minNights: 6,
};

export const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

// Conservés pour les appels qui n'ont pas besoin de configuration dynamique.
export const CLEANING_FEE = DEFAULT_PRICING.cleaningFee;
export const MIN_NIGHTS = DEFAULT_PRICING.minNights;
export const NIGHTLY_RATES = DEFAULT_PRICING.nightlyRates;

export function isMonthOpen(month: number, config: PricingConfig = DEFAULT_PRICING) {
  return Object.prototype.hasOwnProperty.call(config.nightlyRates, month);
}

export function isDateOpen(date: Date, config: PricingConfig = DEFAULT_PRICING) {
  return isMonthOpen(date.getMonth(), config);
}

export function pricePerNight(date: Date, config: PricingConfig = DEFAULT_PRICING) {
  return config.nightlyRates[date.getMonth()] ?? 0;
}

/** Tarif le plus bas de la saison — alimente le « à partir de » du site. */
export function priceFrom(config: PricingConfig = DEFAULT_PRICING): number {
  const values = Object.values(config.nightlyRates);
  return values.length ? Math.min(...values) : 0;
}

export const PRICE_FROM = priceFrom(DEFAULT_PRICING);

/** Libellé de la saison d'ouverture, calculé depuis les mois renseignés. */
export function openSeasonLabel(config: PricingConfig = DEFAULT_PRICING): string {
  const months = Object.keys(config.nightlyRates)
    .map(Number)
    .sort((a, b) => a - b);
  if (months.length === 0) return 'sur demande';
  if (months.length === 12) return 'toute l’année';
  const first = MONTH_NAMES[months[0]].toLowerCase();
  const last = MONTH_NAMES[months[months.length - 1]].toLowerCase();
  return first === last ? `en ${first}` : `de ${first} à ${last}`;
}

export const OPEN_SEASON_LABEL = openSeasonLabel(DEFAULT_PRICING);

/** Nombre de nuits entre deux dates (départ exclu). */
export function nightsBetween(checkIn: Date, checkOut: Date): number {
  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const a = Date.UTC(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate());
  const b = Date.UTC(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate());
  return Math.max(0, Math.round((b - a) / MS_PER_DAY));
}

export type PriceBreakdown = {
  nights: number;
  accommodation: number;
  cleaningFee: number;
  total: number;
  averagePerNight: number;
  closedNights: number;
  platformTotal: number;
  savings: number;
};

export function calcPrice(
  checkIn: Date | null,
  checkOut: Date | null,
  config: PricingConfig = DEFAULT_PRICING
): PriceBreakdown {
  const empty: PriceBreakdown = {
    nights: 0,
    accommodation: 0,
    cleaningFee: config.cleaningFee,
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
    if (isDateOpen(cursor, config)) {
      accommodation += pricePerNight(cursor, config);
    } else {
      closedNights++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  const total = accommodation + config.cleaningFee;
  // Sur les plateformes, les frais de service voyageur tournent autour de 20 %.
  const platformTotal = Math.round(total * 1.2);
  const openNights = nights - closedNights;

  return {
    nights,
    accommodation,
    cleaningFee: config.cleaningFee,
    total,
    averagePerNight: openNights > 0 ? Math.round(accommodation / openNights) : 0,
    closedNights,
    platformTotal,
    savings: platformTotal - total,
  };
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
