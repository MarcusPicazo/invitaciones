'use client';

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

import { cx, scrollWindowTo, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  activeChapter,
  fillMissing,
  markOffset,
  railFill,
  railVisible,
  READING_LINE,
  steppedFill,
  type RailMetrics,
} from './rail.logic';

import './Rail.css';

/**
 * `Rail` · barra vertical de progreso con capítulos.
 *
 * Para historias e itinerarios largos. Cada capítulo apunta al `id` de una
 * sección de la página.
 *
 * ```tsx
 * <Rail
 *   label={t('rail.label')}
 *   chapters={[{ id: 'story-2019', label: '2019' }, { id: 'story-2022', label: '2022' }]}
 * />
 * ```
 *
 * - La barra se llena con `transform: scaleY` según el scroll y cada marca es
 *   un enlace de 44 px que lleva a su sección (y le pasa el foco). La marca del
 *   capítulo activo lleva `aria-current="location"`.
 * - Es fija (`position: fixed`) en el borde de la pantalla y solo se ve
 *   mientras sus capítulos pasan por ella. `side="start"` la pone al otro lado.
 * - Funciona en todos los niveles y nunca usa GSAP ni el reloj: sigue al
 *   scroll con una escucha pasiva. En `minimo` el llenado avanza por pasos (una
 *   marca cada vez) y lo único que se anima son fundidos.
 * - `onChange(index)` avisa cuando cambia el capítulo activo.
 */

export interface RailChapter {
  /** `id` de la sección en la página. */
  id: string;
  /** Texto de la marca ("2019", "Ceremonia"). */
  label: string;
}

export interface RailProps {
  chapters: readonly RailChapter[];
  /** Nombre accesible de la barra ("Capítulos"). */
  label: string;
  side?: 'start' | 'end';
  onChange?: (index: number) => void;
  level?: MotionLevel;
  className?: string;
}

export function Rail({
  chapters,
  label,
  side = 'end',
  onChange,
  level: forcedLevel,
  className,
}: RailProps) {
  const level = useLevel(forcedLevel);
  const moves = allows.movement(level);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const onChangeRef = useLatest(onChange);
  // La lista suele llegar recién creada en cada render: el efecto depende de sus ids.
  const ids = chapters.map((chapter) => chapter.id).join('\n');

  useEffect(() => {
    const root = rootRef.current;
    const fill = fillRef.current;
    if (!root || !fill || !ids) return;
    const chapterIds = ids.split('\n');
    let metrics: RailMetrics = { tops: [], end: 0 };
    let current = -2;
    let lastFill = '';

    const update = () => {
      const scroll = window.scrollY;
      const viewport = window.innerHeight;
      const line = scroll + viewport * READING_LINE;
      const next = activeChapter(metrics.tops, line);
      if (next !== current) {
        current = next;
        setActive(next);
        onChangeRef.current?.(next);
      }
      const amount = moves ? railFill(metrics, line) : steppedFill(next, chapterIds.length);
      const value = amount.toFixed(4);
      if (value !== lastFill) {
        lastFill = value;
        fill.style.transform = `scaleY(${value})`;
      }
      if (railVisible(metrics, scroll, viewport)) root.dataset.visible = '';
      else delete root.dataset.visible;
    };

    const measure = () => {
      const scroll = window.scrollY;
      const elements = chapterIds.map((id) => document.getElementById(id));
      const tops = fillMissing(
        elements.map((element) => (element ? element.getBoundingClientRect().top + scroll : null)),
      );
      const last = elements.findLast((element) => element !== null);
      const end = last ? last.getBoundingClientRect().bottom + scroll : (tops.at(-1) ?? 0);
      metrics = { tops, end };
      update();
    };

    // El alto de la página cambia cuando cargan imágenes o se fija una escena.
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
      delete root.dataset.visible;
      fill.style.transform = '';
    };
  }, [ids, moves, onChangeRef]);

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY;
    scrollWindowTo(Math.max(0, top), moves);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  return (
    <nav
      ref={rootRef}
      className={cx('mk-rail', className)}
      aria-label={label}
      data-level={level}
      data-side={side}
    >
      <span className="mk-rail__track" aria-hidden="true">
        <span ref={fillRef} className="mk-rail__fill" />
      </span>
      <ol className="mk-rail__list">
        {chapters.map((chapter, index) => (
          <li
            key={chapter.id}
            className="mk-rail__item"
            style={{ '--mk-rail-at': markOffset(index, chapters.length) } as CSSProperties}
          >
            <a
              className="mk-rail__link"
              href={`#${chapter.id}`}
              aria-current={index === active ? 'location' : undefined}
              data-passed={index < active ? '' : undefined}
              onClick={(event) => go(event, chapter.id)}
            >
              <span className="mk-rail__dot" aria-hidden="true" />
              <span className="mk-rail__label">{chapter.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
