import { loadKitGsap } from '../_runtime/motion-kit/clock';

/**
 * MorphSVG para el sello del monograma, que en la apertura se vuelve el arco
 * por donde entra la luz. Llega con GSAP, después del primer pintado y solo
 * cuando alguien lo pide (al primer gesto sobre la llegada); con movimiento
 * reducido no llega nunca: el trazo se queda en su forma final, el arco, que es
 * la que trae el HTML.
 */

type Gsap = Awaited<ReturnType<typeof loadKitGsap>>['gsap'];

let ready: Promise<Gsap> | undefined;

export function loadMorph(): Promise<Gsap> {
  ready ??= Promise.all([loadKitGsap(), import('gsap/MorphSVGPlugin')]).then(
    ([{ gsap }, plugin]) => {
      gsap.registerPlugin(plugin.MorphSVGPlugin);
      return gsap;
    },
  );
  return ready;
}

/**
 * Lleva el trazo de `from` a `to` tras una espera. Devuelve cómo cortarlo (deja
 * el trazo en su forma final).
 */
export function morphOutline(
  path: SVGPathElement | null,
  from: string,
  to: string,
  seconds: number,
  delay: number,
): () => void {
  if (!path) return () => {};
  let cancelled = false;
  let tween: { kill: () => void } | undefined;
  void loadMorph().then((gsap) => {
    if (cancelled || !path.isConnected) return;
    tween = gsap.fromTo(
      path,
      { morphSVG: from },
      { morphSVG: to, duration: seconds, delay, ease: 'mk.quint', overwrite: true },
    );
  });
  return () => {
    cancelled = true;
    tween?.kill();
    path.setAttribute('d', to);
  };
}
