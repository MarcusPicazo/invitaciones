'use client';

import type { CSSProperties } from 'react';

import type { CountdownSceneryProps } from '../Countdown';
import { sandFallen } from '../countdown.logic';

import './skins.css';

/**
 * Adorno de la piel `sand`: un reloj de arena que se vacía cada minuto. La
 * arena de arriba baja y la de abajo sube con `transform`; tres granos caen.
 */
export default function Sand({ parts }: CountdownSceneryProps) {
  const fallen = parts ? sandFallen(parts.seconds) : 0;
  return (
    <svg
      className="mk-cd-sand"
      viewBox="0 0 120 200"
      focusable="false"
      style={{ '--mk-cd-fallen': fallen.toFixed(3) } as CSSProperties}
    >
      <path className="mk-cd-sand__top" d="M22 14H98L64 96H56Z" />
      <path className="mk-cd-sand__bottom" d="M56 104H64L98 186H22Z" />
      <path
        className="mk-cd-sand__glass"
        d="M14 8H106M14 192H106M20 8C20 60 56 78 56 100S20 140 20 192M100 8C100 60 64 78 64 100S100 140 100 192"
      />
      <g className="mk-cd-sand__grains">
        <circle cx="60" cy="100" r="1.4" />
        <circle cx="60" cy="100" r="1.1" />
        <circle cx="60" cy="100" r="1.3" />
      </g>
    </svg>
  );
}
