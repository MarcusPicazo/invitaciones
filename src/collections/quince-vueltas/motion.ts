import type { MotionTools } from '../_runtime';

/**
 * Movimiento con scroll y puntero de las dos piezas. Corre dentro de
 * `useMotion`: GSAP ya está cargado. Con movimiento reducido nada de esto se
 * ejecuta.
 *
 * Preparar cada animación obliga al navegador a leer y recalcular estilos, y
 * son más de cien. Hechas de corrido bloqueaban el hilo principal medio segundo
 * en un celular modesto, justo al cargar. Por eso cada elemento es un "trabajo"
 * y `runMotion` los despacha en tandas cortas, de arriba hacia abajo de la
 * página, dejando respirar al navegador entre una y otra. Las entradas de la
 * portada no dependen de esto: van en CSS.
 */

export interface MotionFlags {
  /** Hay ratón: se activan los efectos que siguen al cursor. */
  fine: boolean;
  /** Modo ligero: sin letras dispersas ni recortes con scroll. */
  lite: boolean;
}

/** Un elemento por preparar. `at` decide el orden: primero lo que está más arriba. */
export interface MotionJob {
  at: Element;
  run: () => void;
}

/** Lo que dura, como mucho, una tanda de trabajos. */
const SLICE_MS = 7;

/**
 * Despacha los trabajos por tandas. Devuelve la limpieza: cancela lo pendiente y
 * deshace todo lo que GSAP creó (lo creado fuera de la llamada de `useMotion`
 * no queda en su contexto, así que aquí se lleva uno propio).
 */
export function runMotion(
  { gsap, root }: MotionTools,
  jobs: MotionJob[],
  cleanups: Array<() => void> = [],
): () => void {
  const queue = jobs
    .slice()
    .sort((a, b) =>
      a.at === b.at
        ? 0
        : a.at.compareDocumentPosition(b.at) & Node.DOCUMENT_POSITION_FOLLOWING
          ? -1
          : 1,
    );
  const context = gsap.context(() => {}, root);
  let next = 0;
  let timer = 0;

  const slice = () => {
    timer = 0;
    const started = performance.now();
    context.add(() => {
      do {
        queue[next++]?.run();
      } while (next < queue.length && performance.now() - started < SLICE_MS);
    });
    if (next < queue.length) timer = window.setTimeout(slice, 0);
  };
  if (queue.length > 0) timer = window.setTimeout(slice, 0);

  return () => {
    if (timer) window.clearTimeout(timer);
    cleanups.forEach((cleanup) => cleanup());
    context.revert();
  };
}

const each = <T extends Element>(root: Element, selector: string, run: (element: T) => void) =>
  root.querySelectorAll<T>(selector).forEach(run);

const around = (range: number) => () => (Math.random() - 0.5) * range;

/**
 * Trabajos que comparten las dos piezas. Los escuchas de puntero que se
 * registran se anotan en `cleanups`.
 */
