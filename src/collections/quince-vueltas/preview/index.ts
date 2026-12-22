import type { CollectionManifest } from '../../_contract/types';

import invitationEn from './invitation.en.jpg';
import siteEn from './site.en.jpg';
import invitationEs from './invitation.es.jpg';
import siteEs from './site.es.jpg';

/** Miniaturas del catálogo. Se generan con `npm run collections:previews -- quince-vueltas`. */
export const thumbnails: CollectionManifest['thumbnails'] = {
  en: { invitation: invitationEn, site: siteEn },
  es: { invitation: invitationEs, site: siteEs },
};
