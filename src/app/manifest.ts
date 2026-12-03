import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nagorik Shathi',
    short_name: 'Nagorik Shathi',
    description: 'One AI assistant for every citizen: find government support and how to apply.',
    start_url: '/bn',
    display: 'standalone',
    background_color: '#F2EFE7',
    theme_color: '#214A75',
    lang: 'bn-BD',
    icons: [
      { src: '/icon.png', sizes: 'any', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
