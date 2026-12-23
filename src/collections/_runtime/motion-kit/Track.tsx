'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { useFinePointer } from '../environment';
import { useMotion } from '../motion';

import { onTick } from './clock';
import { MOBILE_MAX_WIDTH } from './level';
import { useLevel } from './MotionLevel';
import { inertiaStep, releaseVelocity, trackDistance, type DragSample } from './track.logic';

import './motion-kit.css';

interface TrackProps {
  /** Los elementos de la pista (tarjetas, fotos, pasos del itinerario). */
  children: ReactNode;
  /** `region`: nombre accesible, p. ej. "Corte de honor". */
  labels: { region: string };
  /**
   * En escritorio, fija la sección y el scroll vertical mueve la pista. En
   * móvil siempre es una pista que se arrastra con el dedo.
   */
  pin?: boolean;
  level?: MotionLevel;
  className?: string;
}

/**
 * Pista horizontal para corte de honor, galería o itinerario.
 *
 * La base es un carrusel nativo con `scroll-snap`: en móvil el dedo lo arrastra
 * con la inercia del sistema, y funciona sin JavaScript. Encima se agrega:
 * - `pin` en escritorio (`cine` y `suave`): la sección se fija y el scroll
 *   vertical recorre la pista (GSAP ScrollTrigger).
 * - Arrastre con el ratón e inercia cuando no está fijada.
 * En `minimo` queda solo el carrusel nativo.
 */
export function Track({ children, labels, pin = false, level: levelProp, className }: TrackProps) {
  const level = useLevel(levelProp);
  const fine = useFinePointer();
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const pinned = pin && fine && level !== 'minimo';

  useMotion(
    rootRef,
    pinned,
    ({ gsap, ScrollTrigger, root }) => {
      const strip = root.querySelector<HTMLElement>('.mk-track-strip');
      const viewport = viewportRef.current;
      if (!strip || !viewport || window.innerWidth < MOBILE_MAX_WIDTH) return;
      root.setAttribute('data-mode', 'pin');
      viewport.scrollLeft = 0;
      const distance = () => trackDistance(strip.scrollWidth, viewport.clientWidth);
      gsap.to(strip, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'center center',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: level === 'cine' ? 0.5 : true,
          invalidateOnRefresh: true,
        },
      });
      ScrollTrigger.refresh();
      return () => root.setAttribute('data-mode', 'scroll');
    },
    [level],
  );

  // Arrastre con ratón e inercia (el dedo ya lo trae el navegador).
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !fine || pinned || level === 'minimo') return;

    let samples: DragSample[] = [];
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    let moved = false;
    let stopInertia: (() => void) | undefined;

    const endInertia = () => {
      stopInertia?.();
      stopInertia = undefined;
      viewport.removeAttribute('data-dragging');
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      endInertia();
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScroll = viewport.scrollLeft;
      samples = [{ x: event.clientX, time: event.timeStamp }];
    };
    const onMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        moved = true;
        viewport.setAttribute('data-dragging', '');
        viewport.setPointerCapture(event.pointerId);
      }
      viewport.scrollLeft = startScroll - dx;
      samples.push({ x: event.clientX, time: event.timeStamp });
      if (samples.length > 8) samples.shift();
    };
    const onUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      let velocity = -releaseVelocity(samples, event.timeStamp);
      if (velocity === 0) return endInertia();
      stopInertia = onTick((_time, deltaMs) => {
        const step = inertiaStep(velocity, deltaMs);
        const before = viewport.scrollLeft;
        viewport.scrollLeft = before + step.distance;
        velocity = step.velocity;
        if (velocity === 0 || viewport.scrollLeft === before) endInertia();
      });
    };
    // Un arrastre no debe contar como clic en la tarjeta donde se soltó.
    const onClick = (event: MouseEvent) => {
      if (!moved) return;
      moved = false;
      event.preventDefault();
      event.stopPropagation();
    };

    viewport.addEventListener('pointerdown', onDown);
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerup', onUp);
    viewport.addEventListener('pointercancel', onUp);
    viewport.addEventListener('click', onClick, true);
    return () => {
      endInertia();
      viewport.removeEventListener('pointerdown', onDown);
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerup', onUp);
      viewport.removeEventListener('pointercancel', onUp);
      viewport.removeEventListener('click', onClick, true);
    };
  }, [fine, pinned, level]);

  return (
    <section
      ref={rootRef}
      className={className ? `mk-track ${className}` : 'mk-track'}
      data-mk-level={level}
      data-mode="scroll"
    >
      <div
        ref={viewportRef}
        className="mk-track-viewport"
        role="region"
        aria-label={labels.region}
        tabIndex={0}
      >
        <div className="mk-track-strip">{children}</div>
      </div>
    </section>
  );
}
