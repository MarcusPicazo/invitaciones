import { describe, expect, it } from 'vitest';

import sitemap from '@/app/sitemap';
import { collectionSlugs } from '@/collections/_contract/registry';
import { defaultLocale } from '@/i18n/locales';
import { routing, toolPathnames } from '@/i18n/routing';
import { localizedPaths } from '@/lib/seo/metadata';

describe('mapa del sitio', () => {
  const urls = sitemap().map((entry) => new URL(entry.url).pathname);

  it('incluye cada página pública de la plataforma', () => {
    // Una página nueva en `routing.pathnames` debe sumarse también a `sitemap.ts`.
    // Las herramientas (el Estudio) no son contenido: llevan `noindex` y no se listan.
    const staticPaths = Object.keys(routing.pathnames).filter(
      (path) => !path.includes('[') && !toolPathnames.includes(path),
    );
    for (const path of staticPaths) {
      const expected = localizedPaths(path as '/')[defaultLocale];
      expect(urls, `falta ${path} en el mapa del sitio`).toContain(expected);
    }
  });

  it('incluye la página de cada colección', () => {
    for (const slug of collectionSlugs) {
      expect(urls).toContain(`/en/collections/${slug}`);
    }
  });

  it('da la dirección de cada idioma', () => {
    const pricing = sitemap().find((entry) => entry.url.endsWith('/en/pricing'));
    expect(pricing?.alternates?.languages).toMatchObject({
      es: expect.stringMatching(/\/es\/precios$/),
      en: expect.stringMatching(/\/en\/pricing$/),
    });
  });

  it('no publica demos ni páginas con token', () => {
    for (const url of urls) {
      expect(url).not.toMatch(/^\/(demo|preview|e|i|a|vivo)\//);
    }
  });

  it('no publica el Estudio', () => {
    for (const url of urls) {
      expect(url).not.toMatch(/\/(studio|estudio)(\/|$)/);
    }
  });
});

describe('localizedPaths', () => {
  it('traduce la dirección en cada idioma', () => {
    expect(localizedPaths('/')).toEqual({ es: '/es', en: '/en' });
    expect(localizedPaths('/terminos')).toEqual({ es: '/es/terminos', en: '/en/terms' });
    expect(
      localizedPaths({ pathname: '/colecciones/[slug]', params: { slug: 'contraluz' } }),
    ).toEqual({ es: '/es/colecciones/contraluz', en: '/en/collections/contraluz' });
  });
});
