import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { MediaItem } from '@/collections/_contract/schema';
import type { MediaError } from '@/lib/studio/types';

import MediaStep from './MediaStep';
import { createFakeStudio, FakeStudio, makeEvent, makeManifest, slot } from './shared-b/testing';

vi.mock('@/components/studio/StudioProvider', async () => ({
  useStudio: (await import('./shared-b/testing')).useFakeStudio,
}));

/** Una colección como las que llegan después: con espacios de verdad. */
const withSlots = () =>
  makeManifest({
    mediaSlots: [
      slot({
        id: 'opening',
        piece: 'invitation',
        section: 'opening',
        kind: 'none',
        requirement: 'none',
        label: { es: 'Apertura (arte de la colección)', en: 'Opening (collection artwork)' },
      }),
      slot({
        id: 'cover',
        kind: 'image|video',
        requirement: 'required',
        aspect: '4:5',
        maxVideoSeconds: 12,
        label: { es: 'Foto de portada', en: 'Cover photo' },
      }),
      slot({
        id: 'story',
        section: 'story',
        aspect: '3:2',
        max: 3,
        label: { es: 'Fotos de la historia', en: 'Story photos' },
      }),
      slot({
        id: 'portrait',
        piece: 'invitation',
        section: 'opening',
        aspect: '1:1',
        label: { es: 'Retrato', en: 'Portrait' },
      }),
    ],
  });

const setup = (...args: Parameters<typeof createFakeStudio>) => {
  const studio = createFakeStudio(...args);
  render(<FakeStudio studio={studio} step={MediaStep} />);
  return studio;
};

const photo = (name = 'us.jpg', type = 'image/jpeg') => new File(['x'], name, { type });
const image = (src: string, focal?: MediaItem['focal']): MediaItem => ({
  kind: 'image',
  src,
  focal,
});
const ok = (item: MediaItem) => ({ ok: true as const, item });
const fail = (error: MediaError) => ({ ok: false as const, error });
const upload = (slotId: string, ...files: File[]) =>
  fireEvent.change(screen.getByTestId(`media-input-${slotId}`), { target: { files } });

describe('MediaStep: una colección que es puro arte', () => {
  it('lo explica y lista las partes que dibuja el diseño', () => {
    const studio = setup({
      manifest: makeManifest({
        mediaSlots: [
          slot({
            id: 'opening',
            piece: 'invitation',
            kind: 'none',
            requirement: 'none',
            label: { es: 'Apertura (arte de la colección)', en: 'Opening (collection artwork)' },
          }),
          slot({
            id: 'hero',
            kind: 'none',
            requirement: 'none',
            label: { es: 'Portada (arte de la colección)', en: 'Cover (collection artwork)' },
          }),
        ],
      }),
    });
    const notice = screen.getByTestId('media-art-only');
    expect(notice).toHaveTextContent('This design is pure artwork');
    expect(notice).toHaveTextContent('Trial doesn’t need photos or video');
    expect(screen.queryByRole('article')).toBeNull();
    expect(document.querySelector('input[type="file"]')).toBeNull();

    expect(screen.getByTestId('media-art-opening')).toHaveTextContent(
      'Opening (collection artwork)',
    );
    expect(screen.getByTestId('media-art-hero')).toHaveTextContent('Event page');

    fireEvent.click(within(notice).getByRole('button', { name: 'See other collections' }));
    expect(studio.setStep).toHaveBeenCalledWith('collection');
  });

  it('sin ningún espacio declarado también lo explica', () => {
    setup({ manifest: makeManifest({ mediaSlots: [] }) });
    expect(screen.getByTestId('media-art-only')).toBeInTheDocument();
    expect(screen.queryByTestId('media-art')).toBeNull();
  });
});

