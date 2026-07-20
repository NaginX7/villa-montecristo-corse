import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { deleteBooking, getBookingStatus, updateBookingStatus } from '@/lib/db/bookings';
import { BOOKING_STATUSES, type BookingStatus } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Le middleware protège déjà /admin, mais pas /api : on revalide la session ici,
// sinon n'importe qui pourrait modifier un statut avec une simple requête.
async function requireAdmin(): Promise<boolean> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return Boolean(await verifySessionToken(token));
}

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let id: unknown;
  let status: unknown;
  try {
    const body = await request.json();
    id = body?.id;
    status = body?.status;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (typeof id !== 'number' || !Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }
  if (typeof status !== 'string' || !BOOKING_STATUSES.includes(status as BookingStatus)) {
    return NextResponse.json({ error: 'Statut invalide.' }, { status: 400 });
  }

  try {
    await updateBookingStatus(id, status as BookingStatus);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin] mise a jour du statut impossible', err);
    return NextResponse.json({ error: 'Mise à jour impossible.' }, { status: 500 });
  }
}

// Suppression définitive d'une demande.
export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let id: unknown;
  try {
    const body = await request.json();
    id = body?.id;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (typeof id !== 'number' || !Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }

  try {
    const status = await getBookingStatus(id);
    if (status === null) {
      return NextResponse.json({ error: 'Demande introuvable.' }, { status: 404 });
    }
    // Garde-fou : on ne supprime que ce qui a été refusé au préalable. Sans
    // cette vérification côté serveur, une requête forgée pourrait effacer une
    // réservation confirmée — action irréversible.
    if (status !== 'cancelled') {
      return NextResponse.json(
        { error: 'Seule une demande refusée peut être supprimée.' },
        { status: 409 }
      );
    }

    await deleteBooking(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin] suppression impossible', err);
    return NextResponse.json({ error: 'Suppression impossible.' }, { status: 500 });
  }
}
