import type { MotionTools } from '../_runtime';

/**
 * Movimiento con el scroll y el puntero, compartido por las dos piezas de
 * Contraluz. Cada función corre dentro del `gsap.context()` de `useMotion`:
 * lo que crea con GSAP se deshace solo. Las que agregan escuchas devuelven su
 * limpieza.
 */

const random = (min: number, max: number) => min + (max - min) * Math.random();

const all = <T extends HTMLElement = HTMLElement>(root: HTMLElement, selector: string) =>
  Array.from(root.querySelectorAll<T>(selector));

/** Letras que llegan volando, se arman y se van con el scroll. */
export function setupScatter({ gsap, root }: MotionTools, lite: boolean): void {
  const far = Math.min(window.innerWidth * 0.22, 160);
  for (const element of all(root, '[data-scatter]')) {
    const chars = all(element, '.ctz-c');
    if (chars.length === 0) continue;

    // Modo ligero (o títulos larguísimos): el título entra completo.
    if (lite || chars.length > 70) {
      gsap.from(element, {
        y: 56,
        opacity: 0,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: { trigger: element, start: 'top 92%' },
      });
      continue;
    }

    gsap
      .timeline({
        scrollTrigger: { trigger: element, start: 'top 96%', end: 'bottom 4%', scrub: 0.7 },
      })
      .from(chars, {
        x: () => random(-far, far),
        y: () => random(60, 220),
        rotation: () => random(-70, 70),
        scale: () => random(0.4, 1.6),
        opacity: 0,
        duration: 1,
        ease: 'expo.out',
        stagger: { each: 0.018, from: 'random' },
      })
      .to({}, { duration: 1.5 })
      .to(chars, {
        x: () => random(-far, far),
        y: () => random(-240, -70),
        rotation: () => random(-70, 70),
        opacity: 0,
        duration: 1,
        ease: 'expo.in',
        stagger: { each: 0.018, from: 'random' },
      });
  }
}

/** Párrafo que se enciende palabra por palabra. */
export function setupWords({ gsap, root }: MotionTools): void {
  for (const element of all(root, '[data-words]')) {
    const words = all(element, '.ctz-w');
    if (words.length === 0) continue;
    gsap.fromTo(
      words,
      { opacity: 0.12 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: element, start: 'top 82%', end: 'bottom 45%', scrub: 0.5 },
      },
    );
  }
}

/** Entradas al llegar con el scroll: subir, destapar, nacer de un círculo, profundidad. */
export function setupReveals({ gsap, root }: MotionTools, lite: boolean): void {
  for (const element of all(root, '[data-reveal]')) {
    gsap.from(element, {
      y: 56,
      opacity: 0,
      duration: 1.3,
      ease: 'expo.out',
      delay: Number(element.dataset.reveal) || 0,
      scrollTrigger: { trigger: element, start: 'top 92%' },
    });
  }

  for (const element of all(root, '[data-clip]')) {
    gsap.fromTo(
      element,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.5,
        ease: 'expo.inOut',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: element, start: 'top 90%' },
      },
    );
  }

  for (const element of all(root, '[data-iris]')) {
    gsap.fromTo(
      element,
      { clipPath: 'circle(0vmax at 50% 0vmax)' },
      {
        clipPath: 'circle(600vmax at 50% 600vmax)',
        ease: 'power4.in',
        scrollTrigger: { trigger: element, start: 'top 100%', end: 'top 15%', scrub: true },
      },
    );
  }

  if (lite) return;
  for (const element of all(root, '[data-depth]')) {
    const depth = Number(element.dataset.depth) || 0.2;
    gsap.fromTo(
      element,
      { y: () => depth * window.innerHeight * 0.5 },
      {
        y: () => -depth * window.innerHeight * 0.5,
        ease: 'none',
        scrollTrigger: {
          trigger: element.closest('section') ?? element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
      },
    );
  }
}

/**
 * Efectos de ratón (solo con puntero fino): botones magnéticos, tarjetas que
 * se inclinan y el cursor propio. Devuelve la limpieza de sus escuchas.
 */
export function setupPointer({ gsap, root }: MotionTools, cursor: HTMLElement | null): () => void {
  const controller = new AbortController();
  const options: AddEventListenerOptions = { passive: true, signal: controller.signal };

  for (const element of all(root, '[data-magnetic]')) {
    const toX = gsap.quickTo(element, 'x', { duration: 0.6, ease: 'expo.out' });
    const toY = gsap.quickTo(element, 'y', { duration: 0.6, ease: 'expo.out' });
    element.addEventListener(
      'pointermove',
      (event) => {
        const box = element.getBoundingClientRect();
        toX((event.clientX - box.left - box.width / 2) * 0.32);
        toY((event.clientY - box.top - box.height / 2) * 0.32);
      },
      options,
    );
    element.addEventListener(
      'pointerleave',
      () => {
        toX(0);
        toY(0);
      },
      options,
    );
  }

  for (const element of all(root, '[data-tilt]')) {
    gsap.set(element, { transformPerspective: 900 });
    const toRotX = gsap.quickTo(element, 'rotationX', { duration: 0.7, ease: 'expo.out' });
    const toRotY = gsap.quickTo(element, 'rotationY', { duration: 0.7, ease: 'expo.out' });
    element.addEventListener(
      'pointermove',
      (event) => {
        const box = element.getBoundingClientRect();
        toRotY(((event.clientX - box.left) / box.width - 0.5) * 12);
        toRotX(-((event.clientY - box.top) / box.height - 0.5) * 12);
      },
      options,
    );
    element.addEventListener(
      'pointerleave',
      () => {
        toRotX(0);
        toRotY(0);
      },
      options,
    );
  }

  if (cursor) {
    const toX = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'expo.out' });
    const toY = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'expo.out' });
    let seen = false;
    let hot = false;
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        if (!seen) {
          seen = true;
          gsap.set(cursor, { x: event.clientX, y: event.clientY });
          gsap.to(cursor, { opacity: 1, duration: 0.4 });
        }
        toX(event.clientX);
        toY(event.clientY);
        const over = Boolean(
          (event.target as Element | null)?.closest?.('a,button,label,summary,[data-hot]'),
        );
        if (over === hot) return;
        hot = over;
        gsap.to(cursor, { scale: hot ? 1.9 : 1, duration: 0.5, overwrite: 'auto' });
      },
      options,
    );
  }

  return () => controller.abort();
}
