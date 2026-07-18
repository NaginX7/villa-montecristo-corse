// Disponibilités : périodes déjà réservées + fermeture saisonnière.

import { isWithinInterval, startOfDay } from 'date-fns';
import type { Matcher } from 'react-day-picker';
import { isDateOpen } from './pricing';

export type DateRange = { from: Date; to: Date };

// ⚠️ À RENSEIGNER : séjours déjà réservés, au format AAAA-MM-JJ (bornes incluses).
// Volontairement vide — mieux vaut ne rien bloquer que bloquer de vraies dates
// disponibles. Chaque demande étant validée manuellement par les propriétaires,
// un conflit éventuel se règle à ce moment-là.
// Idéalement, synchroniser plus tard le calendrier iCal d'Airbnb.
const BLOCKED_RANGES_RAW: { from: string; to: string }[] = [];

function parse(d: string): Date {
  // Date locale à minuit, pour éviter les décalages de fuseau.
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
}

export const blockedRanges: DateRange[] = BLOCKED_RANGES_RAW.map((r) => ({
  from: parse(r.from),
  to: parse(r.to),
}));

// Matchers passés à react-day-picker (`disabled`) :
// passé + mois de fermeture (décembre → avril) + séjours déjà réservés.
export const disabledDays: Matcher[] = [
  { before: startOfDay(new Date()) },
  (date: Date) => !isDateOpen(date),
  ...blockedRanges,
];

export function isDateBlocked(date: Date): boolean {
  const d = startOfDay(date);
  if (d < startOfDay(new Date())) return true;
  if (!isDateOpen(d)) return true;
  return blockedRanges.some((range) =>
    isWithinInterval(d, { start: range.from, end: range.to })
  );
}

// Vérifie qu'aucune nuit de l'intervalle [from, to) n'est indisponible.
export function isRangeAvailable(from: Date, to: Date): boolean {
  const cursor = startOfDay(new Date(from));
  const end = startOfDay(new Date(to));
  if (cursor >= end) return false;
  while (cursor < end) {
    if (isDateBlocked(cursor)) return false;
    cursor.setDate(cursor.getDate() + 1);
  }
  return true;
}
