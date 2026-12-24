import { expect, test, type Page } from '@playwright/test';

/**
 * Cimientos del sitio público (tanda 6): obertura, hero, píldora de navegación,
 * interruptor de animaciones y transición entre rutas.
 */

/** La obertura solo sale en la primera visita de la sesión: así se da por vista. */
const skipOverture = (page: Page) =>
  page.addInitScript(() => window.sessionStorage.setItem('sitio:obertura', '1'));

/** El equipo de pruebas tiene pocos núcleos: se presenta como uno capaz (nivel `cine`). */
const asCapableDevice = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });
  });

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test.describe('obertura', () => {
  test('sale en la primera visita, se salta con una tecla y no vuelve en la sesión', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/en');
    const overture = page.getByRole('dialog', { name: 'Welcome' });
    await expect(overture).toBeVisible();
    await expect(overture.getByRole('button', { name: 'Enter with sound' })).toBeVisible();
    await expect(overture.getByRole('button', { name: 'Enter without sound' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(overture).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Opening credits.');
    expect(await page.evaluate(() => window.sessionStorage.getItem('sitio:sonido'))).toBe('off');

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(overture).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('un toque en cualquier parte la salta', async ({ page }) => {
    await page.goto('/es');
    const overture = page.getByRole('dialog', { name: 'Bienvenida' });
    await expect(overture).toBeVisible();
    await overture.click({ position: { x: 12, y: 12 } });
    await expect(overture).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Créditos iniciales.');
  });

  test('"Entrar con sonido" guarda la elección', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: 'Enter with sound' }).click();
    await expect(page.getByRole('dialog', { name: 'Welcome' })).toBeHidden();
    expect(await page.evaluate(() => window.sessionStorage.getItem('sitio:sonido'))).toBe('on');
  });

  test('solo existe en la portada', async ({ page }) => {
    await page.goto('/en/pricing');
    await expect(page.locator('#obertura')).toHaveCount(0);
  });
});

test.describe('hero', () => {
  test.beforeEach(async ({ page }) => {
    await skipOverture(page);
    await asCapableDevice(page);
  });

  test('pinta titular y póster de inmediato y la pieza viva llega después', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Opening credits.');
    await expect(
      page.getByRole('img', { name: 'Contraluz collection invitation on a phone' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open the Contraluz live demo' })).toHaveAttribute(
      'href',
      '/demo/en/contraluz/invitation',
    );

    // La pieza viva se monta al primer gesto del visitante.
    await page.mouse.move(40, 40);
    await page.keyboard.press('Shift');
    const frame = page.locator('.st-hero__phone iframe');
    await expect(frame).toHaveAttribute('src', '/demo/en/contraluz/invitation');
    // Es decorativa: no puede quedarse con el foco de la página.
    await expect(frame).toHaveAttribute('inert', '');
    expect(errors).toEqual([]);
  });

  test('elegir otra colección cambia el teléfono y re-tiñe el sitio', async ({ page }) => {
    await page.goto('/en');
    const picker = page.getByRole('group', { name: 'Collection on display' });
    await expect(picker.getByRole('button', { name: 'Show Contraluz' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await picker.getByRole('button', { name: 'Show Sweet Neon' }).click();
    await expect(picker.getByRole('button', { name: 'Show Sweet Neon' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('link', { name: 'Open the Sweet Neon live demo' })).toHaveAttribute(
      'href',
      '/demo/en/neon-dulce/invitation',
    );
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.style.getPropertyValue('--acento-vivo')),
      )
      .toBe('#FF3FA4');
    // Nunca hay más de una pieza viva en el hero.
    expect(await page.locator('.st-hero__phone iframe').count()).toBeLessThanOrEqual(1);
  });

  test('los botones llevan a colecciones y a precios', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('main').getByRole('link', { name: 'Ver precio' }).first().click();
    await expect(page).toHaveURL(/\/es\/precios$/);
  });
});

test.describe('píldora de navegación', () => {
  test.beforeEach(async ({ page }) => {
    await skipOverture(page);
  });

  test('se abre y se cierra con teclado, con el foco atrapado', async ({ page }) => {
    await page.goto('/en');
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.focus();
    await page.keyboard.press('Enter');

    const close = page.getByRole('button', { name: 'Close menu' });
    await expect(close).toHaveAttribute('aria-expanded', 'true');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Collections' })).toBeFocused();

    // Hacia atrás desde el primer enlace, el foco salta al último control de la píldora.
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(nav.getByRole('link', { name: 'Collections' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(nav).toHaveCount(0);
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  test('tocar fuera la cierra', async ({ page }) => {
    await page.goto('/en/pricing');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    // El titular de precios ahora es gigante y su centro queda bajo el menú: se toca la bajada.
    await page.locator('.st-precio__bajada').click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  });

  test('descansa en el hero, pasa a "Create yours" después y a "Personalize" en una colección', async ({
    page,
  }) => {
    await page.goto('/en');
    const pill = page.locator('.st-pill');
    await expect(pill).toHaveAttribute('data-mode', 'brand');
    await expect(pill.locator('[data-pill-action]')).toHaveCount(0);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
    await expect(pill).toHaveAttribute('data-mode', 'create');
    await expect(pill.getByRole('link', { name: 'Create yours' })).toHaveAttribute(
      'href',
      '/en/studio',
    );

    await page.goto('/en/collections/petalos');
    await expect(pill).toHaveAttribute('data-mode', 'personalize');
    await expect(pill.getByRole('link', { name: 'Personalize' })).toHaveAttribute(
      'href',
      '/en/studio/petalos',
    );

    await page.goto('/es/precios');
    await expect(pill.getByRole('link', { name: 'Crea la tuya' })).toHaveAttribute(
      'href',
      '/es/estudio',
    );
  });

  test('"Personalize" abre el Estudio con esa colección', async ({ page }) => {
    await page.goto('/en/collections/petalos');
    await page.locator('.st-pill').getByRole('link', { name: 'Personalize' }).click();
    await expect(page).toHaveURL(/\/en\/studio\/petalos$/);
    // El Estudio no lleva la píldora del sitio ni su acento vivo. (Next conserva
    // la página anterior oculta en el documento, por eso se pregunta si se ve.)
    await expect(page.locator('.st-pill')).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.style.getPropertyValue('--acento-vivo')),
      )
      .toBe('');
  });
});

test.describe('interruptor de animaciones', () => {
  test('apaga el movimiento del sitio y se recuerda', async ({ page }) => {
    await skipOverture(page);
    await page.goto('/en');
    const root = page.locator('.sitio');
    await expect(root).not.toHaveAttribute('data-level', 'minimo');

    await page.getByRole('button', { name: 'Open menu' }).click();
    const toggle = page.locator('.st-pill').getByRole('button', { name: /Animations/ });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(root).toHaveAttribute('data-level', 'minimo');

    await page.reload();
    await expect(root).toHaveAttribute('data-level', 'minimo');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Con las animaciones apagadas el hero no monta la pieza viva ni rota.
    await page.mouse.move(30, 30);
    await page.waitForTimeout(600);
    await expect(page.locator('.st-hero__phone iframe')).toHaveCount(0);

    // El pie tiene el mismo interruptor.
    const footerToggle = page.getByRole('contentinfo').getByRole('button', { name: /Animations/ });
    await footerToggle.click();
    await expect(root).not.toHaveAttribute('data-level', 'minimo');
  });
});

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no hay obertura, nada se mueve y todo se lee', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en');
    await expect(page.getByRole('dialog', { name: 'Welcome' })).toBeHidden();
    await expect(page.locator('.sitio')).toHaveAttribute('data-level', 'minimo');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Opening credits.');
    // El titular está en su estado final desde el primer momento.
    const weight = await page
      .locator('.st-hero__word')
      .first()
      .evaluate((element) => getComputedStyle(element).fontWeight);
    expect(weight).toBe('560');
    // No hay nada que encender: el interruptor no se muestra.
    await expect(page.getByRole('button', { name: /Animations/ })).toHaveCount(0);
    await page.mouse.move(30, 30);
    await page.waitForTimeout(600);
    await expect(page.locator('.st-hero__phone iframe')).toHaveCount(0);

    // La navegación sigue funcionando (con fundido).
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Pricing' })
      .click();
    await expect(page).toHaveURL(/\/en\/pricing$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

/**
 * Vigila cada cuadro mientras se navega: la página nunca queda en blanco y la
 * cortina pasa por el estado esperado.
 */
async function watchNavigation(page: Page) {
  await page.evaluate(() => {
    const log = { blank: 0, frames: 0, curtain: [] as string[], oldRoot: false, newRoot: false };
    (window as unknown as { __nav: typeof log }).__nav = log;
    const step = () => {
      log.frames += 1;
      const main = document.querySelector('main');
      if (!main || (main.textContent ?? '').trim().length === 0) log.blank += 1;
      const state = document.querySelector<HTMLElement>('.st-cortina')?.dataset.state ?? 'none';
      if (log.curtain.at(-1) !== state) log.curtain.push(state);
      for (const animation of document.getAnimations()) {
        const pseudo = (animation.effect as KeyframeEffect | null)?.pseudoElement ?? '';
        if (pseudo === '::view-transition-old(root)') log.oldRoot = true;
        if (pseudo === '::view-transition-new(root)') log.newRoot = true;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

const readNavigation = (page: Page) =>
  page.evaluate(
    () =>
      (
        window as unknown as {
          __nav: {
            blank: number;
            frames: number;
            curtain: string[];
            oldRoot: boolean;
            newRoot: boolean;
          };
        }
      ).__nav,
  );

test.describe('transición entre rutas', () => {
  test.beforeEach(async ({ page }) => {
    await skipOverture(page);
  });

  test('pasa la cortina y nunca deja la pantalla en blanco', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en/pricing');
    await watchNavigation(page);
    await page
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('link', { name: 'Collections' })
      .click();
    await expect(page).toHaveURL(/\/en\/collections$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.st-cortina')).toHaveAttribute('data-state', 'idle');

    const log = await readNavigation(page);
    expect(log.frames).toBeGreaterThan(5);
    expect(log.blank).toBe(0);
    expect(log.curtain).toContain('play-vt');
    // La cortina cuenta con que React anima solo la foto de la página vieja.
    expect(log.oldRoot).toBe(true);
    expect(log.newRoot).toBe(false);
    expect(errors).toEqual([]);
  });

  test('sin View Transitions usa la cortina de respaldo', async ({ page }) => {
    await page.addInitScript(() => {
      // Como un navegador que todavía no las tiene.
      delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition;
    });
    await page.goto('/en/pricing');
    await watchNavigation(page);
    await page
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('link', { name: 'Collections' })
      .click();
    await expect(page).toHaveURL(/\/en\/collections$/);
    await expect(page.locator('.st-cortina')).toHaveAttribute('data-state', 'idle');

    const log = await readNavigation(page);
    expect(log.blank).toBe(0);
    expect(log.curtain).toContain('play');
    expect(log.oldRoot).toBe(false);
  });
});

test.describe('en un celular de 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const path of [
    '/en',
    '/es',
    '/en/collections',
    '/en/collections/contraluz',
    '/en/pricing',
  ]) {
    test(`${path} no se desborda a lo ancho, ni con el menú abierto`, async ({ page }) => {
      const errors = collectErrors(page);
      await skipOverture(page);
      await page.goto(path);
      const overflow = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      expect(await overflow()).toBeLessThanOrEqual(1);
      await page.getByRole('button', { name: /Open menu|Abrir menú/ }).click();
      await expect(page.locator('.st-pill__menu')).toBeVisible();
      expect(await overflow()).toBeLessThanOrEqual(1);
      // La píldora cabe entera en la pantalla.
      const box = await page.locator('.st-pill').boundingBox();
      expect(box && box.x >= 0 && box.x + box.width <= 390).toBe(true);
      expect(errors).toEqual([]);
    });
  }
});
