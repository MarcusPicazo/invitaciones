import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { devPagesEnabled } from '../dev-pages';

import { MotionKitDemo } from './MotionKitDemo';

export const metadata: Metadata = {
  title: 'motion-kit · demostración interna',
  robots: { index: false, follow: false },
};

/**
 * `/dev/motion-kit`: una demo de cada módulo de la biblioteca de movimiento.
 *
 * - `?level=cine|suave|minimo` elige el nivel.
 * - `?motion=reduced` simula movimiento reducido.
 */
export default function MotionKitPage() {
  if (!devPagesEnabled()) notFound();
  return <MotionKitDemo />;
}
