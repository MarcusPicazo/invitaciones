import { loadGsap } from '../motion';

/**
 * El único reloj de las piezas: `gsap.ticker`.
 *
 * Nadie llama `requestAnimationFrame` por su cuenta fuera de esta carpeta. Un
 * solo reloj evita que canvas, Lenis y ScrollTrigger pinten en cuadros
 * distintos, y se detiene solo cuando la pestaña no se ve.
 *
 * En el nivel `minimo` no hay reloj: quien lo use debe comprobar el nivel antes
 * (los módulos del kit ya lo hacen), porque suscribirse descarga GSAP.
 */

/** `time` en segundos desde que arrancó el reloj; `deltaMs` desde el cuadro anterior. */
export type TickCallback = (time: number, deltaMs: number) => void;

/**
 * Espera al siguiente cuadro antes de correr `run`. Sirve para no pedir GSAP ni
 * Lenis durante la hidratación: el primer render todavía no sabe el nivel real
 * del invitado y lo corrige enseguida.
 */
export function afterPaint(run: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const frame = window.requestAnimationFrame(run);
  return () => window.cancelAnimationFrame(frame);
}

/**
 * Suscribe `callback` al reloj compartido. Carga GSAP si aún no está (después
 * del primer pintado) y devuelve la función que cancela la suscripción.
 */
export function onTick(callback: TickCallback): () => void {
  if (typeof window === 'undefined') return () => {};
  let cancelled = false;
  let remove: (() => void) | undefined;

  const cancelWait = afterPaint(() => {
    void loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const listener = (time: number, deltaMs: number) => callback(time, deltaMs);
      gsap.ticker.add(listener);
      remove = () => gsap.ticker.remove(listener);
    });
  });

  return () => {
    cancelled = true;
    cancelWait();
    remove?.();
  };
}

/**
 * Corre `run` cuando `element` está en pantalla y la pestaña visible, y avisa
 * cuando deja de estarlo. Con esto los lienzos se pausan solos.
 * Devuelve la limpieza.
 */
export function whileVisible(element: Element, onChange: (visible: boolean) => void): () => void {
  let onScreen = typeof IntersectionObserver !== 'function';
  let last: boolean | undefined;

  const emit = () => {
    const visible = onScreen && !document.hidden;
    if (visible === last) return;
    last = visible;
    onChange(visible);
  };

  let observer: IntersectionObserver | undefined;
  if (typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      onScreen = entry.isIntersecting;
      emit();
    });
    observer.observe(element);
  }
  document.addEventListener('visibilitychange', emit);
  emit();

  return () => {
    observer?.disconnect();
    document.removeEventListener('visibilitychange', emit);
  };
}
