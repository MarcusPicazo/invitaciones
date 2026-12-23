'use client';

import { useEffect, type DependencyList, type RefObject } from 'react';

/**
 * Movimiento con GSAP, cargado después del primer pintado.
 *
 * Reglas de la casa:
 * - Las animaciones de entrada (lo primero que se ve) van en CSS, dentro del
 *   `theme.css` de la colección: arrancan sin esperar a JavaScript.
 * - Lo que depende del scroll o del puntero va aquí, con GSAP y ScrollTrigger.
 *   GSAP no forma parte del JavaScript inicial de la pieza.
 * - Con movimiento reducido no se carga GSAP en absoluto.
 */

type GsapModule = typeof import('gsap');
type ScrollTriggerModule = typeof import('gsap/ScrollTrigger');

export interface MotionTools {
  gsap: GsapModule['gsap'];
  ScrollTrigger: ScrollTriggerModule['ScrollTrigger'];
  /** Elemento raíz de la pieza. Los selectores de GSAP quedan limitados a él. */
  root: HTMLElement;
}

let gsapPromise: Promise<Omit<MotionTools, 'root'>> | undefined;

/** Carga GSAP y ScrollTrigger una sola vez. */
export function loadGsap(): Promise<Omit<MotionTools, 'root'>> {
  gsapPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
    ([core, trigger]) => {
      core.gsap.registerPlugin(trigger.ScrollTrigger);
      return { gsap: core.gsap, ScrollTrigger: trigger.ScrollTrigger };
    },
  );
  return gsapPromise;
}

/**
 * Plugins de GSAP que se pueden pedir por nombre. Todos salen de npm (`gsap/*`),
 * nunca de un CDN, y cada uno viaja en su propio trozo de JavaScript.
 */
const GSAP_PLUGIN_LOADERS = {
  SplitText: () => import('gsap/SplitText').then((module) => module.SplitText),
  MorphSVG: () => import('gsap/MorphSVGPlugin').then((module) => module.MorphSVGPlugin),
  DrawSVG: () => import('gsap/DrawSVGPlugin').then((module) => module.DrawSVGPlugin),
  Draggable: () => import('gsap/Draggable').then((module) => module.Draggable),
  Inertia: () => import('gsap/InertiaPlugin').then((module) => module.InertiaPlugin),
  Observer: () => import('gsap/Observer').then((module) => module.Observer),
  Flip: () => import('gsap/Flip').then((module) => module.Flip),
  ScrambleText: () => import('gsap/ScrambleTextPlugin').then((module) => module.ScrambleTextPlugin),
  MotionPath: () => import('gsap/MotionPathPlugin').then((module) => module.MotionPathPlugin),
  CustomEase: () => import('gsap/CustomEase').then((module) => module.CustomEase),
  ScrollTo: () => import('gsap/ScrollToPlugin').then((module) => module.ScrollToPlugin),
} as const;

export type GsapPluginName = keyof typeof GSAP_PLUGIN_LOADERS;
export type GsapPlugin<Name extends GsapPluginName> = Awaited<
  ReturnType<(typeof GSAP_PLUGIN_LOADERS)[Name]>
>;

const pluginPromises = new Map<GsapPluginName, Promise<unknown>>();

/**
 * Carga un plugin de GSAP una sola vez y lo registra. Igual que `loadGsap`,
 * llámalo solo después del primer pintado y nunca en el nivel `minimo`.
 *
 * ```ts
 * const SplitText = await loadGsapPlugin('SplitText');
 * ```
 */
export function loadGsapPlugin<Name extends GsapPluginName>(name: Name): Promise<GsapPlugin<Name>> {
  let promise = pluginPromises.get(name);
  if (!promise) {
    promise = Promise.all([loadGsap(), GSAP_PLUGIN_LOADERS[name]()]).then(([{ gsap }, plugin]) => {
      gsap.registerPlugin(plugin);
      return plugin;
    });
    pluginPromises.set(name, promise);
  }
  return promise as Promise<GsapPlugin<Name>>;
}

/**
 * Prepara el movimiento de una pieza.
 *
 * `setup` recibe GSAP ya cargado y corre dentro de un `gsap.context()` limitado
 * al elemento raíz: todo lo que cree (tweens, ScrollTriggers) se deshace solo al
 * desmontar o cuando cambian las dependencias (por ejemplo, el idioma). Puede
 * devolver una función de limpieza para lo que no sea de GSAP (escuchas,
 * `requestAnimationFrame`).
 *
 * @param enabled Pasa `!reducedMotion`. Con `false` no se carga nada.
 */
export function useMotion(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  setup: (tools: MotionTools) => void | (() => void),
  deps: DependencyList,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;

    let cancelled = false;
    let context: { revert: () => void } | undefined;
    let cleanup: void | (() => void);

    // Se espera un cuadro antes de pedir GSAP: al hidratar, el primer render aún no
    // sabe si el invitado pidió movimiento reducido (lo corrige enseguida) y sin
    // esta espera GSAP alcanzaba a descargarse para quien no lo va a usar.
    const frame = window.requestAnimationFrame(() => {
      void loadGsap().then(({ gsap, ScrollTrigger }) => {
        if (cancelled) return;
        context = gsap.context(() => {
          cleanup = setup({ gsap, ScrollTrigger, root });
        }, root);
        // Las fuentes y las imágenes pueden mover las posiciones al terminar de cargar.
        void document.fonts?.ready.then(() => {
          if (!cancelled) ScrollTrigger.refresh();
        });
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      if (typeof cleanup === 'function') cleanup();
      context?.revert();
    };
    // `setup` cambia en cada render; las dependencias las decide quien llama.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, enabled, ...deps]);
}
