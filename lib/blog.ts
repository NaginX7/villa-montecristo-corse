// Modèle d'article de blog.
//
// Le corps est une liste PLATE de blocs : c'est ce que manipule l'éditeur du
// backoffice. La table des matières se dérive des blocs `heading`, si bien
// qu'elle ne peut pas se désynchroniser du contenu réellement publié.

export type FaqItem = { q: string; a: string };

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'image'; src: string | null; alt: string; caption?: string }
  | { type: 'faq'; title: string; items: FaqItem[] };

export const BLOCK_LABELS: Record<Block['type'], string> = {
  heading: 'Titre',
  p: 'Texte',
  image: 'Image',
  list: 'Liste à puces',
  faq: 'FAQ',
};

/** Ancre et titre du bloc FAQ dans la table des matières. */
export const FAQ_ANCHOR = 'questions-frequentes';
export const FAQ_TITLE = 'Questions fréquentes';

export type ArticleStatus = 'draft' | 'published';

export type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  /** Meta description SEO. Vide = on retombe sur l'accroche. */
  metaDescription: string;
  category: string;
  cover: { src: string | null; alt: string; caption: string };
  status: ArticleStatus;
  publishedAt: string | null; // ISO
  createdAt: string; // ISO
  updatedAt: string; // ISO
  blocks: Block[];
};

/** Bloc vierge, utilisé par l'éditeur quand on ajoute un bloc. */
export function emptyBlock(type: Block['type']): Block {
  switch (type) {
    case 'heading':
      return { type: 'heading', text: '' };
    case 'p':
      return { type: 'p', text: '' };
    case 'list':
      return { type: 'list', items: [''] };
    case 'image':
      return { type: 'image', src: null, alt: '', caption: '' };
    case 'faq':
      return { type: 'faq', title: '', items: [{ q: '', a: '' }] };
  }
}

/** Ancre stable dérivée d'un titre. */
export function slugifyHeading(text: string): string {
  return (
    text
      .normalize('NFD')
      // Retire les accents (marques diacritiques combinantes), en
      // échappements Unicode pour ne pas dépendre de l'encodage du fichier.
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'section'
  );
}

export type TocEntry = { id: string; text: string; index: number };

/** Table des matières + ancre de chaque titre.
 *  Deux titres identiques recevraient la même ancre : on suffixe les doublons
 *  pour que chaque lien du sommaire mène bien à un endroit distinct. */
export function buildToc(blocks: Block[]): { toc: TocEntry[]; anchors: string[] } {
  const seen = new Map<string, number>();
  const anchors: string[] = [];
  const toc: TocEntry[] = [];

  const register = (base: string, text: string, index: number) => {
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    const id = count === 1 ? base : `${base}-${count}`;
    anchors.push(id);
    toc.push({ id, text, index });
  };

  blocks.forEach((block, index) => {
    // La FAQ figure au sommaire comme une section à part entière, sous son
    // titre personnalisé (ou le titre par défaut s'il est laissé vide).
    if (block.type === 'faq' && block.items.some((i) => i.q.trim())) {
      const t = block.title.trim() || FAQ_TITLE;
      register(slugifyHeading(t), t, index);
      return;
    }
    if (block.type !== 'heading' || !block.text.trim()) {
      anchors.push('');
      return;
    }
    register(slugifyHeading(block.text), block.text, index);
  });

  return { toc, anchors };
}

/** Temps de lecture estimé, calculé plutôt que saisi : il ne peut donc pas
 *  devenir faux quand on retouche le texte. Base 200 mots/minute. */
export function readingMinutes(blocks: Block[]): number {
  const words = blocks
    .flatMap((b) => {
      if (b.type === 'list') return b.items;
      if (b.type === 'image') return [b.caption ?? ''];
      if (b.type === 'faq') return [b.title, ...b.items.flatMap((i) => [i.q, i.a])];
      return [b.text];
    })
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Réduit un texte à `max` mots, en ajoutant une ellipse s'il a été coupé.
 *  Sert aux cartes de la liste du blog, où une accroche entière prend trop de
 *  hauteur. */
export function truncateWords(text: string, max = 30): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= max) return text.trim();
  return words.slice(0, max).join(' ') + '…';
}

/** Tronque un texte à `max` caractères, à la limite d'un mot, avec ellipse.
 *  Sert aux meta descriptions : au-delà de ~160 caractères, Google coupe. */
export function truncateChars(text: string, max = 160): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.]+$/, '') + '…';
}

export function formatArticleDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Nettoie et valide des blocs venant du formulaire ou de la base.
 *  Les blocs vides sont écartés : ils n'apportent rien et fausseraient la
 *  table des matières comme le temps de lecture. */
export function sanitizeBlocks(input: unknown): Block[] {
  if (!Array.isArray(input)) return [];
  const out: Block[] = [];

  for (const raw of input) {
    if (!raw || typeof raw !== 'object') continue;
    const b = raw as Record<string, unknown>;

    if (b.type === 'heading' || b.type === 'p') {
      const text = typeof b.text === 'string' ? b.text.trim() : '';
      if (text) out.push({ type: b.type, text });
    } else if (b.type === 'list') {
      const items = Array.isArray(b.items)
        ? b.items.map((i) => String(i).trim()).filter(Boolean)
        : [];
      if (items.length) out.push({ type: 'list', items });
    } else if (b.type === 'image') {
      const src = typeof b.src === 'string' && b.src.trim() ? b.src.trim() : null;
      const alt = typeof b.alt === 'string' ? b.alt.trim() : '';
      const caption = typeof b.caption === 'string' ? b.caption.trim() : '';
      // Une image sans source reste un emplacement à remplir : on la garde,
      // elle matérialise l'intention dans la mise en page.
      out.push({ type: 'image', src, alt, ...(caption ? { caption } : {}) });
    } else if (b.type === 'faq') {
      const items = Array.isArray(b.items)
        ? b.items
            .map((i) => {
              const o = (i ?? {}) as Record<string, unknown>;
              return {
                q: typeof o.q === 'string' ? o.q.trim() : '',
                a: typeof o.a === 'string' ? o.a.trim() : '',
              };
            })
            // Une question sans intitulé n'a pas de sens : on l'écarte.
            .filter((i) => i.q.length > 0)
        : [];
      const title = typeof b.title === 'string' ? b.title.trim() : '';
      if (items.length) out.push({ type: 'faq', title, items });
    }
  }

  return out;
}

export function slugify(text: string): string {
  return slugifyHeading(text).slice(0, 120);
}

/** Sélectionne, parmi les articles publiés, ceux les plus pertinents pour une
 *  page (recherche de mots-clés dans le titre, la catégorie et l'accroche),
 *  en repli sur les plus récents si aucun ne correspond. Utilisé pour le
 *  maillage interne des pages commerciales : les slugs vivent en base, pas
 *  dans le code, donc on ne les cite jamais en dur. */
export function pickRelatedArticles(
  articles: Article[],
  keywords: string[],
  limit: number
): Article[] {
  const normalize = (s: string) =>
    s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const needles = keywords.map(normalize);

  const scored = articles.map((article) => {
    const haystack = normalize(`${article.title} ${article.category} ${article.excerpt}`);
    const score = needles.filter((k) => haystack.includes(k)).length;
    return { article, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.article);
}
