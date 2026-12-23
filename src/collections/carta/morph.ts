import { loadKitGsap } from '../_runtime/motion-kit/clock';

/**
 * MorphSVG para el lacre. Llega con GSAP, después del primer pintado y solo
 * cuando alguien lo pide; con movimiento reducido no llega nunca (la silueta se
 * queda en su forma final, que es la que trae el HTML).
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
 * Lleva la silueta de `from` a `to`. Devuelve cómo cortarlo (deja la silueta
 * en su forma final).
 */
export function morphWax(
  path: SVGPathElement | null,
  from: string,
  to: string,
  seconds: number,
): () => void {
  if (!path) return () => {};
  let cancelled = false;
  let tween: { kill: () => void } | undefined;
  void loadMorph().then((gsap) => {
    if (cancelled || !path.isConnected) return;
    tween = gsap.fromTo(
      path,
      { morphSVG: from },
      { morphSVG: to, duration: seconds, ease: 'mk.expo', overwrite: true },
    );
  });
  return () => {
    cancelled = true;
    tween?.kill();
    path.setAttribute('d', to);
  };
}
