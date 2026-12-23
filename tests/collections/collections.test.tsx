import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, cleanup, render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  checkManifest,
  checkMessages,
  checkSample,
  DATA_VARIANTS,
  FORBIDDEN_OUTPUT,
  PIECE_FILES,
  variantGuest,
  type DataVariant,
} from '@/collections/_contract/check';
import { collectionPaletteIds } from '@/collections/_contract/appearance';
import { sampleFor } from '@/collections/_contract/demo';
import { collectionSlugs, registry } from '@/collections/_contract/registry';
import { parseEventData } from '@/collections/_contract/schema';
import type {
  CollectionManifest,
  CollectionMessages,
  CollectionSample,
  PieceId,
  PieceProps,
} from '@/collections/_contract/types';
import { MOTION_LEVELS, type MotionLevel } from '@/collections/_runtime/motion-kit/levels';
import { kitMessages } from '@/collections/_runtime/motion-kit/messages';
import { locales, type Locale } from '@/i18n/locales';

/**
 * `npm run collections:check`
 *
 * Revisa cada colección registrada y la plantilla: manifiesto, textos, datos de
 * ejemplo, que cada pieza se pinte en todos los idiomas, con y sin movimiento
 * reducido, con lo opcional vacío y con nombres muy largos. El peso se revisa
 * en `weight.test.ts`.
 */

const gsapLoads = vi.hoisted(() => ({ count: 0 }));

vi.mock('gsap', async (importOriginal) => {
  gsapLoads.count += 1;
  return importOriginal();
});

const COLLECTIONS_DIR = join(process.cwd(), 'src/collections');

const pieceModules = import.meta.glob<{ default: ComponentType<PieceProps> }>(
  '/src/collections/*/{Invitation,EventSite,Album}.tsx',
);
const manifestModules = import.meta.glob<{ manifest: CollectionManifest }>(
  '/src/collections/*/manifest.ts',
);
const sampleModules = import.meta.glob<{ sample: CollectionSample }>(
  '/src/collections/*/sample-data.ts',
);
const messageModules = import.meta.glob<{ messages: Record<Locale, CollectionMessages> }>(
  '/src/collections/*/messages.ts',
);

async function load<T>(modules: Record<string, () => Promise<T>>, path: string): Promise<T> {
  const loader = modules[path];
  if (!loader) throw new Error(`No existe ${path}`);
  return loader();
}

/** Carpetas a revisar: las colecciones registradas y la plantilla. */
const folders = [...collectionSlugs, '_template'];

const VARIANTS = Object.keys(DATA_VARIANTS) as DataVariant[];

/** Texto del enlace discreto que cierra cada invitación. */
const BRANDING_LABEL = 'Create yours';

function buildProps(
  sample: CollectionSample,
  piece: PieceId,
  variant: DataVariant,
  locale: Locale,
  reducedMotion: boolean,
): PieceProps {
  const data = DATA_VARIANTS[variant](parseEventData(sample.data));
  const usedLocale = data.locales.includes(locale) ? locale : data.primaryLocale;
  return {
    data,
    locale: usedLocale,
    onLocaleChange: data.locales.length > 1 ? () => {} : undefined,
    mode: 'demo',
    reducedMotion,
    lite: reducedMotion,
    guest: piece === 'invitation' ? variantGuest(variant, sample) : undefined,
    rsvp: piece === 'invitation' ? { submit: async () => ({ ok: true }) } : undefined,
    links: { invitation: '/demo/invitation', site: '/demo/site' },
    branding: piece === 'invitation' ? { label: BRANDING_LABEL, href: '/en' } : undefined,
  };
}

afterEach(() => {
  cleanup();
});

/** Props de una pieza en un nivel de movimiento concreto, como las manda el anfitrión. */
function withLevel(props: PieceProps, level: MotionLevel): PieceProps {
  return {
    ...props,
    reducedMotion: level === 'minimo',
    lite: level === 'minimo',
    motion: {
      level,
      requested: level,
      enabled: level !== 'minimo',
      canToggle: true,
      setEnabled: () => {},
    },
  };
}

const visibleText = (html: string) =>
  html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

describe('biblioteca de movimiento', () => {
  it('tiene los mismos textos en todos los idiomas', () => {
    expect(checkMessages(kitMessages)).toEqual([]);
  });
});

