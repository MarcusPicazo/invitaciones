import { describe, expect, it } from 'vitest';

import {
  isTextureKind,
  TEXTURE_DEFAULTS,
  TEXTURE_KINDS,
  textureOpacity,
  textureSvg,
  textureUri,
} from './texture.logic';

describe('texture · losetas', () => {
  it('hay cuatro texturas y cada una genera un SVG con ruido que casa en los bordes', () => {
    expect(TEXTURE_KINDS).toEqual(['grain', 'paper', 'ink', 'noise']);
    for (const kind of TEXTURE_KINDS) {
      const svg = textureSvg(kind);
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
      expect(svg).toContain('feTurbulence');
      expect(svg).toContain('stitchTiles="stitch"');
      expect(svg).toContain(`width="${TEXTURE_DEFAULTS[kind].tile}"`);
    }
  });

  it('es ligera: ninguna loseta pasa de 1 KB', () => {
    for (const kind of TEXTURE_KINDS) expect(textureSvg(kind).length).toBeLessThan(1024);
  });

  it('la misma semilla da el mismo dibujo y otra semilla, otro', () => {
    expect(textureSvg('grain', 180, 3)).toBe(textureSvg('grain', 180, 3));
    expect(textureSvg('grain', 180, 3)).not.toBe(textureSvg('grain', 180, 4));
  });

  it('acota el tamaño de la loseta y la semilla', () => {
    expect(textureSvg('ink', 5)).toContain('width="64"');
    expect(textureSvg('ink', 99999)).toContain('width="1024"');
    expect(textureSvg('ink', 200, Number.NaN)).toContain('seed="7"');
  });

  it('entrega una dirección de datos lista para `mask-image`, y la reutiliza', () => {
    const uri = textureUri('paper');
    expect(uri.startsWith('url("data:image/svg+xml,%3Csvg')).toBe(true);
    expect(uri.endsWith('")')).toBe(true);
    expect(textureUri('paper')).toBe(uri);
  });

  it('reconoce los tipos y acota la opacidad', () => {
    expect(isTextureKind('ink')).toBe(true);
    expect(isTextureKind('wood')).toBe(false);
    expect(textureOpacity('grain', undefined)).toBe(TEXTURE_DEFAULTS.grain.opacity);
    expect(textureOpacity('grain', 3)).toBe(1);
    expect(textureOpacity('grain', -1)).toBe(0);
  });
});
