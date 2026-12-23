import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MediaFrame } from './MediaFrame';

const art = <div data-testid="art">S & M</div>;

describe('MediaFrame', () => {
  it('sin medio pinta el arte de la colección, nunca un hueco', () => {
    const { container, getByTestId } = render(<MediaFrame fallback={art} aspect="3:2" />);
    expect(getByTestId('art')).toBeInTheDocument();
    const root = container.querySelector('.mk-media') as HTMLElement;
    expect(root.dataset.kind).toBe('fallback');
    expect(root.style.aspectRatio).toBe('3 / 2');
    expect(container.querySelector('img, video')).toBeNull();
  });

  it('un video sin póster no se considera reproducible', () => {
    const { container, getByTestId } = render(
      <MediaFrame media={{ kind: 'video', src: 'clip.mp4' }} fallback={art} />,
    );
    expect(getByTestId('art')).toBeInTheDocument();
    expect(container.querySelector('video')).toBeNull();
  });

  it('la imagen lleva punto focal, texto alternativo y carga diferida', () => {
    const { container, queryByTestId } = render(
      <MediaFrame
        media={{ kind: 'image', src: 'a.jpg', alt: 'Retrato', focal: { x: 0.2, y: 0.7 } }}
        fallback={art}
        sample
        sampleLabel="Sample image"
      />,
    );
    const image = container.querySelector('img') as HTMLImageElement;
    expect(image.alt).toBe('Retrato');
    expect(image.getAttribute('loading')).toBe('lazy');
    expect(image.style.objectPosition).toBe('20% 70%');
    expect(queryByTestId('art')).toBeNull();
    expect(container.querySelector('.mk-media__sample')).toHaveTextContent('Sample image');
  });

  it('la imagen principal se pide con prioridad y sin carga diferida', () => {
    const { container } = render(
      <MediaFrame media={{ kind: 'image', src: 'a.jpg' }} fallback={art} priority />,
    );
    const image = container.querySelector('img') as HTMLImageElement;
    expect(image.getAttribute('loading')).toBe('eager');
    expect(image.getAttribute('fetchpriority')).toBe('high');
  });

  it('el video va sin audio, en bucle, en línea, sin precarga y con botón accesible', () => {
    const { container, getByRole } = render(
      <MediaFrame
        media={{ kind: 'video', src: 'clip.mp4', poster: 'poster.jpg' }}
        fallback={art}
        level="minimo"
        labels={{ play: 'Play video', pause: 'Pause video' }}
      />,
    );
    const video = container.querySelector('video') as HTMLVideoElement;
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.playsInline).toBe(true);
    expect(video.getAttribute('preload')).toBe('none');
    expect(video.getAttribute('poster')).toBe('poster.jpg');
    expect(video.hasAttribute('autoplay')).toBe(false);
    expect(getByRole('button', { name: 'Play video' })).toBeInTheDocument();
    expect((container.querySelector('.mk-media') as HTMLElement).dataset.autoplay).toBe('false');
  });
});
