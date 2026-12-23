import dynamic from 'next/dynamic';

import type { KitDemo } from './index';

/** Demostraciones del grupo A. Cada `Demo` se carga con `next/dynamic`. */
export const groupA: KitDemo[] = [
  { id: 'intro', name: 'Intro', Demo: dynamic(() => import('./IntroDemo')) },
  { id: 'curtain', name: 'Curtain', Demo: dynamic(() => import('./CurtainDemo')) },
  { id: 'split-reveal', name: 'SplitReveal', Demo: dynamic(() => import('./SplitRevealDemo')) },
  { id: 'scene', name: 'Scene', Demo: dynamic(() => import('./SceneDemo')) },
  { id: 'rail', name: 'Rail', Demo: dynamic(() => import('./RailDemo')) },
  { id: 'track', name: 'Track', Demo: dynamic(() => import('./TrackDemo')) },
  { id: 'magnetic', name: 'Magnetic + Cursor', Demo: dynamic(() => import('./MagneticDemo')) },
  { id: 'tilt', name: 'Tilt', Demo: dynamic(() => import('./TiltDemo')) },
  { id: 'anchors', name: 'Anchors', Demo: dynamic(() => import('./AnchorsDemo')) },
  { id: 'stories', name: 'Stories', Demo: dynamic(() => import('./StoriesDemo')) },
];