describe.each(folders)('colección %s', (folder) => {
  const registered = folder !== '_template';

  it('tiene un manifiesto válido', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    expect(checkManifest(manifest, folder)).toEqual([]);

    for (const piece of manifest.pieces) {
      const file = `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`;
      expect(pieceModules[file], `falta ${file}`).toBeDefined();
    }
    if (registered) {
      expect(registry[folder as keyof typeof registry].manifest).toBe(manifest);
      for (const locale of locales) {
        for (const piece of manifest.pieces) {
          expect(
            manifest.thumbnails[locale][piece],
            `falta la miniatura de "${piece}" en "${locale}"`,
          ).toBeDefined();
        }
      }
    }
  });

  it('tiene los mismos textos en todos los idiomas', async () => {
    const { messages } = await load(messageModules, `/src/collections/${folder}/messages.ts`);
    expect(checkMessages(messages)).toEqual([]);
  });

  it('tiene datos de ejemplo válidos', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);
    expect(checkSample(sample, manifest)).toEqual([]);
  });

  it('declara estilos de movimiento reducido bajo su clase raíz', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const css = readFileSync(join(COLLECTIONS_DIR, folder, 'theme.css'), 'utf8');
    expect(css).toContain(`.cl-${manifest.slug}`);
    expect(css).toMatch(/\[data-motion=['"]reduced['"]\]/);
  });

  it('pinta cada pieza en todos los idiomas y variantes de datos', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);

    for (const piece of manifest.pieces) {
      const { default: Piece } = await load(
        pieceModules,
        `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`,
      );
      for (const variant of VARIANTS) {
        for (const locale of locales) {
          for (const reducedMotion of [false, true]) {
            const props = buildProps(sample, piece, variant, locale, reducedMotion);
            const label = `${piece} · ${variant} · ${locale} · ${reducedMotion ? 'reducido' : 'completo'}`;
            let html = '';
            expect(() => {
              html = renderToString(<Piece {...props} />);
            }, label).not.toThrow();

            // Atributos que exige el contrato en el elemento raíz.
            expect(html, label).toContain(`cl-${manifest.slug}`);
            expect(html, label).toContain(`lang="${props.locale}"`);
            expect(html, label).toContain(`data-piece="${piece}"`);
            expect(html, label).toContain(`data-motion="${reducedMotion ? 'reduced' : 'full'}"`);

            // Nada roto a la vista.
            const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
            for (const forbidden of FORBIDDEN_OUTPUT) {
              expect(text, `${label}: aparece "${forbidden}"`).not.toContain(forbidden);
            }
            expect(text, `${label}: quedó una variable sin reemplazar`).not.toMatch(/\{\w+\}/);

            // Los datos llegan a la pantalla.
            const plain = text.replace(/&amp;/g, '&').replace(/\s+/g, ' ');
            const firstName = props.data.protagonists[0]?.name ?? '';
            expect(plain, `${label}: falta el nombre "${firstName}"`).toContain(firstName);
            if (props.guest) {
              expect(plain, `${label}: falta el invitado`).toContain(props.guest.name);
            }

            // El control de idioma dice a qué idioma cambia (lo usan las pruebas e2e).
            if (props.onLocaleChange) {
              expect(html, `${label}: falta data-switch-locale`).toMatch(
                /data-switch-locale="[a-z]{2}"/,
              );
            }

            // Cada invitación termina con el enlace a la plataforma, que sale del marco.
            if (piece === 'invitation') {
              expect(plain, `${label}: falta el enlace de la plataforma`).toContain(BRANDING_LABEL);
              expect(html, `${label}: el enlace de la plataforma no lleva target="_top"`).toMatch(
                /<a[^>]*href="\/en"[^>]*target="_top"|<a[^>]*target="_top"[^>]*href="\/en"/,
              );
            }
          }
        }
      }
    }
  });

  it('pinta cada pieza con cada paleta, par tipográfico y nivel de movimiento', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);
    const css = ['theme.css', 'invitation.css', 'site.css']
      .map((file) => join(COLLECTIONS_DIR, folder, file))
      .map((file) => {
        try {
          return readFileSync(file, 'utf8');
        } catch {
          return '';
        }
      })
      .join('\n');

    // Las paletas de la biblioteca llegan como variables `--pal-*`: el CSS debe repartirlas.
    if (manifest.libraryPalettes.length > 0) {
      expect(css, 'el CSS no usa las variables --pal-* de la biblioteca').toContain('--pal-');
      expect(css, 'falta el bloque [data-palette-source]').toContain('[data-palette-source]');
    }
    // Cada par tipográfico que no sea el de por defecto necesita su regla.
    for (const pair of manifest.fontPairs) {
      if (pair === manifest.defaultFontPair) continue;
      expect(css, `falta la regla [data-font-pair='${pair}']`).toMatch(
        new RegExp(`\\[data-font-pair=['"]${pair}['"]\\]`),
      );
    }

    for (const piece of manifest.pieces) {
      const { default: Piece } = await load(
        pieceModules,
        `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`,
      );
      const base = buildProps(sample, piece, 'sample', 'en', false);
      const paint = (props: PieceProps, label: string) => {
        let html = '';
        expect(() => {
          html = renderToString(<Piece {...props} />);
        }, label).not.toThrow();
        const text = visibleText(html);
        for (const forbidden of FORBIDDEN_OUTPUT) {
          expect(text, `${label}: aparece "${forbidden}"`).not.toContain(forbidden);
        }
        return html;
      };

      for (const palette of collectionPaletteIds(manifest)) {
        const label = `${piece} · paleta ${palette}`;
        const html = paint(
          { ...base, data: { ...base.data, appearance: { ...base.data.appearance, palette } } },
          label,
        );
        expect(html, label).toContain(`data-palette="${palette}"`);
        if (manifest.libraryPalettes.includes(palette)) {
          expect(html, label).toContain('data-palette-source="library"');
          expect(html, `${label}: faltan las variables de la paleta`).toContain('--pal-accent:');
        }
      }

      if (manifest.customAccent) {
        const palette = manifest.libraryPalettes[0];
        const html = paint(
          {
            ...base,
            data: {
              ...base.data,
              appearance: { ...base.data.appearance, palette, customAccent: '#0057B8' },
            },
          },
          `${piece} · Mi color`,
        );
        expect(html, `${piece}: "Mi color" no llegó`).toContain('data-palette-source="custom"');
        expect(html, `${piece}: "Mi color" no llegó`).toContain('--pal-accent:#0057B8');
      }

      for (const fontPair of manifest.fontPairs) {
        paint(
          { ...base, data: { ...base.data, appearance: { ...base.data.appearance, fontPair } } },
          `${piece} · tipografía ${fontPair}`,
        );
      }

      for (const level of MOTION_LEVELS) {
        if (!manifest.motionLevels.includes(level)) continue;
        const label = `${piece} · nivel ${level}`;
        const html = paint(withLevel(base, level), label);
        expect(html, label).toContain(`data-level="${level}"`);
        // El interruptor visible "Animaciones", en las colecciones que lo llevan.
        if (manifest.motionToggle) {
          expect(html, `${label}: falta el interruptor de animaciones`).toContain(
            'data-motion-toggle',
          );
        }
      }
    }
  });

  it('pinta cada pieza con cada tipo de evento que declara', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);

    for (const piece of manifest.pieces) {
      const { default: Piece } = await load(
        pieceModules,
        `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`,
      );
      for (const type of manifest.eventTypes) {
        // Con la muestra propia de ese tipo si la colección la trae; si no, con
        // la principal y el tipo cambiado. Es lo mismo que hace la demo.
        const typed = { ...sample, ...sampleFor(sample, type) };
        for (const locale of locales) {
          const props = buildProps(typed, piece, 'sample', locale, true);
          const label = `${piece} · ${type} · ${locale}`;
          let html = '';
          expect(() => {
            html = renderToString(<Piece {...props} />);
          }, label).not.toThrow();
          expect(props.data.type, label).toBe(type);
          const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
          for (const forbidden of FORBIDDEN_OUTPUT) {
            expect(text, `${label}: aparece "${forbidden}"`).not.toContain(forbidden);
          }
          expect(text, `${label}: quedó una variable sin reemplazar`).not.toMatch(/\{\w+\}/);
        }
      }
    }
  });

  it('no precarga sus fuentes', () => {
    // Next.js precarga por ruta, no por colección: con precarga, cada invitado
    // descargaría también las fuentes de las demás colecciones.
    const source = readFileSync(join(COLLECTIONS_DIR, folder, 'fonts.ts'), 'utf8');
    const declarations = source.match(/= \w+\(\{[\s\S]*?\}\);/g) ?? [];
    expect(declarations.length).toBeGreaterThan(0);
    for (const declaration of declarations) {
      expect(declaration, 'falta `preload: false`').toContain('preload: false');
    }
  });

  it('monta cada pieza sin errores y no carga GSAP con movimiento reducido', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    for (const piece of manifest.pieces) {
      const { default: Piece } = await load(
        pieceModules,
        `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`,
      );

      // Con movimiento reducido: se monta, cambia de idioma y GSAP no se pide.
      const before = gsapLoads.count;
      const reduced = buildProps(sample, piece, 'sample', 'es', true);
      const view = render(<Piece {...reduced} />);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      view.rerender(<Piece {...reduced} locale="en" />);
      expect(view.container.querySelector(`.cl-${manifest.slug}`)?.getAttribute('lang')).toBe('en');
      view.unmount();
      expect(gsapLoads.count, `${piece}: cargó GSAP con movimiento reducido`).toBe(before);

      // Con movimiento completo: se monta y se desmonta limpio.
      const full = render(<Piece {...buildProps(sample, piece, 'sample', 'es', false)} />);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      full.unmount();
    }

    const messages = errors.mock.calls.map((call) => String(call[0]));
    errors.mockRestore();
    expect(messages.filter((message) => !message.includes('Not implemented'))).toEqual([]);
  });
});
