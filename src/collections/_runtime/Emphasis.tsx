import type { ReactNode } from 'react';

/**
 * Convierte `*palabra*` en `<em>palabra</em>`.
 *
 * Sirve para dar énfasis en títulos sin permitir HTML: el texto se pinta como
 * texto (React lo escapa) y solo los asteriscos se vuelven etiquetas.
 */
export function Emphasis({ text }: { text: string }): ReactNode {
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((part, index) => (index % 2 === 1 ? <em key={index}>{part}</em> : part));
}

/** El mismo texto sin los asteriscos, para `aria-label` o metadatos. */
export function stripEmphasis(text: string): string {
  return text.replace(/\*([^*]+)\*/g, '$1');
}
