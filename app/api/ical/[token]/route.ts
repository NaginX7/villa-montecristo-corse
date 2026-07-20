import { NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/lib/db';
import { getExportableRanges } from '@/lib/db/bookings';
import { buildIcal } from '@/lib/ical-export';
import { safeCompare } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Calendrier public consommé par Airbnb, Abritel et Booking.
// Ces plateformes le récupèrent sans s'authentifier : la protection repose donc
// sur un jeton secret placé dans l'URL. Il ne contient aucune donnée
// personnelle — seulement des dates et une mention générique.
export async function GET(
  _request: Request,
  { params }: { params: { token: string } }
) {
  const expected = process.env.ICAL_EXPORT_TOKEN;

  if (!expected) {
    return new NextResponse('Export non configuré.', { status: 404 });
  }
  // Comparaison à durée constante, et réponse 404 plutôt que 403 : inutile de
  // confirmer à un curieux qu'une URL d'export existe.
  if (!safeCompare(params.token, expected)) {
    return new NextResponse('Introuvable.', { status: 404 });
  }

  let events: Awaited<ReturnType<typeof getExportableRanges>> = [];
  if (isDatabaseConfigured()) {
    try {
      events = await getExportableRanges();
    } catch (err) {
      console.error('[ical-export] base indisponible', err);
      // Renvoyer un calendrier vide libérerait toutes les dates chez les
      // plateformes : mieux vaut une erreur, qu'elles réessaieront.
      return new NextResponse('Service momentanément indisponible.', {
        status: 503,
      });
    }
  }

  const body = buildIcal(events, 'Villa Monte-Cristo — Réservations directes');

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="villa-monte-cristo.ics"',
      'Cache-Control': 'no-store',
    },
  });
}
