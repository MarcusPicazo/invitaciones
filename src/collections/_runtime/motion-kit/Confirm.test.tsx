import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ConfirmRitual, type ConfirmRitualProps } from './Confirm';

const labels = { prompt: 'Ritual', holding: 'Holding', tap: 'One tap', done: 'Confirmed' };

function setup(props: Partial<ConfirmRitualProps> = {}) {
  const onConfirm = vi.fn();
  const onCue = vi.fn();
  const view = render(
    <ConfirmRitual
      variant="stamp"
      level="cine"
      labels={labels}
      onConfirm={onConfirm}
      onCue={onCue}
      {...props}
    />,
  );
  const root = () => view.container.querySelector('.mk-confirm') as HTMLElement;
  const rerender = (next: Partial<ConfirmRitualProps>) =>
    view.rerender(
      <ConfirmRitual
        variant="stamp"
        level="cine"
        labels={labels}
        onConfirm={onConfirm}
        onCue={onCue}
        {...props}
        {...next}
      />,
    );
  return { onConfirm, onCue, root, rerender };
}

describe('ConfirmRitual', () => {
  it('un toque en el sello confirma una sola vez y anuncia el estado', () => {
    const { onConfirm, root } = setup();
    const ritual = screen.getByRole('button', { name: 'Ritual' });
    expect(root().dataset.state).toBe('idle');
    fireEvent.click(ritual, { detail: 1 });
    fireEvent.click(ritual, { detail: 1 });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(root().dataset.state).toBe('done');
    expect(root().dataset.animate).toBe('true');
    expect(screen.getByRole('status')).toHaveTextContent('Confirmed');
  });

  it('hold: un clic de puntero no basta, pero Enter o Espacio (clic de teclado) sí', () => {
    const { onConfirm } = setup({ variant: 'hold' });
    const ritual = screen.getByRole('button', { name: 'Ritual' });
    fireEvent.click(ritual, { detail: 1 });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(ritual, { detail: 0 });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it.each(['hold', 'stamp', 'tear', 'star'] as const)(
    '%s ofrece el botón visible de un toque',
    (variant) => {
      const { onConfirm, onCue } = setup({ variant });
      fireEvent.click(screen.getByRole('button', { name: 'One tap' }));
      expect(onConfirm).toHaveBeenCalledTimes(1);
      // El foco queda en el ritual, que sigue en pantalla.
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Ritual' }));
      if (variant === 'hold' || variant === 'tear') expect(onCue).toHaveBeenCalledTimes(1);
    },
  );

  it('bloqueado no confirma', () => {
    const { onConfirm } = setup({ disabled: true });
    fireEvent.click(screen.getByRole('button', { name: 'Ritual' }));
    fireEvent.click(screen.getByRole('button', { name: 'One tap' }));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('si ya estaba confirmado se pinta confirmado sin animar y no vuelve a confirmar', () => {
    const { onConfirm, root } = setup({ done: true });
    expect(root().dataset.state).toBe('done');
    expect(root().dataset.animate).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Ritual' }));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('si el envío falla, el ritual se rearma para intentarlo otra vez', () => {
    const { onConfirm, root, rerender } = setup({ done: false });
    fireEvent.click(screen.getByRole('button', { name: 'Ritual' }));
    expect(root().dataset.state).toBe('done');
    rerender({ done: false, disabled: true }); // enviando
    expect(root().dataset.state).toBe('done');
    rerender({ done: false, disabled: false }); // falló
    expect(root().dataset.state).toBe('idle');
    fireEvent.click(screen.getByRole('button', { name: 'Ritual' }));
    expect(onConfirm).toHaveBeenCalledTimes(2);
  });

  it('si el envío sale bien se queda confirmado, y al editar la respuesta se rearma', () => {
    const { root, rerender } = setup({ done: false });
    fireEvent.click(screen.getByRole('button', { name: 'Ritual' }));
    rerender({ done: false, disabled: true });
    rerender({ done: true, disabled: true });
    expect(root().dataset.state).toBe('done');
    rerender({ done: false, disabled: false }); // el invitado pide cambiar su respuesta
    expect(root().dataset.state).toBe('idle');
  });

  it('en mínimo es un botón normal', () => {
    const { onConfirm, onCue, root } = setup({ level: 'minimo', variant: 'hold' });
    expect(root().dataset.variant).toBe('plain');
    expect(root().querySelector('.mk-confirm__ritual')).toBeNull();
    fireEvent.click(root().querySelector('.mk-confirm__plain') as HTMLElement, { detail: 1 });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCue).toHaveBeenCalledWith('chime');
    expect(root().dataset.state).toBe('done');
    expect(window.__motionKit?.tickers ?? 0).toBe(0);
  });
});
