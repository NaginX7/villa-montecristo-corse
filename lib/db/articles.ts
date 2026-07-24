// Lecture et écriture des articles de blog.

import { desc, eq, and, ne } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from './index';
import { articles as table } from './schema';
import {
  sanitizeBlocks,
  slugify,
  type Article,
  type ArticleStatus,
  type Block,
} from '../blog';

function toArticle(row: typeof table.$inferSelect): Article {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    metaDescription: row.metaDescription,
    category: row.category,
    cover: { src: row.coverSrc, alt: row.coverAlt, caption: row.coverCaption },
    status: (row.status as ArticleStatus) ?? 'draft',
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    blocks: sanitizeBlocks(row.blocks),
  };
}

/** Tous les articles, brouillons compris. Réservé au backoffice. */
export async function listAllArticles(): Promise<Article[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await getDb().select().from(table).orderBy(desc(table.createdAt));
  return rows.map(toArticle);
}

/** Articles publiés uniquement, du plus récent au plus ancien. */
export async function listPublishedArticles(): Promise<Article[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await getDb().select().from(table);
  return rows
    .map(toArticle)
    .filter((a) => a.status === 'published')
    .sort((a, b) => (b.publishedAt ?? b.createdAt).localeCompare(a.publishedAt ?? a.createdAt));
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (!isDatabaseConfigured()) return null;
  const [row] = await getDb().select().from(table).where(eq(table.slug, slug));
  return row ? toArticle(row) : null;
}

export async function getArticleById(id: number): Promise<Article | null> {
  if (!isDatabaseConfigured()) return null;
  const [row] = await getDb().select().from(table).where(eq(table.id, id));
  return row ? toArticle(row) : null;
}

/** Rend un slug unique en le suffixant, plutôt que de laisser l'insertion
 *  échouer sur la contrainte d'unicité. */
async function uniqueSlug(base: string, exceptId?: number): Promise<string> {
  const db = getDb();
  const root = slugify(base) || 'article';
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const clash = await db
      .select({ id: table.id })
      .from(table)
      .where(
        exceptId
          ? and(eq(table.slug, candidate), ne(table.id, exceptId))
          : eq(table.slug, candidate)
      );
    if (clash.length === 0) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

export async function createArticle(title: string): Promise<Article> {
  const db = getDb();
  const clean = title.trim() || 'Nouvel article';
  const [row] = await db
    .insert(table)
    .values({ title: clean, slug: await uniqueSlug(clean), blocks: [] })
    .returning();
  return toArticle(row);
}

export type ArticleUpdate = {
  title: string;
  slug: string;
  excerpt: string;
  metaDescription: string;
  category: string;
  coverSrc: string | null;
  coverAlt: string;
  coverCaption: string;
  status: ArticleStatus;
  blocks: Block[];
};

export async function updateArticle(
  id: number,
  input: ArticleUpdate
): Promise<Article | null> {
  const db = getDb();
  const current = await getArticleById(id);
  if (!current) return null;

  // La date de publication est posée au premier passage en « publié », puis
  // conservée : republier un article ne doit pas le faire remonter comme neuf.
  let publishedAt: Date | null = current.publishedAt
    ? new Date(current.publishedAt)
    : null;
  if (input.status === 'published' && !publishedAt) publishedAt = new Date();

  const [row] = await db
    .update(table)
    .set({
      title: input.title.trim() || 'Sans titre',
      slug: await uniqueSlug(input.slug || input.title, id),
      excerpt: input.excerpt.trim(),
      metaDescription: input.metaDescription.trim(),
      category: input.category.trim() || 'Guide',
      coverSrc: input.coverSrc?.trim() || null,
      coverAlt: input.coverAlt.trim(),
      coverCaption: input.coverCaption.trim(),
      status: input.status,
      publishedAt,
      blocks: sanitizeBlocks(input.blocks),
      updatedAt: new Date(),
    })
    .where(eq(table.id, id))
    .returning();

  return row ? toArticle(row) : null;
}

export async function deleteArticle(id: number): Promise<void> {
  await getDb().delete(table).where(eq(table.id, id));
}
