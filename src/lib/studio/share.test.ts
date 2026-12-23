import { afterEach, describe, expect, it, vi } from 'vitest';

import { sample } from '@/collections/contraluz/sample-data';
import { parseEventData } from '@/collections/_contract/schema';

import { createDraft, pickSampleGuest, portableDraft } from './draft';
import {
  decodeDraft,
  encodeDraft,
  encodeDraftSync,
  fromBase64Url,
  readShareHash,
  shareHash,
  toBase64Url,
} from './share';

const data = parseEventData(sample.data);
const draft = createDraft(
  { collection: 'contraluz', data, guest: pickSampleGuest(sample.guests, 'es') },
  { id: 'd-compartido', now: new Date('2026-12-23T12:00:00.000Z') },
);

afterEach(() => vi.unstubAllGlobals());

describe('base64url', () => {
  it('va y vuelve con cualquier byte, sin caracteres que rompan una dirección', () => {
    const bytes = new Uint8Array(70_000).map((_, index) => (index * 31 + 7) % 256);
    const text = toBase64Url(bytes);
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(fromBase64Url(text)).toEqual(bytes);
  });
});

describe('enlace de vista previa', () => {
  it('comprime el borrador y lo reconstruye igual', async () => {
    const payload = await encodeDraft(draft);
    expect(payload.startsWith('z.')).toBe(true);
    expect(payload.length).toBeLessThan(encodeDraftSync(draft).length / 2);
    expect(await decodeDraft(payload)).toEqual({ ok: true, draft: portableDraft(draft) });
  });

  it('sin CompressionStream usa el formato sin comprimir, que también se lee', async () => {
    vi.stubGlobal('CompressionStream', undefined);
    const payload = await encodeDraft(draft);
    expect(payload).toBe(encodeDraftSync(draft));
    expect(payload.startsWith('j.')).toBe(true);
    expect(await decodeDraft(payload)).toEqual({ ok: true, draft: portableDraft(draft) });
  });

  it('los medios locales no viajan', async () => {
    const withMedia = {
      ...draft,
      data: {
        ...data,
        appearance: {
          ...data.appearance,
          media: { cover: [{ kind: 'image' as const, src: 'idb:secreta' }] },
        },
      },
    };
    const decoded = await decodeDraft(await encodeDraft(withMedia));
    expect(decoded.ok && decoded.draft.data.appearance.media).toEqual({});
  });

  it('nunca lanza con un enlace roto o malintencionado', async () => {
    expect(await decodeDraft('')).toEqual({ ok: false, error: 'invalid' });
    expect(await decodeDraft('x.abc')).toEqual({ ok: false, error: 'invalid' });
    expect(await decodeDraft('z.no-es-deflate')).toEqual({ ok: false, error: 'invalid' });
    expect(await decodeDraft(`j.${toBase64Url(new TextEncoder().encode('{"a":1}'))}`)).toEqual({
      ok: false,
      error: 'invalid',
    });
    expect(
      await decodeDraft(
        `j.${toBase64Url(new TextEncoder().encode(JSON.stringify({ ...draft, version: 2 })))}`,
      ),
    ).toEqual({ ok: false, error: 'version' });
  });

  it('lee y arma el fragmento de la dirección', () => {
    expect(shareHash('z.abc')).toBe('#d=z.abc');
    expect(readShareHash('#d=z.abc_-9')).toBe('z.abc_-9');
    expect(readShareHash('#otra=cosa')).toBeNull();
    expect(readShareHash('')).toBeNull();
  });
});
