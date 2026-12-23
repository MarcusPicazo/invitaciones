import type { CollectionManifest } from '../../_contract/types';

import invitationEn from './invitation.en.jpg';
import siteEn from './site.en.jpg';
import albumEn from './album.en.jpg';
import invitationEs from './invitation.es.jpg';
import siteEs from './site.es.jpg';
import albumEs from './album.es.jpg';

/** Miniaturas del catálogo. Se generan con `npm run collections:previews -- jardin-nocturno`. */
export const thumbnails: CollectionManifest['thumbnails'] = {
  en: { invitation: invitationEn, site: siteEn, album: albumEn },
  es: { invitation: invitationEs, site: siteEs, album: albumEs },
};
