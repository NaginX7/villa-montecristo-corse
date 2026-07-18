# Photos de la villa

Déposez ici les vraies photos de la **Villa Monte-Cristo** (format `.webp` ou
`.jpg` optimisé), puis remplacez les URLs Unsplash dans `lib/content.ts` par des
chemins locaux, par exemple :

```ts
src: '/images/piscine-vue-mer.jpg'
```

Photos recommandées :

- `og-image.jpg` (1200×630) — image de partage réseaux sociaux
- 3 photos pour le Hero (piscine, façade, plage)
- 2 photos pour la section « La Villa » (salon + terrasse)
- 5 photos pour la galerie (extérieur, salon, chambre verticale, cuisine, côte)

Toutes les images passent par `next/image` : compression, WebP/AVIF et lazy
loading sont automatiques.
