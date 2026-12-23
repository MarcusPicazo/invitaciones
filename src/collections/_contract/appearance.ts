import type { EventData, MediaItem, Photo, SectionChoice } from './schema';
import type { CollectionManifest } from './types';

/**
 * Cómo se aplican al evento las decisiones de apariencia que dependen del
 * manifiesto de la colección: qué secciones se ven, en qué orden, y a dónde van
 * las fotos de los espacios de medios. Funciones puras, sin dependencias: las
 * usa `PieceHost` en el navegador.
 */

export interface ResolvedSection {
  id: string;
  visible: boolean;
  /** `true` si la colección no permite ocultarla. */
  fixed: boolean;
}

/**
 * Secciones de la página del evento en el orden en que se pintan, con su
 * visibilidad.
 *
 * - Solo salen las secciones que la colección declara en su manifiesto.
 * - Las fijas siempre son visibles.
 * - Si la colección no respeta el orden (`sectionOrder: false`), manda el del
 *   manifiesto. Si lo respeta, manda el de `appearance.sections`; las que el
 *   evento no menciona quedan junto a su vecina de siempre.
 */
export function resolveSections(
  manifest: Pick<CollectionManifest, 'sections' | 'sectionOrder'>,
  choices: readonly SectionChoice[] = [],
): ResolvedSection[] {
  const declared = manifest.sections;
  const chosen = new Map(choices.map((choice) => [choice.id, choice]));

  let order = declared.map((section) => section.id);
  if (manifest.sectionOrder && choices.length > 0) {
    const known = new Set(order);
    const placed = choices.map((choice) => choice.id).filter((id) => known.has(id));
    order.forEach((id, index) => {
      if (placed.includes(id)) return;
      // Va justo después de la sección que la precede en el manifiesto.
      const previous = order[index - 1];
      const at = previous === undefined ? -1 : placed.indexOf(previous);
      placed.splice(at + 1, 0, id);
    });
    order = placed;
  }

  return order.map((id) => {
    const fixed = declared.find((section) => section.id === id)?.fixed ?? false;
    return { id, fixed, visible: fixed || (chosen.get(id)?.visible ?? true) };
  });
}

function toPhoto(item: MediaItem): Photo | undefined {
  if (item.kind !== 'image' || !item.width || !item.height) return undefined;
  return { src: item.src, width: item.width, height: item.height, alt: item.alt };
}

/**
 * Devuelve los datos del evento con la apariencia ya aplicada, para que una
 * colección la obedezca sin saber nada del Estudio:
 *
 * - Cada sección de `EventData.sections` que el evento marcó como no visible
 *   (y que la colección no declara fija) queda con `enabled: false`.
 * - Si la colección tiene un espacio de medios con `fills: 'storyMilestones'`,
 *   sus fotos se reparten entre los momentos de la historia que no tengan una.
 *
 * Si no hay nada que aplicar devuelve el MISMO objeto: un evento que no usa lo
 * nuevo llega a la pieza intacto.
 */
export function applyAppearance(
  data: EventData,
  manifest: Pick<CollectionManifest, 'sections' | 'sectionOrder' | 'mediaSlots'>,
): EventData {
  let sections = data.sections;

  if (data.appearance.sections.length > 0) {
    const switches = sections as unknown as Record<string, { enabled?: boolean } | undefined>;
    for (const section of resolveSections(manifest, data.appearance.sections)) {
      if (section.visible || switches[section.id]?.enabled !== true) continue;
      sections = { ...sections, [section.id]: { ...switches[section.id], enabled: false } };
    }
  }

  const storySlot = manifest.mediaSlots.find((slot) => slot.fills === 'storyMilestones');
  const photos = (storySlot ? (data.appearance.media[storySlot.id] ?? []) : [])
    .map(toPhoto)
    .filter((photo) => photo !== undefined);
  if (photos.length > 0 && sections.story.milestones.some((milestone) => !milestone.photo)) {
    let next = 0;
    const milestones = sections.story.milestones.map((milestone) => {
      const photo = milestone.photo ? undefined : photos[next];
      if (!photo) return milestone;
      next += 1;
      return { ...milestone, photo };
    });
    sections = { ...sections, story: { ...sections.story, milestones } };
  }

  return sections === data.sections ? data : { ...data, sections };
}
