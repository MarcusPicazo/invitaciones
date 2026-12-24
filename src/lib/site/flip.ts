/**
 * FLIP (First, Last, Invert, Play): mueve elementos a su lugar nuevo animando
 * solo `transform`.
 *
 * ```ts
 * const before = measureFlip(list);     // antes de cambiar el DOM
 * setState(next);                       // el cambio
 * // en un useLayoutEffect, ya con el DOM nuevo:
 * playFlip(list, before, { reduced });
 * ```
 *
 * Cada elemento se identifica con `data-flip="<id>"`. Los que ya estaban viajan
 * desde su lugar anterior; los que entran suben un poco. Con `reduced` nada se
 * desplaza: lo nuevo aparece con un fundido de 200 ms.
 */
export type FlipRects = Map<string, DOMRect>;

const SELECTOR = '[data-flip]';

export function measureFlip(container: Element | null): FlipRects {
  const rects: FlipRects = new Map();
  container?.querySelectorAll<HTMLElement>(SELECTOR).forEach((element) => {
    if (element.dataset.flip) rects.set(element.dataset.flip, element.getBoundingClientRect());
  });
  return rects;
}

interface FlipOptions {
  reduced?: boolean;
  duration?: number;
  easing?: string;
}

export function playFlip(
  container: Element | null,
  before: FlipRects,
  { reduced = false, duration = 560, easing = 'cubic-bezier(0.16, 1, 0.3, 1)' }: FlipOptions = {},
): void {
  if (!container) return;
  let entering = 0;
  container.querySelectorAll<HTMLElement>(SELECTOR).forEach((element) => {
    if (typeof element.animate !== 'function') return;
    const first = element.dataset.flip ? before.get(element.dataset.flip) : undefined;
    if (!first) {
      const delay = reduced ? 0 : Math.min(entering, 6) * 45;
      entering += 1;
      element.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [
              { opacity: 0, transform: 'translateY(28px) scale(0.97)' },
              { opacity: 1, transform: 'none' },
            ],
        { duration: reduced ? 200 : duration, delay, easing, fill: 'backwards' },
      );
      return;
    }
    if (reduced) return;
    const last = element.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    element.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
      duration,
      easing,
    });
  });
}
