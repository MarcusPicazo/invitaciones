'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { anchorPosition, cineDuration, nearestAnchor, nextAnchor } from './anchors.logic';
import { useLevel } from './MotionLevel';
import { acquireSmoothScroll, getSmoothScroll, scrollToTarget } from './scroll';

import './motion-kit.css';

const DEFAULT_SELECTOR = '[data-mk-anchor]';

/** `true` mientras el propio kit mueve el scroll (aterrizaje o modo Cine). */
let steering = false;

function readPositions(selector: string): number[] {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  return Array.from(document.querySelectorAll(selector)).map((element) =>
    anchorPosition(element.getBoundingClientRect().top, window.scrollY, maxScroll),
  );
}

export interface AnchorsOptions {
  /** Qué elementos son anclas. Por defecto `[data-mk-anchor]`. */
  selector?: string;
  /** Distancia máxima para aterrizar, en fracción de la pantalla. Por defecto 0.3. */
  reach?: number;
  /** Segundos del aterrizaje en `cine` (interpolación larga). Por defecto 1.4. */
  duration?: number;
  /** También con el dedo (activa `syncTouch` de Lenis). Por defecto `true`. */
  touch?: boolean;
  enabled?: boolean;
  level?: MotionLevel;
}

/**
 * Anclas suaves: cuando el invitado deja de mover el scroll, la página
 * "aterriza" sola en el ancla más cercana (si está cerca).
 *
 * Necesita Lenis, así que en `minimo` no hace nada: el scroll es libre.
 */
export function useAnchors({
  selector = DEFAULT_SELECTOR,
  reach = 0.3,
  duration = 1.4,
  touch = true,
  enabled = true,
  level: levelProp,
}: AnchorsOptions = {}): void {
  const level = useLevel(levelProp);

  useEffect(() => {
    if (!enabled || level === 'minimo') return;
    const release = acquireSmoothScroll(level, { syncTouch: touch });
    let timer = 0;
    let touching = false;

    const land = () => {
      if (steering || touching || !getSmoothScroll()) return;
      const positions = readPositions(selector);
      const index = nearestAnchor(positions, window.scrollY, window.innerHeight * reach);
      const target = positions[index];
      if (target === undefined) return;
      steering = true;
      scrollToTarget(target, {
        duration: level === 'cine' ? duration : duration * 0.6,
        onComplete: () => {
          steering = false;
        },
      });
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(land, 160);
    };
    const onTouchStart = () => {
      touching = true;
      // El dedo siempre manda: cancela el aterrizaje en curso.
      steering = false;
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };
    const onWheel = () => {
      steering = false;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.clearTimeout(timer);
      steering = false;
      release();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('wheel', onWheel);
    };
  }, [selector, reach, duration, touch, enabled, level]);
}

/** Lo mismo que `useAnchors`, como componente (no pinta nada). */
export function Anchors(props: AnchorsOptions) {
  useAnchors(props);
  return null;
}

export interface CineModeOptions {
  selector?: string;
  /** Segundos de pausa en cada ancla. Por defecto 2.5. */
  pause?: number;
  /** Velocidad del recorrido en px por segundo. Por defecto 260. */
  speed?: number;
  level?: MotionLevel;
}

export interface CineMode {
  /** `false` en `minimo`: el modo Cine no existe y el botón no debe pintarse. */
  available: boolean;
  playing: boolean;
  start: () => void;
  stop: () => void;
  toggle: () => void;
}

/**
 * Modo Cine: la página se recorre sola, de ancla en ancla, con una pausa en
 * cada una. Se detiene en cuanto el invitado toca, gira la rueda o usa el
 * teclado, y al llegar al final.
 */
export function useCineMode({
  selector = DEFAULT_SELECTOR,
  pause = 2.5,
  speed = 260,
  level: levelProp,
}: CineModeOptions = {}): CineMode {
  const level = useLevel(levelProp);
  const available = level !== 'minimo';
  const [playing, setPlaying] = useState(false);
  const run = useRef({ active: false, timer: 0 });

  const stop = useCallback(() => {
    const state = run.current;
    if (!state.active) return;
    state.active = false;
    window.clearTimeout(state.timer);
    steering = false;
    // Detiene el recorrido en curso donde esté.
    const lenis = getSmoothScroll();
    lenis?.scrollTo(window.scrollY, { immediate: true });
    setPlaying(false);
  }, []);

  const start = useCallback(() => {
    const state = run.current;
    if (!available || state.active) return;
    state.active = true;
    setPlaying(true);

    const step = () => {
      if (!state.active) return;
      // Lenis se carga después del primer pintado: si aún no está, se espera.
      if (!getSmoothScroll()) {
        state.timer = window.setTimeout(step, 120);
        return;
      }
      const positions = readPositions(selector);
      const target = positions[nextAnchor(positions, window.scrollY)];
      if (target === undefined) {
        stop();
        return;
      }
      steering = true;
      scrollToTarget(target, {
        duration: cineDuration(target - window.scrollY, speed),
        easing: (progress) => progress,
        onComplete: () => {
          if (!state.active) return;
          state.timer = window.setTimeout(step, pause * 1000);
        },
      });
    };
    step();
  }, [available, pause, selector, speed, stop]);

  // El scroll suave solo se pide mientras el modo Cine está disponible.
  useEffect(() => {
    if (!available) return;
    return acquireSmoothScroll(level);
  }, [available, level]);

  useEffect(() => {
    if (!playing) return;
    const interrupt = (event: Event) => {
      if ((event.target as Element | null)?.closest?.('[data-mk-cine]')) return;
      stop();
    };
    const options = { passive: true } as const;
    window.addEventListener('wheel', interrupt, options);
    window.addEventListener('touchstart', interrupt, options);
    window.addEventListener('pointerdown', interrupt, options);
    window.addEventListener('keydown', interrupt);
    return () => {
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchstart', interrupt);
      window.removeEventListener('pointerdown', interrupt);
      window.removeEventListener('keydown', interrupt);
    };
  }, [playing, stop]);

  useEffect(() => stop, [stop]);

  const toggle = useCallback(() => {
    if (run.current.active) stop();
    else start();
  }, [start, stop]);

  return { available, playing, start, stop, toggle };
}

interface CineModeButtonProps extends CineModeOptions {
  /** `play`: p. ej. "Modo Cine". `stop`: p. ej. "Detener". */
  labels: { play: string; stop: string };
  className?: string;
}

/** Botón del modo Cine. En `minimo` no se pinta. */
export function CineModeButton({ labels, className, ...options }: CineModeButtonProps) {
  const cine = useCineMode(options);
  if (!cine.available) return null;
  return (
    <button
      type="button"
      className={className ? `mk-btn mk-cine ${className}` : 'mk-btn mk-cine'}
      aria-pressed={cine.playing}
      data-mk-cine=""
      onClick={cine.toggle}
    >
      {cine.playing ? labels.stop : labels.play}
    </button>
  );
}
