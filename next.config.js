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
    if (allowIndexing) return [];
    // En-tête envoyé sur TOUTES les réponses (pages, images, PDF...) :
    // c'est le filet de sécurité le plus fiable contre l'indexation.
    return [
      {
        source: '/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

module.exports = nextConfig;
