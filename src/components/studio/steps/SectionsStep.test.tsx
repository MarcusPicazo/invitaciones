import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { resolveSections } from '@/collections/_contract/appearance';

import SectionsStep from './SectionsStep';
import { createFakeStudio, FakeStudio, makeEvent, makeManifest } from './shared-b/testing';

vi.mock('@/components/studio/StudioProvider', async () => ({
  useStudio: (await import('./shared-b/testing')).useFakeStudio,
}));

const setup = (...args: Parameters<typeof createFakeStudio>) => {
  const studio = createFakeStudio(...args);
  render(<FakeStudio studio={studio} step={SectionsStep} />);
  return studio;
};

const order = () =>
  within(screen.getByTestId('sections-list'))
    .getAllByRole('listitem')
    .map((row) => row.getAttribute('data-testid')?.replace('section-row-', ''));

const saved = (studio: ReturnType<typeof createFakeStudio>) =>
  resolveSections(studio.manifest(), studio.data().appearance).map(
    (section) => `${section.id}${section.visible ? '' : ':hidden'}`,
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SectionsStep', () => {
  it('lista las secciones con su nombre traducido; las fijas van bloqueadas', () => {
    setup({ manifest: makeManifest() });
    expect(order()).toEqual(['hero', 'story', 'schedule', 'venues', 'lodging', 'closing']);

    const hero = screen.getByTestId('section-row-hero');
    expect(hero).toHaveTextContent('Cover');
    expect(hero).toHaveTextContent('This part holds the design together');
    expect(within(hero).queryByRole('switch')).toBeNull();
    expect(screen.queryByTestId('section-up-hero')).toBeNull();

    const lodging = screen.getByRole('switch', { name: 'Show Where to stay' });
    expect(lodging).toHaveAttribute('aria-checked', 'true');
  });

  it('apagar una sección la guarda en `appearance.sections`', () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(screen.getByTestId('section-toggle-lodging'));
    expect(studio.data().appearance.sections).toContainEqual({ id: 'lodging', visible: false });
    expect(screen.getByTestId('section-toggle-lodging')).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByTestId('section-row-lodging')).toHaveAttribute('data-visible', 'false');
    expect(screen.getByTestId('section-row-lodging')).toHaveTextContent('Hidden');
    // Las fijas se guardan visibles.
    expect(studio.data().appearance.sections).toContainEqual({ id: 'hero', visible: true });

    fireEvent.click(screen.getByTestId('section-toggle-lodging'));
    expect(saved(studio)).not.toContain('lodging:hidden');
  });

  it('con orden fijo lo explica y no ofrece mover', () => {
    const studio = setup({ manifest: makeManifest({ sectionsReorderable: false }) });
    expect(screen.getByTestId('sections-order-fixed')).toHaveTextContent(
      'This design has a set order',
    );
    expect(screen.queryByTestId('section-up-story')).toBeNull();
    expect(screen.queryByTestId('section-grip-story')).toBeNull();
    // Ocultar sí se puede.
    fireEvent.click(screen.getByTestId('section-toggle-story'));
    expect(saved(studio)).toContain('story:hidden');
  });

  it('los botones suben y bajan una sección, saltando las fijas', () => {
    const studio = setup({ manifest: makeManifest() });
    expect(screen.getByTestId('sections-reorder-hint')).toBeInTheDocument();
    expect(screen.getByTestId('section-up-story')).toBeDisabled();
    expect(screen.getByTestId('section-down-closing')).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Move Schedule down' }));
    // `venues` es fija: `schedule` y `lodging` cambian de lugar alrededor de ella.
    expect(order()).toEqual(['hero', 'story', 'lodging', 'venues', 'schedule', 'closing']);
    expect(saved(studio)).toEqual(['hero', 'story', 'lodging', 'venues', 'schedule', 'closing']);
    expect(screen.getByTestId('sections-status')).toHaveTextContent('Schedule is now 5 of 6.');

    fireEvent.click(screen.getByTestId('section-up-schedule'));
    expect(order()).toEqual(['hero', 'story', 'schedule', 'venues', 'lodging', 'closing']);
  });

  it('arrastrar la manija sobre otra sección la cambia de lugar', () => {
    const studio = setup({ manifest: makeManifest() });
    // jsdom no mide: cada fila ocupa 50 px, en el orden en que está pintada.
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      const rows = Array.from(document.querySelectorAll('[data-testid^="section-row-"]'));
      const top = Math.max(0, rows.indexOf(this)) * 50;
      return {
        top,
        bottom: top + 50,
        left: 0,
        right: 300,
        width: 300,
        height: 50,
        x: 0,
        y: top,
      } as DOMRect;
    });

    fireEvent.pointerDown(screen.getByTestId('section-grip-closing'), { button: 0 });
    // Sobre `lodging` (200–250) pero sin pasar su mitad: todavía no se mueve.
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientY: 240 }));
    });
    expect(order()).toEqual(['hero', 'story', 'schedule', 'venues', 'lodging', 'closing']);
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientY: 210 }));
    });
    expect(order()).toEqual(['hero', 'story', 'schedule', 'venues', 'closing', 'lodging']);
    // Pasar por una fija (`venues`, 150–200) no hace nada; llegar a `story` sí.
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientY: 170 }));
    });
    expect(order()).toEqual(['hero', 'story', 'schedule', 'venues', 'closing', 'lodging']);
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientY: 60 }));
    });
    expect(order()).toEqual(['hero', 'closing', 'story', 'venues', 'schedule', 'lodging']);

    act(() => {
      window.dispatchEvent(new MouseEvent('pointerup'));
    });
    act(() => {
      window.dispatchEvent(new MouseEvent('pointermove', { clientY: 240 }));
    });
    expect(saved(studio)).toEqual(['hero', 'closing', 'story', 'venues', 'schedule', 'lodging']);
  });

  it('una sección visible pero sin contenido lo dice y lleva a Datos', () => {
    const studio = setup({
      manifest: makeManifest({
        sections: [
          { id: 'hero', fixed: true },
          { id: 'gifts', fixed: false },
          { id: 'story', fixed: false },
        ],
      }),
    });
    expect(screen.queryByTestId('section-empty-story')).toBeNull();
    const empty = screen.getByTestId('section-empty-gifts');
    expect(empty).toHaveTextContent('Nothing to show yet');
    fireEvent.click(empty);
    expect(studio.setStep).toHaveBeenCalledWith('details');
  });

  it('un id sin traducción se muestra en limpio', () => {
    setup({
      manifest: makeManifest({
        sections: [
          { id: 'hero', fixed: true },
          { id: 'photoBooth', fixed: false },
        ],
      }),
    });
    expect(screen.getByRole('switch', { name: 'Show Photo booth' })).toBeInTheDocument();
  });

  it('respeta lo que ya estaba guardado y los nombres en español', () => {
    const studio = createFakeStudio({
      manifest: makeManifest(),
      data: makeEvent({
        appearance: {
          sections: [
            { id: 'closing', visible: true },
            { id: 'story', visible: false },
          ],
        },
      }),
    });
    render(<FakeStudio studio={studio} step={SectionsStep} locale="es" />);
    expect(order()).toEqual(['hero', 'closing', 'story', 'venues', 'schedule', 'lodging']);
    expect(screen.getByRole('switch', { name: 'Mostrar Historia' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Subir Hospedaje' })).toBeInTheDocument();
  });
});
