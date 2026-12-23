import dynamic from 'next/dynamic';

import type { KitDemo } from './index';

/** Demostraciones del grupo B. Cada `Demo` se carga con `next/dynamic`. */
export const groupB: KitDemo[] = [
  { id: 'particles', name: 'Particles', Demo: dynamic(() => import('./ParticlesDemo')) },
  { id: 'image-trail', name: 'ImageTrail', Demo: dynamic(() => import('./ImageTrailDemo')) },
  { id: 'media-frame', name: 'MediaFrame', Demo: dynamic(() => import('./MediaFrameDemo')) },
  { id: 'sound', name: 'Sound', Demo: dynamic(() => import('./SoundDemo')) },
  {
    id: 'frame-sequence',
    name: 'FrameSequence',
    Demo: dynamic(() => import('./FrameSequenceDemo')),
  },
  { id: 'confirm', name: 'Confirm', Demo: dynamic(() => import('./ConfirmDemo')) },
];
