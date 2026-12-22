import { meta } from './rainbow-memory-match/meta.js';

export const games = [
  { ...meta, load: () => import('./rainbow-memory-match/game.js') },
];
