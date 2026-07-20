import type { MetadataRoute } from 'next';

const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

  // Site en chantier : on AUTORISE volontairement le crawl.
  // Contre-intuitif mais correct : un `Disallow` empêcherait les robots de lire
  // le `noindex` (meta + en-tête X-Robots-Tag), et Google pourrait alors indexer
  // l'URL malgré tout, sans description. Crawl autorisé + noindex = exclusion fiable.
  if (!allowIndexing) {
    return {
      rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    };
  }

  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] },
    sitemap: `${base}/sitemap.xml`,
  };
}
