/**
 * Utilidades para comparar archivos de textos entre idiomas.
 * Las usan las pruebas de paridad de la plataforma y de cada colección.
 */

export type MessageTree = { [key: string]: string | MessageTree };

/** Lista todas las claves de un árbol de textos con notación de puntos. */
export function flattenMessageKeys(tree: MessageTree, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string' ? [path] : flattenMessageKeys(value, path);
  });
}

/** Aplana un árbol de textos a pares `clave → texto`. */
export function flattenMessages(tree: MessageTree, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[path] = value;
    else Object.assign(out, flattenMessages(value, path));
  }
  return out;
}

export interface MessageParityReport {
  /** Claves que existen en el idioma de referencia y faltan en el otro. */
  missing: string[];
  /** Claves que existen en el otro idioma y no en el de referencia. */
  extra: string[];
  /** Claves cuyo texto quedó vacío. */
  empty: string[];
  /** Claves cuyas variables (`{nombre}`) o etiquetas (`<em>`) no coinciden. */
  mismatchedPlaceholders: string[];
}

/** Nombres de variables ICU de primer nivel y etiquetas de un texto. */
export function extractPlaceholders(message: string): string[] {
  const found = new Set<string>();
  let depth = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message[i];
    if (char === '{') {
      if (depth === 0) {
        const match = /^\{\s*([\w-]+)/.exec(message.slice(i));
        if (match?.[1]) found.add(`{${match[1]}}`);
      }
      depth++;
    } else if (char === '}') {
      depth = Math.max(0, depth - 1);
    }
  }
  for (const match of message.matchAll(/<([a-zA-Z][\w-]*)>/g)) {
    if (match[1]) found.add(`<${match[1]}>`);
  }
  return [...found].sort();
}

/** Compara un idioma contra el de referencia. */
export function compareMessages(reference: MessageTree, other: MessageTree): MessageParityReport {
  const ref = flattenMessages(reference);
  const oth = flattenMessages(other);
  const refKeys = Object.keys(ref);
  const othKeys = Object.keys(oth);

  return {
    missing: refKeys.filter((key) => !(key in oth)),
    extra: othKeys.filter((key) => !(key in ref)),
    empty: othKeys.filter((key) => oth[key]?.trim() === ''),
    mismatchedPlaceholders: refKeys.filter((key) => {
      const a = ref[key];
      const b = oth[key];
      if (a === undefined || b === undefined) return false;
      return extractPlaceholders(a).join('|') !== extractPlaceholders(b).join('|');
    }),
  };
}

export function isParityClean(report: MessageParityReport): boolean {
  return (
    report.missing.length === 0 &&
    report.extra.length === 0 &&
    report.empty.length === 0 &&
    report.mismatchedPlaceholders.length === 0
  );
}
