// Réglages modifiables depuis le backoffice (tarifs, ménage, séjour minimum).
//
// Stockés dans une unique ligne JSON : le format peut évoluer sans migration,
// et la lecture reste triviale. Toute valeur absente ou invalide retombe sur
// DEFAULT_PRICING — le site ne doit jamais afficher un prix vide.

import { unstable_cache } from 'next/cache';
import { eq } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from './index';
import { settings } from './schema';
import { DEFAULT_PRICING, type PricingConfig } from '../pricing';

const SETTINGS_ID = 1;

/** Valide et normalise des réglages venant de la base ou d'un formulaire.
 *  Sans ce filtrage, une donnée corrompue casserait le calcul des prix. */
export function sanitizePricing(input: unknown): PricingConfig {
  const fallback = DEFAULT_PRICING;
  if (!input || typeof input !== 'object') return fallback;

  const raw = input as Record<string, unknown>;
  const rates: Record<number, number> = {};

  if (raw.nightlyRates && typeof raw.nightlyRates === 'object') {
    for (const [key, value] of Object.entries(raw.nightlyRates as object)) {
      const month = Number(key);
      const price = Number(value);
      // Un mois fermé est simplement absent : on ignore les valeurs nulles.
      if (!Number.isInteger(month) || month < 0 || month > 11) continue;
      if (!Number.isFinite(price) || price <= 0) continue;
      rates[month] = Math.round(price);
    }
  }

  const cleaningFee = Number(raw.cleaningFee);
  const minNights = Number(raw.minNights);

  return {
    nightlyRates: Object.keys(rates).length > 0 ? rates : fallback.nightlyRates,
    cleaningFee:
      Number.isFinite(cleaningFee) && cleaningFee >= 0
        ? Math.round(cleaningFee)
        : fallback.cleaningFee,
    minNights:
      Number.isInteger(minNights) && minNights >= 1 && minNights <= 60
        ? minNights
        : fallback.minNights,
  };
}

/** Réglages effectifs. Ne lève jamais : en cas de souci, on sert les valeurs
 *  par défaut plutôt que d'empêcher une réservation. */
export async function getPricingConfig(): Promise<PricingConfig> {
  if (!isDatabaseConfigured()) return DEFAULT_PRICING;
  try {
    const db = getDb();
    const [row] = await db.select().from(settings).where(eq(settings.id, SETTINGS_ID));
    if (!row) return DEFAULT_PRICING;
    return sanitizePricing(row.data);
  } catch (err) {
    console.error('[settings] lecture impossible, valeurs par defaut utilisees', err);
    return DEFAULT_PRICING;
  }
}

export const PRICING_CACHE_TAG = 'pricing-config';

/** ⚠️ NON UTILISÉE — conservée à titre de référence.
 *  Cette variante gardait bien la page d'accueil pré-rendue, mais
 *  `revalidateTag` / `revalidatePath` ne l'invalidaient pas de façon fiable :
 *  un changement de tarif restait invisible sur le site. Un prix affiché devant
 *  être exact, la page utilise désormais `getPricingConfig` avec
 *  `export const revalidate = 60`, et la performance est assurée par la mise en
 *  cache CDN déclarée dans next.config.js. Ne pas rebrancher sans avoir vérifié
 *  qu'une modification de tarif se propage réellement. */
export const getCachedPricingConfig = unstable_cache(
  async () => getPricingConfig(),
  ['pricing-config'],
  { tags: [PRICING_CACHE_TAG], revalidate: 3600 }
);

export async function savePricingConfig(input: unknown): Promise<PricingConfig> {
  const clean = sanitizePricing(input);
  const db = getDb();
  await db
    .insert(settings)
    .values({ id: SETTINGS_ID, data: clean, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: settings.id,
      set: { data: clean, updatedAt: new Date() },
    });
  return clean;
}
