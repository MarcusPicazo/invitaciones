'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { onTick, whileVisible } from './clock';
import { damp } from './easings';
import { useLevel } from './MotionLevel';
import {
  needsOrientationPermission,
  orientationToTilt,
  pointerToTilt,
  requestOrientationPermission,
  TILT_REST,
  tiltRange,
  type TiltVector,
} from './tilt.logic';

import './motion-kit.css';

interface TiltProps {
  children: ReactNode;
  /** Grados máximos de giro. Por defecto 12. */
  max?: number;
  /** Usa el giroscopio en móvil. Por defecto `true`. */
  gyro?: boolean;
  /**
   * `false` deja quieto al contenedor y solo publica `--mk-tilt-x` y
   * `--mk-tilt-y` (-1..1) para que la colección mueva sus capas.
   */
  rotate?: boolean;
  level?: MotionLevel;
  className?: string;
}

/**
 * Objeto que se inclina hacia el puntero en escritorio y con el giroscopio en
 * móvil. Si el giroscopio no está (o el invitado no dio permiso), en móvil
 * responde al dedo que se arrastra encima.
 *
 * En iOS el permiso se pide con el primer toque sobre el objeto, o antes con
 * `requestOrientationPermission()` dentro del gesto de entrar.
 * En `minimo` no hace nada.
 */
export function Tilt({
  children,
  max = 12,
  gyro = true,
  rotate = true,
  level: levelProp,
  className,
}: TiltProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLDivElement>(null);
  const range = tiltRange(level, max);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || range === 0) return;

    let target: TiltVector = TILT_REST;
    let current: TiltVector = TILT_REST;
    let base: { beta: number; gamma: number } | undefined;
    let listening = false;
    let stopClock: (() => void) | undefined;

    const render = (_time: number, deltaMs: number) => {
      current = {
        x: damp(current.x, target.x, 6, deltaMs),
        y: damp(current.y, target.y, 6, deltaMs),
      };
      root.style.setProperty('--mk-tilt-x', current.x.toFixed(4));
      root.style.setProperty('--mk-tilt-y', current.y.toFixed(4));
    };

    const onPointer = (event: PointerEvent) => {
      target = pointerToTilt(event.clientX, event.clientY, root.getBoundingClientRect());
    };
    const onLeave = () => {
      target = TILT_REST;
    };
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;
      base ??= { beta: event.beta, gamma: event.gamma };
      target = orientationToTilt(event.beta, event.gamma, base);
    };
    const listenOrientation = () => {
      if (listening || !gyro || typeof DeviceOrientationEvent === 'undefined') return;
      listening = true;
      window.addEventListener('deviceorientation', onOrientation);
    };
    // iOS: el permiso solo se puede pedir dentro de un toque.
    const onTap = () => {
      if (!gyro || listening) return;
      void requestOrientationPermission().then((granted) => {
        if (granted) listenOrientation();
      });
    };

    if (!needsOrientationPermission()) listenOrientation();
    root.addEventListener('pointermove', onPointer, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointercancel', onLeave);
    root.addEventListener('click', onTap);
    const stopWatching = whileVisible(root, (visible) => {
      stopClock?.();
      stopClock = visible ? onTick(render) : undefined;
    });

    return () => {
      stopWatching();
      stopClock?.();
      root.removeEventListener('pointermove', onPointer);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointercancel', onLeave);
      root.removeEventListener('click', onTap);
      window.removeEventListener('deviceorientation', onOrientation);
      root.style.removeProperty('--mk-tilt-x');
      root.style.removeProperty('--mk-tilt-y');
    };
  }, [range, gyro]);

  return (
    <div
      ref={rootRef}
      className={className ? `mk-tilt ${className}` : 'mk-tilt'}
      data-mk-level={level}
      data-rotate={rotate ? '' : undefined}
      style={{ '--mk-tilt-max': `${range}deg` } as CSSProperties}
    >
      {children}
    </div>
  );
}
