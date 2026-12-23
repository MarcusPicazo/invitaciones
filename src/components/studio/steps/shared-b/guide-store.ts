import type { GuideAnswers } from '@/lib/studio/recommend';

/**
 * Respuestas de "Guíame", recordadas mientras dure la pestaña (`sessionStorage`)
 * por si la persona regresa al paso. Se leen con `useSyncExternalStore`: el
 * primer render es igual al del servidor (sin respuestas).
 */
const KEY = 'studio.guide.answers';

const listeners = new Set<() => void>();
/** Respaldo en memoria por si el navegador no deja usar `sessionStorage`. */
let memory: string | null = null;

export function subscribeGuideAnswers(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/** Texto JSON guardado, o `null`. El texto es estable: sirve como instantánea. */
export function readGuideAnswers(): string | null {
  try {
    return window.sessionStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

export const readGuideAnswersOnServer = (): string | null => null;

export function writeGuideAnswers(answers: GuideAnswers): void {
  const empty = Object.keys(answers).length === 0;
  memory = empty ? null : JSON.stringify(answers);
  try {
    if (memory === null) window.sessionStorage.removeItem(KEY);
    else window.sessionStorage.setItem(KEY, memory);
  } catch {
    // Sin almacenamiento: las respuestas viven en memoria hasta cerrar la pestaña.
  }
  listeners.forEach((listener) => listener());
}
