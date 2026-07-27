import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { put } from '@vercel/blob';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 8 * 1024 * 1024; // 8 Mo
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

export async function POST(request: Request) {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  // On lit le corps de la requête AVANT toute autre vérification : répondre
  // sans avoir consommé le fichier envoyé réinitialise la connexion côté
  // navigateur (le client ne reçoit alors aucun code d'erreur).
  let file: File | null = null;
  try {
    const form = await request.formData();
    const value = form.get('file');
    if (value instanceof File) file = value;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: 'Aucun fichier reçu.' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: 'Format non pris en charge. Utilisez JPG, PNG, WebP, AVIF ou GIF.' },
      { status: 415 }
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Image trop lourde (8 Mo maximum).' },
      { status: 413 }
    );
  }

  // Sans store Blob configuré, on le dit clairement : l'éditeur bascule alors
  // sur la saisie manuelle d'un chemin, il n'est pas bloqué.
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        error:
          'Stockage d’images non configuré. Créez un store Blob dans Vercel (Storage → Create → Blob), puis redéployez.',
      },
      { status: 503 }
    );
  }

  try {
    // Nom aléatoire : deux images du même nom ne s'écrasent pas, et le nom
    // d'origine (parfois sensible) ne se retrouve pas dans l'URL publique.
    const ext = EXT[file.type] ?? 'bin';
    const name = `blog/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const blob = await put(name, file, {
      access: 'public',
      contentType: file.type,
    });
    return NextResponse.json({ url: blob.url });
  } catch (err) {
    console.error('[upload] echec Blob', err);
    // Route réservée à l'admin : on remonte le motif exact pour diagnostiquer.
    // Un jeton révoqué ou invalide se traduit ici par une erreur d'accès Blob.
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Envoi impossible : ${detail}` },
      { status: 500 }
    );
  }
}
