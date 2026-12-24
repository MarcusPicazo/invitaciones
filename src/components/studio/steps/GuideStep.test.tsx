import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { collectionPaletteIds } from '@/collections/_contract/appearance';
import { collectionSlugs, getCollection } from '@/collections/_contract/registry';
import type { MediaItem } from '@/collections/_contract/schema';

import GuideStep from './GuideStep';
import { writeGuideAnswers } from './shared-b/guide-store';
import { createFakeStudio, FakeStudio, makeEvent } from './shared-b/testing';

vi.mock('@/components/studio/StudioProvider', async () => ({
  useStudio: (await import('./shared-b/testing')).useFakeStudio,
}));

// Las miniaturas reales solo existen al compilar: aquí basta saber que se pintan.
vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span data-testid="thumbnail">{alt}</span>,
}));

const manifests = Object.fromEntries(
  collectionSlugs.map((slug) => [slug, getCollection(slug).manifest]),
);
const wedding = manifests.contraluz!;

const setup = (options: Partial<Parameters<typeof createFakeStudio>[0]> = {}) => {
  const studio = createFakeStudio({ manifest: wedding, manifests, ...options });
  const view = render(<FakeStudio studio={studio} step={GuideStep} />);
  return { studio, ...view };
};

const pick = (value: string) => fireEvent.click(screen.getByTestId(`guide-option-${value}`));
const step = () => screen.getByTestId('guide').dataset.guide;

beforeEach(() => {
  writeGuideAnswers({});
});

