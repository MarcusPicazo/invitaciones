/**
 * El "contraluz": un círculo que recorta la capa naranja de la portada. Sigue
 * al puntero o al dedo y, en reposo, deriva despacio como un sol.
 *
 * No depende de GSAP: usa su propio `requestAnimationFrame`, se duerme cuando
 * llegó a su destino y se detiene mientras la portada no está en pantalla.
 * Antes de activarse (y con movimiento reducido) el recorte lo pone el CSS.
 */

export interface LensOptions {
  /** Centro en reposo, como fracción del ancho y del alto de la portada. */
  fx: number;
  fy: number;
  /** Cuánto se acerca al puntero (0–1). */
  follow: number;
  /** Amplitud de la deriva en reposo (fracción del tamaño). 0 la apaga. */
  drift: number;
  /** Radio en reposo, en px, según el tamaño de la portada. */
  radius: (width: number, height: number) => number;
}

/** Lo que el scroll le cambia al sol. GSAP anima este objeto. */
export interface LensState {
  /** Caída: fracción del alto que baja el centro. */
  drop: number;
  /** Escala del radio. */
  grow: number;
}

export interface Lens {
  /** Avisa que `state` cambió: vuelve a pintar. */
  wake: () => void;
  destroy: () => void;
}

const FRAME = 1000 / 60;

export function createLens(
  stage: HTMLElement,
  layer: HTMLElement,
  state: LensState,
  options: LensOptions,
): Lens {
  let width = 1;
  let height = 1;
  let x = 0;
  let y = 0;
  let radius = 0;
  let pointerX: number | null = null;
  let pointerY: number | null = null;
  let visible = true;
  let raf = 0;
  let last = 0;

  const measure = () => {
    width = stage.offsetWidth || 1;
    height = stage.offsetHeight || 1;
  };

  const target = (seconds: number, still = false) => {
    const homeX = width * options.fx;
    const homeY = height * options.fy;
    let targetX = homeX;
    let targetY = homeY;
    if (pointerX !== null && pointerY !== null) {
      targetX = homeX + (pointerX - homeX) * options.follow;
      targetY = homeY + (pointerY - homeY) * options.follow;
    } else if (options.drift > 0 && !still) {
      targetX += Math.sin(seconds * 0.55) * width * options.drift;
      targetY += Math.cos(seconds * 0.4) * height * options.drift * 0.6;
    }
    return {
      x: targetX,
      y: targetY + state.drop * height,
      radius: options.radius(width, height) * state.grow,
    };
  };

  const draw = () => {
    layer.style.clipPath = `circle(${Math.max(0, radius).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
  };

  const frame = (now: number) => {
    raf = 0;
    // Mismo ritmo a 60 Hz que a 120 Hz.
    const steps = Math.min(4, (now - last) / FRAME || 1);
    last = now;
    const goal = target(now / 1000);
    const ease = 1 - Math.pow(1 - 0.085, steps);
    const easeRadius = 1 - Math.pow(1 - 0.16, steps);
    x += (goal.x - x) * ease;
    y += (goal.y - y) * ease;
    radius += (goal.radius - radius) * easeRadius;
    draw();

    const settled =
      Math.abs(goal.x - x) < 0.2 &&
      Math.abs(goal.y - y) < 0.2 &&
      Math.abs(goal.radius - radius) < 0.2;
    const drifting = options.drift > 0 && pointerX === null;
    if (visible && (drifting || !settled)) raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const onPoint = (event: PointerEvent) => {
    const box = stage.getBoundingClientRect();
    pointerX = event.clientX - box.left;
    pointerY = event.clientY - box.top;
    wake();
  };
  const onRelease = (event: PointerEvent) => {
    // El ratón sigue sobre la portada después de soltar el botón; el dedo no.
    if (event.type === 'pointerup' && event.pointerType === 'mouse') return;
    pointerX = null;
    pointerY = null;
    wake();
  };
  const onResize = () => {
    measure();
    wake();
  };

  const listen: AddEventListenerOptions = { passive: true };
  stage.addEventListener('pointermove', onPoint, listen);
  stage.addEventListener('pointerdown', onPoint, listen);
  stage.addEventListener('pointerleave', onRelease, listen);
  stage.addEventListener('pointercancel', onRelease, listen);
  stage.addEventListener('pointerup', onRelease, listen);
  window.addEventListener('resize', onResize, listen);

  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) wake();
          else {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        })
      : undefined;
  observer?.observe(stage);

  // Arranca donde el CSS lo dejó: sin salto.
  measure();
  const start = target(0, true);
  x = start.x;
  y = start.y;
  radius = start.radius;
  draw();
  wake();

  return {
    wake,
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      observer?.disconnect();
      stage.removeEventListener('pointermove', onPoint);
      stage.removeEventListener('pointerdown', onPoint);
      stage.removeEventListener('pointerleave', onRelease);
      stage.removeEventListener('pointercancel', onRelease);
      stage.removeEventListener('pointerup', onRelease);
      window.removeEventListener('resize', onResize);
      layer.style.clipPath = '';
    },
  };
}
