import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import {
  createArticle,
  deleteArticle,
  getArticleById,
  updateArticle,
} from '@/lib/db/articles';
import { sanitizeBlocks } from '@/lib/blog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Le middleware protège /admin mais pas /api : on revalide la session ici.
async function guard(): Promise<NextResponse | null> {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Base de données absente.' }, { status: 503 });
  }
  return null;
}

/** Rafraîchit les pages publiques impactées par une modification. */
function refreshPublicPages(slug?: string) {
  revalidatePath('/blog');
  if (slug) revalidatePath(`/blog/${slug}`);
}

export async function POST(request: Request) {
  const denied = await guard();
  if (denied) return denied;

  let title = '';
  try {
    title = String((await request.json())?.title ?? '');
  } catch {
    /* un article sans titre est acceptable : il en recevra un par défaut */
  }

  try {
    const article = await createArticle(title);
    refreshPublicPages(article.slug);
    return NextResponse.json({ ok: true, article });
  } catch (err) {
    console.error('[admin] creation article impossible', err);
    return NextResponse.json({ error: 'Création impossible.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const denied = await guard();
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const id = Number(body.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }

  const status = body.status === 'published' ? 'published' : 'draft';
  const title = String(body.title ?? '').trim();

  // Publier sans titre produirait une page vide et une URL absurde.
  if (status === 'published' && !title) {
    return NextResponse.json(
      { error: 'Un article publié doit avoir un titre.' },
      { status: 422 }
    );
  }

  try {
    const previous = await getArticleById(id);
    const article = await updateArticle(id, {
      title,
      slug: String(body.slug ?? '').trim(),
      excerpt: String(body.excerpt ?? ''),
      metaDescription: String(body.metaDescription ?? ''),
      category: String(body.category ?? ''),
      coverSrc: body.coverSrc ? String(body.coverSrc) : null,
      coverAlt: String(body.coverAlt ?? ''),
      coverCaption: String(body.coverCaption ?? ''),
      status,
      blocks: sanitizeBlocks(body.blocks),
    });
    if (!article) {
      return NextResponse.json({ error: 'Article introuvable.' }, { status: 404 });
    }

    // L'ancienne URL est rafraîchie aussi : sans cela, un article renommé
    // resterait accessible sous son ancien slug depuis le cache.
    refreshPublicPages(article.slug);
    if (previous && previous.slug !== article.slug) refreshPublicPages(previous.slug);

    return NextResponse.json({ ok: true, article });
  } catch (err) {
    console.error('[admin] enregistrement article impossible', err);
    return NextResponse.json({ error: 'Enregistrement impossible.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const denied = await guard();
  if (denied) return denied;

  let id: number;
  try {
    id = Number((await request.json())?.id);
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Identifiant invalide.' }, { status: 400 });
  }

  try {
    const article = await getArticleById(id);
    if (!article) {
      return NextResponse.json({ error: 'Article introuvable.' }, { status: 404 });
    }
    // Garde-fou : on ne supprime pas un article en ligne par inadvertance.
    if (article.status === 'published') {
      return NextResponse.json(
        { error: 'Repassez l’article en brouillon avant de le supprimer.' },
        { status: 409 }
      );
    }

    await deleteArticle(id);
    refreshPublicPages(article.slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[admin] suppression article impossible', err);
    return NextResponse.json({ error: 'Suppression impossible.' }, { status: 500 });
  }
}
