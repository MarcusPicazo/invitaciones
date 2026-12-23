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
  checkTheme,
  DATA_VARIANTS,
  FORBIDDEN_OUTPUT,
  PIECE_FILES,
  variantGuest,
  type DataVariant,
} from '@/collections/_contract/check';
import { sampleFor } from '@/collections/_contract/demo';
import { MOTION_LEVELS, type MotionLevel } from '@/collections/_contract/motion-level';
import { libraryPaletteStyle } from '@/collections/_contract/palettes';
import { collectionSlugs, registry } from '@/collections/_contract/registry';
import { parseEventData, type EventData } from '@/collections/_contract/schema';
import {
  collectionPalettes,
  type CollectionManifest,
  type CollectionMessages,
  type CollectionSample,
  type PieceId,
  type PieceProps,
} from '@/collections/_contract/types';
import { locales, type Locale } from '@/i18n/locales';

/**
 * `npm run collections:check`
 *
 * Revisa cada colección registrada y la plantilla: manifiesto (paletas, pares
 * tipográficos, aperturas, secciones, espacios de medios, niveles de
 * movimiento), textos, datos de ejemplo, que cada pieza se pinte en todos los
 * idiomas, con y sin movimiento reducido, con lo opcional vacío, con nombres
 * muy largos, y con cada paleta, par tipográfico y nivel de movimiento que
 * ofrece. El peso se revisa en `weight.test.ts`.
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
  motionLevel: MotionLevel,
  appearance: Partial<EventData['appearance']> = {},
): PieceProps {
  const parsed = DATA_VARIANTS[variant](parseEventData(sample.data));
  const data = { ...parsed, appearance: { ...parsed.appearance, ...appearance } };
  const usedLocale = data.locales.includes(locale) ? locale : data.primaryLocale;
  return {
    data,
    locale: usedLocale,
    onLocaleChange: data.locales.length > 1 ? () => {} : undefined,
    mode: 'demo',
    // Lo mismo que hace `PieceHost`: `minimo` es movimiento reducido y `suave`
    // usa el modo ligero.
    motionLevel,
    motionControl: { enabled: true, setEnabled: () => {} },
    reducedMotion: motionLevel === 'minimo',
    lite: motionLevel !== 'cine',
    guest: piece === 'invitation' ? variantGuest(variant, sample) : undefined,
    rsvp: piece === 'invitation' ? { submit: async () => ({ ok: true }) } : undefined,
    links: { invitation: '/demo/invitation', site: '/demo/site' },
    branding: piece === 'invitation' ? { label: BRANDING_LABEL, href: '/en' } : undefined,
  };
}

/** Etiqueta de apertura del elemento raíz de la pieza, con todos sus atributos. */
function rootTag(html: string, slug: string): string {
  const match = new RegExp(`<div[^>]*class="cl-${slug}[ "][^>]*>`).exec(html);
  if (!match) throw new Error(`No se encontró el elemento raíz .cl-${slug}`);
  return match[0];
}