export function sharedJobs(
  { gsap, root }: MotionTools,
  { fine, lite }: MotionFlags,
  cleanups: Array<() => void>,
): MotionJob[] {
  const jobs: MotionJob[] = [];
  const job = <T extends Element>(selector: string, run: (element: T) => void) =>
    each<T>(root, selector, (element) => jobs.push({ at: element, run: () => run(element) }));
  const listen = <K extends keyof HTMLElementEventMap>(
    element: HTMLElement,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => {
    element.addEventListener(type, handler, { passive: true });
    cleanups.push(() => element.removeEventListener(type, handler));
  };
  // Lo que ya pasó por la pantalla cuando le toca su turno (o al cambiar de
  // idioma) no se vuelve a esconder para revelarlo: se queda como está.
  const seen = (element: Element) =>
    element.getBoundingClientRect().top < window.innerHeight * 0.88;

  const charsIn = (element: HTMLElement) => {
    if (seen(element)) return;
    gsap.from(element.querySelectorAll('[data-char]'), {
      yPercent: 115,
      rotate: 9,
      opacity: 0,
      duration: 1.15,
      ease: 'expo.out',
      stagger: 0.028,
      scrollTrigger: { trigger: element, start: 'top 88%', once: true },
    });
  };

  // Revelados al entrar en pantalla.
  job<HTMLElement>('[data-rv]', (element) => {
    const kind = element.dataset.rv;
    if (kind === 'chars') return charsIn(element);
    if (seen(element)) return;
    const scrollTrigger = { trigger: element, start: 'top 88%', once: true };
    if (kind === 'kids') {
      gsap.from(element.children, {
        y: 46,
        opacity: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger,
      });
    } else {
      gsap.from(element, { y: 54, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger });
    }
  });

  // Texto fantasma de contorno: se desliza más lento que la página.
  job<HTMLElement>('[data-par]', (element) => {
    const depth = Number(element.dataset.par) || 0.2;
    gsap.fromTo(
      element,
      { yPercent: -depth * 50 },
      {
        yPercent: depth * 50,
        ease: 'none',
        scrollTrigger: {
          trigger: element.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );
  });

  // Títulos que se arman y se deshacen con el scroll.
  job<HTMLElement>('[data-scatter]', (element) => {
    if (lite) return charsIn(element);
    const chars = element.querySelectorAll('[data-char]');
    if (chars.length === 0) return;
    gsap
      .timeline({
        scrollTrigger: { trigger: element, start: 'top 98%', end: 'bottom 2%', scrub: 0.6 },
      })
      .fromTo(
        chars,
        { xPercent: around(260), yPercent: around(420), rotate: around(160), opacity: 0 },
        {
          xPercent: 0,
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          ease: 'expo.out',
          duration: 0.36,
          stagger: { each: 0.006, from: 'random' },
        },
        0,
      )
      .to(
        chars,
        {
          xPercent: around(260),
          yPercent: () => -80 - Math.random() * 380,
          rotate: around(160),
          opacity: 0,
          ease: 'expo.in',
          duration: 0.28,
          stagger: { each: 0.005, from: 'random' },
        },
        0.72,
      );
  });

  // Párrafos que se encienden palabra por palabra.
  job<HTMLElement>('[data-words]', (element) => {
    gsap.fromTo(
      element.querySelectorAll('.qv-w'),
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: element, start: 'top 82%', end: 'bottom 55%', scrub: 0.4 },
      },
    );
  });

  if (!lite) {
    // Iris: la sección aparece dentro de un círculo que crece desde abajo. El
    // velo (`.qv-iris-bg`) tapa lo que queda fuera; aquí solo se enciende y se
    // mueve su avance, de 0 a 1, mientras la sección sube.
    job<HTMLElement>('[data-iris]', (section) => {
      const veil = section.querySelector('.qv-iris-bg');
      if (!veil) return;
      gsap.set(veil, { display: 'block' });
      gsap.fromTo(
        veil,
        { '--qv-iris': 0 },
        {
          '--qv-iris': 1,
          ease: 'none',
          // `clamp`: una sección corta al final de la página no llega al 30 % de
          // la pantalla; el iris termina entonces al tocar el fondo del scroll.
          scrollTrigger: {
            trigger: section,
            start: 'top 100%',
            end: 'clamp(top 30%)',
            scrub: true,
          },
        },
      );
    });

    job<HTMLElement>('[data-clip]', (element) => {
      if (seen(element)) return;
      const iris = element.dataset.clip === 'iris';
      gsap.fromTo(
        element,
        { clipPath: iris ? 'circle(0% at 50% 50%)' : 'inset(100% 0% 0% 0%)' },
        {
          clipPath: iris ? 'circle(75% at 50% 50%)' : 'inset(0% 0% 0% 0%)',
          duration: 1.5,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: element, start: 'top 86%', once: true },
        },
      );
    });
  }

  if (!fine) return jobs;

  // Letras que huyen del puntero.
  job<HTMLElement>('[data-repel]', (element) => {
    const chars = () => Array.from(element.querySelectorAll<HTMLElement>('[data-char]'));
    listen(element, 'pointermove', (event) => {
      for (const char of chars()) {
        const box = char.getBoundingClientRect();
        const dx = box.left + box.width / 2 - event.clientX;
        const dy = box.top + box.height / 2 - event.clientY;
        const distance = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - distance / Math.max(120, box.height * 1.1));
        gsap.to(char, {
          x: (dx / distance) * force * 46,
          y: (dy / distance) * force * 60,
          rotate: (dx / distance) * force * 16,
          duration: 0.5,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    });
    listen(element, 'pointerleave', () => {
      gsap.to(chars(), {
        x: 0,
        y: 0,
        rotate: 0,
        duration: 1.1,
        ease: 'elastic.out(1,0.45)',
        overwrite: 'auto',
      });
    });
  });

  // Tarjetas que se inclinan hacia el puntero.
  job<HTMLElement>('[data-tilt]', (element) => {
    listen(element, 'pointermove', (event) => {
      const box = element.getBoundingClientRect();
      gsap.to(element, {
        rotateY: ((event.clientX - box.left) / box.width - 0.5) * 16,
        rotateX: -((event.clientY - box.top) / box.height - 0.5) * 16,
        transformPerspective: 800,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });
    listen(element, 'pointerleave', () => {
      gsap.to(element, {
        rotateX: 0,
        rotateY: 0,
        duration: 1,
        ease: 'elastic.out(1,0.5)',
        overwrite: 'auto',
      });
    });
  });

  // Botones magnéticos.
  job<HTMLElement>('.qv-btn', (element) => {
    listen(element, 'pointermove', (event) => {
      const box = element.getBoundingClientRect();
      gsap.to(element, {
        x: (event.clientX - box.left - box.width / 2) * 0.28,
        y: (event.clientY - box.top - box.height / 2) * 0.38,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });
    listen(element, 'pointerleave', () => {
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.9,
        ease: 'elastic.out(1,0.4)',
        overwrite: 'auto',
      });
    });
  });

  return jobs;
}

/**
 * Trabajos propios de la página del evento: la corte de honor en scroll
 * horizontal fijo, el avance del itinerario y la portada que se aleja.
 */
export function siteJobs({ gsap, root }: MotionTools): MotionJob[] {
  const jobs: MotionJob[] = [];

  // La corte de honor: la sección se fija (CSS) y los nombres pasan de lado.
  // Se marca aquí mismo, antes de crear nada, porque cambia el alto de la página.
  const court = root.querySelector<HTMLElement>('.qv-hz');
  const track = court?.querySelector<HTMLElement>('.qv-hz-t');
  // Con pocos nombres la fila cabe en la pantalla: se queda como lista normal.
  const pinned = Boolean(court && track && track.children.length >= 5);
  // La marca no se quita al limpiar: así la página no cambia de alto (ni salta
  // el scroll) entre una preparación y la siguiente, por ejemplo al cambiar de idioma.
  if (court) court.toggleAttribute('data-pin', pinned);
  if (court && track && pinned) {
    jobs.push({
      at: court,
      run: () => {
        const scrollTrigger = { trigger: court, start: 'top top', end: 'bottom bottom' };
        gsap.to(track, {
          x: () => Math.min(0, window.innerWidth - track.scrollWidth),
          ease: 'none',
          scrollTrigger: { ...scrollTrigger, scrub: 0.6, invalidateOnRefresh: true },
        });
        gsap.to(court.querySelector('.qv-hz-bar i'), {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { ...scrollTrigger, scrub: true },
        });
      },
    });
  }

  each<HTMLElement>(root, '.qv-tl', (timeline) => {
    jobs.push({
      at: timeline,
      run: () => {
        gsap.fromTo(
          timeline.querySelector('.qv-tl-p'),
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: timeline, start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
          },
        );
      },
    });
  });

  const hero = root.querySelector<HTMLElement>('.qv-ev-hero');
  if (hero) {
    jobs.push({
      at: hero,
      run: () => {
        const scrollTrigger = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(hero.querySelector('.qv-ev-xv span'), {
          scale: 2.2,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger,
        });
        gsap.to(hero.querySelector('.qv-ev-bot'), { yPercent: -40, ease: 'none', scrollTrigger });
      },
    });
  }

  return jobs;
}
