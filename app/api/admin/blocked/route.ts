import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { createBlockedPeriod, deleteBlockedPeriod } from '@/lib/db/bookings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function requireAdmin(): Promise<boolean> {
  return Boolean(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value));
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let startDate: unknown;
  let endDate: unknown;
  let reason: unknown;
  try {
    const body = await request.json();
    startDate = body?.startDate;
    endDate = body?.endDate;
    reason = body?.reason;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (typeof startDate !== 'string' || !ISO_DATE.test(startDate)) {
    return NextResponse.json({ error: 'Date de début invalide.' }, { status: 400 });
  }
  if (typeof endDate !== 'string' || !ISO_DATE.test(endDate)) {
    return NextResponse.json({ error: 'Date de fin invalide.' }, { status: 400 });
  }
  if (endDate < startDate) {
    return NextResponse.json(
      { error: 'La date de fin doit suivre la date de début.' },
      { status: 400 }
    );
  }

  try {
    const row = await createBlockedPeriod({
      startDate,
      endDate,
      reason: typeof reason === 'string' ? reason : undefined,
    });
    return NextResponse.json({ ok: true, id: row.id });
  } catch (err) {
    console.error('[admin] blocage impossible', err);
    return NextResponse.json({ error: 'Enregistrement impossible.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let id: unknown;
  try {
    id = (await request.json())?.id;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
  if (typeof id !== 'number' || !Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }

  try {
    await deleteBlockedPeriod(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin] suppression du blocage impossible', err);
    return NextResponse.json({ error: 'Suppression impossible.' }, { status: 500 });
  }
}
