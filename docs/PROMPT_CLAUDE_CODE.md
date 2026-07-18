# Prompt Claude Code — Site de location Villa en Corse

## Contexte du projet

Tu vas construire un site web de location de villa en Corse en production. L'objectif principal est de **capter des réservations directes** pour contourner AirBnb et Booking.com, qui prennent entre 15% et 25% de commission. Le site doit être plus beau, plus rapide et mieux référencé que les fiches sur ces plateformes.

---

## Stack technique obligatoire

- **Framework :** Next.js 14 (App Router, TypeScript)
- **Styles :** Tailwind CSS v3
- **Animations :** Framer Motion
- **Formulaire / paiement :** React Hook Form + validation Zod
- **Calendrier de disponibilités :** react-day-picker
- **Galerie photos :** yet-another-react-lightbox
- **Emails transactionnels :** Resend (npm resend) — envoie un email au propriétaire ET au locataire à chaque demande
- **Hébergement prévu :** Vercel (le site doit être prêt à déployer avec `vercel --prod`)
- **Analytics :** Intégration Vercel Analytics (`@vercel/analytics`)

---

## Structure des fichiers à créer

```
/
├── app/
│   ├── layout.tsx               # Layout global, métadonnées SEO, Schema.org
│   ├── page.tsx                 # Page d'accueil (SSG)
│   ├── globals.css              # Variables CSS, reset, polices
│   ├── api/
│   │   └── reservation/
│   │       └── route.ts         # API route : envoi email via Resend
├── components/
│   ├── Nav.tsx                  # Navigation fixe avec scroll effect
│   ├── Hero.tsx                 # Section hero full-screen
│   ├── BookingBar.tsx           # Barre de réservation rapide
│   ├── About.tsx                # Présentation de la villa
│   ├── Amenities.tsx            # Grille des équipements
│   ├── Gallery.tsx              # Galerie photo avec lightbox
│   ├── DirectAdvantage.tsx      # Pourquoi réserver en direct
│   ├── Reviews.tsx              # Avis clients
│   ├── LocationMap.tsx          # Localisation et distances
│   ├── BookingModal.tsx         # Modale de réservation complète
│   ├── Footer.tsx               # Pied de page
│   └── StickyCtaButton.tsx      # Bouton flottant persistant
├── lib/
│   ├── availability.ts          # Logique des dates bloquées
│   └── pricing.ts               # Calcul du prix selon saison
├── public/
│   └── images/                  # Dossier pour les vraies photos (placeholders OK)
├── .env.local.example           # Template des variables d'environnement
└── next.config.js               # Config Next.js (optimisation images Unsplash autorisée)
```

---

## Design — Direction artistique précise

**Palette de couleurs (CSS variables à déclarer dans globals.css) :**
```css
--color-sand: #f5efe6;
--color-sand-dark: #e8ddd0;
--color-terracotta: #c4714a;
--color-terracotta-dark: #a85a38;
--color-maquis: #3d5a4a;
--color-maquis-light: #5a7a67;
--color-sea: #2a6b8a;
--color-ink: #1a1a18;
--color-ink-mid: #3a3a36;
--color-stone: #8a857a;
--color-white: #fdfaf7;
```

**Typographie :**
- Titres : `Cormorant Garamond` (Google Fonts) — `font-weight: 300`, italique pour les emphases
- Corps : `Jost` (Google Fonts) — `font-weight: 300` et `500`
- Pas d'Inter, pas de Roboto, pas de system-ui

