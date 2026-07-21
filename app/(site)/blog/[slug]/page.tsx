import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticle } from '@/lib/blog';
import { getPricingConfig } from '@/lib/db/settings';
import { priceFrom } from '@/lib/pricing';
import { ArticleTemplate } from '@/components/blog/ArticleTemplate';
import { Footer } from '@/components/Footer';

// Rendu à la demande : l'encart de réservation affiche un tarif lu en base.
// Un pré-rendu figerait ce prix au moment du build — et le calcul échouerait
// même, la lecture Neon étant en `no-store`, qui interdit la génération
// statique. Le surcoût est d'une requête base, comme sur la page d'accueil.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = getArticle(params.slug);
  if (!article) return {};

  return {
    title: `${article.title} | Villa Monte-Cristo`,
    description: article.excerpt,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.date,
      ...(article.cover.src ? { images: [article.cover.src] } : {}),
    },
    // Un brouillon reste consultable par son URL mais ne doit jamais etre indexe.
    ...(article.draft ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function ArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = getArticle(params.slug);
  if (!article) notFound();

  const pricing = await getPricingConfig();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    dateModified: article.date,
    author: { '@type': 'Organization', name: 'Villa Monte-Cristo' },
  };

  return (
    <main>
      {!article.draft && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {article.draft && (
        <p className="bg-terracotta px-5 py-2.5 text-center text-sm text-cream">
          Brouillon — cet article n’est pas publié et reste invisible des moteurs de recherche.
        </p>
      )}
      <ArticleTemplate article={article} priceFrom={priceFrom(pricing)} />
      <Footer />
    </main>
  );
}
