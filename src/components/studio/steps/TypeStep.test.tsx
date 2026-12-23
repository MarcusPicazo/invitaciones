import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { FONT_PAIRS } from '@/collections/_contract/fontPairs';

import { createFakeStudio, FakeStudio, makeEvent, makeManifest } from './shared-b/testing';
import TypeStep from './TypeStep';

vi.mock('@/components/studio/StudioProvider', async () => ({
  useStudio: (await import('./shared-b/testing')).useFakeStudio,
}));

// `next/font` solo existe al compilar: aquí cada familia devuelve su variable.
vi.mock('next/font/google', () => ({
  __esModule: true,
  ...Object.fromEntries(
    [
      'Bodoni_Moda',
      'Cinzel',
      'Cormorant_Garamond',
      'Figtree',
      'Gloock',
      'Hanken_Grotesk',
      'Instrument_Sans',
      'Instrument_Serif',
      'Jost',
      'Manrope',
      'Pinyon_Script',
      'Unbounded',
      'Work_Sans',
    ].map((name) => [
      name,
      (options: { variable: string }) => ({ variable: `var${options.variable}`, className: '' }),
    ]),
  ),
}));

const setup = (...args: Parameters<typeof createFakeStudio>) => {
  const studio = createFakeStudio(...args);
  render(<FakeStudio studio={studio} step={TypeStep} />);
  return studio;
};

describe('TypeStep', () => {
  it('muestra cada par con el nombre real de la pareja y su carácter', () => {
    setup({ manifest: makeManifest() });
    const group = screen.getByRole('radiogroup', { name: 'Lettering for Trial' });
    expect(within(group).getAllByRole('radio')).toHaveLength(2);

    const romantica = screen.getByTestId('font-pair-romantica');
    expect(romantica).toHaveAttribute('aria-checked', 'true');
    expect(within(romantica).getByText('Sofía & Mateo')).toBeInTheDocument();
    expect(within(romantica).getByText('Classic and soft')).toBeInTheDocument();
    expect(within(romantica).getByText('In use')).toBeInTheDocument();
    expect(romantica).toHaveTextContent('Titles: Cormorant Garamond · Text: Figtree');

    // Cada muestra se pinta con la familia de ese par.
    const display = romantica.querySelector<HTMLElement>('[data-sample="display"]');
    const text = romantica.querySelector<HTMLElement>('[data-sample="text"]');
    expect(display?.style.fontFamily).toContain('--sample-cormorant-garamond');
    expect(text?.style.fontFamily).toContain('--sample-figtree');
    const moderna = screen.getByTestId('font-pair-moderna');
    expect(
      moderna.querySelector<HTMLElement>('[data-sample="display"]')?.style.fontFamily,
    ).toContain('--sample-instrument-serif');
  });

  it('elegir un par lo guarda', () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(screen.getByTestId('font-pair-moderna'));
    expect(studio.data().appearance.fontPair).toBe('moderna');
    expect(screen.getByTestId('font-pair-moderna')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('font-pair-romantica')).toHaveAttribute('aria-checked', 'false');
  });

  it('con una sola festejada muestra solo su nombre', () => {
    setup({
      manifest: makeManifest({ eventTypes: ['quince'] }),
      data: makeEvent({ type: 'quince', protagonists: [{ name: 'Valentina' }] }),
    });
    expect(
      within(screen.getByTestId('font-pair-romantica')).getByText('Valentina'),
    ).toBeInTheDocument();
  });

  it('si la colección trae un solo par lo dice, sin fingir una elección', () => {
    const studio = setup({
      manifest: makeManifest({ fontPairs: ['editorial'], defaultFontPair: 'editorial' }),
    });
    expect(screen.getByTestId('type-single')).toHaveTextContent(
      'This design comes with one lettering style.',
    );
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
    const card = screen.getByTestId('font-pair-editorial');
    expect(within(card).getByText('Sofía & Mateo')).toBeInTheDocument();
    fireEvent.click(card);
    expect(studio.data().appearance.fontPair).toBeUndefined();
  });

  it('el par caligráfico escribe los nombres con la letra manuscrita', () => {
    setup({
      manifest: makeManifest({
        fontPairs: ['caligrafica', 'romana'],
        defaultFontPair: 'caligrafica',
      }),
    });
    const card = screen.getByTestId('font-pair-caligrafica');
    expect(card.querySelector<HTMLElement>('[data-sample="display"]')?.style.fontFamily).toContain(
      '--sample-pinyon-script',
    );
    expect(card).toHaveTextContent('Names: Pinyon Script');
  });

  it('hay muestra para todas las familias de los pares tipográficos', async () => {
    const { sampleFamilies } = await import('./shared-b/sample-fonts');
    const needed = new Set(
      FONT_PAIRS.flatMap((pair) => [
        pair.display,
        pair.text,
        ...(pair.script ? [pair.script] : []),
      ]),
    );
    expect([...needed].filter((family) => !sampleFamilies.includes(family))).toEqual([]);
  });
});
