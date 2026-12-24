import type { ComponentType } from 'react';

import type { Locale } from '@/i18n/locales';

import { groupA } from './group-a';
import { groupB } from './group-b';
import { groupC } from './group-c';

/** Una demostración del tablero `/dev/motion-kit`. */
export interface KitDemo {
  /** Identificador en minúsculas: `?only=<id>` y `data-demo="<id>"`. */
  id: string;
  name: string;
  Demo: ComponentType<{ locale: Locale }>;
}

export const demos: KitDemo[] = [...groupA, ...groupB, ...groupC];
