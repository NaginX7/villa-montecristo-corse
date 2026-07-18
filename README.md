# Villa Monte-Cristo — Site de réservation directe

Site de location de villa en Corse (Talasani, Haute-Corse), conçu pour capter des
**réservations directes** sans commission de plateforme. Next.js 14 (App Router),
TypeScript, Tailwind CSS, Framer Motion, Resend.

## Démarrage

```bash
# 1. Variables d'environnement
cp .env.local.example .env.local
#    → Renseigner RESEND_API_KEY (https://resend.com)
#    → Renseigner EMAIL_OWNER avec l'adresse du propriétaire

# 2. Dépendances
npm install

# 3. Développement
npm run dev   # http://localhost:3000
```

## Déploiement (Vercel)

```bash
vercel --prod
```

Ajoutez ensuite les variables d'environnement (`RESEND_API_KEY`, `EMAIL_OWNER`,
`EMAIL_FROM`, `NEXT_PUBLIC_SITE_URL`) dans le dashboard Vercel.

## Structure

| Dossier | Rôle |
| --- | --- |
| `app/` | Pages, layout, SEO/Schema.org, API route `/api/reservation` |
| `components/` | Sections de la page d'accueil + modale de réservation |
| `lib/` | Contenu (`content.ts`), prix (`pricing.ts`), disponibilités, schéma Zod |
| `public/images/` | Vraies photos de la villa (placeholders Unsplash par défaut) |

## Configurer le contenu

Toutes les données de la villa (nom, prix, équipements, avis, photos) sont
centralisées dans [`lib/content.ts`](lib/content.ts). Les tarifs par saison et le
forfait ménage sont dans [`lib/pricing.ts`](lib/pricing.ts). Les dates déjà
réservées sont dans [`lib/availability.ts`](lib/availability.ts).

## Emails

Le formulaire envoie **deux emails réels** via Resend à chaque demande :

1. **Au propriétaire** — récapitulatif complet (dates, prix, coordonnées).
2. **Au locataire** — confirmation de réception + coordonnées du propriétaire.

Sans `RESEND_API_KEY`, l'API renvoie une erreur 500 explicite (aucun email
silencieux).
