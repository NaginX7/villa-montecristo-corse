import { NextResponse } from 'next/server';
import { getPlatformAvailability } from '@/lib/ical';
import { isDatabaseConfigured } from '@/lib/db';
import { getOccupiedRanges } from '@/lib/db/bookings';
import { getPricingConfig } from '@/lib/db/settings';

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

  // État de chaque source. Sans cela, une panne silencieuse (base injoignable,
  // flux en erreur) se traduirait par un calendrier vide sans le moindre signal.
  const sources: Record<string, string> = {};

  try {
    const { ranges } = await getPlatformAvailability();
    for (const r of ranges) blocked.push({ from: toISODate(r.from), to: toISODate(r.to) });
    sources.platforms = 'ok';
  } catch (err) {
    console.error('[availability] flux plateformes indisponibles', err);
    sources.platforms = 'error';
  }

  if (!isDatabaseConfigured()) {
    sources.database = 'absent';
  } else {
    try {
      const ranges = await getOccupiedRanges();
      blocked.push(...ranges);
      sources.database = `ok:${ranges.length}`;
    } catch (err) {
      // Message court et non sensible : il transite vers le navigateur.
      console.error('[availability] base indisponible', err);
      sources.database = `error:${err instanceof Error ? err.name : 'unknown'}`;
    }
  }

  // Les tarifs accompagnent les disponibilités : la modale de réservation
  // calcule le prix côté navigateur et doit utiliser les valeurs à jour, pas
  // celles figées au moment de la compilation.
  const pricing = await getPricingConfig();

  return NextResponse.json(
    { blocked, sources, pricing, updatedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
