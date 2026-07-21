import { isDatabaseConfigured } from '@/lib/db';
import { listAllArticles } from '@/lib/db/articles';
import { ArticlesList } from '@/components/admin/ArticlesList';
import { ComingSoon } from '@/components/admin/ComingSoon';

export const dynamic = 'force-dynamic';

export default async function ArticlesPage() {
  if (!isDatabaseConfigured()) {
    return (
      <ComingSoon
        title="Articles"
        intro="Rediger et publier les articles du journal de la villa."
        features={[
          'Lister les articles publies et les brouillons',
          'Rediger en blocs : titre, texte, image, liste a puces',
          'Publier ou repasser un article en brouillon',
        ]}
      />
    );
  }

  const articles = await listAllArticles();
  return <ArticlesList articles={articles} />;
}
