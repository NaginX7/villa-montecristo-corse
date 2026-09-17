# Tunnel de conversion & maillage interne du blog — état des lieux et corrections

Vérifié sur le site en production (`villa-montecristo-corse.fr`) le 2026-09-17,
sur les 6 articles réellement publiés (le contenu vit en base, pas dans le
dépôt : impossible de le lire autrement qu'en ouvrant les pages).

## 1. Rupture de section des encarts : confirmé sur les 6 articles

Chaque article compte 8 à 10 titres (`heading`). Pour chacun, l'encart
`nearbyStay` (cible 40 %) et le ou les `cta` (cible 60–85 %) tombent bien sur
le titre le plus proche, jamais en plein paragraphe :

| Article | Titres | Encart(s) observé(s) après la section... |
|---|---|---|
| `cascade-moriani-guide` | 10 | nearbyStay après §5 (Restauration) ; cta après §8 (Autres cascades) |
| `cascade-ucelluline-guide` | 10 | nearbyStay après §4 (Baignade) ; cta après §7 (Randonnée) |
| `marmites-ghisonaccia-guide` | 10 | nearbyStay après §4 ; cta après §6 (Accès D344) ; cta après §8 (Autres activités) |
| `visiter-saint-florent` | 10 | nearbyStay après §4 (Plages) ; cta après §7 (Patrimonio) |
| `visiter-porto-vecchio-ville-guide` | 10 | nearbyStay après §4 (Vieille ville) ; cta après §7 (Arrière-pays) |
| `plages-porto-vecchio-guide` | 9 | nearbyStay après §4 (Rondinara) ; cta après §6 (Cala Rossa) |

→ Rien à corriger sur ce point : `groupConversionsByBlockIndex` dans
[ArticleTemplate.tsx](../components/blog/ArticleTemplate.tsx) fonctionne comme prévu sur le vrai contenu.

## 2. Maillage interne : le bug trouvé

Le bloc « Poursuivez la lecture » en fin d'article (`related`) ne tenait
**aucun compte du sujet de l'article** : il prenait toujours les 3 articles
publiés les plus récents, hors l'article courant
(`app/(site)/blog/[slug]/page.tsx`, avant correction). Conséquence mesurée en
prod :

| Page consultée | « Poursuivez la lecture » affiché (avant) |
|---|---|
| cascade-moriani-guide | Plages PV, Visiter PV, Marmites Ghisonaccia |
| cascade-ucelluline-guide | Plages PV, Visiter PV, Marmites Ghisonaccia |
| marmites-ghisonaccia-guide | Plages PV, Visiter PV, Saint-Florent |
| visiter-saint-florent | Plages PV, Visiter PV, Marmites Ghisonaccia |
| visiter-porto-vecchio-ville-guide | Plages PV, Marmites, Saint-Florent |
| plages-porto-vecchio-guide | Visiter PV, Marmites, Saint-Florent |

Les deux articles les plus anciens (cascade-moriani, cascade-ucelluline) étant
toujours en dehors du top 3 par date, **aucun des deux ne pouvait jamais
apparaître dans ce bloc — y compris l'un chez l'autre.** Or leur seul lien
retour prévu passe par l'encart CTA de `cascade-moriani-guide` vers
`cascade-ucelluline-guide` : dans l'autre sens, le CTA de
`cascade-ucelluline-guide` pointe (à dessein, cf. mapping éditorial) vers
`/decouvrir-la-region`, pas vers `cascade-moriani-guide`. Résultat : **la page
cascade-ucelluline-guide ne comportait, en prod, strictement aucun lien vers
cascade-moriani-guide**, alors que le texte la mentionne explicitement
(« *retrouvez notre guide dédié à la cascade de Bucatoghju* », en texte
brut, non cliquable).

### Correctif appliqué

Ajout d'une grappe éditoriale explicite dans
[lib/blog-conversion.ts](../lib/blog-conversion.ts) (`getArticleSiblings`), au même
titre que le mapping des encarts — la proximité entre deux guides ne se déduit
pas de mots-clés communs, donc c'est un choix déclaré, pas calculé :

```
cascade-moriani-guide          ↔ cascade-ucelluline-guide
marmites-ghisonaccia-guide     ↔ visiter-saint-florent
visiter-porto-vecchio-ville-guide ↔ plages-porto-vecchio-guide
```

`app/(site)/blog/[slug]/page.tsx` place désormais les frères déclarés en tête
de « Poursuivez la lecture », puis comble avec les articles les plus récents
si la grappe ne suffit pas à remplir les 3 emplacements (filet de sécurité,
même logique que l'existant `pickRelatedArticles` pour les pages
commerciales).

| Page consultée | « Poursuivez la lecture » (après) |
|---|---|
| cascade-moriani-guide | **Cascade de l'Ucelluline**, puis 2 plus récents |
| cascade-ucelluline-guide | **Cascade de Bucatoghju (Moriani)**, puis 2 plus récents |
| marmites-ghisonaccia-guide | **Visiter Saint-Florent**, puis 2 plus récents |
| visiter-saint-florent | **Marmites de Ghisonaccia**, puis 2 plus récents |
| visiter-porto-vecchio-ville-guide | **Plages de Porto-Vecchio**, puis 2 plus récents |
| plages-porto-vecchio-guide | **Visiter Porto-Vecchio (ville)**, puis 2 plus récents |

Chaque article a maintenant, garanti, un lien retour vers son binôme éditorial
— y compris le duo des cascades, qui n'en avait aucun.

## 3. Liens contextuels mid-phrase : ajoutés, à appliquer en base

Décision : oui, à ajouter — mais seulement là où le texte nomme déjà
explicitement l'autre page sans la lier (aucune reformulation, ancre = les
mots déjà présents). Trois occurrences repérées en relisant les 6 articles en
prod :

