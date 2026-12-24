'use client';

import type { CountdownSceneryProps } from '../Countdown';
import { constellationHands, ringStars } from '../countdown.logic';

import './skins.css';

const RING = ringStars();

/**
 * Adorno de la piel `constellation`: un aro de 60 estrellas (se encienden las
 * que quedan del minuto) y tres estrellas que marcan horas, minutos y segundos,
 * unidas por una línea: la figura cambia con el tiempo.
 */
export default function Constellation({ parts }: CountdownSceneryProps) {
  const hands = parts ? constellationHands(parts) : null;
  const lit = parts ? parts.seconds : 60;
  return (
    <svg className="mk-cd-sky" viewBox="0 0 200 200" focusable="false">
      <g className="mk-cd-sky__ring">
        {RING.map((star, index) => (
          <circle
            key={index}
            cx={star.x}
            cy={star.y}
            r={index % 5 === 0 ? 1.1 : 0.6}
            opacity={index < lit ? 0.95 : 0.22}
          />
        ))}
      </g>
      {hands ? (
        <>
          <polyline
            className="mk-cd-sky__line"
            points={hands.map((star) => `${star.x},${star.y}`).join(' ')}
          />
          {hands.map((star, index) => (
            <path
              key={index}
              className="mk-cd-sky__star"
              transform={`translate(${star.x} ${star.y}) scale(${1.5 - index * 0.25})`}
              d="M0-4 1 -1 4 0 1 1 0 4-1 1-4 0-1-1Z"
            />
          ))}
        </>
      ) : null}
    </svg>
  );
}
