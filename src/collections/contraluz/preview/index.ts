import type { CollectionManifest } from '../../_contract/types';

import invitation from './invitation.jpg';
import site from './site.jpg';

/** Miniaturas del catálogo. Se generan con `npm run collections:previews -- contraluz`. */
export const thumbnails: CollectionManifest['thumbnails'] = { invitation, site };
