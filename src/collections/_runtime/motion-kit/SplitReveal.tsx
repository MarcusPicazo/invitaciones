'use client';

import { useRef, type ElementType } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { loadGsapPlugin, useMotion } from '../motion';

import { durationFor, GSAP_EASES } from './easings';
import { useLevel } from './MotionLevel';
import {
  scrambleText,
  splitStagger,
  splitTypes,
  splitUnitFor,
  type SplitUnit,
} from './split-reveal.logic';

import './motion-kit.css';

interface SplitRevealProps {
  /** El texto. Se pinta completo en el servidor. */
  text: string;
  /** Etiqueta del contenedor. Por defecto `p`. */
  as?: ElementType;
  /** Cómo se parte: letras, palabras o líneas. */
  by?: SplitUnit;
  /** Cada línea sale de detrás de una máscara (sube desde abajo). */
  mask?: boolean;
  /** En vez de partir, el texto se "descifra" (solo en `cine`). */
  scramble?: boolean;
  /** `true`: se arma una vez. `false` (por defecto): se deshace al salir de pantalla. */
  once?: boolean;
  /**
   * Qué hacer si el texto ya está en pantalla cuando llega GSAP. `skip` (por
   * defecto) lo deja quieto para que no parpadee; `play` lo anima igual.
   */
  whenVisible?: 'skip' | 'play';
  /** Segundos entre una unidad y la siguiente. */
  stagger?: number;
  level?: MotionLevel;
  className?: string;
}

/**
 * Texto que se arma por letras, palabras o líneas al entrar en pantalla.
 *
 * El texto está completo en el HTML y un lector de pantalla lo lee entero. La
 * animación solo empieza cuando GSAP y SplitText ya cargaron; en `minimo` no se
 * carga nada y el texto simplemente está.
 */
export function SplitReveal({
  text,
  as: Tag = 'p',
  by = 'words',
  mask = false,
  scramble = false,
  once = false,
  whenVisible = 'skip',
  stagger,
  level: levelProp,
  className,
}: SplitRevealProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLElement>(null);
  const unit = splitUnitFor(level, by);
  const useScramble = scramble && level === 'cine';

  useMotion(
    rootRef,
    level !== 'minimo',
    ({ gsap, root }) => {
      const target = root.querySelector<HTMLElement>('[data-mk-split]');
      if (!target) return;
      if (whenVisible === 'skip' && root.getBoundingClientRect().top < window.innerHeight * 0.9) {
        return;
      }
      const scrollTrigger = {
        trigger: root,
        start: 'top 88%',
        toggleActions: once ? 'play none none none' : 'play reverse play reverse',
      };

      if (useScramble) {
        const state = { progress: 0 };
        gsap.to(state, {
          progress: 1,
          duration: durationFor(level, 1.4),
          ease: 'none',
          scrollTrigger,
          onUpdate: () => {
            target.textContent = scrambleText(text, state.progress);
          },
        });
        return () => {
          target.textContent = text;
        };
      }

      let cancelled = false;
      let revert: (() => void) | undefined;
      void loadGsapPlugin('SplitText').then((SplitText) => {
        if (cancelled) return;
        let tween: gsap.core.Tween | undefined;
        const split = SplitText.create(target, {
          type: splitTypes(unit, mask),
          mask: mask ? 'lines' : undefined,
          // La versión accesible es el texto oculto de al lado: aquí no hace falta ARIA.
          aria: 'none',
          autoSplit: unit === 'lines' || mask,
          onSplit: (self) => {
            tween?.scrollTrigger?.kill();
            tween?.kill();
            tween = gsap.from(self[unit], {
              yPercent: mask ? 110 : 60,
              opacity: mask ? 1 : 0,
              duration: durationFor(level, 1.1),
              ease: GSAP_EASES.expo,
              stagger: stagger ?? splitStagger(unit),
              scrollTrigger,
            });
            return tween;
          },
        });
        revert = () => {
          tween?.scrollTrigger?.kill();
          tween?.kill();
          split.revert();
        };
      });
      return () => {
        cancelled = true;
        revert?.();
      };
    },
    [text, unit, mask, useScramble, once, whenVisible, stagger, level],
  );

  const classes = className ? `mk-split ${className}` : 'mk-split';
  return (
    <Tag ref={rootRef} className={classes} data-mk-level={level}>
      <span className="mk-sr">{text}</span>
      <span aria-hidden="true" data-mk-split="">
        {text}
      </span>
    </Tag>
  );
}
