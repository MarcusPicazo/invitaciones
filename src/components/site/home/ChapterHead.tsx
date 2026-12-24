import type { ReactNode } from 'react';

import { Reveal } from './Reveal';

/**
 * Encabezado de un capítulo de la portada: contador en mono, titular serif con
 * remate en cursiva (que engorda de fino a negrita al entrar; Dropbox) y bajada.
 */
export function ChapterHead({
  id,
  count,
  kicker,
  title,
  lede,
  level: Heading = 'h2',
  className = '',
}: {
  /** `id` del titular, para `aria-labelledby` de la sección. */
  id: string;
  /** "02". */
  count: string;
  kicker: string;
  /** Titular, normalmente `t.rich(…, chapterEm)`. */
  title: ReactNode;
  lede?: ReactNode;
  /** Nivel del titular: `h3` dentro de un capítulo que ya tiene el suyo. */
  level?: 'h2' | 'h3';
  className?: string;
}) {
  return (
    <Reveal as="header" className={`st-cap__head ${className}`} amount={0.6}>
      <p className="st-cap__kicker voz-mono">
        <span aria-hidden="true">{count} — </span>
        {kicker}
      </p>
      <Heading id={id} className="st-cap__titulo voz-serif">
        {title}
      </Heading>
      {lede ? <p className="st-cap__lede">{lede}</p> : null}
    </Reveal>
  );
}

/** Para `t.rich`: el remate en cursiva del titular. */
export const chapterEm = {
  em: (chunks: ReactNode) => <em className="st-cap__remate">{chunks}</em>,
};
