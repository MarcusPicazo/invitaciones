'use client';

import { useEffect, useRef } from 'react';

import { Rail, type RailChapter } from '@/collections/_runtime/motion-kit/Rail';

/**
 * Barra de progreso con capítulos de la portada (Aether 1, Kaizen, Madar).
 *
 * - Escritorio: puntos finos a la derecha. Es el `Rail` de la biblioteca de
 *   movimiento: cada punto es un enlace que lleva con suavidad a su capítulo.
 * - Celular: una línea arriba, partida en un tramo por capítulo; cada tramo se
 *   llena mientras su capítulo pasa (adorno: en celular se navega con scroll).
 * - Sobre los capítulos de papel (`[data-tono='papel']`) cambia a tinta.
 *
 * Sigue al scroll con una escucha pasiva, sin GSAP ni reloj.
 */
const READING_LINE = 0.4;

export function ChapterProgress({
  chapters,
  label,
}: {
  chapters: readonly RailChapter[];
  label: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ids = chapters.map((chapter) => chapter.id).join('\n');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fills = Array.from(root.querySelectorAll<HTMLElement>('.st-progreso__lleno'));
    let tops: number[] = [];
    let end = 0;
    let paper: { top: number; bottom: number }[] = [];
    let lastOver = '';

    const update = () => {
      const line = window.scrollY + window.innerHeight * READING_LINE;
      fills.forEach((fill, index) => {
        const start = tops[index] ?? 0;
        const finish = tops[index + 1] ?? end;
        const amount =
          finish > start ? Math.min(1, Math.max(0, (line - start) / (finish - start))) : 0;
        const value = amount.toFixed(3);
        if (fill.dataset.v !== value) {
          fill.dataset.v = value;
          fill.style.transform = `scaleX(${value})`;
        }
      });
      // La línea de arriba se lee contra lo que hay bajo ella; los puntos, a media pantalla.
      const top = window.scrollY + 8;
      const middle = window.scrollY + window.innerHeight * 0.5;
      const over = [top, middle]
        .map((y) => (paper.some((zone) => y >= zone.top && y < zone.bottom) ? 'papel' : 'tinta'))
        .join(' ');
      if (over !== lastOver) {
        lastOver = over;
        const [line1, dots] = over.split(' ');
        root.dataset.linea = line1;
        root.dataset.puntos = dots;
      }
    };

    const measure = () => {
      const scroll = window.scrollY;
      const elements = ids.split('\n').map((id) => document.getElementById(id));
      tops = elements.map((element) =>
        element ? element.getBoundingClientRect().top + scroll : Number.POSITIVE_INFINITY,
      );
      const last = elements.findLast((element) => element !== null);
      end = last ? last.getBoundingClientRect().bottom + scroll : 0;
      paper = Array.from(document.querySelectorAll<HTMLElement>("[data-tono='papel']")).map(
        (element) => {
          const rect = element.getBoundingClientRect();
          return { top: rect.top + scroll, bottom: rect.bottom + scroll };
        },
      );
      update();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
    };
  }, [ids]);

  return (
    <div ref={rootRef} className="st-progreso" data-linea="tinta" data-puntos="tinta">
      <div className="st-progreso__linea" aria-hidden="true">
        {chapters.map((chapter) => (
          <span key={chapter.id} className="st-progreso__tramo">
            <span className="st-progreso__lleno" />
          </span>
        ))}
      </div>
      <Rail chapters={chapters} label={label} className="st-progreso__puntos" />
    </div>
  );
}
