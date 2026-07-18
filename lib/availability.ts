// Logique des dates bloquées (séjours déjà réservés, fermetures).
// À terme, ces données viendront d'un calendrier iCal ou d'une base de données.

import { isWithinInterval, startOfDay } from 'date-fns';

export type DateRange = { from: Date; to: Date };

// Périodes déjà réservées / indisponibles. Dates au format AAAA-MM-JJ.
const BLOCKED_RANGES_RAW: { from: string; to: string }[] = [
  { from: '2026-07-04', to: '2026-07-18' },
  { from: '2026-08-08', to: '2026-08-22' },
  { from: '2026-09-12', to: '2026-09-19' },
];

function parse(d: string): Date {
  // Construit une date locale à minuit pour éviter les décalages de fuseau.
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
}

export const blockedRanges: DateRange[] = BLOCKED_RANGES_RAW.map((r) => ({
  from: parse(r.from),
  to: parse(r.to),
}));

// Matchers passés à react-day-picker (`disabled`) : passé + plages réservées.
export const disabledDays = [
  { before: startOfDay(new Date()) },
  ...blockedRanges,
];

export function isDateBlocked(date: Date): boolean {
  const d = startOfDay(date);
  if (d < startOfDay(new Date())) return true;
  return blockedRanges.some((range) =>
    isWithinInterval(d, { start: range.from, end: range.to })
  );
}

// Vérifie qu'aucune nuit de l'intervalle [from, to) n'est bloquée.
export function isRangeAvailable(from: Date, to: Date): boolean {
  const cursor = startOfDay(new Date(from));
  const end = startOfDay(new Date(to));
  while (cursor < end) {
    if (isDateBlocked(cursor)) return false;
    cursor.setDate(cursor.getDate() + 1);
  }
  return true;
}