describe('MediaStep: espacios de la colección', () => {
  it('muestra solo los espacios declarados, agrupados por pieza', () => {
    setup({ manifest: withSlots() });
    expect(screen.queryByTestId('media-art-only')).toBeNull();

    const invitation = screen.getByTestId('media-piece-invitation');
    const site = screen.getByTestId('media-piece-site');
    expect(within(invitation).getByRole('heading', { name: 'Invitation' })).toBeInTheDocument();
    expect(within(invitation).getAllByRole('article')).toHaveLength(1);
    expect(
      within(site)
        .getAllByRole('article')
        .map((card) => card.dataset.testid),
    ).toEqual(['media-slot-cover', 'media-slot-story']);
    // El espacio "none" no admite archivos: va aparte, como arte.
    expect(screen.queryByTestId('media-slot-opening')).toBeNull();
    expect(screen.getByTestId('media-art-opening')).toBeInTheDocument();
  });

  it('cada espacio dice si es obligatorio, su forma, cuántos admite y qué formatos', () => {
    setup({ manifest: withSlots() });
    const cover = screen.getByTestId('media-slot-cover');
    expect(within(cover).getByRole('heading', { name: 'Cover photo' })).toBeInTheDocument();
    expect(within(cover).getByText('Required')).toBeInTheDocument();
    expect(screen.getByTestId('media-meta-cover')).toHaveTextContent(
      'Photo or video · Best shape: 4:5 (tall) · 0 of 1 added',
    );
    expect(cover).toHaveTextContent('JPG, PNG or WebP · MP4 or WebM, up to 12 s and 6 MB');
    expect(cover).toHaveTextContent('The design needs this to look complete.');
    expect(screen.getByTestId('media-input-cover')).toHaveAttribute(
      'accept',
      'image/jpeg,image/png,image/webp,video/mp4,video/webm',
    );
    expect(screen.getByTestId('media-input-cover')).not.toHaveAttribute('multiple');

    const story = screen.getByTestId('media-slot-story');
    expect(within(story).getByText('Optional')).toBeInTheDocument();
    expect(screen.getByTestId('media-meta-story')).toHaveTextContent(
      'Photo · Best shape: 3:2 (wide) · 0 of 3 added',
    );
    expect(story).toHaveTextContent('the design shows its own artwork here');
    expect(screen.getByTestId('media-input-story')).toHaveAttribute(
      'accept',
      'image/jpeg,image/png,image/webp',
    );
    expect(screen.getByTestId('media-input-story')).toHaveAttribute('multiple');
    expect(screen.getByTestId('media-meta-portrait')).toHaveTextContent('1:1 (square)');
  });

  it('subir con el botón guarda la foto en su espacio y muestra su miniatura', async () => {
    const studio = setup({ manifest: withSlots() });
    studio.mediaAdd.mockResolvedValueOnce(ok(image('idb:cover-1')));
    const file = photo();
    upload('cover', file);

    const item = await screen.findByTestId('media-item-cover-0');
    expect(studio.mediaAdd).toHaveBeenCalledWith('cover', file);
    expect(within(item).getByRole('img', { name: 'Photo 1' })).toHaveAttribute(
      'src',
      'blob:cover-1',
    );
    expect(screen.getByTestId('media-meta-cover')).toHaveTextContent('1 of 1 added');
    expect(screen.getByTestId('media-status-cover')).toHaveTextContent('Added to Cover photo.');
    expect(screen.getByTestId('media-slot-cover')).not.toHaveTextContent(
      'The design needs this to look complete.',
    );
    expect(studio.data().appearance.media.cover).toHaveLength(1);
  });

  it('arrastrar archivos sobre la zona también los sube', async () => {
    const studio = setup({ manifest: withSlots() });
    studio.mediaAdd
      .mockResolvedValueOnce(ok(image('idb:a')))
      .mockResolvedValueOnce(ok(image('idb:b')));
    const zone = screen.getByTestId('media-drop-story');
    const files = [photo('a.jpg'), photo('b.jpg')];
    const dataTransfer = { files, types: ['Files'], dropEffect: 'none' };

    fireEvent.dragEnter(zone, { dataTransfer });
    expect(zone).toHaveAttribute('data-over', 'true');
    expect(zone).toHaveTextContent('Drop it here');
    fireEvent.drop(zone, { dataTransfer });

    await screen.findByTestId('media-item-story-1');
    expect(studio.mediaAdd).toHaveBeenNthCalledWith(1, 'story', files[0]);
    expect(studio.mediaAdd).toHaveBeenNthCalledWith(2, 'story', files[1]);
    expect(zone).not.toHaveAttribute('data-over');
    expect(screen.getByTestId('media-meta-story')).toHaveTextContent('2 of 3 added');
  });

  it.each([
    ['empty', photo(), 'us.jpg: That file is empty.'],
    [
      'unsupported-format',
      photo('notes.pdf', 'application/pdf'),
      'notes.pdf: That format doesn’t work here. Use JPG, PNG or WebP · MP4 or WebM, up to 12 s and 6 MB.',
    ],
    [
      'too-large',
      photo('clip.mp4', 'video/mp4'),
      'clip.mp4: The video is over 6 MB. Trim or compress it and try again.',
    ],
    ['too-large', photo('huge.png', 'image/png'), 'huge.png: That file is over 20 MB.'],
    [
      'too-long',
      photo('clip.mp4', 'video/mp4'),
      'clip.mp4: The video is longer than 12 seconds. Trim it and try again.',
    ],
    [
      'unknown-duration',
      photo('clip.webm', 'video/webm'),
      'clip.webm: We couldn’t read how long the video is.',
    ],
    ['storage', photo(), 'us.jpg: We couldn’t save the file in this browser.'],
  ] as const)('traduce el error "%s"', async (error, file, message) => {
    const studio = setup({ manifest: withSlots() });
    studio.mediaAdd.mockResolvedValueOnce(fail(error));
    upload('cover', file);
    const alert = await screen.findByTestId('media-error-cover');
    expect(alert).toHaveAttribute('role', 'alert');
    expect(alert).toHaveTextContent(message);
    expect(screen.queryByTestId('media-item-cover-0')).toBeNull();
    expect(studio.data().appearance.media.cover).toBeUndefined();
  });

  it('con el espacio lleno deja de subir, lo dice y quita la zona de subida', async () => {
    const studio = setup({
      manifest: withSlots(),
      data: makeEvent({ appearance: { media: { story: [image('idb:a'), image('idb:b')] } } }),
    });
    studio.mediaAdd
      .mockResolvedValueOnce(ok(image('idb:c')))
      .mockResolvedValueOnce(fail('slot-full'));
    upload('story', photo('c.jpg'), photo('d.jpg'), photo('e.jpg'));

    const alert = await screen.findByTestId('media-error-story');
    expect(alert).toHaveTextContent('d.jpg: This spot is full. Remove one to add another.');
    // El tercero ni se intenta.
    expect(studio.mediaAdd).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('media-full-story')).toBeInTheDocument();
    expect(screen.queryByTestId('media-input-story')).toBeNull();
  });

  it('quitar un archivo lo saca del espacio', async () => {
    const studio = setup({
      manifest: withSlots(),
      data: makeEvent({ appearance: { media: { story: [image('idb:a'), image('idb:b')] } } }),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Remove Photo 1' }));
    await waitFor(() =>
      expect(studio.data().appearance.media.story?.map((item) => item.src)).toEqual(['idb:b']),
    );
    expect(screen.queryByTestId('media-item-story-1')).toBeNull();
    expect(screen.getByTestId('media-status-story')).toHaveTextContent(
      'Removed from Story photos.',
    );
  });

  it('un espacio de un solo archivo ofrece reemplazarlo', () => {
    setup({
      manifest: withSlots(),
      data: makeEvent({ appearance: { media: { cover: [image('idb:a')] } } }),
    });
    expect(
      within(screen.getByTestId('media-drop-cover')).getByText('Replace it'),
    ).toBeInTheDocument();
  });
});

describe('MediaStep: punto de interés', () => {
  const filled = () =>
    setup({
      manifest: withSlots(),
      data: makeEvent({ appearance: { media: { cover: [image('idb:a')] } } }),
    });

  it('el recorte se ve en la proporción del espacio y sigue al punto', () => {
    filled();
    const crop = screen.getByTestId('media-crop-cover-0');
    expect(crop.parentElement?.style.aspectRatio).toBe('4 / 5');
    expect(crop.style.objectPosition).toBe('50% 50%');
    expect(screen.getByText('How it gets cropped (4:5)')).toBeInTheDocument();
  });

  it('las flechas mueven el marcador y guardan el punto', () => {
    const studio = filled();
    const marker = screen.getByRole('slider', { name: 'Focus point of Photo 1' });
    expect(marker).toHaveAttribute('aria-valuetext', '50% from the left, 50% from the top');

    fireEvent.keyDown(marker, { key: 'ArrowRight' });
    fireEvent.keyDown(marker, { key: 'ArrowUp', shiftKey: true });
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 0.52, y: 0.4 });
    expect(marker).toHaveAttribute('aria-valuetext', '52% from the left, 40% from the top');
    expect(screen.getByTestId('media-crop-cover-0').style.objectPosition).toBe('52% 40%');
    expect(marker.style.left).toBe('52%');

    fireEvent.click(screen.getByRole('button', { name: 'Center it' }));
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 0.5, y: 0.5 });
  });

  it('el punto nunca sale de la foto', () => {
    const studio = setup({
      manifest: withSlots(),
      data: makeEvent({
        appearance: { media: { cover: [image('idb:a', { x: 0.99, y: 0 })] } },
      }),
    });
    const marker = screen.getByRole('slider');
    fireEvent.keyDown(marker, { key: 'ArrowRight' });
    fireEvent.keyDown(marker, { key: 'ArrowUp' });
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 1, y: 0 });
  });

  it('tocar o arrastrar sobre la foto mueve el punto', () => {
    const studio = filled();
    const picker = screen.getByTestId('media-focal-cover-0');
    vi.spyOn(picker, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 20,
      width: 200,
      height: 100,
      right: 210,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(picker, { button: 0, clientX: 60, clientY: 45, pointerId: 1 });
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 0.25, y: 0.25 });
    fireEvent.pointerMove(picker, { clientX: 160, clientY: 95, pointerId: 1 });
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 0.75, y: 0.75 });
    // Fuera de la foto se queda en el borde; al soltar ya no sigue al cursor.
    fireEvent.pointerMove(picker, { clientX: 500, clientY: -50, pointerId: 1 });
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 1, y: 0 });
    fireEvent.pointerUp(picker, { pointerId: 1 });
    fireEvent.pointerMove(picker, { clientX: 60, clientY: 45, pointerId: 1 });
    expect(studio.data().appearance.media.cover?.[0]?.focal).toEqual({ x: 1, y: 0 });
  });

  it('un video usa su póster como miniatura', () => {
    setup({
      manifest: withSlots(),
      data: makeEvent({
        appearance: {
          media: { cover: [{ kind: 'video', src: 'idb:clip', poster: 'idb:poster' }] },
        },
      }),
    });
    const item = screen.getByTestId('media-item-cover-0');
    expect(within(item).getByRole('img', { name: 'Video 1' })).toHaveAttribute(
      'src',
      'blob:poster',
    );
    expect(within(item).getByRole('button', { name: 'Remove Video 1' })).toBeInTheDocument();
  });
});
