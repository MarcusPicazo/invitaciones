import type { EventData, LocalizedText } from '@/collections/_contract/schema';
import { locales, type Locale } from '@/i18n/locales';

/**
 * Textos del anfitrión con versión por idioma (`LocalizedText`), encontrados
 * recorriendo los datos del evento. De aquí sale la lista de traducciones del
 * paso "Idiomas" y el aviso de "faltan traducciones" de "Revisar". Puro.
 */

export type DataPath = readonly (string | number)[];

/** Grupos en los que se ordenan los textos, en el orden en que se muestran. */
export const LOCALIZED_GROUPS = [
  'basics',
  'invitation',
  'site',
  'venues',
  'story',
  'schedule',
  'dressCode',
  'lodging',
  'gifts',
  'notes',
  'music',
  'closing',
  'people',
] as const;

export type LocalizedGroup = (typeof LOCALIZED_GROUPS)[number];

/** Nombres de campo que puede llevar un texto. La interfaz los traduce. */
export const LOCALIZED_FIELDS = [
  'title',
  'place',
  'tagline',
  'message',
  'intro',
  'heading',
  'note',
  'text',
  'detail',
  'code',
  'suggestions',
  'name',
  'signature',
  'role',
] as const;

export type LocalizedField = (typeof LOCALIZED_FIELDS)[number];

export interface LocalizedEntry {
  /** Camino dentro de `EventData`: `['sections', 'story', 'milestones', 0, 'title']`. */
  path: DataPath;
  /** Clave estable para listas y `data-testid`: `sections.story.milestones.0.title`. */
  key: string;
  group: LocalizedGroup;
  field: LocalizedField;
  /** Posición (desde 0) cuando el texto pertenece a un elemento de una lista. */
  index?: number;
  value: LocalizedText;
}

const PEOPLE_KEYS = ['parents', 'godparents', 'damas', 'chambelanes'] as const;

/** Raíces que se recorren, con su grupo. Lo demás (apariencia, fotos) no lleva texto traducible. */
const ROOTS: readonly { path: DataPath; group: LocalizedGroup }[] = [
  { path: ['title'], group: 'basics' },
  { path: ['place'], group: 'basics' },
  { path: ['invitation'], group: 'invitation' },
  { path: ['site'], group: 'site' },
  { path: ['venues'], group: 'venues' },
  { path: ['sections', 'venues'], group: 'venues' },
  { path: ['sections', 'story'], group: 'story' },
  { path: ['sections', 'schedule'], group: 'schedule' },
  { path: ['sections', 'dressCode'], group: 'dressCode' },
  { path: ['sections', 'lodging'], group: 'lodging' },
  { path: ['sections', 'gifts'], group: 'gifts' },
  { path: ['sections', 'notes'], group: 'notes' },
  { path: ['sections', 'music'], group: 'music' },
  { path: ['sections', 'closing'], group: 'closing' },
  ...PEOPLE_KEYS.map((key) => ({ path: [key], group: 'people' as const })),
];

/** Claves que no se recorren: las fotos llevan su propio texto alternativo, que no se traduce aquí. */
const SKIPPED_KEYS = new Set(['photo', 'photos', 'cover']);

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * `true` si el valor es un texto por idioma con contenido: un objeto no vacío
 * cuyas claves son idiomas de la plataforma y cuyos valores son cadenas.
 */
export function isLocalizedText(value: unknown): value is LocalizedText {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value);
  return (
    keys.length > 0 &&
    keys.every(
      (key) => (locales as readonly string[]).includes(key) && typeof value[key] === 'string',
    )
  );
}

export function getIn(root: unknown, path: DataPath): unknown {
  let node = root;
  for (const key of path) {
    if (Array.isArray(node) && typeof key === 'number') node = node[key];
    else if (isPlainObject(node) && typeof key === 'string') node = node[key];
    else return undefined;
  }
  return node;
}

/**
 * Copia de `root` con `value` en `path`. No modifica el original. Con
 * `undefined` en un objeto, la clave se quita.
 */
export function setIn<T>(root: T, path: DataPath, value: unknown): T {
  const [head, ...rest] = path;
  if (head === undefined) return value as T;
  if (Array.isArray(root)) {
    const copy = [...root] as unknown[];
    if (typeof head === 'number') copy[head] = setIn(copy[head], rest, value);
    return copy as T;
  }
  const source: Record<string, unknown> = isPlainObject(root) ? root : {};
  const copy: Record<string, unknown> = { ...source };
  const next = setIn(source[String(head)], rest, value);
  if (next === undefined) delete copy[String(head)];
  else copy[String(head)] = next;
  return copy as T;
}

function fieldOf(path: DataPath): LocalizedField | undefined {
  for (let index = path.length - 1; index >= 0; index -= 1) {
    const key = path[index];
    if (typeof key === 'string') {
      return (LOCALIZED_FIELDS as readonly string[]).includes(key)
        ? (key as LocalizedField)
        : undefined;
    }
  }
  return undefined;
}

function walk(node: unknown, path: DataPath, group: LocalizedGroup, out: LocalizedEntry[]): void {
  if (isLocalizedText(node)) {
    const field = fieldOf(path);
    if (!field) return;
    const index = path.find((key): key is number => typeof key === 'number');
    out.push({ path, key: path.join('.'), group, field, index, value: node });
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item, index) => walk(item, [...path, index], group, out));
    return;
  }
  if (isPlainObject(node)) {
    for (const [key, value] of Object.entries(node)) {
      if (!SKIPPED_KEYS.has(key)) walk(value, [...path, key], group, out);
    }
  }
}

/** Todos los textos por idioma que tienen contenido, en el orden en que se muestran. */
export function collectLocalizedTexts(data: EventData): LocalizedEntry[] {
  const out: LocalizedEntry[] = [];
  for (const root of ROOTS) walk(getIn(data, root.path), root.path, root.group, out);
  return out;
}

/**
 * Texto por idioma con `text` en `locale`. Un texto vacío quita ese idioma; si
 * no queda ninguno devuelve `undefined` (el campo opcional desaparece).
 */
export function withText(
  value: LocalizedText | undefined,
  locale: Locale,
  text: string,
): LocalizedText | undefined {
  const next: LocalizedText = { ...value };
  if (text.trim() === '') delete next[locale];
  else next[locale] = text;
  return Object.keys(next).length > 0 ? next : undefined;
}

/** Cuántos textos tienen versión en el idioma principal y cuántos de esos ya están traducidos. */
export function translationProgress(
  entries: readonly LocalizedEntry[],
  primary: Locale,
  second: Locale,
): { total: number; done: number } {
  const translatable = entries.filter((entry) => entry.value[primary]?.trim());
  return {
    total: translatable.length,
    done: translatable.filter((entry) => entry.value[second]?.trim()).length,
  };
}
