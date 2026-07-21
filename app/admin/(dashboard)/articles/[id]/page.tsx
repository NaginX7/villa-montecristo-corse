import { notFound } from 'next/navigation';
import { getArticleById } from '@/lib/db/articles';
import { ArticleEditor } from '@/components/admin/ArticleEditor';

export const dynamic = 'force-dynamic';

export default async function ArticleEditPage({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const article = await getArticleById(id);
  if (!article) notFound();

  return <ArticleEditor article={article} />;
}
