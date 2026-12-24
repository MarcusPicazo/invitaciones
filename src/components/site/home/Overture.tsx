'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { playSiteCue, setSiteSound } from '../site-sound';

import { OVERTURE_HOST_ID, OVERTURE_KEY } from './overture-script';

const AUTO_ENTER_MS = 6000;
const LEAVE_MS = 520;

/**
 * Obertura de la portada · "preloader corto que fija el mood y pide el gesto
 * del audio" (DICH, Jesko Jets, Synthetic Theatre). Es la obertura de una
 * invitación, en miniatura.
 *
 * - Solo en la primera visita de la sesión (`sessionStorage`). Un script en
 *   línea (`overture-script.ts`) la enciende antes del primer pintado, en el
 *   envoltorio `#portada`; sin JavaScript, con movimiento
 *   reducido o con las animaciones apagadas no existe y el hero aparece directo.
 * - Dura 1.2 s: la marca se escribe (0.6 s), el eslogan sube por palabras
 *   (0.4 s) y aparecen "Entrar con sonido" / "Entrar sin sonido".
 * - Se salta con un toque en cualquier parte o con cualquier tecla (entra sin
 *   sonido) y se retira sola a los 6 s.
 * - La elección de sonido queda en `sessionStorage` (`site-sound.ts`).
 */
interface OvertureProps {
  /** `<Wordmark size="md" />`. */
  brand: ReactNode;
  tagline: string;
  labels: { title: string; withSound: string; withoutSound: string; hint: string };
}

export function Overture({ brand, tagline, labels }: OvertureProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const leaveRef = useRef<(sound: boolean) => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const host = document.getElementById(OVERTURE_HOST_ID);
    if (!root || !host || host.dataset.obertura !== 'activa') return;
    let left = false;
    const timers: number[] = [];

    const leave = (sound: boolean) => {
      if (left) return;
      left = true;
      try {
        window.sessionStorage.setItem(OVERTURE_KEY, '1');
      } catch {
        // Sin almacenamiento: la obertura volverá a salir al recargar.
      }
      setSiteSound(sound);
      if (sound) playSiteCue('enter');
      host.dataset.obertura = 'saliendo';
      timers.push(
        window.setTimeout(() => {
          host.dataset.obertura = 'vista';
        }, LEAVE_MS),
      );
    };
    leaveRef.current = leave;

    const onKey = (event: KeyboardEvent) => {
      // Tab y los modificadores dejan llegar con teclado a los dos botones.
      if (event.key === 'Tab' || event.key === 'Shift') return;
      const onButton = (event.target as HTMLElement | null)?.closest?.('[data-obertura-entrar]');
      if (onButton && (event.key === 'Enter' || event.key === ' ')) return;
      event.preventDefault();
      leave(false);
    };
    window.addEventListener('keydown', onKey);
    timers.push(window.setTimeout(() => leave(false), AUTO_ENTER_MS));
    // El foco entra a la obertura; con Tab se llega a sus dos botones.
    root.focus({ preventScroll: true });

    return () => {
      window.removeEventListener('keydown', onKey);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const words = tagline.split(' ');

  return (
    <div
      ref={rootRef}
      id="obertura"
      className="st-obertura"
      role="dialog"
      aria-label={labels.title}
      tabIndex={-1}
      onPointerDown={(event) => {
        if (!(event.target as HTMLElement).closest('[data-obertura-entrar]')) {
          leaveRef.current(false);
        }
      }}
    >
      <div className="st-obertura__marca text-marfil">{brand}</div>
      <p className="st-obertura__lema voz-serif">
        <span className="sr-only">{tagline}</span>
        {words.map((word, index) => (
          <span key={index} className="st-obertura__palabra" aria-hidden="true">
            <span style={{ '--i': index } as CSSProperties}>{word}</span>
          </span>
        ))}
      </p>
      <div className="st-obertura__botones">
        <button
          type="button"
          className="st-obertura__boton st-obertura__boton--oro"
          data-obertura-entrar="sonido"
          onClick={() => leaveRef.current(true)}
        >
          {labels.withSound}
        </button>
        <button
          type="button"
          className="st-obertura__boton"
          data-obertura-entrar="silencio"
          onClick={() => leaveRef.current(false)}
        >
          {labels.withoutSound}
        </button>
      </div>
      <p className="st-obertura__pista voz-mono">{labels.hint}</p>
    </div>
  );
}
