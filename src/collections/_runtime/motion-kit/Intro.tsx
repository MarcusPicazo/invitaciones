'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { clamp, durationMs } from './easings';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

export type IntroVariant = 'fade' | 'rise' | 'iris' | 'curtain';
export type IntroPhase = 'arrival' | 'opening' | 'leaving' | 'done';

export interface IntroLabels {
  /** Nombre accesible de la pantalla de llegada, p. ej. "Bienvenida". */
  title: string;
  /** Botón principal, p. ej. "Entrar con sonido". */
  enterWithSound: string;
  /** Botón secundario (o único), p. ej. "Entrar sin sonido". */
  enterSilent: string;
  /** Botón para saltar la apertura, p. ej. "Saltar". */
  skip: string;
}

interface IntroProps {
  labels: IntroLabels;
  level?: MotionLevel;
  /** Línea sobre el nombre, p. ej. "Para" o "Con cariño para". */
  greeting?: ReactNode;
  /** Nombre del invitado. Si falta, no se pinta el saludo. */
  guestName?: ReactNode;
  /** Arte de la apertura (nombres, monograma). La colección lo anima con CSS. */
  children?: ReactNode;
  /** Cómo se retira la pantalla al terminar la apertura. */
  variant?: IntroVariant;
  /** Segundos de apertura en `cine` (se limita a 3–6). `suave` la acorta; `minimo` la omite. */
  duration?: number;
  /** Con `false` solo hay un botón de entrar (`labels.enterSilent`). */
  soundChoice?: boolean;
  /** Controlador de `Sound`: el gesto de entrar lo desbloquea. */
  sound?: { unlock: (withSound: boolean) => void };
  /** Se llama dentro del gesto de entrar (sirve para pedir permisos, p. ej. giroscopio). */
  onEnter?: (choice: { sound: boolean }) => void;
  /** Se llama cuando la pantalla ya se quitó (también si la quitó el respaldo CSS). */
  onDone?: () => void;
  /** Ocupa solo a su contenedor (`position: absolute`) en vez de toda la pantalla. */
  contained?: boolean;
  className?: string;
}

/** Segundos que dura la apertura en cada nivel. En `minimo` no hay apertura. */
export function introOpeningMs(level: MotionLevel, duration: number): number {
  if (level === 'minimo') return 0;
  return durationMs(level, clamp(duration, 3, 6));
}

/**
 * Ritual de entrada: pantalla de llegada con el nombre del invitado, botón
 * "entrar con / sin sonido" y una apertura de 3 a 6 s que se salta con un toque.
 *
 * Es una capa encima del contenido, que ya está en el HTML. Si JavaScript falla
 * o tarda más de 6 s, una animación CSS la retira sola.
 */
export function Intro({
  labels,
  level: levelProp,
  greeting,
  guestName,
  children,
  variant = 'fade',
  duration = 4,
  soundChoice = true,
  sound,
  onEnter,
  onDone,
  contained = false,
  className,
}: IntroProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<IntroPhase>('arrival');
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const openingMs = introOpeningMs(level, duration);
  const leavingMs = durationMs(level, variant === 'fade' ? 0.6 : 1.1);

  // Al hidratar: si el respaldo CSS ya la escondió, se queda así; si no, React
  // toma el mando y el respaldo se apaga (`data-ready`).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (getComputedStyle(root).visibility === 'hidden') {
      onDoneRef.current?.();
      return;
    }
    root.setAttribute('data-ready', '');
  }, []);

  useEffect(() => {
    if (phase === 'opening') {
      const timer = window.setTimeout(() => setPhase('leaving'), openingMs);
      return () => window.clearTimeout(timer);
    }
    if (phase === 'leaving') {
      const timer = window.setTimeout(() => {
        setPhase('done');
        onDoneRef.current?.();
      }, leavingMs);
      return () => window.clearTimeout(timer);
    }
  }, [phase, openingMs, leavingMs]);

  const enter = useCallback(
    (withSound: boolean) => {
      sound?.unlock(withSound);
      onEnter?.({ sound: withSound });
      setPhase(openingMs > 0 ? 'opening' : 'leaving');
    },
    [sound, onEnter, openingMs],
  );

  const skip = useCallback(() => {
    setPhase((current) => (current === 'opening' ? 'leaving' : current));
  }, []);

  if (phase === 'done') return null;

  const classes = ['mk-intro', className].filter(Boolean).join(' ');
  const style = {
    '--mk-intro-duration': `${openingMs}ms`,
    '--mk-intro-leave': `${leavingMs}ms`,
  } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={classes}
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
      data-mk-level={level}
      data-phase={phase}
      data-variant={variant}
      data-contained={contained ? '' : undefined}
      style={style}
      // Un toque en cualquier parte salta la apertura.
      onClick={phase === 'opening' ? skip : undefined}
    >
      {children ? <div className="mk-intro-stage">{children}</div> : null}
      {phase === 'arrival' ? (
        <div className="mk-intro-arrival">
          {guestName ? (
            <p className="mk-intro-guest">
              {greeting ? <span className="mk-intro-greeting">{greeting}</span> : null}
              <span className="mk-intro-name">{guestName}</span>
            </p>
          ) : null}
          <div className="mk-intro-actions">
            {soundChoice ? (
              <button
                type="button"
                className="mk-btn mk-intro-enter"
                data-mk-enter="sound"
                onClick={() => enter(true)}
              >
                {labels.enterWithSound}
              </button>
            ) : null}
            <button
              type="button"
              className={
                soundChoice ? 'mk-btn mk-btn-quiet mk-intro-enter' : 'mk-btn mk-intro-enter'
              }
              data-mk-enter="silent"
              onClick={() => enter(false)}
            >
              {labels.enterSilent}
            </button>
          </div>
        </div>
      ) : null}
      {phase === 'opening' ? (
        <button type="button" className="mk-btn mk-btn-quiet mk-intro-skip" onClick={skip}>
          {labels.skip}
        </button>
      ) : null}
    </div>
  );
}
