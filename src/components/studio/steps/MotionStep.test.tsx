import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import MotionStep from './MotionStep';
import { createFakeStudio, FakeStudio, makeEvent, makeManifest } from './shared-b/testing';

vi.mock('@/components/studio/StudioProvider', async () => ({
  useStudio: (await import('./shared-b/testing')).useFakeStudio,
}));

const setup = (...args: Parameters<typeof createFakeStudio>) => {
  const studio = createFakeStudio(...args);
  render(<FakeStudio studio={studio} step={MotionStep} />);
  return studio;
};

const audio = (name = 'first-dance.mp3', type = 'audio/mpeg') =>
  new File(['la la la'], name, { type });

describe('MotionStep: apertura', () => {
  it('con una sola apertura lo dice, sin fingir una elección', () => {
    setup({ manifest: makeManifest() });
    expect(screen.getByTestId('motion-intro-single')).toHaveTextContent(
      'This design has one opening: Letter by letter.',
    );
    expect(screen.queryByRole('radiogroup', { name: 'Opening style' })).toBeNull();
  });

  it('con varias aperturas se elige una y se vuelve a ver', () => {
    const studio = setup({
      manifest: makeManifest({
        intros: [
          { id: 'letras', name: { es: 'Letra por letra', en: 'Letter by letter' } },
          { id: 'sello', name: { es: 'Sello de lacre', en: 'Wax seal' } },
        ],
      }),
    });
    const group = screen.getByRole('radiogroup', { name: 'Opening style' });
    expect(within(group).getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByTestId('motion-intro-letras')).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(screen.getByTestId('motion-intro-sello'));
    expect(studio.data().appearance.intro).toBe('sello');
    expect(studio.replayIntro).toHaveBeenCalledTimes(1);
  });

  it('"Ver apertura otra vez" vuelve a montar la pieza', () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(screen.getByTestId('motion-replay'));
    expect(studio.replayIntro).toHaveBeenCalledTimes(1);
  });
});

describe('MotionStep: nivel de movimiento', () => {
  it('ofrece los tres niveles con su explicación y guarda el elegido', () => {
    const studio = setup({ manifest: makeManifest() });
    const group = screen.getByRole('radiogroup', { name: 'Amount of motion' });
    expect(
      within(group)
        .getAllByRole('radio')
        .map((radio) => radio.textContent),
    ).toEqual(['Cinema', 'Gentle', 'Minimal']);
    expect(screen.getByText(/Shorter transitions and lighter effects/)).toBeInTheDocument();
    expect(screen.getByTestId('motion-level-cine')).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByTestId('motion-level-suave'));
    expect(studio.data().appearance.motion).toBe('suave');
    expect(screen.getByTestId('motion-level-suave')).toHaveAttribute('aria-checked', 'true');
  });

  it('solo muestra los niveles que la colección distingue', () => {
    setup({ manifest: makeManifest({ motionLevels: ['cine', 'minimo'] }) });
    expect(screen.queryByTestId('motion-level-suave')).toBeNull();
    expect(screen.queryByText(/Shorter transitions/)).toBeNull();
    expect(screen.getByTestId('motion-level-cine')).toBeInTheDocument();
    expect(screen.getByTestId('motion-level-minimo')).toBeInTheDocument();
  });

  it('si el borrador trae un nivel que la colección no tiene, marca el primero que sí', () => {
    setup({
      manifest: makeManifest({ motionLevels: ['cine', 'minimo'] }),
      data: makeEvent({ appearance: { motion: 'suave' } }),
    });
    expect(screen.getByTestId('motion-level-cine')).toHaveAttribute('aria-checked', 'true');
  });
});

describe('MotionStep: música', () => {
  it('el aviso de derechos y la aclaración de que nunca suena sola siempre se ven', () => {
    setup({ manifest: makeManifest() });
    expect(screen.getByTestId('music-rights')).toHaveTextContent(
      'Only use music you have permission to use.',
    );
    expect(screen.getByText(/It never plays on its own/)).toBeInTheDocument();
    // Apagada por defecto: los campos no existen hasta pedirla.
    expect(screen.getByTestId('music-toggle')).toHaveAttribute('aria-checked', 'false');
    expect(screen.queryByTestId('music-url')).toBeNull();
  });

  it('con un enlace: uno incompleto no se guarda; uno válido sí', () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(screen.getByTestId('music-toggle'));
    expect(studio.data().appearance.music).toEqual({});

    const url = screen.getByTestId('music-url');
    fireEvent.change(url, { target: { value: 'my song' } });
    expect(studio.data().appearance.music?.src).toBeUndefined();
    expect(url).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Write a full link that starts with https://',
    );

    fireEvent.change(url, { target: { value: 'https://example.com/song.mp3' } });
    expect(studio.data().appearance.music?.src).toBe('https://example.com/song.mp3');
    expect(screen.queryByRole('alert')).toBeNull();

    fireEvent.change(screen.getByTestId('music-title'), { target: { value: 'Our song' } });
    expect(studio.data().appearance.music).toEqual({
      src: 'https://example.com/song.mp3',
      title: 'Our song',
    });
  });

  it('con un archivo: lo guarda en el navegador y propone su nombre como título', async () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(screen.getByTestId('music-toggle'));
    fireEvent.click(screen.getByTestId('music-source-file'));

    const input = screen.getByTestId('music-file');
    expect(input).toHaveAttribute('accept', 'audio/*');
    const file = audio();
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(studio.data().appearance.music?.src).toBe('idb:song'));
    expect(studio.saveMusicFile).toHaveBeenCalledWith(file);
    expect(studio.data().appearance.music?.title).toBe('first dance');
    expect(screen.getByTestId('music-file-status')).toHaveTextContent(
      'Song saved in this browser.',
    );
  });

  it('un archivo que no es audio o que no se pudo guardar avisa', async () => {
    const studio = setup({ manifest: makeManifest() });
    fireEvent.click(screen.getByTestId('music-toggle'));
    fireEvent.click(screen.getByTestId('music-source-file'));
    const input = screen.getByTestId('music-file');

    fireEvent.change(input, { target: { files: [audio('photo.png', 'image/png')] } });
    expect(await screen.findByTestId('music-file-error')).toHaveTextContent(
      'That file is not audio.',
    );
    expect(studio.saveMusicFile).not.toHaveBeenCalled();

    studio.saveMusicFile.mockResolvedValueOnce(null);
    fireEvent.change(input, { target: { files: [audio()] } });
    await waitFor(() =>
      expect(screen.getByTestId('music-file-error')).toHaveTextContent(
        'We couldn’t save this file.',
      ),
    );
    expect(studio.data().appearance.music?.src).toBeUndefined();
  });

  it('apagar la música la quita del borrador', () => {
    const studio = setup({
      manifest: makeManifest(),
      data: makeEvent({ appearance: { music: { src: 'https://example.com/a.mp3', title: 'A' } } }),
    });
    expect(screen.getByTestId('music-toggle')).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByTestId('music-url')).toHaveValue('https://example.com/a.mp3');
    fireEvent.click(screen.getByTestId('music-toggle'));
    expect(studio.data().appearance.music).toBeUndefined();
    expect(screen.queryByTestId('music-url')).toBeNull();
  });
});
