import { expect, test, type Page } from '@playwright/test';

/**
 * Biblioteca de movimiento (`/dev/motion-kit`) y paletas de la biblioteca.
 *
 * La página interna solo existe si la compilación lleva `ENABLE_DEV_PAGES=1`
 * (así corre en la revisión automática).
 */

const MODULES = [
  'intro',
  'curtain',
  'split-reveal',
  'scene',
  'rail',
  'track',
  'magnetic',
  'tilt',
  'anchors',
  'stories',
  'particles',
  'image-trail',
  'media-frame',
  'sound',
  'frame-sequence',
  'confirm',
  // Herramientas del pulido (tanda 7).
  'scene-transition',
  'pinned',
  'big-word',
  'countdown',
  'persistent',
  'texture',
];

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = window.innerHeight;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    window.scrollTo(0, 0);
  });
}

/** Animaciones en curso que mueven algo: todo lo que no sea un fundido de opacidad. */
async function movingAnimations(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .flatMap((animation) => {
        const effect = animation.effect as KeyframeEffect | null;
        const properties = new Set(
          (effect?.getKeyframes() ?? []).flatMap((frame) =>
            Object.keys(frame).filter(
              (key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key),
            ),
          ),
        );
        const moving = [...properties].filter((property) => property !== 'opacity');
        const target = effect?.target as Element | null;
        return moving.length > 0 ? [`${target?.className ?? '?'}: ${moving.join(', ')}`] : [];
      }),
  );
}

