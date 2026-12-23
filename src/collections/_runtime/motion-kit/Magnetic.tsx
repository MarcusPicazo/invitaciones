'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

import { useFinePointer } from '../environment';

import { onTick } from './clock';
import { cx, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import { damp, magneticPull, springSettled, springStep, type Spring } from './magnetic.logic';

import './Magnetic.css';

/**
 * `Magnetic` y `Cursor` · efectos de puntero, solo en escritorio.
 *
 * ```tsx
 * <Magnetic strength={0.4}><button className="cta">{t('rsvp.confirm')}</button></Magnetic>
 * <Cursor />
 * <a data-cursor data-cursor-label={t('gallery.view')} href="…">…</a>
 * ```
 *
 * - `Magnetic` atrae a su hijo (un solo elemento) hacia el puntero mientras
 *   este pasa por encima, y lo suelta con un resorte. Lo mueve con la propiedad
 *   CSS `translate`, sin tocar su `transform`. Su envoltura no tiene caja
 *   (`display: contents`), así que no cambia la maquetación.
 * - `Cursor` pinta un anillo que sigue al puntero con suavizado y crece sobre
 *   cualquier elemento con `data-cursor`; si ese elemento lleva
 *   `data-cursor-label`, muestra ese texto dentro. `within` lo limita a una zona.
 * - Los dos existen solo con puntero fino y nivel `cine`. En cualquier otro
 *   caso `Cursor` no pinta nada y `Magnetic` no escucha nada. Piden cuadros al
 *   reloj solo mientras algo se mueve.
 */

export interface MagneticProps {
  /** Fracción (0–1) de la distancia al puntero que recorre el hijo. */
  strength?: number;
  /** Desplazamiento máximo, en px. */
  max?: number;
  level?: MotionLevel;
  className?: string;
  /** Un solo elemento: el que se mueve. */
  children: ReactNode;
}

export function Magnetic({
  strength = 0.35,
  max = 28,
  level: forcedLevel,
  className,
  children,
}: MagneticProps) {
  const level = useLevel(forcedLevel);
  const finePointer = useFinePointer();
  const active = finePointer && allows.pointerFx(level);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const target = wrapRef.current?.firstElementChild;
    if (!active || !(target instanceof HTMLElement)) return;

    let springX: Spring = { position: 0, velocity: 0 };
    let springY: Spring = { position: 0, velocity: 0 };
    let goal = { x: 0, y: 0 };
    let stopTick: (() => void) | undefined;

    const step = (_time: number, deltaMs: number) => {
      springX = springStep(springX, goal.x, deltaMs);
      springY = springStep(springY, goal.y, deltaMs);
      if (springSettled(springX, goal.x) && springSettled(springY, goal.y)) {
        // Ya no se nota el movimiento: queda exacto en su destino y suelta el reloj.
        springX = { position: goal.x, velocity: 0 };
        springY = { position: goal.y, velocity: 0 };
        stopTick?.();
        stopTick = undefined;
      }
      const resting = springX.position === 0 && springY.position === 0;
      target.style.translate = resting
        ? ''
        : `${springX.position.toFixed(2)}px ${springY.position.toFixed(2)}px`;
    };
    const kick = () => {
      stopTick ??= onTick(step);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = target.getBoundingClientRect();
      // La caja en reposo: se descuenta lo que el propio imán ya la movió.
      const box = {
        left: rect.left - springX.position,
        top: rect.top - springY.position,
        width: rect.width,
        height: rect.height,
      };
      goal = magneticPull({ x: event.clientX, y: event.clientY }, box, strength, max);
      kick();
    };
    const onLeave = () => {
      goal = { x: 0, y: 0 };
      kick();
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerleave', onLeave);
    target.addEventListener('pointercancel', onLeave);
    return () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerleave', onLeave);
      target.removeEventListener('pointercancel', onLeave);
      stopTick?.();
      target.style.translate = '';
    };
  }, [active, strength, max]);

  return (
    <span
      ref={wrapRef}
      className={cx('mk-magnetic', className)}
      data-active={active ? '' : undefined}
    >
      {children}
    </span>
  );
}

export interface CursorProps {
  /** Zona en la que el cursor existe. Por defecto, toda la ventana. */
  within?: RefObject<HTMLElement | null>;
  /** Suavizado del seguimiento (0–1): más alto, más pegado al puntero. */
  smoothing?: number;
  level?: MotionLevel;
  className?: string;
}

export function Cursor({ within, smoothing = 0.22, level: forcedLevel, className }: CursorProps) {
  const level = useLevel(forcedLevel);
  const finePointer = useFinePointer();
  const active = finePointer && allows.pointerFx(level);
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const label = labelRef.current;
    if (!active || !root || !label) return;

    const current = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let placed = false;
    let stopTick: (() => void) | undefined;

    const paint = () => {
      root.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0)`;
    };
    const step = (_time: number, deltaMs: number) => {
      current.x = damp(current.x, goal.x, smoothing, deltaMs);
      current.y = damp(current.y, goal.y, smoothing, deltaMs);
      if (Math.abs(goal.x - current.x) < 0.1 && Math.abs(goal.y - current.y) < 0.1) {
        current.x = goal.x;
        current.y = goal.y;
        stopTick?.();
        stopTick = undefined;
      }
      paint();
    };
    const hide = () => {
      delete root.dataset.visible;
      delete root.dataset.active;
    };
    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const zone = within?.current;
      if (event.pointerType !== 'mouse' || (zone && !(target && zone.contains(target)))) {
        hide();
        return;
      }
      goal.x = event.clientX;
      goal.y = event.clientY;
      if (!placed || !('visible' in root.dataset)) {
        // Primera vez (o al volver a la zona): aparece en el sitio, sin venir volando.
        placed = true;
        current.x = goal.x;
        current.y = goal.y;
        paint();
      }
      root.dataset.visible = '';
      const hot = target?.closest<HTMLElement>('[data-cursor]');
      if (hot) root.dataset.active = '';
      else delete root.dataset.active;
      const text = hot?.dataset.cursorLabel ?? '';
      if (label.textContent !== text) label.textContent = text;
      if (text) root.dataset.labelled = '';
      else delete root.dataset.labelled;
      stopTick ??= onTick(step);
    };
    const onDown = () => {
      root.dataset.pressed = '';
    };
    const onUp = () => {
      delete root.dataset.pressed;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('blur', hide);
    document.documentElement.addEventListener('pointerleave', hide);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
      stopTick?.();
    };
  }, [active, smoothing, within]);

  if (!active) return null;

  return (
    <div ref={rootRef} className={cx('mk-cursor', className)} aria-hidden="true" data-level={level}>
      <span className="mk-cursor__ring" />
      <span ref={labelRef} className="mk-cursor__label" />
    </div>
  );
}
