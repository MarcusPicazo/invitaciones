'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode, type RefObject } from 'react';

import { useFinePointer } from '../environment';

import { onTick } from './clock';
import { cx, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  adaptBaseline,
  damp,
  dragTilt,
  initialPermission,
  orientationTilt,
  pointerTilt,
  tiltSettled,
  type Orientation,
  type TiltPermission,
  type TiltValue,
} from './tilt.logic';

import './Tilt.css';

/**
 * `Tilt` · un objeto que sigue al mouse en escritorio y al giroscopio en móvil.
 *
 * ```tsx
 * <Tilt className="crown">
 *   <img className="mk-tilt__layer" style={{ '--mk-depth': 0.3 }} … />
 *   <img className="mk-tilt__layer" style={{ '--mk-depth': 1 }} … />
 * </Tilt>
 * // o sobre un elemento propio:
 * useTilt(ref, { max: 20 });
 * ```
 *
 * - Escribe `--mk-tilt-x` y `--mk-tilt-y` (de −1 a 1, suavizadas) en el
 *   elemento. La colección las usa en sus `transform`; `.mk-tilt__layer` ya trae
 *   un desplazamiento por capa con `--mk-depth`.
 * - Fuente: el mouse con puntero fino; el giroscopio (`deviceorientation`) en
 *   móvil; y arrastrar con el dedo como respaldo si no hay sensor o permiso.
 * - iOS pide permiso para el sensor: `requestTiltPermission()` debe llamarse
 *   desde un gesto (por ejemplo, en `onEnter` de `Intro` o con un botón propio).
 *   `useTiltPermission()` dice si hace falta pedirlo (`state === 'prompt'`).
 * - Solo en `cine`. En `suave` y `minimo` las variables valen 0 y no se
 *   escucha nada. Pide cuadros al reloj solo mientras la inclinación cambia y el
 *   elemento está en pantalla.
 */

export type { TiltPermission, TiltValue } from './tilt.logic';

// ── Permiso del sensor (iOS) ────────────────────────────────────────────────

type OrientationEventClass = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

let permission: TiltPermission | undefined;
const permissionListeners = new Set<() => void>();

function readPermission(): TiltPermission {
  if (permission === undefined) {
    const eventClass =
      typeof DeviceOrientationEvent === 'undefined'
        ? undefined
        : (DeviceOrientationEvent as OrientationEventClass);
    permission = initialPermission(
      Boolean(eventClass),
      typeof eventClass?.requestPermission === 'function',
    );
  }
  return permission;
}

const notifyPermission = () => permissionListeners.forEach((listener) => listener());

let probed = false;

/**
 * Algunos navegadores (Chrome) ofrecen `requestPermission` pero conceden el
 * permiso sin preguntar. Para no mostrarles un botón de más, se consulta una vez
 * en silencio. Solo se hace cuando no hay un gesto en curso: así en iOS la
 * consulta se rechaza sola y nunca abre el aviso del sistema por sorpresa.
 */
function probePermission() {
  if (probed || readPermission() !== 'prompt') return;
  const activation = navigator.userActivation;
  if (!activation) return;
  if (activation.isActive) {
    window.setTimeout(probePermission, 5500);
    return;
  }
  probed = true;
  const request = (DeviceOrientationEvent as OrientationEventClass).requestPermission;
  void request?.().then(
    (answer) => {
      if (permission !== 'prompt') return;
      permission = answer === 'granted' ? 'granted' : 'denied';
      notifyPermission();
    },
    () => {
      // Hace falta un gesto (iOS): se queda en `prompt`.
    },
  );
}

function subscribePermission(listener: () => void) {
  permissionListeners.add(listener);
  probePermission();
  return () => {
    permissionListeners.delete(listener);
  };
}

/**
 * Pide permiso para usar el sensor de movimiento (iOS). Debe llamarse dentro de
 * un gesto del invitado (un toque). Donde no hace falta permiso, responde
 * `granted` sin preguntar; sin sensor, `unsupported`.
 */
export async function requestTiltPermission(): Promise<TiltPermission> {
  if (typeof window === 'undefined') return 'unsupported';
  if (readPermission() !== 'prompt') return readPermission();
  try {
    const answer = await (DeviceOrientationEvent as OrientationEventClass).requestPermission?.();
    permission = answer === 'granted' ? 'granted' : 'denied';
  } catch {
    // Llamado fuera de un gesto o bloqueado por el navegador.
    permission = 'denied';
  }
  notifyPermission();
  return permission;
}

/** Estado del permiso y cómo pedirlo. `prompt` significa que hay que pedirlo con un gesto. */
export function useTiltPermission(): {
  state: TiltPermission;
  request: () => Promise<TiltPermission>;
} {
  const state = useSyncExternalStore(
    subscribePermission,
    readPermission,
    (): TiltPermission => 'unsupported',
  );
  return { state, request: requestTiltPermission };
}

