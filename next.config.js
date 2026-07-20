/** @type {import('next').NextConfig} */

// Indexation par les moteurs de recherche : DÉSACTIVÉE par défaut.
// Pour ouvrir le site à Google le jour du lancement, définir
// NEXT_PUBLIC_ALLOW_INDEXING=true (dans .env.local et sur Vercel), puis redéployer.
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    const rules = [];

    if (!allowIndexing) {
      // En-tête envoyé sur TOUTES les réponses (pages, images, PDF...) :
      // c'est le filet de sécurité le plus fiable contre l'indexation.
      rules.push({
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      });
    }

    // La page d'accueil lit les tarifs en base : elle est donc rendue à la
    // demande. On la fait mettre en cache par le CDN pour éviter une requête
    // base à chaque visiteur, tout en gardant un prix à jour en moins d'une
    // minute. `stale-while-revalidate` sert la version en cache pendant la
    // régénération : aucun visiteur n'attend.
    rules.push({
      source: '/',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, s-maxage=60, stale-while-revalidate=300',
        },
      ],
    });

    return rules;
  },
};

module.exports = nextConfig;
