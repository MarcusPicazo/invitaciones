'use client';

import { useState, type ReactNode } from 'react';

import { ScrollScene } from './ScrollScene';

/**
 * Cómo funciona · 1 · "Write it once."
 *
 * Un formulario como el del Estudio se teclea solo con el scroll (tecleo tipo
 * feed en vivo; The Spark) y la invitación del teléfono recibe cada letra al
 * instante. Todo es DOM: el avance decide cuántas letras van escritas.
 * Sin fijar (animaciones apagadas, sin JavaScript) se ve ya completo.
 */
export interface HowWriteField {
  id: 'names' | 'date' | 'venue';
  label: string;
  value: string;
}

interface HowWriteProps {
  head: ReactNode;
  headId: string;
  fields: readonly HowWriteField[];
  labels: {
    /** Descripción de la demostración para lectores de pantalla. */
    summary: string;
    form: string;
    invited: string;
    saved: string;
  };
}

/** Tramo del avance en el que se teclea (antes entra la escena; después se deja leer). */
const TYPE_FROM = 0.06;
const TYPE_TO = 0.84;

export function HowWrite({ head, headId, fields, labels }: HowWriteProps) {
  const total = fields.reduce((sum, field) => sum + Array.from(field.value).length, 0);
  const [typed, setTyped] = useState<number | null>(null);

  const onProgress = (progress: number | null) => {
    if (progress === null) return setTyped(null);
    const amount = Math.min(1, Math.max(0, (progress - TYPE_FROM) / (TYPE_TO - TYPE_FROM)));
    setTyped(Math.round(amount * total));
  };

  // Cuánto de cada campo va escrito.
  const lengths = fields.map((field) => Array.from(field.value).length);
  const written = fields.map((field, index) => {
    const chars = Array.from(field.value);
    const before = lengths.slice(0, index).reduce((sum, length) => sum + length, 0);
    const count =
      typed === null ? chars.length : Math.min(chars.length, Math.max(0, typed - before));
    return {
      ...field,
      text: chars.slice(0, count).join(''),
      typing: typed !== null && typed >= before && typed < before + chars.length,
      done: count === chars.length,
    };
  });
  const byId = Object.fromEntries(written.map((field) => [field.id, field]));
  const complete = typed === null || typed >= total;

  return (
    <ScrollScene
      className="st-como st-como--escribe"
      length={1.6}
      onProgress={onProgress}
      labelledBy={headId}
    >
      <div className="st-como__copy">{head}</div>
      <div className="st-como__demo" role="img" aria-label={labels.summary}>
        <div className="st-escribe__form" aria-hidden="true">
          <p className="st-escribe__barra voz-mono">
            <span>{labels.form}</span>
            <span className="st-escribe__guardado" data-on={complete ? '' : undefined}>
              {labels.saved}
            </span>
          </p>
          {written.map((field) => (
            <div
              key={field.id}
              className="st-escribe__campo"
              data-typing={field.typing ? '' : undefined}
              data-done={field.done ? '' : undefined}
            >
              <span className="st-escribe__etiqueta voz-mono">{field.label}</span>
              <span className="st-escribe__valor">
                {field.text}
                <span className="st-escribe__cursor" />
              </span>
            </div>
          ))}
        </div>

        <div className="st-escribe__telefono st-phone" aria-hidden="true">
          <div className="st-phone__screen st-escribe__pieza">
            <span className="st-escribe__velo velo-vivo" />
            <p className="st-escribe__invita voz-mono">{labels.invited}</p>
            <p className="st-escribe__nombres voz-serif">{byId.names?.text}</p>
            <span className="st-escribe__raya" data-on={byId.names?.done ? '' : undefined} />
            <p className="st-escribe__fecha voz-mono">{byId.date?.text}</p>
            <p className="st-escribe__lugar">{byId.venue?.text}</p>
          </div>
        </div>
      </div>
    </ScrollScene>
  );
}
