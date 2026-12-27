// Tiles for pages that have no block on the plaza. Every page shows its section's tile at the top,
// and the dock shows one per NAV link. Pages with a block use its style from CUBES in plaza.ts.
import type { CubeStyle } from '../components/plaza/types';

export const TILES: Record<string, CubeStyle> = {
  '/contact/': { icon: 'envelope', colors: ['#62c4ff', '#2380dc'] },
  '/privacy/': { icon: 'doc', colors: ['#9fb0c8', '#526984'] },
  '/credits/': { icon: 'smile', colors: ['#5fd16f', '#1f9457'] },
  '/welcome/': { icon: 'smile', colors: ['#7fd2ff', '#2a8fd6'] },
  '/mii/': { icon: 'smile', colors: ['#ffd23f', '#f29a12'] },
  '/booth/': { icon: 'smile', colors: ['#ff8fb1', '#e23f73'] },
  '/photo/': { icon: 'camera', colors: ['#8fa8ff', '#4a5fd0'] },
  '/checker/': { icon: 'doc', colors: ['#5fc886', '#237d45'] },
  '/which/': { icon: 'doc', colors: ['#ffa45c', '#d4621a'] },
  '/cards/': { icon: 'chip', colors: ['#a98bff', '#6a45cc'] },
  '/parts/': { icon: 'chip', colors: ['#ff8a80', '#d23f4a'] },
  '/wrong/': { icon: 'doc', colors: ['#ffd257', '#c98a0a'] },
  '/care/': { icon: 'chip', colors: ['#a9d65a', '#5a9420'] },
  '/wipe/': { icon: 'chip', colors: ['#7fd2ff', '#2a8fc6'] },
  '/apps/doodles/': { icon: 'pencil', colors: ['#6fe0d6', '#1aa39a'] },
};
