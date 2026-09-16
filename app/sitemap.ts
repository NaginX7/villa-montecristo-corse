import type { MetadataRoute } from 'next';
import { listPublishedArticles } from '@/lib/db/articles';
import { COMMERCIAL_PAGES } from '@/lib/commercial-pages';

// Le sitemap liste les articles publiés : il se construit donc à la demande.
// Pré-généré au build, il figerait la liste — et la lecture Neon en `no-store`
// le fait de toute façon échouer.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';
  const posts = await listPublishedArticles();

  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${base}/decouvrir-la-region`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    // Pages commerciales : intention de réservation, priorité proche de l'accueil.
    ...COMMERCIAL_PAGES.map((p) => ({
      url: `${base}${p.path}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    {
      url: `${base}/contact`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    // La page blog n'apparaît que lorsqu'elle a du contenu à montrer.
    ...(posts.length > 0
      ? [
          {
            url: `${base}/blog`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.7,
          },
        ]
      : []),
    // Les brouillons sont volontairement absents : un article en relecture ne
    // doit pas être proposé à l'indexation.
    ...posts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt ?? post.createdAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
