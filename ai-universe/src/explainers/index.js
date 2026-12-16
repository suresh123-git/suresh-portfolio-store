// Registry of explainers that exist so far. A moon with no entry here shows
// "coming soon" on Home. Each entry: a script (beats, hotspots) and a Scene.
import { lazy } from 'react';
import { script as attention } from './attention/script.js';

export const explainers = {
  attention: { script: attention, Scene: lazy(() => import('./attention/Scene.jsx')) },
};
