import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OnlaynDacha — Dachalarni onlayn bron qilish',
    short_name: 'OnlaynDacha',
    description:
      'Chorvoq, Chimyon, Amirsoy va Zomindagi dachalarni onlayn bron qilish platformasi.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf9f6',
    theme_color: '#047857',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
