import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AA_LARGE, contrastRatio } from '@/collections/_contract/palettes';

import PaletteStep from './PaletteStep';
import { createFakeStudio, FakeStudio, makeEvent, makeManifest } from './shared-b/testing';

vi.mock('@/components/studio/StudioProvider', async () => ({
  useStudio: (await import('./shared-b/testing')).useFakeStudio,
}));

const setup = (...args: Parameters<typeof createFakeStudio>) => {
  const studio = createFakeStudio(...args);
  render(<FakeStudio studio={studio} step={PaletteStep} />);
  return studio;
};

const option = (id: string) => screen.getByTestId(`palette-option-${id}`);

describe('PaletteStep', () => {
  it('muestra las paletas de la colección como grupo de radio, con su nombre', () => {
    setup({ manifest: makeManifest() });
    const group = screen.getByRole('radiogroup', { name: 'Palettes for Trial' });
    const radios = within(group).getAllByRole('radio');
    expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual([
      'Night',
      'Sage',
      'Midnight & Gold',
    ]);
    // El nombre también se ve, no solo se anuncia.
    expect(within(option('salvia')).getByText('Sage')).toBeVisible();
    expect(option('noche')).toHaveAttribute('aria-checked', 'true');
    expect(option('salvia')).toHaveAttribute('aria-checked', 'false');
  });

  it('elegir una paleta la guarda y la marca', () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(option('medianoche-oro'));
    expect(studio.data().appearance.palette).toBe('medianoche-oro');
    expect(option('medianoche-oro')).toHaveAttribute('aria-checked', 'true');
    expect(option('noche')).toHaveAttribute('aria-checked', 'false');
  });

  it('las flechas cambian de paleta y solo la elegida recibe el Tab', () => {
    const studio = setup({ manifest: makeManifest() });
    expect(option('noche')).toHaveAttribute('tabindex', '0');
    expect(option('salvia')).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(option('noche'), { key: 'ArrowRight' });
    expect(studio.data().appearance.palette).toBe('salvia');
    expect(option('salvia')).toHaveFocus();
    fireEvent.keyDown(option('salvia'), { key: 'End' });
    expect(studio.data().appearance.palette).toBe('medianoche-oro');
    fireEvent.keyDown(option('medianoche-oro'), { key: 'ArrowDown' });
    expect(studio.data().appearance.palette).toBe('noche');
  });

  it('sin "Mi color" en el manifiesto, no aparece', () => {
    setup({ manifest: makeManifest({ customAccent: false }) });
    expect(screen.queryByTestId('palette-custom')).toBeNull();
  });

  it('"Mi color" con buen contraste se aplica sobre una paleta de la biblioteca', () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.change(screen.getByTestId('palette-custom-color'), { target: { value: '#ff7a59' } });
    // Venía de una paleta propia: toma fondo y texto de la primera de la biblioteca.
    expect(studio.data().appearance).toMatchObject({ palette: 'salvia', customAccent: '#FF7A59' });
    expect(screen.getByTestId('palette-custom-ok')).toHaveTextContent(
      'It keeps the background and text of the Sage palette.',
    );
    expect(screen.queryByTestId('palette-custom-warning')).toBeNull();
    expect(screen.getByTestId('palette-custom-hex')).toHaveValue('#FF7A59');
  });

  it('un color que se pierde contra el fondo avisa y ofrece el más cercano', () => {
    const studio = setup({
      manifest: makeManifest(),
      data: makeEvent({ appearance: { palette: 'medianoche-oro' } }),
    });
    const hex = screen.getByTestId('palette-custom-hex');
    fireEvent.change(hex, { target: { value: '#141a2e' } });
    expect(studio.data().appearance.customAccent).toBe('#141A2E');
    const warning = screen.getByTestId('palette-custom-warning');
    expect(warning).toHaveAttribute('role', 'status');
    expect(warning).toHaveTextContent('This color gets lost against the background');

    fireEvent.click(screen.getByTestId('palette-custom-nearest'));
    const fixed = studio.data().appearance.customAccent ?? '';
    expect(fixed).not.toBe('#141A2E');
    // Fondo de una colección oscura: la tinta de la paleta.
    expect(contrastRatio(fixed, '#0C1222')).toBeGreaterThanOrEqual(AA_LARGE);
    expect(screen.queryByTestId('palette-custom-warning')).toBeNull();
    expect(screen.getByTestId('palette-custom-ok')).toBeInTheDocument();
  });

  it('un código incompleto no se guarda y muestra el error en el campo', () => {
    const studio = setup({ manifest: makeManifest() });
    const hex = screen.getByTestId('palette-custom-hex');
    fireEvent.change(hex, { target: { value: '#12' } });
    expect(studio.data().appearance.customAccent).toBeUndefined();
    expect(hex).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Write a color like #C9A96E.');
    // Sin "#" también vale.
    fireEvent.change(hex, { target: { value: 'c9a96e' } });
    expect(studio.data().appearance.customAccent).toBe('#C9A96E');
  });

  it('se puede quitar "Mi color"', () => {
    const studio = setup({
      manifest: makeManifest(),
      data: makeEvent({ appearance: { palette: 'salvia', customAccent: '#FF7A59' } }),
    });
    fireEvent.click(screen.getByTestId('palette-custom-remove'));
    expect(studio.data().appearance.customAccent).toBeUndefined();
    expect(studio.data().appearance.palette).toBe('salvia');
    expect(screen.queryByTestId('palette-custom-remove')).toBeNull();
  });

  it('elegir otra paleta de la biblioteca conserva "Mi color"; una propia lo quita', () => {
    const studio = setup({
      manifest: makeManifest(),
      data: makeEvent({ appearance: { palette: 'salvia', customAccent: '#FF7A59' } }),
    });
    fireEvent.click(option('medianoche-oro'));
    expect(studio.data().appearance).toMatchObject({
      palette: 'medianoche-oro',
      customAccent: '#FF7A59',
    });
    fireEvent.click(option('noche'));
    expect(studio.data().appearance.palette).toBe('noche');
    expect(studio.data().appearance.customAccent).toBeUndefined();
  });

  it('en español usa los nombres en español', () => {
    const studio = createFakeStudio({ manifest: makeManifest() });
    render(<FakeStudio studio={studio} step={PaletteStep} locale="es" />);
    expect(screen.getByRole('radiogroup', { name: 'Paletas de Prueba' })).toBeInTheDocument();
    expect(option('medianoche-oro')).toHaveAttribute('aria-label', 'Medianoche y oro');
    expect(screen.getByText('Mi color')).toBeInTheDocument();
  });
});