// ── Inclinación ─────────────────────────────────────────────────────────────

export interface TiltOptions {
  /** Grados de giro del teléfono que dan la inclinación completa. */
  max?: number;
  /** Suavizado (0–1): más alto, más pegado a la fuente. */
  smoothing?: number;
  /** Con mouse: medir respecto a la ventana o respecto al propio elemento. */
  scope?: 'window' | 'element';
  /** Invierte los dos ejes. */
  invert?: boolean;
  /** Apaga el efecto sin desmontar. */
  disabled?: boolean;
  /** Recibe la inclinación suavizada (para lienzos). */
  onTilt?: (value: TiltValue) => void;
  level?: MotionLevel;
}

export function useTilt(ref: RefObject<HTMLElement | null>, options: TiltOptions = {}): void {
  const {
    max = 18,
    smoothing = 0.1,
    scope = 'window',
    invert = false,
    disabled = false,
    onTilt,
    level: forcedLevel,
  } = options;
  const level = useLevel(forcedLevel);
  const finePointer = useFinePointer();
  const { state: permissionState } = useTiltPermission();
  const active = allows.depth(level) && !disabled;
  const onTiltRef = useLatest(onTilt);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const write = (value: TiltValue) => {
      element.style.setProperty('--mk-tilt-x', value.x.toFixed(4));
      element.style.setProperty('--mk-tilt-y', value.y.toFixed(4));
      onTiltRef.current?.(value);
    };
    if (!active) {
      write({ x: 0, y: 0 });
      return;
    }

    const sign = invert ? -1 : 1;
    let current: TiltValue = { x: 0, y: 0 };
    let goal: TiltValue = { x: 0, y: 0 };
    let visible = false;
    let stopTick: (() => void) | undefined;

    const halt = () => {
      stopTick?.();
      stopTick = undefined;
    };
    const step = (_time: number, deltaMs: number) => {
      current = {
        x: damp(current.x, goal.x, smoothing, deltaMs),
        y: damp(current.y, goal.y, smoothing, deltaMs),
      };
      if (tiltSettled(current, goal)) {
        current = goal;
        halt();
      }
      write(current);
    };
    const kick = () => {
      if (visible && !tiltSettled(current, goal)) stopTick ??= onTick(step);
    };
    const aim = (value: TiltValue) => {
      goal = { x: value.x * sign, y: value.y * sign };
      kick();
    };

    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) kick();
      else halt();
    });
    observer.observe(element);

    const cleanups: (() => void)[] = [() => observer.disconnect(), halt];

    if (finePointer) {
      // ── Mouse ──
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || !visible) return;
        const box =
          scope === 'element'
            ? element.getBoundingClientRect()
            : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
        aim(pointerTilt(event.clientX, event.clientY, box));
      };
      const onLeave = () => aim({ x: 0, y: 0 });
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
      });
    } else {
      // ── Giroscopio, con arrastre como respaldo ──
      let baseline: Orientation | undefined;
      let sensor: TiltValue = { x: 0, y: 0 };
      let drag: { x: number; y: number; id: number } | undefined;

      const onOrientation = (event: DeviceOrientationEvent) => {
        if (event.beta === null || event.gamma === null || !visible) return;
        const reading = { beta: event.beta, gamma: event.gamma };
        baseline ??= reading;
        sensor = orientationTilt(reading, baseline, max, window.screen.orientation?.angle ?? 0);
        baseline = adaptBaseline(baseline, reading);
        if (!drag) aim(sensor);
      };
      if (permissionState === 'granted') {
        window.addEventListener('deviceorientation', onOrientation, { passive: true });
        cleanups.push(() => window.removeEventListener('deviceorientation', onOrientation));
      }

      const onDown = (event: PointerEvent) => {
        if (event.pointerType === 'mouse') return;
        drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
      };
      const onMove = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        const box = element.getBoundingClientRect();
        aim(dragTilt(event.clientX - drag.x, event.clientY - drag.y, box));
      };
      const onUp = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        drag = undefined;
        aim(sensor);
      };
      element.dataset.tiltDrag = '';
      element.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      window.addEventListener('pointercancel', onUp, { passive: true });
      cleanups.push(() => {
        delete element.dataset.tiltDrag;
        element.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      });
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      write({ x: 0, y: 0 });
    };
  }, [ref, active, finePointer, permissionState, max, smoothing, scope, invert, onTiltRef]);
}

export interface TiltProps extends TiltOptions {
  as?: 'div' | 'section' | 'figure' | 'span';
  className?: string;
  children?: ReactNode;
}

/** Envoltura que aplica `useTilt` a su propio elemento (`.mk-tilt`). */
export function Tilt({ as = 'div', className, children, ...options }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  useTilt(ref, options);
  const Tag = as as 'div';
  return (
    <Tag ref={ref} className={cx('mk-tilt', className)}>
      {children}
    </Tag>
  );
}
