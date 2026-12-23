import type { ResolvedSection } from '@/collections/_contract/appearance';
import type { EventData } from '@/collections/_contract/schema';

/**
 * Lógica del paso "Secciones", sin DOM: mover una sección dentro de la lista,
 * convertir la lista a lo que guarda el borrador y saber si una sección tiene
 * algo que mostrar.
 */

/**
 * Mueve la sección `id` al lugar que ocupa `targetId`. Las fijas no se mueven
 * ni ceden su lugar: las demás se reordenan entre sí alrededor de ellas.
 * Devuelve la misma lista si no hay nada que mover.
 */
export function moveSectionTo(
  list: readonly ResolvedSection[],
  id: string,
  targetId: string,
): readonly ResolvedSection[] {
  if (id === targetId) return list;
  const movable = list.filter((section) => !section.fixed);
  const from = movable.findIndex((section) => section.id === id);
  const to = movable.findIndex((section) => section.id === targetId);
  if (from === -1 || to === -1) return list;
  const [moved] = movable.splice(from, 1);
  if (!moved) return list;
  movable.splice(to, 0, moved);
  let next = 0;
  return list.map((section) => (section.fixed ? section : (movable[next++] ?? section)));
}

/** La sección movible que está antes (`-1`) o después (`1`) de `id`, saltando las fijas. */
export function movableNeighbor(
  list: readonly ResolvedSection[],
  id: string,
  delta: -1 | 1,
): ResolvedSection | undefined {
  const movable = list.filter((section) => !section.fixed);
  const at = movable.findIndex((section) => section.id === id);
  return at === -1 ? undefined : movable[at + delta];
}

/** Sube (`-1`) o baja (`1`) una sección un lugar entre las que se pueden mover. */
export function moveSectionBy(
  list: readonly ResolvedSection[],
  id: string,
  delta: -1 | 1,
): readonly ResolvedSection[] {
  const neighbor = movableNeighbor(list, id, delta);
  return neighbor ? moveSectionTo(list, id, neighbor.id) : list;
}

/** Cambia la visibilidad de una sección. Las fijas no cambian. */
export function setSectionVisible(
  list: readonly ResolvedSection[],
  id: string,
  visible: boolean,
): readonly ResolvedSection[] {
  return list.map((section) =>
    section.id === id && !section.fixed ? { ...section, visible } : section,
  );
}

/** Lo que guarda `appearance.sections`: toda la lista, en su orden. */
export function toAppearanceSections(
  list: readonly ResolvedSection[],
): EventData['appearance']['sections'] {
  return list.map(({ id, visible }) => ({ id, visible }));
}

/** Nombre legible de un id que no tiene traducción: `dressCode` → "Dress code". */
export function humanizeSectionId(id: string): string {
  const words = id
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

type SwitchedId = {
  [Key in keyof EventData['sections']]: EventData['sections'][Key] extends { enabled: boolean }
    ? Key
    : never;
}[keyof EventData['sections']];

const SWITCHED: readonly SwitchedId[] = [
  'countdown',
  'story',
  'schedule',
  'dressCode',
  'gifts',
  'lodging',
  'notes',
  'gallery',
  'music',
  'closing',
];

/**
 * `false` si la sección está apagada o vacía en los datos del evento (aunque
 * aquí esté visible, no tendría nada que pintar). `true` si tiene contenido o si
 * no sabemos (ids que no dependen de un interruptor).
 */
export function sectionHasContent(id: string, data: EventData): boolean {
  if (id === 'court') return data.damas.length + data.chambelanes.length > 0;
  if (id === 'venues') return data.venues.length > 0;
  const switched = SWITCHED.find((candidate) => candidate === id);
  return switched ? data.sections[switched].enabled : true;
}
