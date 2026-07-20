import { NextResponse } from 'next/server';
import { getPlatformAvailability } from '@/lib/ical';
import { isDatabaseConfigured } from '@/lib/db';
import { getOccupiedRanges } from '@/lib/db/bookings';

export const runtime = 'nodejs';
// Évaluée à chaque requête : les réservations directes doivent apparaître
// immédiatement. La mise en cache ne concerne que les flux iCal des plateformes.
export const dynamic = 'force-dynamic';

function toISODate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Renvoie uniquement les plages de nuits indisponibles, toutes origines
// confondues : réservations directes, blocages manuels et plateformes.
// Aucune information sur les voyageurs, aucune URL de flux.
export async function GET() {
  const blocked: { from: string; to: string }[] = [];

  // Plateformes (iCal). Un échec ne doit jamais empêcher la réservation.
  try {
    const { ranges } = await getPlatformAvailability();
    for (const r of ranges) blocked.push({ from: toISODate(r.from), to: toISODate(r.to) });
  } catch (err) {
    console.error('[availability] flux plateformes indisponibles', err);
  }

  // Réservations directes et blocages manuels.
  if (isDatabaseConfigured()) {
    try {
      blocked.push(...(await getOccupiedRanges()));
    } catch (err) {
      console.error('[availability] base indisponible', err);
    }
  }

  return NextResponse.json({ blocked, updatedAt: new Date().toISOString() });
}
