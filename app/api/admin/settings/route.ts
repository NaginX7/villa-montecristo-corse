import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { revalidatePath, revalidateTag } from 'next/cache';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { PRICING_CACHE_TAG, savePricingConfig } from '@/lib/db/settings';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const session = await verifySessionToken(cookies().get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  try {
    const saved = await savePricingConfig(body);

    // Deux invalidations complémentaires : le tag vide le cache des tarifs,
    // le chemin régénère la page d'accueil pré-rendue. Sans elles, le site
    // continuerait d'afficher l'ancien prix jusqu'au prochain déploiement.
    revalidateTag(PRICING_CACHE_TAG);
    revalidatePath('/');

    return NextResponse.json({ ok: true, config: saved });
  } catch (err) {
    console.error('[admin] enregistrement des tarifs impossible', err);
    return NextResponse.json({ error: 'Enregistrement impossible.' }, { status: 500 });
  }
}
