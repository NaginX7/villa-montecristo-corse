// Client base de données (Neon Postgres via HTTP).
//
// Le driver HTTP de Neon est adapté aux fonctions serverless : pas de pool de
// connexions à maintenir entre deux invocations, contrairement à un client
// Postgres classique qui épuiserait vite les connexions disponibles.

import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

let cached: ReturnType<typeof drizzle<typeof schema>> | null = null;

/** Vrai si la base est configurée. Permet au site de fonctionner sans elle :
 *  le formulaire continue d'envoyer les emails même si la base est absente. */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL manquante : la base de données n’est pas configurée.'
    );
  }
  if (!cached) {
    cached = drizzle(neon(url), { schema });
  }
  return cached;
}

export { schema };
