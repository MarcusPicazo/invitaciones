import dynamic from 'next/dynamic';

import type { KitDemo } from './index';

/** Herramientas del pulido (tanda 7). Cada `Demo` se carga con `next/dynamic`. */
export const groupC: KitDemo[] = [
  {
    id: 'scene-transition',
    name: 'SceneTransition',
    Demo: dynamic(() => import('./SceneTransitionDemo')),
  },
  { id: 'pinned', name: 'Pinned', Demo: dynamic(() => import('./PinnedDemo')) },
  { id: 'big-word', name: 'BigWord', Demo: dynamic(() => import('./BigWordDemo')) },
  { id: 'countdown', name: 'Countdown', Demo: dynamic(() => import('./CountdownDemo')) },
  { id: 'persistent', name: 'Persistent', Demo: dynamic(() => import('./PersistentDemo')) },
  { id: 'texture', name: 'Texture', Demo: dynamic(() => import('./TextureDemo')) },
];
