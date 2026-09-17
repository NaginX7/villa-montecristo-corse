import { ArticleCard } from '@/components/blog/ArticleCard';
import type { Article } from '@/lib/blog';

/** Maillage vers 2-3 articles du blog, choisis par l'appelant (voir
 *  `pickRelatedArticles`). Réutilise `ArticleCard` telle qu'affichée sur
 *  l'accueil (image, catégorie, date, temps de lecture, accroche) plutôt
 *  qu'une simple carte texte — même habillage que la grappe de contenu
 *  de la page d'accueil et de « Découvrir la région ». */
export function RelatedArticles({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-3">
      {articles.map((a) => (
        <ArticleCard key={a.slug} post={a} headingLevel={3} />
      ))}
    </div>
  );
}
