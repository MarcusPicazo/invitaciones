'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';

import { onTick } from './clock';
import { durationFor } from './easings';
import { cx, lockScroll, useHydrated, useLatest, useLevel } from './internal';
import {
  canTapSkip,
  nextPhase,
  openingProgress,
  openingSeconds,
  trapIndex,
  type IntroPhase,
} from './intro.logic';
import type { MotionLevel } from './levels';

import './Intro.css';

/**
 * `Intro` · ritual de entrada de una pieza.
 *
 * Pinta una superposición a pantalla completa con tres fases:
 *
 * 1. `gate` (llegada): el contenido que pasa la colección en `gate` (nombre del
 *    invitado, título) y los botones "Entrar con sonido / sin sonido". Está en el
 *    HTML del servidor y visible desde el primer pintado.
 * 2. `opening` (apertura): entre 3 y 6 s. La dibuja la colección con `children`
 *    (puede ser una función que recibe `{ phase, level }`) y la mueve con la
 *    variable CSS `--mk-intro-progress` (0 → 1, lineal) que este módulo escribe
 *    en la raíz `.mk-intro`, o con `onProgress`. Se salta con el botón "Saltar",
 *    con Escape o con un toque.
 * 3. `done`: la superposición se desvanece y se retira del DOM.
 *
 * ```tsx
 * const intro = useRef<IntroHandle>(null);
 * <Intro
 *   ref={intro}
 *   sound={hasMusic}
 *   labels={{ label: t('intro.label'), withSound: t('intro.withSound'),
 *     withoutSound: t('intro.withoutSound'), enter: t('intro.enter'), skip: t('intro.skip') }}
 *   gate={<><p>{guestName}</p><h1>{title}</h1></>}
 *   onEnter={(withSound) => withSound && music.play()}
 *   onDone={() => setReady(true)}
 * >
 *   {({ phase }) => <MyOpening running={phase === 'opening'} />}
 * </Intro>
 * <button onClick={() => intro.current?.replay()}>{t('intro.replay')}</button>
 * ```
 *
 * Detalles:
 * - El fondo opaco es `.mk-intro__backdrop` (`--mk-intro-bg`). Para descubrir la
 *   página durante la apertura, la colección baja `--mk-intro-backdrop` (opacidad),
 *   por ejemplo `calc((1 - var(--mk-intro-progress)) * 4)`.
 * - Respaldo sin JavaScript: si no se hidrata en 6 s, la superposición se retira
 *   sola con una animación CSS (`Intro.css`).
 * - `minimo`: sin apertura. La llegada se quita con un fundido al entrar, y
 *   `replay()` devuelve `false` (la colección no debe ofrecer "ver otra vez").
 * - Bloquea el scroll mientras está abierta y devuelve el foco al terminar.
 * - `contained`: en lugar de `position: fixed` ocupa a su antepasado posicionado
 *   (marco de teléfono del Estudio, demostraciones); no bloquea el scroll.
 */

export type { IntroPhase } from './intro.logic';

export interface IntroLabels {
  /** Nombre accesible del diálogo ("Bienvenida"). */
  label?: string;
  /** "Entrar con sonido". Solo se usa si `sound` es `true`. */
  withSound: string;
  /** "Entrar sin sonido". Solo se usa si `sound` es `true`. */
  withoutSound: string;
  /** "Entrar": botón único cuando no hay sonido. */
  enter: string;
  /** "Saltar la apertura". */
  skip: string;
}

export interface IntroState {
  phase: IntroPhase;
  level: MotionLevel;
}

export interface IntroHandle {
  /** Vuelve a mostrar la apertura (sin la llegada). `false` si no hay apertura (`minimo`). */
  replay: () => boolean;
  /** Salta la apertura si está corriendo. */
  skip: () => void;
}

