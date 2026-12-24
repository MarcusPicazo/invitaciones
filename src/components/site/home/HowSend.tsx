'use client';

import Image from 'next/image';
import { useState, type CSSProperties, type ReactNode } from 'react';

import type { LivePhonePoster } from '../LivePhone';

import { ScrollScene } from './ScrollScene';

/**
 * Cómo funciona · 3 · "Send one link per guest."
 *
 * Una lista de invitados de muestra (ficticios) cae en cascada: cada nombre
 * llega dentro de un teléfono en miniatura con su invitación a su nombre.
 * Termina en el botón que abre la demo real como uno de esos invitados.
 */
export interface HowSendGuest {
  name: string;
  /** "4 seats". */
  seats: string;
}

interface HowSendProps {
  head: ReactNode;
  headId: string;
  guests: readonly HowSendGuest[];
  poster?: LivePhonePoster;
  cta: { href: string; label: string };
  labels: { list: string; dear: string; sent: string };
}

export function HowSend({ head, headId, guests, poster, cta, labels }: HowSendProps) {
  const [step, setStep] = useState<number | null>(null);
  const marks = guests.map((_, index) => 0.1 + (index * 0.62) / guests.length);
  const landed = step === null ? guests.length : step;

  return (
    <ScrollScene
      className="st-como st-como--envia"
      length={1.5}
      marks={marks}
      onStep={setStep}
      labelledBy={headId}
    >
      <div className="st-como__copy">
        {head}
        <a
          className="st-envia__cta"
          href={cta.href}
          data-on={landed >= guests.length ? '' : undefined}
        >
          {cta.label}
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>
      <div className="st-como__demo st-envia__demo">
        <p className="st-envia__cuenta voz-mono" aria-hidden="true">
          {labels.sent} {String(landed).padStart(2, '0')}/{String(guests.length).padStart(2, '0')}
        </p>
        <ul className="st-envia__lista" aria-label={labels.list}>
          {guests.map((guest, index) => (
            <li
              key={guest.name}
              className="st-envia__mini"
              data-dentro={index < landed ? '' : undefined}
              style={{ '--i': index } as CSSProperties}
            >
              {poster ? (
                <Image
                  src={poster.src}
                  width={poster.width}
                  height={poster.height}
                  alt=""
                  sizes="140px"
                  loading="lazy"
                  className="st-envia__fondo"
                />
              ) : null}
              <span className="st-envia__para voz-mono">{labels.dear}</span>
              <span className="st-envia__nombre voz-serif">{guest.name}</span>
              <span className="st-envia__lugares voz-mono">{guest.seats}</span>
            </li>
          ))}
        </ul>
      </div>
    </ScrollScene>
  );
}