test.describe('biblioteca de movimiento', () => {
  test('con movimiento reducido ninguna animación corre', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = watchErrors(page);
    const scripts: string[] = [];
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script') scripts.push(response.url());
    });

    await page.goto('/dev/motion-kit', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('level')).toHaveText('minimo');
    for (const id of MODULES) {
      await expect(page.locator(`[data-demo="${id}"]`), `falta la demo ${id}`).toBeAttached();
    }
    // El interruptor no se ofrece: el sistema ya pidió menos movimiento.
    await expect(page.locator('[data-motion-toggle]')).toHaveCount(0);

    await scrollThrough(page);
    await page.waitForTimeout(500);

    // Nadie pidió cuadros al reloj, no hay scroll suave ni lienzos animados.
    const kit = await page.evaluate(() => window.__motionKit ?? { tickers: 0, lenis: false });
    expect(kit.tickers, 'hay suscripciones al reloj').toBe(0);
    expect(kit.lenis, 'Lenis está encendido').toBe(false);
    await expect(page.locator('canvas.mk-particles')).toHaveCount(0);

    // Ninguna animación CSS o de la Web Animations API mueve nada: solo fundidos.
    expect(await movingAnimations(page)).toEqual([]);

    // Herramientas del pulido: nada se fija, nada ocupa tramo y la cuenta es una línea.
    expect(
      await page.evaluate(() =>
        ['.mk-pinned__stage', '.mk-st__stage', '.mk-persistent'].map(
          (selector) => getComputedStyle(document.querySelector(selector)!).position,
        ),
      ),
    ).toEqual(['relative', 'static', 'relative']);
    await expect(page.locator('.mk-st[data-mk-armed="pin"]')).toHaveCount(0);
    await expect(page.locator('.mk-countdown__line')).toBeVisible();
    await expect(page.locator('.mk-countdown__digit')).toHaveCount(0);
    await expect(page.locator('.mk-bigword[data-mk-armed]')).toHaveCount(0);

    // La librería de animación ni siquiera se descarga ("pin-spacer" solo existe en GSAP).
    const bodies = await Promise.all(
      scripts.map(async (url) => (await page.request.get(url)).text()),
    );
    expect(bodies.some((body) => body.includes('pin-spacer'))).toBe(false);
    expect(errors).toEqual([]);
  });

  for (const level of ['cine', 'suave', 'minimo'] as const) {
    test(`el tablero carga en nivel ${level} sin errores ni desbordes`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/dev/motion-kit?level=${level}`, { waitUntil: 'networkidle' });
      await expect(page.getByTestId('level')).toHaveText(level);
      await expect(page.locator('main.mkdev')).toHaveAttribute('data-level', level);
      await scrollThrough(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }

  test('el interruptor "Animaciones" baja a mínimo y se recuerda al recargar', async ({ page }) => {
    // `level=cine` evita que un equipo de pruebas modesto arranque en `suave`.
    await page.goto('/dev/motion-kit?only=rail&level=cine', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('level')).toHaveText('cine');
    const toggle = page.locator('[data-motion-toggle]');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await toggle.click();
    await expect(page.getByTestId('level')).toHaveText('minimo');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByTestId('level')).toHaveText('minimo');

    await page.locator('[data-motion-toggle]').click();
    await expect(page.getByTestId('level')).toHaveText('cine');
  });
});

test.describe('herramientas del pulido', () => {
  /** Lleva el scroll a una fracción (0–1) del tramo de un elemento más alto que la pantalla. */
  const scrollInto = (page: Page, selector: string, fraction: number) =>
    page.evaluate(
      ([target, at]) => {
        const element = document.querySelector(target as string)!;
        const rect = element.getBoundingClientRect();
        const travel = rect.height - window.innerHeight;
        window.scrollTo(0, rect.top + window.scrollY + travel * (at as number));
      },
      [selector, fraction] as const,
    );

  test('Pinned se fija también en nivel suave y expone su avance', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/dev/motion-kit?only=pinned&level=suave', { waitUntil: 'networkidle' });
    const scene = page.locator('.mk-pinned');
    await expect(scene).toHaveAttribute('data-pinned', '');
    // El alto se reserva por CSS: tres pantallas fijada más la que ocupa.
    const heights = await page.evaluate(() => {
      const root = document.querySelector('.mk-pinned')!;
      const stage = document.querySelector('.mk-pinned__stage')!;
      return {
        ratio: root.getBoundingClientRect().height / stage.getBoundingClientRect().height,
        position: getComputedStyle(stage).position,
      };
    });
    expect(heights.position).toBe('sticky');
    expect(heights.ratio).toBeCloseTo(4, 1);

    // En celular el scroll aterriza en la marca más cercana (0.30): por eso el margen.
    await scrollInto(page, '.mk-pinned', 0.4);
    await expect(page.getByTestId('pinned-progress')).toHaveText(/^0\.[34]\d · pinned$/);
    await expect(scene).toHaveAttribute('data-step', '1');
    const top = await page.evaluate(
      () => document.querySelector('.mk-pinned__stage')!.getBoundingClientRect().top,
    );
    expect(Math.abs(top)).toBeLessThanOrEqual(1);

    await scrollInto(page, '.mk-pinned', 1);
    await expect(page.getByTestId('pinned-progress')).toHaveText('1.00 · pinned');
    await expect(scene).toHaveAttribute('data-step', '2');
    expect(errors).toEqual([]);
  });

  test('Pinned va en flujo normal y en su estado final en nivel mínimo', async ({ page }) => {
    await page.goto('/dev/motion-kit?only=pinned&level=minimo', { waitUntil: 'networkidle' });
    await expect(page.locator('.mk-pinned')).not.toHaveAttribute('data-pinned', '');
    await expect(page.getByTestId('pinned-progress')).toHaveText('1.00 · flow');
    expect(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.mk-pinned__stage')!).position,
      ),
    ).toBe('relative');
  });

  for (const preset of ['brush', 'pageTurn', 'blackout', 'spin15'] as const) {
    test(`SceneTransition (${preset}) avanza con el scroll y termina cubriendo`, async ({
      page,
    }) => {
      const errors = watchErrors(page);
      await page.goto('/dev/motion-kit?only=scene-transition&level=cine', {
        waitUntil: 'networkidle',
      });
      await page.getByTestId(`st-${preset}`).click();
      const seam = page.locator('.mk-st').first();
      await expect(seam).toHaveAttribute('data-preset', preset);
      await expect(seam).toHaveAttribute('data-mk-armed', 'pin');
      await expect(seam).toHaveAttribute('data-state', 'before');

      await scrollInto(page, '.mk-st', 0.5);
      await expect(seam).toHaveAttribute('data-state', 'during');
      await expect(page.getByTestId('st-progress')).toHaveText(/^0\.(49|5\d)$/);
      const panel = await page.evaluate(() => {
        const element = document.querySelector<HTMLElement>('.mk-st__panel')!;
        return { clip: element.style.clipPath, opacity: element.style.opacity };
      });
      // El apagón no recorta: cambia de capítulo a oscuras.
      if (preset === 'blackout') expect(panel.opacity).toBe('1');
      else expect(panel.clip).toMatch(/^(polygon|circle|inset|path)\(/);

      await scrollInto(page, '.mk-st', 1);
      await expect(seam).toHaveAttribute('data-state', 'after');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }

  test('SceneTransition con duración fija corre sola al cruzar el umbral', async ({ page }) => {
    await page.goto('/dev/motion-kit?only=scene-transition&level=cine', {
      waitUntil: 'networkidle',
    });
    await page.getByTestId('st-mode-play').click();
    const seam = page.locator('.mk-st').first();
    await expect(seam).toHaveAttribute('data-mode', 'play');
    await expect(seam).toHaveAttribute('data-state', 'before');
    // Un toque de rueda dentro del tramo basta: no hace falta recorrerlo entero.
    await scrollInto(page, '.mk-st', 0.02);
    await page.mouse.move(200, 400);
    await page.mouse.wheel(0, 200);
    await expect(seam).toHaveAttribute('data-state', 'after', { timeout: 4000 });
  });

  test('Countdown: una sola frase para lectores y dígitos escondidos', async ({ page }) => {
    await page.goto('/dev/motion-kit?only=countdown&level=cine', { waitUntil: 'networkidle' });
    const spoken = page.locator('.mk-countdown__sr');
    await expect(spoken).toHaveAttribute('aria-live', 'polite');
    await expect(spoken).toHaveText('86 days, 5 hours');
    await expect(page.locator('.mk-countdown__scene')).toHaveAttribute('aria-hidden', 'true');
    for (const skin of ['sand', 'petals', 'neon', 'pages', 'flip', 'constellation']) {
      await page.getByTestId(`countdown-${skin}`).click();
      await expect(page.locator('.mk-countdown')).toHaveAttribute('data-skin', skin);
      await expect(page.locator('.mk-countdown__group[data-lead] .mk-countdown__face')).toHaveText([
        '8',
        '6',
      ]);
    }
    // El adorno de la piel llega aparte, bajo demanda.
    await expect(page.locator('.mk-cd-sky')).toBeVisible();
  });

  test('Persistent cambia de estado con el capítulo y no recibe toques', async ({ page }) => {
    await page.goto('/dev/motion-kit?only=persistent&level=cine', { waitUntil: 'networkidle' });
    const layer = page.locator('.mk-persistent');
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    await page.locator('[data-chapter="place"]').scrollIntoViewIfNeeded();
    await page.evaluate(() =>
      document.querySelector('[data-chapter="place"]')!.scrollIntoView({ block: 'center' }),
    );
    await expect(layer).toHaveAttribute('data-chapter-active', 'place');
    await expect(page.getByTestId('persistent-chapter')).toHaveText('place');
    expect(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.mk-persistent')!).pointerEvents,
      ),
    ).toBe('none');
  });

  test('BigWord se lee completa y cabe en 390 px sin medir', async ({ page }) => {
    await page.goto('/dev/motion-kit?only=big-word&level=cine&lang=es', {
      waitUntil: 'networkidle',
    });
    const word = page.locator('.mk-bigword').first();
    await expect(word.locator('.mk-bigword__sr')).toHaveText('Sí. queremos');
    await expect(word.locator('.mk-bigword__visual')).toHaveAttribute('aria-hidden', 'true');
    await word.scrollIntoViewIfNeeded();
    await expect(word).toHaveAttribute('data-mk-shown', '');
    const fits = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.mk-bigword__visual')).every((visual) => {
        const lines = Array.from(visual.querySelectorAll('.mk-bigword__line'));
        const box = visual.parentElement!.getBoundingClientRect();
        return lines.every((line) => {
          const range = document.createRange();
          range.selectNodeContents(line);
          return range.getBoundingClientRect().width <= box.width + 1;
        });
      }),
    );
    expect(fits).toBe(true);
  });

  test('Texture es una sola capa y se apaga en modo ligero', async ({ page }) => {
    await page.goto('/dev/motion-kit?only=texture', { waitUntil: 'networkidle' });
    const layer = page.getByTestId('texture-paper').locator('.mk-texture');
    await expect(layer).toHaveCount(1);
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(await layer.evaluate((element) => getComputedStyle(element).maskImage)).toContain(
      'data:image/svg+xml',
    );
    await page.goto('/dev/motion-kit?only=texture&lite=1', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('texture-paper').locator('.mk-texture')).toBeHidden();
  });
});

test.describe('paletas de la biblioteca', () => {
  const readVar = (page: Page, selector: string, name: string) =>
    page.evaluate(
      ([target, variable]) => {
        const element = document.querySelector(target as string);
        return element
          ? getComputedStyle(element)
              .getPropertyValue(variable as string)
              .trim()
          : '';
      },
      [selector, name],
    );

  test('Contraluz conserva su paleta original y suma las nuevas', async ({ page }) => {
    await page.goto('/demo/es/contraluz/invitation?motion=reduced');
    const root = '.cl-contraluz';
    await expect(page.locator(root)).toHaveAttribute('data-palette', 'atardecer');
    // La original no pasa por la biblioteca: sus colores son los de siempre.
    await expect(page.locator(root)).not.toHaveAttribute('data-palette-source', /.+/);
    expect(await readVar(page, root, '--ctz-sol')).toBe('#ff5a36');
    expect(await readVar(page, root, '--ctz-ink')).toBe('#0a1210');
    expect(await readVar(page, root, '--ctz-mist')).toBe('#e7eee8');

    await page.goto('/demo/es/contraluz/invitation?motion=reduced&palette=medianoche-oro');
    await expect(page.locator(root)).toHaveAttribute('data-palette-source', 'library');
    // El sol toma el color de firma y el fondo la tinta de la paleta.
    expect((await readVar(page, root, '--pal-accent')).toUpperCase()).toBe('#D4B46A');
    const background = await page.evaluate(
      () => getComputedStyle(document.querySelector('.cl-contraluz')!).backgroundColor,
    );
    expect(background).toBe('rgb(12, 18, 34)');
  });

  test('Quince Vueltas conserva sus paletas y admite "Mi color"', async ({ page }) => {
    await page.goto('/demo/es/quince-vueltas/invitation?motion=reduced');
    const root = '.cl-quince-vueltas';
    await expect(page.locator(root)).toHaveAttribute('data-palette', 'fucsia');
    expect(await readVar(page, root, '--qv-rosa')).toBe('#e4007c');
    expect(await readVar(page, root, '--qv-crema')).toBe('#f7eddf');

    await page.goto('/demo/es/quince-vueltas/invitation?motion=reduced&palette=ultravioleta');
    await expect(page.locator(root)).toHaveAttribute('data-palette', 'ultravioleta');
    expect(await readVar(page, root, '--qv-rosa')).toBe('#8748f2');

    await page.goto('/demo/es/quince-vueltas/invitation?motion=reduced&accent=0057B8');
    await expect(page.locator(root)).toHaveAttribute('data-palette-source', 'custom');
    expect((await readVar(page, root, '--pal-accent')).toUpperCase()).toBe('#0057B8');
  });
});
