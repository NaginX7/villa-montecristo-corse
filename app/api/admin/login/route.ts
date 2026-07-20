import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  createSessionToken,
  safeCompare,
  SESSION_COOKIE,
  sessionCookieOptions,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !process.env.ADMIN_SESSION_SECRET) {
    console.error('[admin] ADMIN_PASSWORD ou ADMIN_SESSION_SECRET manquant.');
    return NextResponse.json(
      { error: 'Le backoffice n’est pas configuré.' },
      { status: 500 }
    );
  }

  let password = '';
  try {
    const body = await request.json();
    password = typeof body?.password === 'string' ? body.password : '';
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (!safeCompare(password, expected)) {
    // Freine les tentatives automatisées. Une limitation par IP viendra avec la
    // base de données ; ce délai suffit à rendre le brute force impraticable.
    await new Promise((r) => setTimeout(r, 1000));
    return NextResponse.json({ error: 'Mot de passe incorrect.' }, { status: 401 });
  }

  const token = await createSessionToken();
  cookies().set(SESSION_COOKIE, token, sessionCookieOptions);

  return NextResponse.json({ ok: true });
}
