import { describe, expect, it } from 'vitest';

import {
  MEDIA_LIMITS,
  mediaFor,
  missingRequiredMedia,
  slotAccepts,
  slotMax,
  validateMediaFile,
} from './media';
import type { EventData } from './schema';
import type { MediaSlot } from './types';

const label = { es: 'Espacio', en: 'Slot' };
const slot = (partial: Partial<MediaSlot> & Pick<MediaSlot, 'id' | 'kind'>): MediaSlot => ({
  piece: 'site',
  section: 'hero',
  label,
  ...(partial.kind === 'none' ? {} : { requirement: 'optional' as const }),
  ...partial,
});

const MB = 1024 * 1024;
const appearance = (media: EventData['appearance']['media']) =>
  ({ appearance: { media, sections: [], photos: [] } }) as Pick<EventData, 'appearance'>;

describe('espacios de medios', () => {
  it('sabe qué admite cada espacio y cuántos archivos caben', () => {
    const both = slot({ id: 'cover', kind: 'image|video' });
    expect(slotAccepts(both, 'image')).toBe(true);
    expect(slotAccepts(both, 'video')).toBe(true);
    expect(slotAccepts(both, 'audio')).toBe(false);
    expect(slotAccepts(slot({ id: 'voices', kind: 'audio' }), 'audio')).toBe(true);
    expect(slotAccepts(slot({ id: 'opening', kind: 'none' }), 'image')).toBe(false);
    expect(slotMax(both)).toBe(1);
    expect(slotMax(slot({ id: 'story', kind: 'image', max: 6 }))).toBe(6);
  });

  it('acepta una imagen de hasta 12 MB en JPG, PNG o WebP', () => {
    const image = slot({ id: 'story', kind: 'image' });
    expect(
      validateMediaFile({ kind: 'image', bytes: 3 * MB, mimeType: 'image/jpeg' }, image),
    ).toEqual({ ok: true, problems: [] });
    expect(
      validateMediaFile({ kind: 'image', bytes: 12 * MB, mimeType: 'image/webp' }, image).ok,
    ).toBe(true);
    expect(validateMediaFile({ kind: 'image', bytes: 12 * MB + 1 }, image).problems).toEqual([
      'size',
    ]);
    expect(validateMediaFile({ kind: 'image', bytes: 0 }, image).problems).toEqual(['size']);
    expect(
      validateMediaFile({ kind: 'image', bytes: MB, mimeType: 'image/gif' }, image).problems,
    ).toEqual(['format']);
    expect(validateMediaFile({ kind: 'image', bytes: MB, mimeType: 'IMAGE/PNG' }, image).ok).toBe(
      true,
    );
  });

  it('acepta un video de hasta 15 s y 6 MB en MP4 o WebM', () => {
    const cover = slot({ id: 'cover', kind: 'image|video' });
    const video = {
      kind: 'video' as const,
      bytes: 5 * MB,
      durationSeconds: 14,
      mimeType: 'video/mp4',
    };
    expect(validateMediaFile(video, cover).ok).toBe(true);
    expect(validateMediaFile({ ...video, mimeType: 'video/webm;codecs=vp9' }, cover).ok).toBe(true);
    expect(validateMediaFile({ ...video, durationSeconds: 15.5 }, cover).problems).toEqual([
      'duration',
    ]);
    expect(validateMediaFile({ ...video, durationSeconds: undefined }, cover).problems).toEqual([
      'duration',
    ]);
    expect(validateMediaFile({ ...video, bytes: 6 * MB + 1 }, cover).problems).toEqual(['size']);
    expect(validateMediaFile({ ...video, mimeType: 'video/quicktime' }, cover).problems).toEqual([
      'format',
    ]);
    expect(
      validateMediaFile(
        { ...video, bytes: 9 * MB, durationSeconds: 40, mimeType: 'video/avi' },
        cover,
      ).problems,
    ).toEqual(['format', 'size', 'duration']);
  });

  it('respeta un límite de duración más corto del espacio, nunca uno más largo', () => {
    const short = slot({ id: 'cover', kind: 'video', maxVideoSeconds: 8 });
    const video = { kind: 'video' as const, bytes: MB, durationSeconds: 10 };
    expect(validateMediaFile(video, short).problems).toEqual(['duration']);
    const long = { kind: 'video' as const, maxVideoSeconds: 60 };
    expect(validateMediaFile({ ...video, durationSeconds: 20 }, long).problems).toEqual([
      'duration',
    ]);
    expect(MEDIA_LIMITS.videoSeconds).toBe(15);
  });

  it('rechaza un tipo de archivo que el espacio no admite', () => {
    const image = slot({ id: 'story', kind: 'image' });
    expect(
      validateMediaFile({ kind: 'video', bytes: MB, durationSeconds: 5 }, image).problems,
    ).toEqual(['kind']);
    expect(
      validateMediaFile({ kind: 'image', bytes: MB }, slot({ id: 'opening', kind: 'none' }))
        .problems,
    ).toEqual(['kind']);
  });

  it('acepta un audio corto', () => {
    const voices = slot({ id: 'voices', kind: 'audio' });
    expect(
      validateMediaFile(
        { kind: 'audio', bytes: MB, durationSeconds: 30, mimeType: 'audio/mpeg' },
        voices,
      ).ok,
    ).toBe(true);
    expect(
      validateMediaFile({ kind: 'audio', bytes: MB, durationSeconds: 61 }, voices).problems,
    ).toEqual(['duration']);
  });

  it('entrega lo que hay en un espacio, o nada', () => {
    const data = appearance({ cover: [{ kind: 'image', src: '/a.jpg' }] });
    expect(mediaFor(data, 'cover')).toHaveLength(1);
    expect(mediaFor(data, 'story')).toEqual([]);
  });

  it('dice qué espacios obligatorios faltan', () => {
    const manifest = {
      mediaSlots: [
        slot({ id: 'cover', kind: 'image|video', requirement: 'required' }),
        slot({ id: 'portrait', kind: 'image', requirement: 'required' }),
        slot({ id: 'story', kind: 'image' }),
        slot({ id: 'opening', kind: 'none' }),
      ],
    };
    expect(missingRequiredMedia(manifest, appearance({})).map((item) => item.id)).toEqual([
      'cover',
      'portrait',
    ]);
    const filled = appearance({
      cover: [{ kind: 'video', src: '/v.mp4', poster: '/p.jpg' }],
      // Un video no llena un espacio que solo admite imagen.
      portrait: [{ kind: 'video', src: '/v.mp4' }],
    });
    expect(missingRequiredMedia(manifest, filled).map((item) => item.id)).toEqual(['portrait']);
  });
});
