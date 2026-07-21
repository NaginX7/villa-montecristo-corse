// Articles de blog.
//
// Le corps d'un article est décrit en blocs plutôt qu'en HTML libre : la table
// des matières se construit alors automatiquement à partir des sections, et
// les ancres ne peuvent pas se désynchroniser des titres.

export type Block =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'image'; src: string | null; alt: string; caption?: string };

export type ArticleSection = {
  /** Ancre utilisée par la table des matières. Doit être unique dans l'article. */
  id: string;
  title: string;
  blocks: Block[];
};

export type Article = {
  slug: string;
  title: string;
  /** Résumé : sert d'accroche en tête d'article, de description SEO et de
   *  texte de la vignette sur la page d'index. */
  excerpt: string;
  /** Date de publication, au format AAAA-MM-JJ. */
  date: string;
  category: string;
  cover: { src: string | null; alt: string };
  sections: ArticleSection[];
  /** Un brouillon reste accessible par son URL mais n'apparaît ni sur la page
   *  blog, ni dans le sitemap : de quoi relire un article avant publication
   *  sans risquer de le voir référencé. */
  draft?: boolean;
};

/** Temps de lecture estimé, calculé plutôt que saisi à la main : il ne peut
 *  donc pas devenir faux quand on retouche le texte. Base 200 mots/minute. */
export function readingMinutes(article: Article): number {
  const words = article.sections
    .flatMap((s) => [
      s.title,
      ...s.blocks.flatMap((b) => {
        if (b.type === 'p' || b.type === 'quote') return [b.text];
        if (b.type === 'list') return b.items;
        return [b.caption ?? ''];
      }),
    ])
    .join(' ')
    .trim()
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatArticleDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// --- Articles ---------------------------------------------------------------

const LOREM_1 =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
const LOREM_2 =
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';
const LOREM_3 =
  'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.';
const LOREM_4 =
  'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.';

export const articles: Article[] = [
  {
    slug: 'modele-article',
    title: 'Le titre de l’article tient sur deux lignes et donne envie de lire',
    excerpt:
      'Cet article sert de gabarit : il montre la mise en page complète, la table des matières automatique et l’encart de réservation. Remplacez simplement les textes et les images.',
    date: '2026-07-20',
    category: 'Modèle',
    cover: { src: null, alt: 'Image de couverture de l’article, pleine largeur' },
    draft: true,
    sections: [
      {
        id: 'premiere-partie',
        title: 'Une première partie qui plante le décor',
        blocks: [
          { type: 'p', text: LOREM_1 },
          { type: 'p', text: LOREM_2 },
        ],
      },
      {
        id: 'deuxieme-partie',
        title: 'Une deuxième partie, illustrée par une photo',
        blocks: [
          { type: 'p', text: LOREM_3 },
          {
            type: 'image',
            src: null,
            alt: 'Première illustration dans le corps de l’article',
            caption: 'Une légende courte précise ce que montre la photo.',
          },
          { type: 'p', text: LOREM_4 },
        ],
      },
      {
        id: 'a-retenir',
        title: 'Ce qu’il faut retenir',
        blocks: [
          { type: 'p', text: LOREM_1 },
          {
            type: 'list',
            items: [
              'Un premier point clé, court et concret.',
              'Un deuxième point, qui apporte une information utile.',
              'Un troisième point, qui donne envie de passer à l’action.',
            ],
          },
          {
            type: 'quote',
            text: 'Une citation ou une phrase à retenir, mise en avant pour aérer la lecture.',
          },
        ],
      },
      {
        id: 'pour-aller-plus-loin',
        title: 'Pour aller plus loin',
        blocks: [
          { type: 'p', text: LOREM_2 },
          {
            type: 'image',
            src: null,
            alt: 'Seconde illustration, en fin d’article',
            caption: 'La seconde image n’apparaît que sur les articles longs.',
          },
          { type: 'p', text: LOREM_3 },
        ],
      },
    ],
  },
];

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

/** Articles publiés, du plus récent au plus ancien. */
export function getPublishedArticles(): Article[] {
  return articles
    .filter((a) => !a.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}