export interface IntroProps {
  labels: IntroLabels;
  /** Contenido de la llegada: nombre del invitado, título. Va en el HTML del servidor. */
  gate: ReactNode;
  /** La apertura que dibuja la colección. */
  children?: ReactNode | ((state: IntroState) => ReactNode);
  /** Hay música disponible: muestra "Entrar con sonido" y "Entrar sin sonido". */
  sound?: boolean;
  /** Segundos de la apertura en `cine` (entre 3 y 6). `suave` la acorta sola. */
  duration?: number;
  /** El invitado entró. `withSound` dice si eligió sonido (ese gesto desbloquea el audio). */
  onEnter?: (withSound: boolean) => void;
  /** La apertura terminó o se saltó: la pieza ya se ve. */
  onDone?: () => void;
  /** Avance de la apertura (0–1), por si la colección anima un lienzo. */
  onProgress?: (progress: number) => void;
  /** Un toque en cualquier parte salta la apertura. Por defecto, sí. */
  tapToSkip?: boolean;
  /** `false`: empieza cerrada (visitas repetidas, Estudio) y solo se abre con `replay()`. */
  defaultOpen?: boolean;
  /** Ocupa a su antepasado posicionado en lugar de toda la ventana. */
  contained?: boolean;
  level?: MotionLevel;
  className?: string;
  ref?: Ref<IntroHandle>;
}

