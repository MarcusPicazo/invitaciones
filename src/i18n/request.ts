import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';

import { routing } from './routing';

/** Zona horaria por defecto para dar formato a fechas de la plataforma. */
const DEFAULT_TIME_ZONE = 'America/Mexico_City';

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const paramValue = await rootParams.locale();
    if (hasLocale(routing.locales, paramValue)) {
      locale = paramValue;
    } else {
      notFound();
    }
  }

  return {
    locale,
    timeZone: DEFAULT_TIME_ZONE,
    messages: (await import(`../../messages/${locale}.json`)).default,
    onError(error) {
      // Al compilar, un texto faltante o mal escrito detiene la compilación.
      // Con el sitio en marcha solo se registra: la página sigue funcionando.
      if (process.env.NEXT_PHASE === 'phase-production-build') throw error;
      console.error(error);
    },
  };
});