describe('GuideStep', () => {
  it('empieza por el tipo de evento y solo ofrece los que tienen colección', () => {
    setup();
    expect(step()).toBe('eventType');
    expect(screen.getByTestId('guide-progress')).toHaveTextContent('Question 1 of 5');
    expect(screen.getByRole('group', { name: 'What are you celebrating?' })).toBeInTheDocument();
    expect(screen.getByTestId('guide-option-wedding')).toHaveTextContent('Wedding');
    expect(screen.getByTestId('guide-option-quince')).toBeInTheDocument();
    expect(screen.getByTestId('guide-option-sweet16')).toBeInTheDocument();
    expect(screen.getByTestId('guide-option-graduation')).toHaveTextContent('Graduation');
    expect(screen.queryByTestId('guide-option-other')).toBeNull();
    expect(screen.getByTestId('guide-back')).toBeDisabled();
  });

  it('una graduación enciende la colección de graduación con su tipo de evento', () => {
    const { studio } = setup();
    pick('graduation');
    expect(studio.setCollection).toHaveBeenCalledWith('promocion');
    expect(studio.manifest().slug).toBe('promocion');
    expect(studio.data().type).toBe('graduation');
    expect(studio.data().appearance.palette).toBe('marino-oro');
  });

  it('cada respuesta enciende la vista previa: cambia de colección y de paleta', () => {
    const { studio } = setup();
    pick('quince');
    expect(studio.setCollection).toHaveBeenCalledWith('quince-vueltas');
    expect(studio.manifest().slug).toBe('quince-vueltas');
    expect(studio.data().type).toBe('quince');
    expect(studio.data().appearance.palette).toBe('fucsia');
    expect(screen.getByTestId('guide-status')).toHaveTextContent(
      'Preview updated: Quince Vueltas, Fuchsia palette.',
    );
    expect(step()).toBe('mood');

    pick('festive');
    pick('night');
    pick('illustration');
    expect(step()).toBe('color');
    expect(screen.getByTestId('guide-progress')).toHaveTextContent('Question 5 of 5');
    pick('purple');
    expect(studio.data().appearance.palette).toBe('ultravioleta');
    expect(screen.getByTestId('guide-status')).toHaveTextContent('Ultraviolet palette');
    expect(step()).toBe('results');
  });

  it('con el color aplica la paleta más cercana de la colección', () => {
    const { studio } = setup();
    pick('wedding');
    expect(studio.setCollection).not.toHaveBeenCalled();
    pick('elegant');
    pick('day');
    pick('illustration');
    pick('green');
    expect(studio.data().appearance.palette).toBe('salvia');
    expect(collectionPaletteIds(wedding)).toContain(studio.data().appearance.palette);
  });

  it('elegir una paleta le quita "Mi color" al borrador', () => {
    const { studio } = setup({
      data: makeEvent({ appearance: { palette: 'salvia', customAccent: '#0057B8' } }),
    });
    pick('wedding');
    expect(studio.data().appearance.customAccent).toBeUndefined();
  });

  it('al final recomienda colecciones con su paleta; tocar una la aplica y pasa a Datos', () => {
    const { studio } = setup();
    for (const value of ['sweet16', 'festive', 'night', 'illustration', 'fuchsia']) pick(value);

    expect(screen.getByRole('heading', { name: 'Our picks for you' })).toBeInTheDocument();
    const card = screen.getByTestId('guide-result-quince-vueltas');
    expect(card).toHaveAttribute('data-palette', 'fucsia');
    expect(card).toHaveAccessibleName('Start with Quince Vueltas');
    expect(within(card).getByText('Best match')).toBeInTheDocument();
    expect(within(card).getByText('Fuchsia palette')).toBeInTheDocument();
    expect(within(card).getByText('Made for your event')).toBeInTheDocument();
    expect(within(card).getByText('Great at night')).toBeInTheDocument();
    expect(within(card).getByText('Pure illustration')).toBeInTheDocument();
    expect(within(card).getByText('Close to your color')).toBeInTheDocument();
    // Solo se ofrecen colecciones de ese tipo de evento (nunca la de bodas) y, con
    // Neón Dulce, ya hay tres: no hace falta avisar que vienen más diseños.
    expect(screen.queryByTestId('guide-result-contraluz')).toBeNull();
    expect(screen.getByTestId('guide-result-neon-dulce')).toBeInTheDocument();
    expect(screen.queryByText('More designs are on the way.')).toBeNull();
    expect(studio.data().type).toBe('sweet16');

    fireEvent.click(card);
    expect(studio.manifest().slug).toBe('quince-vueltas');
    expect(studio.data().appearance.palette).toBe('fucsia');
    expect(studio.setStep).toHaveBeenCalledWith('details');
  });

  it('se puede regresar a una pregunta y cambiar la respuesta', () => {
    const { studio } = setup();
    pick('wedding');
    pick('romantic');
    fireEvent.click(screen.getByTestId('guide-back'));
    expect(step()).toBe('mood');
    expect(screen.getByTestId('guide-option-romantic')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByTestId('guide-back'));
    expect(step()).toBe('eventType');
    pick('quince');
    // Conserva el estilo ya elegido ("romántica"): entre las colecciones de XV
    // años, esa respuesta lleva a Corona de Luz.
    expect(studio.manifest().eventTypes).toContain('quince');
    expect(studio.manifest().slug).toBe('corona-de-luz');
    expect(step()).toBe('mood');
  });

  it('se puede saltar en cualquier momento', () => {
    const { studio } = setup();
    fireEvent.click(screen.getByTestId('guide-skip'));
    expect(studio.setStep).toHaveBeenCalledWith('collection');
    expect(studio.data().appearance.palette).toBeUndefined();
  });

  it('recuerda las respuestas si la persona regresa al paso', () => {
    const first = setup();
    pick('wedding');
    pick('elegant');
    first.unmount();
    expect(JSON.parse(window.sessionStorage.getItem('studio.guide.answers') ?? '{}')).toEqual({
      eventType: 'wedding',
      mood: 'elegant',
    });

    setup();
    expect(step()).toBe('light');
    fireEvent.click(screen.getByTestId('guide-back'));
    expect(screen.getByTestId('guide-option-elegant')).toHaveAttribute('aria-pressed', 'true');
  });

  it('"Responder otra vez" borra las respuestas y vuelve al inicio', () => {
    setup();
    for (const value of ['wedding', 'elegant', 'day', 'photos', 'gold']) pick(value);
    expect(step()).toBe('results');
    fireEvent.click(screen.getByTestId('guide-restart'));
    expect(step()).toBe('eventType');
    expect(window.sessionStorage.getItem('studio.guide.answers')).toBeNull();
    expect(screen.getByTestId('guide-option-wedding')).toHaveAttribute('aria-pressed', 'false');
  });

  it('con los datos de ejemplo intactos pide los de ese tipo de evento', () => {
    const { studio } = setup({ fromSample: true });
    pick('sweet16');
    expect(studio.data().type).toBe('sweet16');
    expect(studio.fillWithSample).toHaveBeenCalledTimes(1);
  });

  it('con datos propios no los reemplaza por los de ejemplo', () => {
    const { studio } = setup({ fromSample: false });
    pick('sweet16');
    expect(studio.fillWithSample).not.toHaveBeenCalled();
  });

  it('mientras responde no cambia de colección si eso se llevaría fotos ya subidas', () => {
    const cover: MediaItem = { kind: 'image', src: 'idb:cover' };
    // Una colección con espacio para fotos, ya con una foto, frente a las de hoy (sin espacios).
    const withPhotos = {
      ...wedding,
      slug: 'con-fotos',
      eventTypes: ['graduation' as const],
      mediaSlots: [
        {
          id: 'cover',
          piece: 'site' as const,
          section: 'hero',
          kind: 'image' as const,
          requirement: 'optional' as const,
          label: { es: 'Portada', en: 'Cover' },
        },
      ],
    };
    const { studio } = setup({
      manifest: withPhotos,
      data: makeEvent({ type: 'graduation', appearance: { media: { cover: [cover] } } }),
    });
    pick('quince');
    expect(studio.setCollection).not.toHaveBeenCalled();
    expect(studio.data().appearance.media.cover).toEqual([cover]);
    // La paleta sí se ajusta dentro de la colección actual.
    expect(collectionPaletteIds(withPhotos)).toContain(studio.data().appearance.palette);

    for (const value of ['festive', 'night', 'illustration', 'fuchsia']) pick(value);
    const card = screen.getByTestId('guide-result-quince-vueltas');
    expect(card).toHaveTextContent('Some photos you added have no place in this design.');
  });

  it('en español pregunta en español', () => {
    const studio = createFakeStudio({ manifest: wedding, manifests });
    render(<FakeStudio studio={studio} step={GuideStep} locale="es" />);
    expect(screen.getByRole('group', { name: '¿Qué vas a celebrar?' })).toBeInTheDocument();
    expect(screen.getByTestId('guide-option-quince')).toHaveTextContent('XV años');
    expect(screen.getByTestId('guide-skip')).toHaveTextContent('Saltar las preguntas');
  });
});
