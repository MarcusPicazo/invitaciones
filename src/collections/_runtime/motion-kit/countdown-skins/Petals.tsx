'use client';

import type { CSSProperties } from 'react';

import type { CountdownSceneryProps } from '../Countdown';
import { fallenPetals } from '../countdown.logic';

import './skins.css';

const PETALS = Array.from({ length: 12 }, (_, index) => index);

/**
 * Adorno de la piel `petals`: una flor de doce pétalos que pierde uno cada
 * cinco segundos y vuelve a abrirse al empezar el minuto.
 */
export default function Petals({ parts }: CountdownSceneryProps) {
  const gone = parts ? fallenPetals(parts.seconds) : 0;
  return (
    <svg className="mk-cd-flower" viewBox="-100 -100 200 200" focusable="false">
      {PETALS.map((index) => (
        <g key={index} transform={`rotate(${index * 30})`}>
          <path
            className="mk-cd-flower__petal"
            data-gone={index < gone ? '' : undefined}
            style={{ '--mk-cd-turn': `${index % 2 === 0 ? 38 : -46}deg` } as CSSProperties}
            d="M0-22C16-40 15-74 0-94C-15-74-16-40 0-22Z"
          />
        </g>
      ))}
    </svg>
  );
}
