'use client';

import { useRef } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { useFinePointer } from '../environment';
import { useMotion } from '../motion';

import { useLevel } from './MotionLevel';

import './motion-kit.css';

interface CursorProps {
  /**
   * Selector de lo que hace crecer al cursor. Por defecto enlaces, botones y
   * cualquier elemento con `data-mk-cursor`.
   */
  targets?: string;
  level?: MotionLevel;
  className?: string;
}

const DEFAULT_TARGETS = 'a, button, [data-mk-cursor]';

/**
 * Cursor propio (un halo que sigue al ratón y crece sobre lo interactivo).
 *
 * Solo se pinta con puntero fino y fuera de `minimo`; el cursor del sistema no
 * se esconde (la colección puede hacerlo con CSS si quiere). El aspecto se
 * viste con `--mk-cursor-size` y `--mk-cursor-color`; sobre un objetivo lleva
 * `data-active` y copia su `data-mk-cursor` en `data-kind`.
 */
export function Cursor({ targets = DEFAULT_TARGETS, level: levelProp, className }: CursorProps) {
  const level = useLevel(levelProp);
  const fine = useFinePointer();
  const rootRef = useRef<HTMLDivElement>(null);
  const enabled = fine && level !== 'minimo';

  useMotion(
    rootRef,
    enabled,
    ({ gsap, root }) => {
      const follow = level === 'cine' ? 0.35 : 0.15;
      const moveX = gsap.quickTo(root, 'x', { duration: follow, ease: 'power3.out' });
      const moveY = gsap.quickTo(root, 'y', { duration: follow, ease: 'power3.out' });
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        root.setAttribute('data-visible', '');
        moveX(event.clientX);
        moveY(event.clientY);
        const target = (event.target as Element | null)?.closest?.(targets);
        if (target) {
          root.setAttribute('data-active', '');
          root.setAttribute('data-kind', target.getAttribute('data-mk-cursor') ?? '');
        } else {
          root.removeAttribute('data-active');
          root.removeAttribute('data-kind');
        }
      };
      const onLeave = () => root.removeAttribute('data-visible');
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      return () => {
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        root.removeAttribute('data-visible');
      };
    },
    [level, targets],
  );

  if (!enabled) return null;
  return (
    <div
      ref={rootRef}
      className={className ? `mk-cursor ${className}` : 'mk-cursor'}
      aria-hidden="true"
      data-mk-level={level}
    />
  );
}
