'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { useLevel } from './MotionLevel';
import { railPosition, steppedProgress } from './rail.logic';
import { scrollToTarget } from './scroll';

import './motion-kit.css';

export interface RailChapter {
  /** `id` del elemento donde empieza el capítulo. */
  id: string;
  /** Rótulo visible, p. ej. "2019 · Nos conocimos". */
  label: string;
}

interface RailProps {
  chapters: readonly RailChapter[];
  /** `nav`: nombre accesible de la barra, p. ej. "Capítulos de nuestra historia". */
  labels: { nav: string };
  /** Fracción de la pantalla que marca el punto de lectura. Por defecto 0.4. */
  readingLine?: number;
  level?: MotionLevel;
  className?: string;
}

/**
 * Barra de progreso vertical con capítulos para líneas de tiempo largas.
 *
 * Es una lista de enlaces normales a cada capítulo (funciona sin JavaScript).
 * Con JavaScript marca el capítulo en curso y llena la barra: siguiendo al
 * scroll en `cine` y `suave`, a saltos por capítulo en `minimo`.
 */
export function Rail({
  chapters,
  labels,
  readingLine = 0.4,
  level: levelProp,
  className,
}: RailProps) {
  const level = useLevel(levelProp);
  const fillRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const measure = () => {
      const elements = chapters.map((chapter) => document.getElementById(chapter.id));
      const scrollY = window.scrollY;
      const tops = elements.map((element) =>
        element ? element.getBoundingClientRect().top + scrollY : Infinity,
      );
      const last = elements[elements.length - 1];
      const end = last ? last.getBoundingClientRect().bottom + scrollY : 0;
      const position = railPosition(tops, scrollY + window.innerHeight * readingLine, end);
      const progress =
        level === 'minimo' ? steppedProgress(position.active, chapters.length) : position.progress;
      fillRef.current?.style.setProperty('transform', `scaleY(${progress.toFixed(4)})`);
      setActive(position.active);
    };
    // El primer cálculo espera a un evento: así no cambia el estado dentro del efecto.
    const first = window.setTimeout(measure, 0);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [chapters, level, readingLine]);

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    // En `minimo` el salto es el nativo del enlace.
    if (!target || level === 'minimo') return;
    event.preventDefault();
    scrollToTarget(target, { duration: level === 'cine' ? 1.4 : 0.8 });
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <nav
      className={className ? `mk-rail ${className}` : 'mk-rail'}
      aria-label={labels.nav}
      data-mk-level={level}
    >
      <span className="mk-rail-track" aria-hidden="true">
        <span ref={fillRef} className="mk-rail-fill" />
      </span>
      <ol className="mk-rail-list">
        {chapters.map((chapter, index) => (
          <li key={chapter.id} data-state={index <= active ? 'reached' : 'ahead'}>
            <a
              className="mk-rail-link"
              href={`#${chapter.id}`}
              aria-current={index === active ? 'step' : undefined}
              onClick={(event) => go(event, chapter.id)}
            >
              <span className="mk-rail-dot" aria-hidden="true" />
              <span className="mk-rail-label">{chapter.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
