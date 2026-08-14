// Accès aux réservations et aux périodes bloquées.
//
// Toutes les dates circulent en chaînes ISO `AAAA-MM-JJ` : c'est le format
// renvoyé par le type `date` de Postgres, et il évite toute conversion de
// fuseau horaire entre la base, le serveur et le navigateur.

import { desc, eq } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from './index';
import {
  blockedPeriods,
  bookings,
  type Booking,
  type BookingSource,
  type BookingStatus,
  type NewBooking,
} from './schema';

/** Statuts qui occupent réellement la villa. Une réservation annulée libère
 *  les dates ; une demande en attente les retient, pour éviter que deux
 *  voyageurs demandent la même semaine. */
const OCCUPYING_STATUSES: BookingStatus[] = ['pending', 'confirmed'];

export type BookingRange = { from: string; to: string };

function shiftISO(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

export async function createBooking(input: {
  source: BookingSource;
  status?: BookingStatus;
  checkIn: string;
  checkOut: string;
  guests: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  message?: string;
  totalPrice?: number;
  nights?: number;
}): Promise<Booking> {
  const db = getDb();
  const payload: NewBooking = {
    source: input.source,
    status: input.status ?? 'pending',
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    firstName: input.firstName ?? null,
    lastName: input.lastName ?? null,
    email: input.email ?? null,
    phone: input.phone ?? null,
    message: input.message ?? null,
    totalPrice: input.totalPrice ?? null,
    nights: input.nights ?? null,
  };
  const [row] = await db.insert(bookings).values(payload).returning();
  return row;
}

/** Trace le résultat de l'envoi des emails, pour qu'un échec Resend soit
 *  visible dans le backoffice au lieu de passer inaperçu. */
export async function setBookingEmailStatus(
  id: number,
  status: 'sent' | 'failed' | 'skipped',
  error?: string
): Promise<void> {
  const db = getDb();
  await db
    .update(bookings)
    .set({ emailStatus: status, emailError: error?.slice(0, 500) ?? null })
    .where(eq(bookings.id, id));
}

export async function listBookings(): Promise<Booking[]> {
  const db = getDb();
  return db.select().from(bookings).orderBy(desc(bookings.createdAt));
}

export async function updateBookingStatus(
  id: number,
  status: BookingStatus
): Promise<Booking | null> {
  const db = getDb();
  const [row] = await db
    .update(bookings)
    .set({ status, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning();
  return row ?? null;
}

export async function getBookingStatus(id: number): Promise<BookingStatus | null> {
  const db = getDb();
  const [row] = await db
    .select({ status: bookings.status })
    .from(bookings)
    .where(eq(bookings.id, id));
  return (row?.status as BookingStatus) ?? null;
}

/** Nombre de jours calendaires entre aujourd'hui et une date ISO (AAAA-MM-JJ). */
function daysUntil(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** Séjours à relancer avant l'arrivée : confirmés, avec email, arrivée dans 1 à
 *  `within` jours, et pas encore relancés. La fenêtre (au lieu d'un J-7 strict)
 *  rattrape les réservations confirmées tardivement ou un cron qui aurait sauté
 *  un jour ; l'horodatage `reminderSentAt` évite tout doublon. */
export async function listBookingsForReminder(within = 7): Promise<Booking[]> {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();
  const rows = await db.select().from(bookings);
  return rows.filter((b) => {
    if (b.status !== 'confirmed') return false;
    if (!b.email) return false;
    if (b.reminderSentAt) return false;
    const d = daysUntil(String(b.checkIn));
    return d >= 1 && d <= within;
  });
}

export async function markReminderSent(id: number): Promise<void> {
  const db = getDb();
  await db
    .update(bookings)
    .set({ reminderSentAt: new Date() })
    .where(eq(bookings.id, id));
}

/** Suppression définitive. Volontairement sans filet applicatif ici : c'est
 *  l'API qui vérifie que la demande a bien été refusée au préalable. */
export async function deleteBooking(id: number): Promise<void> {
  const db = getDb();
  await db.delete(bookings).where(eq(bookings.id, id));
}

/** Nuits occupées, bornes incluses, à partir d'aujourd'hui.
 *  `checkOut` est un jour de départ : la dernière nuit occupée est la veille. */
export async function getOccupiedRanges(): Promise<BookingRange[]> {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  // Requêtes volontairement simples, puis filtrage en JavaScript.
  // Une clause `inArray` combinée à un `Promise.all` se comportait
  // différemment une fois compilée pour Vercel et ne remontait aucune ligne.
  // Le volume (quelques dizaines de séjours par an) rend ce filtrage gratuit.
  const reserved = await db
    .select({
      status: bookings.status,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
    })
    .from(bookings);

  const blocked = await db
    .select({ startDate: blockedPeriods.startDate, endDate: blockedPeriods.endDate })
    .from(blockedPeriods);

  const ranges: BookingRange[] = [];

  for (const r of reserved) {
    if (!OCCUPYING_STATUSES.includes(r.status as BookingStatus)) continue;
    const checkOut = String(r.checkOut);
    const checkIn = String(r.checkIn);
    if (checkOut < todayISO) continue; // séjour déjà passé
    const lastNight = shiftISO(checkOut, -1);
    if (lastNight >= checkIn) ranges.push({ from: checkIn, to: lastNight });
  }
  // Les périodes bloquées ont déjà une borne de fin incluse.
  for (const b of blocked) {
    const end = String(b.endDate);
    if (end < todayISO) continue;
    ranges.push({ from: String(b.startDate), to: end });
  }

  return ranges;
}

/** Plages occupées avec leur origine, pour colorer le calendrier du backoffice. */
export type SourcedRange = BookingRange & {
  origin: 'direct' | 'manual';
  label: string;
  bookingId?: number;
};

export async function getCalendarRanges(): Promise<SourcedRange[]> {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();

  const reserved = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      source: bookings.source,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
      firstName: bookings.firstName,
      lastName: bookings.lastName,
    })
    .from(bookings);

  const blocks = await db.select().from(blockedPeriods);

  const ranges: SourcedRange[] = [];

  for (const r of reserved) {
    if (!OCCUPYING_STATUSES.includes(r.status as BookingStatus)) continue;
    const checkIn = String(r.checkIn);
    const lastNight = shiftISO(String(r.checkOut), -1);
    if (lastNight < checkIn) continue;
    const name = [r.firstName, r.lastName].filter(Boolean).join(' ') || 'Sans nom';
    ranges.push({
      from: checkIn,
      to: lastNight,
      origin: 'direct',
      label: `${name}${r.status === 'pending' ? ' (en attente)' : ''}`,
      bookingId: r.id,
    });
  }

  for (const b of blocks) {
    ranges.push({
      from: String(b.startDate),
      to: String(b.endDate),
      origin: 'manual',
      label: b.reason || 'Indisponible',
      bookingId: b.id,
    });
  }

  return ranges;
}

/** Séjours à publier dans le calendrier .ics destiné aux plateformes.
 *  Volontairement limité aux réservations CONFIRMÉES et aux blocages manuels :
 *  une simple demande en attente, qui peut être refusée, ne doit pas fermer
 *  les dates sur Airbnb ou Booking. */
export async function getExportableRanges(): Promise<
  { from: string; to: string; summary: string; uid: string }[]
> {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();

  const reserved = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      checkIn: bookings.checkIn,
      checkOut: bookings.checkOut,
    })
    .from(bookings);

  const blocks = await db.select().from(blockedPeriods);

  const out: { from: string; to: string; summary: string; uid: string }[] = [];

  for (const r of reserved) {
    if (r.status !== 'confirmed') continue;
    // DTEND est exclusif dans un .ics : la date de départ convient telle quelle.
    out.push({
      from: String(r.checkIn),
      to: String(r.checkOut),
      summary: 'Réservé (site officiel)',
      uid: `booking-${r.id}@villa-montecristo-corse.fr`,
    });
  }

  for (const b of blocks) {
    out.push({
      from: String(b.startDate),
      to: shiftISO(String(b.endDate), 1), // borne incluse -> exclusive
      summary: b.reason || 'Indisponible',
      uid: `block-${b.id}@villa-montecristo-corse.fr`,
    });
  }

  return out;
}

export async function listBlockedPeriods() {
  const db = getDb();
  return db.select().from(blockedPeriods).orderBy(blockedPeriods.startDate);
}

export async function createBlockedPeriod(input: {
  startDate: string;
  endDate: string;
  reason?: string;
}) {
  const db = getDb();
  const [row] = await db
    .insert(blockedPeriods)
    .values({
      startDate: input.startDate,
      endDate: input.endDate,
      reason: input.reason?.slice(0, 200) || null,
    })
    .returning();
  return row;
}

export async function deleteBlockedPeriod(id: number): Promise<void> {
  const db = getDb();
  await db.delete(blockedPeriods).where(eq(blockedPeriods.id, id));
}

/** Vrai si un séjour [checkIn, checkOut) chevauche une réservation existante. */
export async function hasConflict(
  checkIn: string,
  checkOut: string
): Promise<boolean> {
  const ranges = await getOccupiedRanges();
  const lastNight = shiftISO(checkOut, -1);
  return ranges.some((r) => checkIn <= r.to && r.from <= lastNight);
}

export { OCCUPYING_STATUSES };
export type { Booking, BookingStatus, BookingSource };
