// The web app manifest: the name, icon and colors a phone uses when the site is added to its home screen.
import type { APIRoute } from 'astro';
import { AUTHOR, SITE } from '../site';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: SITE.title,
      short_name: AUTHOR.name.split(' ')[0],
      description: SITE.description,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#e4f0f2',
      theme_color: '#e4f0f2',
      icons: [
        { src: '/icon-192.png?v=2', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: '/icon-512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
