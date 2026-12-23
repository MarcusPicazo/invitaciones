import { sampleFor } from '@/collections/_contract/demo';
import {
  collectionSlugs,
  getCollection,
  type CollectionSlug,
} from '@/collections/_contract/registry';
import { parseEventData } from '@/collections/_contract/schema';
import type { Locale } from '@/i18n/locales';
import { getPathname } from '@/i18n/navigation';
import { pickSampleGuest } from '@/lib/studio/draft';

import { StudioProvider } from './StudioProvider';
import { StudioShell } from './StudioShell';

interface StudioRouteProps {
  locale: Locale;
  /** Colección de la dirección. `null` en `/estudio`: se abre el paso "Colección". */
  collection: CollectionSlug | null;
}

/**
 * Lo que comparten las dos rutas del Estudio. En el servidor solo se cargan los
 * datos de ejemplo de la colección inicial: con ellos se pinta el primer
 * render, y en el navegador se cambian por el borrador guardado, si lo hay.
 */
export async function StudioRoute({ locale, collection }: StudioRouteProps) {
  // Sin colección en la dirección se muestra la primera del catálogo mientras se elige.
  const slug = collection ?? collectionSlugs[0];
  if (!slug) return null;
  const sample = sampleFor(await getCollection(slug).loadSample());
  const data = parseEventData(sample.data);

  return (
    <StudioProvider
      uiLocale={locale}
      routeCollection={collection}
      sample={{
        collection: slug,
        data,
        guest: pickSampleGuest(sample.guests, data.primaryLocale),
      }}
      initialStep={collection ? 'details' : 'collection'}
      basePath={getPathname({ href: '/estudio', locale })}
    >
      <StudioShell />
    </StudioProvider>
  );
}
