import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { brand } from '@/config/brand';

/**
 * Imágenes Open Graph (las que se ven al compartir un link en WhatsApp o redes).
 *
 * `next/og` dibuja con un subconjunto de CSS: solo flexbox, y fuentes TTF/OTF.
 * Por eso las fuentes se leen de `src/assets/fonts` y no de `next/font`.
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

const fontsDir = join(process.cwd(), 'src/assets/fonts');
const [fraunces, geist] = await Promise.all([
  readFile(join(fontsDir, 'Fraunces-Italic.ttf')),
  readFile(join(fontsDir, 'Geist-Medium.ttf')),
]);

export interface OgImageOptions {
  /** Etiqueta pequeña en mayúsculas, arriba. */
  kicker: string;
  /** Texto grande en cursiva. */
  title: string;
  /** Línea de apoyo bajo el título. */
  subtitle?: string;
  /** Colores: fondo, texto y acento. Por defecto, los de la plataforma. */
  colors?: { background: string; foreground: string; accent: string };
}

const DEFAULT_COLORS = { background: '#0c0a09', foreground: '#f4efe6', accent: '#e3b04b' };

export function renderOgImage({
  kicker,
  title,
  subtitle,
  colors = DEFAULT_COLORS,
}: OgImageOptions) {
  const titleSize = title.length > 28 ? 92 : title.length > 16 ? 124 : 168;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: colors.background,
        color: colors.foreground,
        fontFamily: 'Geist',
        position: 'relative',
      }}
    >
      {/* Sol de marquesina: un círculo grande que asoma por la esquina. */}
      <div
        style={{
          position: 'absolute',
          right: -150,
          top: -210,
          width: 470,
          height: 470,
          borderRadius: 470,
          background: colors.accent,
          opacity: 0.92,
          display: 'flex',
        }}
      />
      <div
        style={{
          display: 'flex',
          fontSize: 26,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: colors.accent,
        }}
      >
        {kicker}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 980 }}>
        <div
          style={{
            display: 'flex',
            fontFamily: 'Fraunces',
            fontStyle: 'italic',
            fontSize: titleSize,
            lineHeight: 0.95,
            letterSpacing: -3,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div style={{ display: 'flex', fontSize: 34, lineHeight: 1.25, opacity: 0.82 }}>
            {subtitle}
          </div>
        ) : null}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 34,
            border: `3px solid ${colors.accent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 14,
              background: colors.accent,
              display: 'flex',
            }}
          />
        </div>
        <div style={{ display: 'flex', fontFamily: 'Fraunces', fontStyle: 'italic', fontSize: 40 }}>
          {brand.name}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Fraunces', data: fraunces, style: 'italic', weight: 400 },
        { name: 'Geist', data: geist, style: 'normal', weight: 500 },
      ],
    },
  );
}
