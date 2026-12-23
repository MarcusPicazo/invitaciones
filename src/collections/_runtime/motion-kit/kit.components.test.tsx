import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import type { MotionLevel } from '../../_contract/motion-level';

import { CineModeButton } from './Anchors';
import { Confirm } from './Confirm';
import { Cursor } from './Cursor';
import { Curtain } from './Curtain';
import { FrameSequence } from './FrameSequence';
import { ImageTrail } from './ImageTrail';
import { Intro } from './Intro';
import { Magnetic } from './Magnetic';
import { MediaFrame } from './MediaFrame';
import { MotionLevelProvider, MotionToggle, useMotionLevel } from './MotionLevel';
import { ParticleMonogram } from './ParticleMonogram';
import { Particles } from './Particles';
import { Rail } from './Rail';
import { Scene, SceneLayer } from './Scene';
import { SoundToggle } from './Sound';
import { createSound } from './sound.logic';
import { SplitReveal } from './SplitReveal';
import { Stories } from './Stories';
import { Tilt } from './Tilt';
import { Track } from './Track';

const loads = vi.hoisted(() => ({ gsap: 0, lenis: 0 }));

vi.mock('gsap', async (importOriginal) => {
  loads.gsap += 1;
  return importOriginal();
});
vi.mock('lenis', async (importOriginal) => {
  loads.lenis += 1;
  return importOriginal();
});

beforeAll(() => {
  const noop = () => {};
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: noop,
      removeEventListener: noop,
    }),
  });
  class ObserverStub {
    observe = noop;
    unobserve = noop;
    disconnect = noop;
  }
  vi.stubGlobal('IntersectionObserver', ObserverStub);
  vi.stubGlobal('ResizeObserver', ObserverStub);
  // jsdom no dibuja: los lienzos deben tolerar un contexto nulo.
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as typeof HTMLCanvasElement.prototype.getContext;
  window.scrollTo = noop as typeof window.scrollTo;
  Element.prototype.scrollTo = noop as typeof Element.prototype.scrollTo;
});

afterEach(() => {
  vi.useRealTimers();
});

const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 60));
  });

const confirmLabels = {
  action: 'Confirmar asistencia',
  hint: 'Mantén presionado',
  quick: 'Confirmar con un toque',
  done: '¡Confirmado!',
};

function Everything({ level }: { level: MotionLevel }) {
  return (
    <MotionLevelProvider level={level}>
      <Intro
        labels={{
          title: 'Bienvenida',
          enterWithSound: 'Con sonido',
          enterSilent: 'Sin sonido',
          skip: 'Saltar',
        }}
        guestName="Familia Rodríguez"
      />
      <Curtain variant="bands" />
      <Curtain variant="shape" shape="M0 0h10v10z" />
      <SplitReveal text="Nos casamos" by="chars" />
      <Scene>
        <SceneLayer depth={0.5}>Capa</SceneLayer>
      </Scene>
      <Rail chapters={[{ id: 'uno', label: 'Uno' }]} labels={{ nav: 'Capítulos' }} />
      <Track labels={{ region: 'Corte' }} pin>
        <p>Tarjeta</p>
      </Track>
      <Magnetic>
        <button type="button">Imán</button>
      </Magnetic>
      <Cursor />
      <Tilt>Corona</Tilt>
      <ImageTrail images={['/a.jpg']}>Historia</ImageTrail>
      <Particles variant="petals" />
      <ParticleMonogram text="A & M">A &amp; M</ParticleMonogram>
      <MediaFrame fallback={<span>Arte</span>} />
      <MediaFrame
        fallback={null}
        media={{
          kind: 'video',
          src: '/v.mp4',
          poster: '/p.jpg',
          alt: 'Video',
          focal: { x: 0.5, y: 0.2 },
        }}
      />
      <FrameSequence
        count={12}
        src={(index) => `/f/${index}.webp`}
        poster="/f/0.webp"
        width={10}
        height={10}
      />
      <Stories
        labels={{
          region: 'Historias',
          next: 'Siguiente',
          previous: 'Anterior',
          position: (a, b) => `${a} de ${b}`,
        }}
        autoAdvance={4}
      >
        <p>Uno</p>
        <p>Dos</p>
      </Stories>
      <Confirm ritual="hold" labels={confirmLabels} onConfirm={() => {}} />
      <CineModeButton labels={{ play: 'Modo Cine', stop: 'Detener' }} />
    </MotionLevelProvider>
  );
}

