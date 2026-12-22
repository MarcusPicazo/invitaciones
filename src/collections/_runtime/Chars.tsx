import type { CSSProperties, ReactNode } from 'react';

/** Separa un texto en letras visibles (respeta acentos y emojis compuestos). */
export function splitGraphemes(text: string): string[] {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)).map(
      (part) => part.segment,
    );
  }
  return Array.from(text);
}

interface CharsProps {
  text: string;
  /** Clase de cada letra. */
  charClassName?: string;
  /** Índice desde el que empieza `--i` (para encadenar varios textos). */
  startIndex?: number;
}

const WORD_STYLE: CSSProperties = { display: 'inline-block', whiteSpace: 'nowrap' };

/**
 * Pinta un texto letra por letra para animarlo con CSS.
 *
 * - Cada letra (`[data-char]`) lleva `--i` con su posición, así el retardo se
 *   escribe una vez: `animation-delay: calc(var(--i) * 40ms)`.
 * - Las letras van agrupadas por palabra (`[data-word]`) para que el texto
 *   nunca se corte a media palabra.
 * - Se pintan en el servidor: la animación arranca en el primer pintado.
 * - Los lectores de pantalla leen el texto completo, no letra por letra.
 */
export function Chars({ text, charClassName, startIndex = 0 }: CharsProps): ReactNode {
  const words = text.split(/\s+/).filter(Boolean);
  let index = startIndex;

  return (
    <>
      <span data-chars-text="" style={HIDDEN_STYLE}>
        {text}
      </span>
      <span aria-hidden="true" data-chars="">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 ? ' ' : null}
            <span data-word="" style={WORD_STYLE}>
              {splitGraphemes(word).map((char, charIndex) => (
                <span
                  key={charIndex}
                  className={charClassName}
                  data-char=""
                  style={{ '--i': index++ } as CSSProperties}
                >
                  {char}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/** Oculto a la vista, visible para lectores de pantalla. */
const HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
};
