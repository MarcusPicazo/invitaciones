import type { CollectionManifest } from '../../_contract/types';

/**
 * Miniaturas para el catálogo: una por pieza, en cada idioma.
 *
 * Se generan con `npm run collections:previews -- <slug>`, que toma una captura
 * de cada pieza de la demo en cada idioma, la guarda aquí como
 * `<pieza>.<idioma>.jpg` y reescribe este archivo.
 */
export const thumbnails: CollectionManifest['thumbnails'] = { en: {}, es: {} };
