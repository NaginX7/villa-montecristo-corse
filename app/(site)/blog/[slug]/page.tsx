import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticleBySlug } from '@/lib/db/articles';
import { getPricingConfig } from '@/lib/db/settings';
import { priceFrom } from '@/lib/pricing';
import { ArticleTemplate } from '@/components/blog/ArticleTemplate';
import { Footer } from '@/components/Footer';

// Rendu a la demande : l'article et le tarif de l'encart viennent de la base.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug);
  if (!article) return {};

  // La meta description prime ; vide, on retombe sur l'accroche.
  const description = article.metaDescription.trim() || article.excerpt;

  return {
    title: `${article.title} | Villa Monte-Cristo`,
    description,
    alternates: { canonical: `/blog/${article.slug}` },
    openGraph: {
      title: article.title,
      description,
      type: 'article',
      ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}),
      ...(article.cover.src ? { images: [article.cover.src] } : {}),
    },
    // Un brouillon reste consultable par son URL mais ne doit jamais etre indexe.
    ...(article.status !== 'published'
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function ArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const article = await getArticleBySlug(params.slug);
  if (!article) notFound();

  const pricing = await getPricingConfig();
  const isDraft = article.status !== 'published';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt ?? article.createdAt,
    dateModified: article.updatedAt,
    author: { '@type': 'Organization', name: 'Villa Monte-Cristo' },
  };

  return (
    <main>
      {!isDraft && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {isDraft && (
        <p className="bg-terracotta px-5 py-2.5 text-center text-sm text-cream">
          Brouillon — cet article n’est pas publié et reste invisible des moteurs de recherche.
        </p>
      )}
      <ArticleTemplate article={article} priceFrom={priceFrom(pricing)} />
      <Footer />
    </main>
  );
}
