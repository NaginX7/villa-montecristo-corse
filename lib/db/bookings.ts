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
): Promise<void> {
  const db = getDb();
  await db
    .update(bookings)
    .set({ status, updatedAt: new Date() })
    .where(eq(bookings.id, id));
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

/** Diagnostic temporaire, activé par DEBUG_AVAILABILITY=1.
 *  Ne renvoie aucune donnée personnelle : uniquement des compteurs et la date
 *  de référence utilisée par le filtre. */
export async function getDebugSnapshot(): Promise<string> {
  const db = getDb();
  const all = await db
    .select({ id: bookings.id, status: bookings.status, checkOut: bookings.checkOut })
    .from(bookings);
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const futures = all.filter((b) => String(b.checkOut) >= todayISO).length;
  return `total=${all.length} futures=${futures} today=${todayISO} statuts=${all
    .map((b) => b.status)
    .join(',')}`;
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