afterEach(() => {
  cleanup();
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

  it('su theme.css responde a lo que ofrece el manifiesto', async () => {
    // Clase raíz, movimiento reducido, modo `tokens` si usa paletas de la
    // biblioteca, cada paleta propia y cada par tipográfico.
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const css = readFileSync(join(COLLECTIONS_DIR, folder, 'theme.css'), 'utf8');
    expect(checkTheme(css, manifest)).toEqual([]);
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
            const level: MotionLevel = reducedMotion ? 'minimo' : 'cine';
            const props = buildProps(sample, piece, variant, locale, level);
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
            expect(html, label).toContain(`data-motion-level="${level}"`);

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
          const props = buildProps(typed, piece, 'sample', locale, 'minimo');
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

  it('pinta cada pieza con cada paleta, con Mi color, con cada par tipográfico y cada nivel de movimiento', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);
    const palettes = collectionPalettes(manifest);
    const MY_COLOR = '#1F6FEB';

    for (const piece of manifest.pieces) {
      const { default: Piece } = await load(
        pieceModules,
        `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`,
      );
      /** Pinta la pieza y devuelve la etiqueta de su elemento raíz. */
      const paint = (
        label: string,
        appearance: Partial<EventData['appearance']>,
        level: MotionLevel = 'minimo',
      ) => {
        const props = buildProps(sample, piece, 'sample', 'en', level, appearance);
        let html = '';
        expect(() => {
          html = renderToString(<Piece {...props} />);
        }, `${piece} · ${label}`).not.toThrow();
        const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
        for (const forbidden of FORBIDDEN_OUTPUT) {
          expect(text, `${piece} · ${label}: aparece "${forbidden}"`).not.toContain(forbidden);
        }
        return rootTag(html, manifest.slug);
      };

      // Cada paleta: las propias van por CSS (`own`); las de la biblioteca
      // llegan como variables `--p-*` en el atributo `style` (`tokens`).
      for (const palette of palettes) {
        const label = `paleta ${palette.id}`;
        const root = paint(label, { palette: palette.id, customAccent: undefined });
        expect(root, label).toContain(`data-palette="${palette.id}"`);
        if (palette.source === 'library') {
          expect(root, label).toContain('data-palette-mode="tokens"');
          const style = libraryPaletteStyle(palette.id);
          for (const [name, value] of Object.entries(style ?? {})) {
            expect(root, `${label}: falta ${name}`).toContain(`${name}:${value}`);
          }
        } else {
          expect(root, label).toContain('data-palette-mode="own"');
          expect(root, `${label}: una paleta propia no lleva variables`).not.toContain('--p-');
        }
      }

      // Sin elegir paleta se usa la de por defecto.
      expect(paint('paleta por defecto', { palette: undefined })).toContain(
        `data-palette="${manifest.defaultPalette}"`,
      );

      // "Mi color": sobre una paleta de la biblioteca cambia el acento; sobre
      // una paleta propia se ignora.
      for (const palette of palettes) {
        const label = `Mi color sobre ${palette.id}`;
        const root = paint(label, { palette: palette.id, customAccent: MY_COLOR });
        if (palette.source === 'library') {
          expect(root, label).toContain('data-palette-mode="tokens"');
          expect(root, label).toContain(`--p-accent:${MY_COLOR.toLowerCase()}`);
          expect(root, label).toContain(`--p-ink:${palette.tokens?.ink}`);
        } else {
          expect(root, label).toContain('data-palette-mode="own"');
          expect(root, label).not.toContain('--p-');
        }
      }

      // Cada par tipográfico, y el de por defecto si el evento no eligió.
      for (const fontPair of manifest.fontPairs) {
        expect(paint(`par ${fontPair}`, { fontPair })).toContain(`data-font-pair="${fontPair}"`);
      }
      expect(paint('par por defecto', { fontPair: undefined })).toContain(
        `data-font-pair="${manifest.defaultFontPair}"`,
      );

      // Cada apertura.
      for (const intro of manifest.intros) {
        expect(paint(`apertura ${intro.id}`, { intro: intro.id })).toContain(
          `data-intro-variant="${intro.id}"`,
        );
      }
      expect(paint('apertura por defecto', { intro: undefined })).toContain(
        `data-intro-variant="${manifest.defaultIntro}"`,
      );

      // Cada nivel de movimiento.
      for (const level of MOTION_LEVELS) {
        const root = paint(`movimiento ${level}`, {}, level);
        expect(root, level).toContain(`data-motion-level="${level}"`);
        expect(root, level).toContain(`data-motion="${level === 'minimo' ? 'reduced' : 'full'}"`);
        expect(root, level).toContain(`data-lite="${level === 'cine' ? 'false' : 'true'}"`);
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

  it('monta cada pieza sin errores y no carga GSAP en el nivel mínimo', async () => {
    const { manifest } = await load(manifestModules, `/src/collections/${folder}/manifest.ts`);
    const { sample } = await load(sampleModules, `/src/collections/${folder}/sample-data.ts`);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    for (const piece of manifest.pieces) {
      const { default: Piece } = await load(
        pieceModules,
        `/src/collections/${folder}/${PIECE_FILES[piece]}.tsx`,
      );

      // Con el nivel `minimo` (movimiento reducido): se monta, cambia de idioma
      // y GSAP no se pide.
      const before = gsapLoads.count;
      const reduced = buildProps(sample, piece, 'sample', 'es', 'minimo');
      const view = render(<Piece {...reduced} />);
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      view.rerender(<Piece {...reduced} locale="en" />);
      expect(view.container.querySelector(`.cl-${manifest.slug}`)?.getAttribute('lang')).toBe('en');
      view.unmount();
      expect(gsapLoads.count, `${piece}: cargó GSAP en el nivel mínimo`).toBe(before);

      // Con movimiento (`suave` y `cine`): se monta y se desmonta limpio.
      for (const level of ['suave', 'cine'] as const) {
        const full = render(<Piece {...buildProps(sample, piece, 'sample', 'es', level)} />);
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 50));
        });
        full.unmount();
      }
    }

    const messages = errors.mock.calls.map((call) => String(call[0]));
    errors.mockRestore();
    expect(messages.filter((message) => !message.includes('Not implemented'))).toEqual([]);
  });
});
