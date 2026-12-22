import type { CollectionManifest } from '../../_contract/types';

/**
 * Miniaturas para el catálogo, una por pieza.
 *
 * Se generan con `npm run collections:previews -- <slug>` (toma una captura de
 * cada pieza de la demo y la guarda aquí). Después impórtalas así:
 *
 *   import invitation from './invitation.jpg';
 *   import site from './site.jpg';
 *   export const thumbnails = { invitation, site };
 */
export const thumbnails: CollectionManifest['thumbnails'] = {};
