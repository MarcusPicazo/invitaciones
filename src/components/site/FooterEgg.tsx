'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import type { ParticlesHandle } from '@/collections/_runtime/motion-kit/Particles';
import { getLastFocus, type LastFocus } from '@/lib/site/last-focus';

import { playSiteCue } from './site-sound';

/**
 * El Wordmark gigante del cierre y su sorpresa (Renaissance Edition, Aurel's
 * Grand Theater): mantener el dedo 1.5 s sobre el nombre lanza una lluvia breve
 * de partículas (pétalos si la última colección en foco fue una boda, confeti
 * si fue una fiesta, con su color) y revela una frase.
 *
 * - Con teclado: Enter o Espacio sobre el nombre la lanza al momento.
 * - Un toque corto solo enseña la pista ("Keep holding…").
 * - Las partículas (`Particles` de la biblioteca de movimiento) se descargan
 *   en ese momento, con su presupuesto de celular, y se retiran solas. Con las
 *   animaciones apagadas no hay lluvia: solo la frase.
 * - El nombre se escribe en line-art cuando el cierre entra en pantalla.
 */
const Particles = dynamic(
  () => import('@/collections/_runtime/motion-kit/Particles').then((module) => module.Particles),
  { ssr: false },
);

const HOLD_MS = 1500;
const RAIN_MS = 6500;

interface FooterEggProps {
  /** El `Wordmark` (servidor), con `draw="manual"`. */
  children: ReactNode;
  labels: {
    /** Nombre accesible del botón: "Invitaciones · press and hold for a surprise". */
    button: string;
    hint: string;
    holding: string;
    phrase: string;
  };
}

export function FooterEgg({ children, labels }: FooterEggProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [holding, setHolding] = useState(false);
  const [found, setFound] = useState(false);
  const [rain, setRain] = useState<LastFocus | null>(null);

  // El nombre se escribe al entrar en pantalla (y sin JavaScript ya está escrito).
  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    element.dataset.wordmark = 'wait';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.wordmark = 'play';
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.wordmark;
    };
  }, []);

  useEffect(() => {
    if (!rain) return;
    const stop = window.setTimeout(() => setRain(null), RAIN_MS);
    return () => window.clearTimeout(stop);
  }, [rain]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const reveal = () => {
    setHolding(false);
    setFound(true);
    setRain({ ...getLastFocus() });
    playSiteCue('enter');
  };

  const start = () => {
    window.clearTimeout(timer.current);
    setHolding(true);
    timer.current = window.setTimeout(reveal, HOLD_MS);
  };

  const cancel = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    reveal();
  };

  const burst = (handle: ParticlesHandle | null) => {
    handle?.burst(0.5, 0.35);
  };

  return (
    <div
      ref={rootRef}
      className="st-cierre__marca"
      data-holding={holding ? '' : undefined}
      data-found={found ? '' : undefined}
    >
      {rain ? (
        <Particles
          ref={burst}
          kind={rain.kind}
          count={110}
          colors={rain.colors}
          className="st-cierre__lluvia"
        />
      ) : null}
      <button
        type="button"
        className="st-cierre__boton"
        aria-describedby="cierre-pista"
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={onKeyDown}
        onContextMenu={(event) => event.preventDefault()}
      >
        {children}
        <span className="sr-only"> · {labels.button}</span>
        <span className="st-cierre__carga" aria-hidden="true" />
      </button>
      <p id="cierre-pista" className="st-cierre__pista voz-mono">
        {holding ? labels.holding : labels.hint}
      </p>
      <p className="st-cierre__frase voz-serif" role="status" aria-live="polite">
        {found ? labels.phrase : ''}
      </p>
    </div>
  );
}
