import { NextResponse } from 'next/server';
import { getPlatformAvailability } from '@/lib/ical';

export const runtime = 'nodejs';
// Évaluée à chaque requête : sinon la réponse serait figée au moment du build,
// avant même que les URL de flux ne soient configurées. La mise en cache est
// assurée en amont, sur la récupération des .ics (30 min, voir lib/ical.ts).
export const dynamic = 'force-dynamic';

function toISODate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Renvoie uniquement les plages de nuits indisponibles.
// Aucune information sur les voyageurs, aucune URL de flux : ces données
// restent strictement côté serveur.
export async function GET() {
  const { ranges } = await getPlatformAvailability();

  return NextResponse.json({
    blocked: ranges.map((r) => ({ from: toISODate(r.from), to: toISODate(r.to) })),
    updatedAt: new Date().toISOString(),
  });
}
