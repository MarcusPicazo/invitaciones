'use client';

import { useRef, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { useFinePointer } from '../environment';
import { useMotion } from '../motion';

import { magneticOffset, magneticStrength } from './magnetic.logic';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

interface MagneticProps {
  /** El botón o enlace que se vuelve magnético. */
  children: ReactNode;
  /** Fracción de la distancia al centro que sigue al puntero. Por defecto 0.3. */
  strength?: number;
  /** Margen en px alrededor del botón donde ya atrae. Por defecto 24. */
  reach?: number;
  level?: MotionLevel;
  className?: string;
}

/**
 * Envuelve un botón para que se acerque al puntero. Solo existe con puntero
 * fino (ratón): en móvil y en `minimo` es un `<span>` sin comportamiento.
 */
export function Magnetic({
  children,
  strength = 0.3,
  reach = 24,
  level: levelProp,
  className,
}: MagneticProps) {
  const level = useLevel(levelProp);
  const fine = useFinePointer();
  const rootRef = useRef<HTMLSpanElement>(null);
  const pull = magneticStrength(level, strength);

  useMotion(
    rootRef,
    fine && pull > 0,
    ({ gsap, root }) => {
      const inner = root.firstElementChild as HTMLElement | null;
      if (!inner) return;
      const moveX = gsap.quickTo(inner, 'x', { duration: 0.5, ease: 'power3.out' });
      const moveY = gsap.quickTo(inner, 'y', { duration: 0.5, ease: 'power3.out' });
      const onMove = (event: PointerEvent) => {
        const offset = magneticOffset(
          { x: event.clientX, y: event.clientY },
          root.getBoundingClientRect(),
          pull,
          reach,
        );
        moveX(offset.x);
        moveY(offset.y);
      };
      const onLeave = () => {
        gsap.to(inner, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.4)', overwrite: true });
      };
      root.addEventListener('pointermove', onMove, { passive: true });
      root.addEventListener('pointerleave', onLeave);
      return () => {
        root.removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerleave', onLeave);
      };
    },
    [pull, reach],
  );

  return (
    <span
      ref={rootRef}
      className={className ? `mk-magnetic ${className}` : 'mk-magnetic'}
      data-mk-level={level}
    >
      <span className="mk-magnetic-inner">{children}</span>
    </span>
  );
}
