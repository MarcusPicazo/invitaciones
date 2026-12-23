import { describe, expect, it } from 'vitest';

import {
  focalToObjectPosition,
  isPlayable,
  MEDIA_LIMITS,
  parseAspect,
  pipTransform,
  shouldAutoplay,
  validateMediaFile,
} from './mediaFrame.logic';

const MB = 1024 * 1024;

describe('validateMediaFile', () => {
  it('acepta JPG, PNG y WebP', () => {
    for (const mimeType of ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'IMAGE/PNG']) {
      expect(validateMediaFile({ kind: 'image', sizeBytes: 2 * MB, mimeType })).toEqual({
        ok: true,
        errors: [],
      });
    }
  });

  it('rechaza otros formatos de imagen y los archivos vacíos', () => {
    expect(
      validateMediaFile({ kind: 'image', sizeBytes: MB, mimeType: 'image/gif' }).errors,
    ).toEqual(['unsupported-format']);
    expect(validateMediaFile({ kind: 'image', sizeBytes: MB, mimeType: 'image/heic' }).ok).toBe(
      false,
    );
    expect(
      validateMediaFile({ kind: 'image', sizeBytes: 0, mimeType: 'image/png' }).errors,
    ).toEqual(['empty']);
  });

  it('acepta un video MP4 o WebM de hasta 15 s y 6 MB', () => {
    expect(
      validateMediaFile({
        kind: 'video',
        sizeBytes: 6 * MB,
        durationSeconds: 15,
        mimeType: 'video/mp4',
      }).ok,
    ).toBe(true);
    expect(
      validateMediaFile({
        kind: 'video',
        sizeBytes: MB,
        durationSeconds: 15.03,
        mimeType: 'video/webm; codecs="vp9"',
      }).ok,
    ).toBe(true);
    expect(MEDIA_LIMITS.videoSeconds).toBe(15);
    expect(MEDIA_LIMITS.videoBytes).toBe(6 * MB);
  });

  it('devuelve un código por cada problema del video', () => {
    expect(
      validateMediaFile({
        kind: 'video',
        sizeBytes: 6 * MB + 1,
        durationSeconds: 15.2,
        mimeType: 'video/quicktime',
      }).errors,
    ).toEqual(['unsupported-format', 'too-large', 'too-long']);
  });

  it('un video sin duración conocida no pasa', () => {
    for (const durationSeconds of [undefined, Number.NaN, Infinity, 0]) {
      expect(
        validateMediaFile({ kind: 'video', sizeBytes: MB, durationSeconds, mimeType: 'video/mp4' })
          .errors,
      ).toEqual(['unknown-duration']);
    }
  });

  it('el tipo debe corresponder a lo declarado', () => {
    expect(
      validateMediaFile({ kind: 'image', sizeBytes: MB, mimeType: 'video/mp4' }).errors,
    ).toEqual(['unsupported-format']);
    expect(
      validateMediaFile({
        kind: 'video',
        sizeBytes: MB,
        durationSeconds: 4,
        mimeType: 'image/png',
      }).errors,
    ).toEqual(['unsupported-format']);
  });
});

describe('focalToObjectPosition', () => {
  it('convierte fracciones en porcentajes', () => {
    expect(focalToObjectPosition({ x: 0.25, y: 0.8 })).toBe('25% 80%');
    expect(focalToObjectPosition({ x: 1 / 3, y: 0 })).toBe('33.3% 0%');
  });

  it('centra si no hay punto focal o no es válido, y recorta lo que se sale', () => {
    expect(focalToObjectPosition(undefined)).toBe('50% 50%');
    expect(focalToObjectPosition({ x: Number.NaN, y: 0.5 })).toBe('50% 50%');
    expect(focalToObjectPosition({ x: -2, y: 7 })).toBe('0% 100%');
  });
});

describe('parseAspect', () => {
  it('lee las formas habituales', () => {
    expect(parseAspect('4:5')).toEqual({ width: 4, height: 5, ratio: 0.8, css: '4 / 5' });
    expect(parseAspect('16/9')?.ratio).toBeCloseTo(16 / 9);
    expect(parseAspect(' 3 x 2 ')?.css).toBe('3 / 2');
    expect(parseAspect('1.5')).toEqual({ width: 1.5, height: 1, ratio: 1.5, css: '1.5 / 1' });
  });

  it('devuelve null con valores que no son proporciones', () => {
    for (const value of ['', undefined, null, 'cuadrado', '4:', '0:5', '4:0', '-4:5']) {
      expect(parseAspect(value)).toBeNull();
    }
  });
});

describe('shouldAutoplay', () => {
  it('se reproduce solo en cine y suave con buena red', () => {
    expect(shouldAutoplay({ level: 'cine' })).toBe(true);
    expect(shouldAutoplay({ level: 'suave', effectiveType: '4g' })).toBe(true);
  });

  it('nunca en mínimo, modo ligero, ahorro de datos ni 2G/3G', () => {
    expect(shouldAutoplay({ level: 'minimo' })).toBe(false);
    expect(shouldAutoplay({ level: 'cine', lite: true })).toBe(false);
    expect(shouldAutoplay({ level: 'cine', saveData: true })).toBe(false);
    for (const effectiveType of ['slow-2g', '2g', '3g']) {
      expect(shouldAutoplay({ level: 'cine', effectiveType })).toBe(false);
    }
  });
});

describe('isPlayable', () => {
  it('una imagen solo necesita dirección; un video, además, póster', () => {
    expect(isPlayable({ kind: 'image', src: 'a.jpg' })).toBe(true);
    expect(isPlayable({ kind: 'video', src: 'a.mp4', poster: 'a.jpg' })).toBe(true);
    expect(isPlayable({ kind: 'video', src: 'a.mp4' })).toBe(false);
    expect(isPlayable({ kind: 'image', src: '' })).toBe(false);
    expect(isPlayable(undefined)).toBe(false);
    expect(isPlayable(null)).toBe(false);
  });
});

describe('pipTransform', () => {
  const viewport = { width: 390, height: 844 };
  const frame = { left: 20, top: 0, width: 350, height: 437.5 };

  it('lleva la esquina del medio a la esquina de la ventana, con margen', () => {
    const pip = pipTransform({ frame, viewport, width: 140 });
    expect(pip.scale).toBeCloseTo(0.4);
    expect(pip.origin).toBe('100% 100%');
    // Esquina inferior derecha del marco (370, 437.5) → (374, 828).
    expect(pip.x).toBe(4);
    expect(pip.y).toBe(391);
  });

  it('funciona en las otras esquinas', () => {
    const pip = pipTransform({ frame, viewport, width: 175, corner: 'top-left', margin: 10 });
    expect(pip.scale).toBeCloseTo(0.5);
    expect(pip.origin).toBe('0% 0%');
    expect(pip.x).toBe(-10);
    expect(pip.y).toBe(10);
    expect(pipTransform({ frame, viewport, width: 100, corner: 'bottom-left' }).origin).toBe(
      '0% 100%',
    );
  });

  it('nunca agranda el medio', () => {
    expect(pipTransform({ frame, viewport, width: 900 }).scale).toBe(1);
    expect(pipTransform({ frame: { ...frame, width: 0 }, viewport, width: 100 }).scale).toBe(1);
  });
});
