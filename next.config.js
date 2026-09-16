/** @type {import('next').NextConfig} */

// Indexation par les moteurs de recherche : DÉSACTIVÉE par défaut.
// Pour ouvrir le site à Google le jour du lancement, définir
// NEXT_PUBLIC_ALLOW_INDEXING=true (dans .env.local et sur Vercel), puis redéployer.
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Le conteneur le plus large du site fait 1280px (max-w-container), et
    // aucune image n'est jamais affichée au-delà de ~960-1200px de large même
    // en plein écran (voir sizes="min(50vw, 960px)" du hero). Les paliers
    // 2048/3840 par défaut de Next ne servent donc jamais qu'à gonfler les
    // téléchargements sur les grands écrans à forte densité de pixels.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        // Images uploadées depuis le backoffice, stockées sur Vercel Blob.
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];

    // Le backoffice et les routes d'API ne sont JAMAIS indexables, quel que
    // soit l'état de l'interrupteur d'indexation. C'est la couche la plus
    // fiable : un en-tête HTTP s'applique aussi aux réponses non-HTML (JSON,
    // redirections), là où une balise <meta> n'existerait pas.
    const rules = [
      { source: '/admin', headers: noindex },
      { source: '/admin/:path*', headers: noindex },
      { source: '/api/:path*', headers: noindex },
    ];

    // Tant que le site est en chantier, on étend le noindex à TOUT le reste.
    // Une fois NEXT_PUBLIC_ALLOW_INDEXING=true, seules les règles ci-dessus
    // subsistent : le public devient indexable, l'admin reste protégé.
    if (!allowIndexing) {
      rules.push({ source: '/:path*', headers: noindex });
    }

    return rules;
  },
};

module.exports = nextConfig;