**Règles de design non négociables :**
- Aucun gradient violet sur fond blanc (éviter l'esthétique "IA générique")
- Coins arrondis discrets (`border-radius: 2px`) sur les éléments UI, pas de rounded-xl partout
- Espaces généreux, typographie grande et aérée
- Sections alternant fond `--color-white`, `--color-sand`, `--color-maquis` (sombre), `--color-terracotta`
- Micro-animations Framer Motion sur les entrées en scroll (fadeInUp, staggered)
- Hover sur les images : scale(1.04) avec `overflow: hidden` sur le parent

---

## Sections de la page — Spécifications détaillées

### 1. `<Nav>`
- Position fixe, `backdrop-filter: blur(12px)`, fond semi-transparent
- Logo : "Villa [Nom]" en Cormorant Garamond, accent terracotta
- Liens : La Villa / Équipements / Galerie / Avis / Localisation
- Bouton CTA "Réserver" en terracotta, ouvre la `<BookingModal>`
- Sur scroll > 80px : ajouter une bordure inférieure subtile

### 2. `<Hero>`
- Layout 2 colonnes (50/50) sur desktop, colonne unique sur mobile
- **Colonne gauche :** fond `--color-maquis` avec image de mer en overlay opacity 0.18
  - Tag géographique, H1 en Cormorant Garamond avec `<em>` en italic doré (#d4a97a)
  - Badges (localisation, capacité, distance plage, note)
  - Prix "à partir de 190€/nuit" en grand
  - Texte "Réservation directe · Zéro commission · Meilleur prix garanti" en vert clair
- **Colonne droite :** grille de 3 photos + `<BookingBar>` en bas
- Images : utiliser `next/image` avec `priority` et `fill`

### 3. `<BookingBar>`
- Champs : Date arrivée / Date départ / Bouton "Réserver →"
- Labels en petites capitales, bordure discrète, focus en terracotta
- Au clic : ouvre `<BookingModal>` en passant les dates sélectionnées

### 4. `<About>`
- 2 colonnes : texte à gauche, image principale + image incrustée à droite
- Statistiques : 4 stats avec bordure gauche terracotta (220m², 4 chambres, 2500m², 87 avis)
- L'image incrustée est positionnée `absolute` avec `bottom: -2rem; left: -2rem`

### 5. `<Amenities>`
- Fond `--color-sand`
- Grille 4 colonnes (2 sur mobile), séparées par des lignes de 1px
- 8 équipements : Piscine à débordement / 4 chambres en suite / Cuisine d'été / WiFi fibre / Parking privé / Climatisation / Linge inclus / Conciergerie
- Icônes SVG inline (1.5px stroke, couleur terracotta)
- Hover : fond passe de sand à white

### 6. `<Gallery>`
- Fond `--color-ink` (sombre)
- Grille CSS asymétrique (`grid-template-columns: repeat(12, 1fr)`) :
  - Photo 1 : colonnes 1–5, ligne 1
  - Photo 2 : colonnes 6–9, ligne 1
  - Photo 3 : colonnes 10–12, lignes 1–2 (grande verticale)
  - Photo 4 : colonnes 1–3, ligne 2
  - Photo 5 : colonnes 4–9, ligne 2
- Au clic : ouvrir `yet-another-react-lightbox`
- Hover : brightness(1), label apparaît par translation depuis le bas

### 7. `<DirectAdvantage>`
- Fond `--color-maquis`
- 3 cartes côte à côte, numérotées 01 / 02 / 03
- Arguments : Prix garanti / Contact direct / Avantages exclusifs
- Chiffres décoratifs en très grande taille, opacity 0.15

### 8. `<Reviews>`
- Note globale 4,9 / 87 avis en haut à droite
- 3 cartes d'avis sur fond `--color-sand`
- Guillemet décoratif en terracotta opacity 0.3
- Texte en italique Cormorant Garamond
- Avatar initiales coloré en terracotta

### 9. `<LocationMap>`
- Liste de 5 distances avec valeur en Cormorant Garamond terracotta
- Image de la zone en remplacement de la carte (iframe Google Maps optionnelle)

### 10. `<BookingModal>`
Composant critique — voici le comportement exact :

**Affichage :**
- Overlay sombre `rgba(26,26,24,0.75)`, modale centrée 560px max
- Résumé du séjour en haut (dates, nuits, prix, ménage inclus, TOTAL)
- **Calcul dynamique d'économies** : afficher `"✓ Vous économisez ~Xe vs AirBnb"` (multiplier le total par 1.20 et soustraire)

**Formulaire :**
- Champs : Date arrivée / Date départ / Nombre de voyageurs / Prénom / Nom / Email / Téléphone / Message optionnel
- Validation Zod : email valide, dates cohérentes (départ > arrivée, min 2 nuits), téléphone non vide
- Afficher les erreurs inline sous chaque champ

**Soumission :**
- `POST /api/reservation` avec le payload JSON
- États : idle → loading (spinner) → success (message de confirmation) → error
- En succès : afficher "Demande envoyée ! Nous vous contactons sous 2h" et fermer après 3s

**API Route `/api/reservation/route.ts` :**
```typescript
// Envoyer 2 emails via Resend :
// 1. Au propriétaire : recap complet de la demande
// 2. Au locataire : confirmation de réception, coordonnées du propriétaire
// Gérer les erreurs Resend proprement (try/catch, retourner 500 si échec)
```

### 11. `<StickyCtaButton>`
- Visible après 600px de scroll
- Fond terracotta, border-radius 100px, shadow terracotta
- Animation : fadeIn sur apparition, bounce subtil au premier affichage
- `"Réserver directement →"` — ouvre la modale

---

## SEO — Implémentation complète

Dans `app/layout.tsx`, configurer :

```typescript
export const metadata: Metadata = {
  title: 'Villa [Nom] – Location en Corse | Réservation Directe Sans Commission',
  description: 'Louez directement notre villa d'exception à Porto-Vecchio, Corse. Piscine privée, vue mer, plage à 5 min. Meilleur prix garanti, zéro frais de service.',
  keywords: ['location villa Corse', 'villa piscine Porto-Vecchio', 'location maison Corse mer', 'villa Corse réservation directe'],
  openGraph: {
    title: '...',
    description: '...',
    images: ['/images/og-image.jpg'],
    type: 'website',
  },
  robots: { index: true, follow: true },
}
```

Dans le `<body>` du layout, injecter le JSON-LD Schema.org :
```json
{
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  "name": "Villa [Nom]",
  "description": "...",
  "address": { "@type": "PostalAddress", "addressLocality": "Porto-Vecchio", "addressRegion": "Corse-du-Sud", "addressCountry": "FR" },
  "priceRange": "€€€",
  "amenityFeature": ["Piscine privée","Vue mer","Climatisation","WiFi","Parking","Cuisine d'été"],
  "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "87" }
}
```

- Chaque `<img>` a un `alt` descriptif avec mots-clés naturels
- H1 unique, H2 par section, H3 pour les sous-éléments
- `next/image` pour toutes les images (compression, WebP, lazy loading automatiques)
- Générer un `sitemap.xml` et un `robots.txt` via les conventions Next.js App Router

---

## Performance

- `next/image` avec `sizes` appropriés sur toutes les images
- `loading="lazy"` sauf hero (qui a `priority`)
- Polices Google avec `display=swap` et preconnect
- Code splitting automatique Next.js — ne pas importer de librairies lourdes au niveau global
- `next/font/google` pour charger Cormorant Garamond et Jost (pas de lien HTML direct)

---

## Variables d'environnement (créer `.env.local.example`)

```
RESEND_API_KEY=re_...
EMAIL_OWNER=contact@villa-votredomaine.fr
EMAIL_FROM=noreply@villa-votredomaine.fr
NEXT_PUBLIC_SITE_URL=https://www.villa-votredomaine.fr
```

---

## Données de contenu (à hardcoder pour l'instant dans `/lib/content.ts`)

```typescript
export const villaData = {
  name: "Villa Santa Lucia",
  location: "Porto-Vecchio, Corse-du-Sud",
  maxGuests: 8,
  bedrooms: 4,
  surface: 220,
  priceFrom: 190, // € / nuit
  rating: 4.9,
  reviewCount: 87,
  phone: "+33 6 XX XX XX XX",
  email: "contact@villa-santalucia.fr",
  coordinates: { lat: 41.5911, lng: 9.2797 },
  distances: [
    { name: "Plage de Palombaggia", distance: "5 min à pied", type: "Sable blanc, eau turquoise" },
    { name: "Vieille ville de Porto-Vecchio", distance: "12 min en voiture", type: "Restaurants, marché, boutiques" },
    { name: "Réserve naturelle de Bonifacio", distance: "20 min en voiture", type: "Falaises, grottes marines" },
    { name: "Aéroport de Figari", distance: "35 min en voiture", type: "Vols depuis toute l'Europe" },
    { name: "Bonifacio", distance: "45 min en voiture", type: "Excursions en bateau, citadelle" },
  ],
  amenities: [
    { icon: "pool", name: "Piscine à débordement", desc: "12×6 m, chauffée, vue mer. Accès direct depuis le salon." },
    { icon: "bed", name: "4 chambres en suite", desc: "Salle de bain privative, clim réversible, vue mer ou jardin." },
    { icon: "kitchen", name: "Cuisine d'été", desc: "Barbecue, plancha, réfrigérateur extérieur, pergola couverte." },
    { icon: "wifi", name: "WiFi fibre & TV", desc: "Fibre optique haut débit, smart TV 65\" dans chaque pièce." },
    { icon: "car", name: "Portail & parking privé", desc: "Propriété clôturée, portail électrique, 4 véhicules." },
    { icon: "snow", name: "Climatisation", desc: "Réversible dans toutes les pièces de vie et chambres." },
    { icon: "towel", name: "Linge de maison inclus", desc: "Draps, serviettes bain et piscine. Ménage fin de séjour inclus." },
    { icon: "concierge", name: "Conciergerie personnelle", desc: "Bateaux, excursions, épicerie à l'arrivée, babysitting." },
  ],
  reviews: [
    { text: "Une semaine de rêve absolu. La vue de la piscine au coucher du soleil est inoubliable. Nous reviendrons sans hésiter.", author: "Sophie & Laurent", origin: "Lyon · Juillet 2024", initials: "SL" },
    { text: "Parfaite pour notre famille avec 3 enfants. Tout était propre, bien équipé et la communication au top.", author: "Marc & Béatrice", origin: "Paris · Août 2024", initials: "MB" },
    { text: "Troisième année consécutive. En réservant directement, on paie moins cher et on a accès aux meilleures semaines en priorité.", author: "Carole & François", origin: "Bordeaux · Juin 2025", initials: "CF" },
  ],
}
```

---

## Instructions de lancement

À la fin de la génération, afficher dans le terminal :

```
✅ Site généré. Pour démarrer :

1. cp .env.local.example .env.local
   → Renseigner RESEND_API_KEY (obtenir sur resend.com)
   → Renseigner EMAIL_OWNER avec l'adresse du propriétaire

2. npm install
3. npm run dev → http://localhost:3000

Pour déployer sur Vercel :
4. vercel --prod
   → Ajouter les variables d'environnement dans le dashboard Vercel
```

---

## Priorités absolues

1. Le site doit être **immédiatement déployable** sur Vercel sans erreur TypeScript ni build error
2. Le formulaire de réservation doit **vraiment envoyer un email** (pas un console.log)
3. Le design doit être **distinctif** — pas un template générique, pas de gradients violets
4. Les **Core Web Vitals** doivent être au vert (LCP < 2.5s, CLS < 0.1)
5. Le SEO Schema.org doit être **valide** (testable sur https://validator.schema.org)