describe('motion-kit montado', () => {
  it('en mínimo no pide GSAP ni Lenis, ni pinta lienzos ni video', async () => {
    const before = { ...loads };
    const view = render(<Everything level="minimo" />);
    await settle();
    expect(loads).toEqual(before);
    expect(view.container.querySelectorAll('canvas')).toHaveLength(0);
    expect(view.container.querySelectorAll('video')).toHaveLength(0);
    expect(view.container.querySelector('.mk-trail-img')).toBeNull();
    expect(screen.queryByText('Modo Cine')).toBeNull();
    // Y el contenido está todo ahí.
    for (const text of ['Familia Rodríguez', 'Capa', 'Tarjeta', 'Historia', 'Arte', 'Uno', 'Dos']) {
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
    view.unmount();
    expect(loads).toEqual(before);
  });

  it('en cine se monta y se desmonta limpio aunque el lienzo no exista', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const view = render(<Everything level="cine" />);
    await settle();
    expect(view.container.querySelectorAll('canvas').length).toBeGreaterThan(0);
    expect(view.container.querySelectorAll('.mk-trail-img')).toHaveLength(12);
    view.rerender(<Everything level="suave" />);
    await settle();
    expect(view.container.querySelectorAll('.mk-trail-img')).toHaveLength(6);
    view.unmount();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe('MotionLevel', () => {
  function Probe() {
    return <output>{useMotionLevel().level}</output>;
  }

  it('sin proveedor el nivel es cine y el interruptor no se pinta', () => {
    render(
      <>
        <Probe />
        <MotionToggle labels={{ label: 'Animaciones', on: 'ON', off: 'OFF' }} />
      </>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('cine');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('el interruptor llama a setEnabled y refleja el estado', () => {
    function Host() {
      const [enabled, setEnabled] = useState(true);
      return (
        <MotionLevelProvider level={enabled ? 'cine' : 'minimo'} control={{ enabled, setEnabled }}>
          <Probe />
          <MotionToggle labels={{ label: 'Animaciones', on: 'ON', off: 'OFF' }} />
        </MotionLevelProvider>
      );
    }
    render(<Host />);
    const toggle = screen.getByRole('button', { name: /Animaciones/ });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toHaveTextContent('ON');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveTextContent('OFF');
    expect(screen.getByRole('status')).toHaveTextContent('minimo');
  });
});

describe('Intro', () => {
  const labels = {
    title: 'Bienvenida',
    enterWithSound: 'Entrar con sonido',
    enterSilent: 'Entrar sin sonido',
    skip: 'Saltar',
  };

  it('entrar desbloquea el sonido, y la apertura se puede saltar', () => {
    vi.useFakeTimers();
    const sound = createSound({ storage: null });
    const onEnter = vi.fn();
    const onDone = vi.fn();
    render(
      <Intro
        labels={labels}
        level="cine"
        sound={sound}
        onEnter={onEnter}
        onDone={onDone}
        guestName="Ana"
      />,
    );
    expect(screen.getByRole('dialog', { name: 'Bienvenida' })).toHaveAttribute(
      'data-phase',
      'arrival',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Entrar con sonido' }));
    expect(sound.getState()).toEqual({ unlocked: true, muted: false });
    expect(onEnter).toHaveBeenCalledWith({ sound: true });
    expect(screen.getByRole('dialog')).toHaveAttribute('data-phase', 'opening');

    fireEvent.click(screen.getByRole('button', { name: 'Saltar' }));
    expect(screen.getByRole('dialog')).toHaveAttribute('data-phase', 'leaving');
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('en mínimo no hay apertura: entra y se quita con un fundido', () => {
    vi.useFakeTimers();
    const sound = createSound({ storage: null });
    render(<Intro labels={labels} level="minimo" sound={sound} soundChoice={false} />);
    expect(screen.queryByRole('button', { name: 'Entrar con sonido' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar sin sonido' }));
    expect(sound.getState()).toEqual({ unlocked: true, muted: true });
    expect(screen.getByRole('dialog')).toHaveAttribute('data-phase', 'leaving');
    act(() => void vi.advanceTimersByTime(400));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Confirm', () => {
  it.each(['stamp', 'ticket', 'star'] as const)(
    '%s confirma con un toque, una sola vez',
    (ritual) => {
      const onConfirm = vi.fn();
      render(<Confirm ritual={ritual} labels={confirmLabels} onConfirm={onConfirm} level="cine" />);
      const button = screen.getByRole('button', { name: /Confirmar asistencia/ });
      fireEvent.click(button, { detail: 1 });
      fireEvent.click(button, { detail: 1 });
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('status')).toHaveTextContent('¡Confirmado!');
    },
  );

  it('hold: un toque corto no confirma; mantener presionado sí', () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn();
    render(
      <Confirm
        ritual="hold"
        labels={confirmLabels}
        onConfirm={onConfirm}
        level="cine"
        holdMs={1000}
      />,
    );
    const button = screen.getByRole('button', { name: /Confirmar asistencia/ });

    fireEvent.pointerDown(button, { button: 0 });
    act(() => void vi.advanceTimersByTime(300));
    fireEvent.pointerUp(button);
    fireEvent.click(button, { detail: 1 });
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.pointerDown(button, { button: 0 });
    expect(button.closest('.mk-confirm')).toHaveAttribute('data-state', 'holding');
    act(() => void vi.advanceTimersByTime(1000));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(button.closest('.mk-confirm')).toHaveAttribute('data-state', 'done');
  });

  it('hold: el teclado y el botón de un toque confirman de inmediato', () => {
    const byKeyboard = vi.fn();
    const first = render(
      <Confirm ritual="hold" labels={confirmLabels} onConfirm={byKeyboard} level="cine" />,
    );
    // Un clic con `detail: 0` es el que generan Enter, Espacio y los lectores de pantalla.
    fireEvent.click(screen.getByRole('button', { name: /Confirmar asistencia/ }), { detail: 0 });
    expect(byKeyboard).toHaveBeenCalledTimes(1);
    first.unmount();

    const byQuick = vi.fn();
    render(<Confirm ritual="hold" labels={confirmLabels} onConfirm={byQuick} level="cine" />);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar con un toque' }));
    expect(byQuick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Confirmar con un toque' })).toBeNull();
  });

  it('en mínimo hold es de un toque y deshabilitado no confirma', () => {
    const onConfirm = vi.fn();
    const first = render(
      <Confirm ritual="hold" labels={confirmLabels} onConfirm={onConfirm} level="minimo" />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Confirmar asistencia/ }), { detail: 1 });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    first.unmount();

    const blocked = vi.fn();
    render(<Confirm ritual="stamp" labels={confirmLabels} onConfirm={blocked} disabled />);
    fireEvent.click(screen.getByRole('button', { name: /Confirmar asistencia/ }));
    expect(blocked).not.toHaveBeenCalled();
  });
});

describe('otros controles', () => {
  it('SoundToggle refleja y cambia el silencio', () => {
    const sound = createSound({ storage: null });
    render(<SoundToggle labels={{ label: 'Sonido', on: 'ON', off: 'OFF' }} controller={sound} />);
    const toggle = screen.getByRole('button', { name: /Sonido/ });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(sound.isAudible()).toBe(true);
  });

  it('SplitReveal deja el texto completo para lectores de pantalla', () => {
    render(<SplitReveal as="h2" text="Nos casamos" level="minimo" />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading.querySelector('.mk-sr')).toHaveTextContent('Nos casamos');
    expect(heading.querySelector('[aria-hidden="true"]')).toHaveTextContent('Nos casamos');
  });

  it('MediaFrame aplica el punto focal y exige poster en video', () => {
    const view = render(
      <MediaFrame
        fallback={null}
        level="cine"
        media={{
          kind: 'video',
          src: '/v.mp4',
          poster: '/p.jpg',
          alt: 'Baile',
          focal: { x: 0.25, y: 0.8 },
        }}
      />,
    );
    const frame = view.container.querySelector<HTMLElement>('.mk-media');
    expect(frame?.style.getPropertyValue('--mk-media-position')).toBe('25% 80%');
    expect(screen.getByAltText('Baile')).toHaveAttribute('src', '/p.jpg');
    expect(screen.getByAltText('Baile')).toHaveAttribute('loading', 'lazy');
  });

  it('Stories navega con teclado sin romperse en los extremos', () => {
    const onEnd = vi.fn();
    render(
      <Stories
        level="minimo"
        onEnd={onEnd}
        labels={{
          region: 'Historias',
          next: 'Siguiente',
          previous: 'Anterior',
          position: (a, b) => `${a} de ${b}`,
        }}
      >
        <p>Uno</p>
      </Stories>,
    );
    const region = screen.getByRole('region', { name: 'Historias' });
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });
});
