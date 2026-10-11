import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticleBySlug, listPublishedArticles } from '@/lib/db/articles';
import { getPricingConfig } from '@/lib/db/settings';
import { priceFrom } from '@/lib/pricing';
import { stripRichText } from '@/lib/richtext';
import { truncateChars, type Article, type Block } from '@/lib/blog';
import { getArticleSiblings } from '@/lib/blog-conversion';
import { villaData } from '@/lib/content';
import { ArticleTemplate } from '@/components/blog/ArticleTemplate';
import { Footer } from '@/components/Footer';

// Rendu a la demande : l'article et le tarif de l'encart viennent de la base.
export const dynamic = 'force-dynamic';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://villa-montecristo-corse.fr';

/** URL absolue d'une image d'article (les couvertures Blob le sont déjà ; un
 *  chemin /images/ local est préfixé du domaine). Schéma et OG exigent l'absolu. */
function absoluteImage(src: string | null): string {
  if (!src) return `${siteUrl}${villaData.images.og}`;
  return src.startsWith('http') ? src : `${siteUrl}${src}`;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug);
  if (!article) return {};

  // La meta description prime ; vide, on retombe sur l'accroche. Bornée à ~160
  // caractères pour ne pas être tronquée par Google.
  const description = truncateChars(article.metaDescription.trim() || article.excerpt);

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

  // Articles frères pour le bloc « Poursuivez la lecture » (maillage interne).
  // Les frères déclarés (même grappe thématique) passent en premier ; les
  // articles les plus récents comblent les places restantes, pour ne jamais
  // afficher un bloc à moitié vide si une grappe n'a qu'un seul frère.
  const others = (await listPublishedArticles()).filter((a) => a.slug !== article.slug);
  const siblingSlugs = getArticleSiblings(article.slug);
  const siblings = siblingSlugs
    .map((slug) => others.find((a) => a.slug === slug))
    .filter((a): a is Article => Boolean(a));
  const rest = others.filter((a) => !siblingSlugs.includes(a.slug));
  const related = [...siblings, ...rest].slice(0, 3);

  const articleUrl = `${siteUrl}/blog/${article.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: truncateChars(article.metaDescription.trim() || article.excerpt),
    image: absoluteImage(article.cover.src),
    datePublished: article.publishedAt ?? article.createdAt,
    dateModified: article.updatedAt,
    author: { '@type': 'Organization', name: 'Villa Monte-Cristo', url: siteUrl },
    publisher: {
      '@type': 'Organization',
      name: 'Villa Monte-Cristo',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}${villaData.images.logo.src}`,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
  };

  // Fil d'Ariane : éligible à un résultat enrichi et clarifie la hiérarchie.
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Le journal', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
    ],
  };

  // Données structurées FAQ : Google peut les afficher en résultat enrichi.
  // Les réponses sont en texte brut (les marqueurs de mise en forme y sont
  // interdits) et une question sans réponse n'est pas soumise.
  const faqEntries = article.blocks
    .filter((b): b is Extract<Block, { type: 'faq' }> => b.type === 'faq')
    .flatMap((b) => b.items)
    .filter((i) => i.q.trim() && i.a.trim());

  const faqLd =
    faqEntries.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqEntries.map((i) => ({
            '@type': 'Question',
            name: i.q.trim(),
            acceptedAnswer: { '@type': 'Answer', text: stripRichText(i.a).trim() },
          })),
        }
      : null;

  return (
    <main>
      {!isDraft && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {!isDraft && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
      )}
      {!isDraft && faqLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
      )}
      {isDraft && (
        <p className="bg-terracotta px-5 py-2.5 text-center text-sm text-cream">
          Brouillon — cet article n’est pas publié et reste invisible des moteurs de recherche.
        </p>
      )}
      <ArticleTemplate
        article={article}
        priceFrom={priceFrom(pricing)}
        related={related}
      />
      <Footer />
    </main>
  );
}
