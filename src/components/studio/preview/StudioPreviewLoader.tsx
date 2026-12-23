'use client';

import dynamic from 'next/dynamic';

import type { StudioPreviewProps } from './StudioPreview';

/**
 * La vista previa solo existe en el navegador (lee `localStorage` e IndexedDB):
 * no se pinta en el servidor.
 */
const StudioPreview = dynamic(() => import('./StudioPreview'), { ssr: false });

export function StudioPreviewLoader(props: StudioPreviewProps) {
  return <StudioPreview {...props} />;
}
