// Authentification du backoffice.
//
// Un seul administrateur : pas de table utilisateurs, pas d'inscription.
// Le mot de passe vit dans ADMIN_PASSWORD, la session est un JWT signé stocké
// dans un cookie httpOnly (donc inaccessible au JavaScript de la page).
//
// `jose` est utilisé parce qu'il fonctionne aussi sur le runtime Edge, où
// s'exécute le middleware qui protège /admin.

import { jwtVerify, SignJWT } from 'jose';

export const SESSION_COOKIE = 'mc_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 jours

export type SessionPayload = { role: 'admin'; iat?: number; exp?: number };

function secretKey(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'ADMIN_SESSION_SECRET manquant ou trop court (32 caractères minimum).'
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySessionToken(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.role === 'admin' ? (payload as SessionPayload) : null;
  } catch {
    return null; // signature invalide, jeton expiré ou secret modifié
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_DURATION_SECONDS,
};

/** Comparaison à durée constante : évite qu'un attaquant déduise le mot de passe
 *  en mesurant le temps de réponse. */
export function safeCompare(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  // Longueurs différentes : on compare quand même pour ne pas court-circuiter.
  const length = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < length; i++) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}
