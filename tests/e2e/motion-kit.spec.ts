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