| Article source | Phrase existante (déjà dans le texte publié) | Lien à poser |
|---|---|---|
| `cascade-ucelluline-guide` | « Si vous voulez tout découvrir, **retrouvez notre guide dédié à la cascade de Bucatoghju**. » | → `/blog/cascade-moriani-guide` |
| `visiter-porto-vecchio-ville-guide` | « Et pour ne rien manquer de ses rivages, **lisez notre second guide consacré aux plus belles plages de Porto-Vecchio**. » | → `/blog/plages-porto-vecchio-guide` |
| `plages-porto-vecchio-guide` | « **Le premier était consacré à la visite de la ville de Porto-Vecchio** (citadelle, port, vieille ville). » | → `/blog/visiter-porto-vecchio-ville-guide` |

Le premier ferme la seule vraie brèche du maillage (cascades). Les deux
suivants renforcent une intention déjà éditorialisée (« série de deux
guides ») en la rendant cliquable dès l'intro, sans attendre l'encart de fin.

### Ce qu'il fallait pour pouvoir les poser

Le corps des articles ne supportait aucune syntaxe de lien — seulement
`**gras**`, `*italique*`, `__souligné__`. Ajouté :

- [lib/richtext.tsx](../lib/richtext.tsx) : nouvelle syntaxe `[ancre](/lien)`, rendue en
  `<Link>` interne, stylée `text-terracotta` (cohérent avec les autres liens du
  site). `stripRichText` la neutralise proprement pour les données
  structurées FAQ (Schema.org), qui exigent du texte brut.
- [components/admin/ArticleEditor.tsx](../components/admin/ArticleEditor.tsx) : bouton **L** à
  côté de B / I / S dans la barre d'outils des blocs de texte. Sélectionner
  une portion de texte, cliquer L, saisir l'URL (ex. `/blog/cascade-moriani-guide`)
  → transforme la sélection en lien.

### Reste à faire (hors de portée de ce dépôt)

Le contenu des articles vit en base (`getArticleBySlug`/`updateArticle` dans
`lib/db/articles.ts`), pas dans ce dépôt, et aucun accès à la base n'est
configuré ici (`DATABASE_URL` absent). Les 3 modifications de texte ci-dessus
sont donc à appliquer une fois le code déployé, via `/admin/articles/[id]` :
ouvrir le bloc concerné, sélectionner la phrase indiquée, cliquer **L**, coller
le lien. Deux minutes, aucune autre modification de contenu.

## 4. Fichiers modifiés

- `lib/richtext.tsx` — support des liens `[texte](/url)`
- `components/admin/ArticleEditor.tsx` — bouton de lien dans la barre d'outils
- `lib/blog-conversion.ts` — grappes éditoriales (`getArticleSiblings`)
- `app/(site)/blog/[slug]/page.tsx` — « Poursuivez la lecture » basé sur les
  grappes plutôt que sur la seule date de publication

## 5. Vérifications

- `npx tsc --noEmit` → OK
- `npm run lint` → OK, aucun avertissement
- `npm run build` → build de production réussi (22 routes générées)

Pas de test en navigateur local possible : le contenu des articles dépend de
la base de données, non configurée dans cet environnement (pas de
`.env.local`). La vérification des points 1 et 2 a donc été faite directement
sur `villa-montecristo-corse.fr`.
