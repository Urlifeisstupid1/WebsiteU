// The sections open while the site is under construction (OPEN in site.ts), for the Worker in
// front of the files (worker/index.js), which keeps every other page shut.
import type { APIRoute } from 'astro';
import { OPEN, UNDER_CONSTRUCTION } from '../site';

export const GET: APIRoute = () =>
  new Response(JSON.stringify({ underConstruction: UNDER_CONSTRUCTION, open: OPEN }), { headers: { 'Content-Type': 'application/json' } });
