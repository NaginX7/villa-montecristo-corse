import type { MetadataRoute } from 'next';
import { getPublishedArticles } from '@/lib/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';
  const posts = getPublishedArticles();

  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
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
      lastModified: new Date(post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