export function Intro({
  labels,
  gate,
  children,
  sound = false,
  duration,
  onEnter,
  onDone,
  onProgress,
  tapToSkip = true,
  defaultOpen = true,
  contained = false,
  level: forcedLevel,
  className,
  ref,
}: IntroProps) {
  const level = useLevel(forcedLevel);
  const hydrated = useHydrated();
  const [phase, setPhase] = useState<IntroPhase>(defaultOpen ? 'gate' : 'done');
  const [mounted, setMounted] = useState(defaultOpen);

  const rootRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const phaseRef = useRef<IntroPhase>(defaultOpen ? 'gate' : 'done');
  const elapsedRef = useRef(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const callbacks = useLatest({ onDone, onProgress });

  const go = useCallback((next: IntroPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  /** Cierra la superposición: avance completo, foco de vuelta y aviso a la colección. */
  const finish = useCallback(() => {
    if (phaseRef.current === 'done') return;
    const root = rootRef.current;
    root?.style.setProperty('--mk-intro-progress', '1');
    go('done');
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target?.isConnected) {
      target.focus({ preventScroll: true });
    } else if (root && root.contains(document.activeElement)) {
      (document.activeElement as HTMLElement | null)?.blur();
    }
    callbacks.current.onProgress?.(1);
    callbacks.current.onDone?.();
  }, [callbacks, go]);

  const skip = useCallback(() => {
    if (phaseRef.current === 'opening') finish();
  }, [finish]);

  const enter = (withSound: boolean) => {
    if (phaseRef.current !== 'gate') return;
    onEnter?.(withSound);
    elapsedRef.current = 0;
    if (nextPhase('gate', 'enter', level) === 'opening') go('opening');
    else finish();
  };

  useImperativeHandle(
    ref,
    () => ({
      replay: () => {
        if (nextPhase(phaseRef.current, 'replay', level) !== 'opening') return false;
        const active = document.activeElement;
        returnFocusRef.current = active instanceof HTMLElement ? active : null;
        elapsedRef.current = 0;
        rootRef.current?.style.setProperty('--mk-intro-progress', '0');
        setMounted(true);
        go('opening');
        return true;
      },
      skip,
    }),
    [go, level, skip],
  );

  const open = mounted && phase !== 'done';

  // Scroll bloqueado mientras la superposición tapa la pieza.
  useEffect(() => {
    if (contained || !open) return;
    return lockScroll();
  }, [contained, open]);

  // La apertura: un solo reloj escribe el avance en `--mk-intro-progress`.
  useEffect(() => {
    if (phase !== 'opening') return;
    const seconds = openingSeconds(level, duration);
    if (seconds <= 0) {
      // El nivel bajó a `minimo` a media apertura: se cierra sin línea de tiempo.
      const timer = window.setTimeout(finish, 0);
      return () => window.clearTimeout(timer);
    }
    const stopTick = onTick((_time, deltaMs) => {
      elapsedRef.current += Math.min(deltaMs, 100);
      const progress = openingProgress(elapsedRef.current, seconds);
      rootRef.current?.style.setProperty('--mk-intro-progress', progress.toFixed(4));
      callbacks.current.onProgress?.(progress);
      if (progress >= 1) finish();
    });
    // Si el reloj no llega (GSAP no cargó), la apertura no se queda colgada.
    const deadline = window.setTimeout(finish, seconds * 1000 + 2500);
    return () => {
      stopTick();
      window.clearTimeout(deadline);
    };
  }, [phase, level, duration, finish, callbacks]);

  // Al terminar el fundido de salida, la superposición sale del DOM.
  useEffect(() => {
    if (phase !== 'done' || !mounted) return;
    const timer = window.setTimeout(() => setMounted(false), durationFor(level) * 1000 + 80);
    return () => window.clearTimeout(timer);
  }, [phase, mounted, level]);

  // Foco: a la superposición al llegar; al botón "Saltar" durante la apertura.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !hydrated) return;
    if (phase === 'gate') {
      const nothingFocused = !document.activeElement || document.activeElement === document.body;
      if (!contained && nothingFocused) root.focus({ preventScroll: true });
    } else if (phase === 'opening') {
      skipRef.current?.focus({ preventScroll: true });
    }
  }, [phase, contained, hydrated]);

  // Escape salta la apertura aunque el foco no esté dentro.
  useEffect(() => {
    if (phase !== 'opening' || contained) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') skip();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [phase, contained, skip]);

  if (!mounted) return null;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      skip();
      return;
    }
    if (event.key !== 'Tab' || contained || phase === 'done') return;
    // El foco no sale de la superposición mientras tapa la pieza.
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('button:not([hidden])'),
    ).filter((control) => !control.closest('[inert]'));
    const current = controls.indexOf(document.activeElement as HTMLElement);
    const target = controls[trapIndex(current, controls.length, event.shiftKey)];
    event.preventDefault();
    target?.focus();
  };

  const onRootClick = () => {
    if (phase === 'opening' && tapToSkip && canTapSkip(elapsedRef.current)) skip();
  };

  return (
    <div
      ref={rootRef}
      className={cx('mk-intro', className)}
      role="dialog"
      aria-modal={contained ? undefined : true}
      aria-label={labels.label}
      tabIndex={-1}
      inert={phase === 'done'}
      data-level={level}
      data-phase={phase}
      data-contained={contained ? '' : undefined}
      data-mk-armed={hydrated ? '' : undefined}
      data-lenis-prevent=""
      onClick={onRootClick}
      onKeyDown={onKeyDown}
    >
      <div className="mk-intro__backdrop" aria-hidden="true" />
      <div className="mk-intro__opening" aria-hidden="true">
        {typeof children === 'function' ? children({ phase, level }) : children}
      </div>
      <div className="mk-intro__gate" inert={phase !== 'gate'}>
        <div className="mk-intro__content">{gate}</div>
        <div className="mk-intro__actions">
          {sound ? (
            <>
              <button
                type="button"
                className="mk-intro__button mk-intro__button--primary"
                data-intro-enter="sound"
                onClick={() => enter(true)}
              >
                {labels.withSound}
              </button>
              <button
                type="button"
                className="mk-intro__button"
                data-intro-enter="silent"
                onClick={() => enter(false)}
              >
                {labels.withoutSound}
              </button>
            </>
          ) : (
            <button
              type="button"
              className="mk-intro__button mk-intro__button--primary"
              data-intro-enter="silent"
              onClick={() => enter(false)}
            >
              {labels.enter}
            </button>
          )}
        </div>
      </div>
      <button
        ref={skipRef}
        type="button"
        className="mk-intro__skip"
        hidden={phase !== 'opening'}
        onClick={(event) => {
          event.stopPropagation();
          skip();
        }}
      >
        {labels.skip}
      </button>
    </div>
  );
}
