import { expect, test, type Page } from '@playwright/test';

/**
 * Catálogo, página de colección y precio del sitio público (tanda 6, secciones
 * 4, 5 y 6 de `docs/ETAPA-2-5-SITIO.md`).
 */

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

const card = (page: Page, slug: string) => page.locator(`[data-card="${slug}"]`);
const slugs = (page: Page) =>
  page
    .locator('[data-card]')
    .evaluateAll((cards) => cards.map((element) => element.getAttribute('data-card')));
const liveAccent = (page: Page) =>
  page.evaluate(() => document.documentElement.style.getPropertyValue('--acento-vivo'));
/** El primer gesto de la persona: despierta las piezas vivas. */
const wake = async (page: Page) => {
  await page.mouse.move(30, 30);
  await page.keyboard.press('Shift');
};

test.describe('catálogo', () => {
  test('muestra las 12 colecciones con su etiqueta de medios', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en/collections');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Collections/);
    await expect(page.locator('[data-card]')).toHaveCount(12);
    await expect(page.getByRole('status')).toHaveText('12 of 12 collections');
    await expect(card(page, 'velo')).toContainText('With video');
    await expect(card(page, 'carta')).toContainText('With your photos');
    await expect(card(page, 'contraluz')).toContainText('Pure illustration');
    // Antes de enfocar nada, solo hay pósters: ninguna demo descargada.
    await expect(page.locator('[data-card] iframe')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('filtra por evento y por estilo con el teclado', async ({ page }) => {
    await page.goto('/en/collections');
    const events = page.getByRole('group', { name: 'Filter by event type' });
    const styles = page.getByRole('group', { name: 'Filter by style' });

    await events.getByRole('button', { name: 'Graduation' }).focus();
    await page.keyboard.press('Enter');
    await expect(events.getByRole('button', { name: 'Graduation' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await slugs(page)).toEqual(['promocion']);
    await expect(page.getByRole('status')).toHaveText('1 of 12 collections');
    // Solo se ofrecen los estilos que existen para ese evento.
    await expect(styles.getByRole('button', { name: 'Beach' })).toHaveCount(0);
    await expect(styles.getByRole('button', { name: 'Cap and gown' })).toBeVisible();

    await events.getByRole('button', { name: 'Wedding' }).focus();
    await page.keyboard.press('Space');
    await styles.getByRole('button', { name: 'Beach' }).focus();
    await page.keyboard.press('Space');
    expect(await slugs(page)).toEqual(['marea']);

    // Cambiar de evento suelta un estilo que ya no existe.
    await events.getByRole('button', { name: 'Sweet 16' }).focus();
    await page.keyboard.press('Enter');
    await expect(styles.getByRole('button', { name: 'Any style' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await slugs(page)).toEqual(['quince-vueltas', 'corona-de-luz', 'neon-dulce']);

    await events.getByRole('button', { name: 'All' }).click();
    await styles.getByRole('button', { name: 'Night' }).click();
    expect(await slugs(page)).toEqual([
      'contraluz',
      'jardin-nocturno',
      'constelacion',
      'corona-de-luz',
      'neon-dulce',
    ]);
  });

  test('filtrar reordena las tarjetas con FLIP: solo transform y opacidad', async ({ page }) => {
    await page.goto('/en/collections');
    await page
      .getByRole('group', { name: 'Filter by style' })
      .getByRole('button', { name: 'Night' })
      .click();
    const animated = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-flip]')).flatMap((element) =>
        element
          .getAnimations()
          .flatMap((animation) =>
            (animation.effect as KeyframeEffect)
              .getKeyframes()
              .flatMap((frame) =>
                Object.keys(frame).filter(
                  (key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key),
                ),
              ),
          ),
      ),
    );
    // Jardín Nocturno pasó del cuarto lugar al segundo: viaja.
    expect(animated).toContain('transform');
    expect(animated.filter((key) => key !== 'transform' && key !== 'opacity')).toEqual([]);
  });

  test('un punto de paleta re-tiñe la tarjeta, el sitio y la demo', async ({ page }) => {
    await page.goto('/en/collections');
    const velo = card(page, 'velo');
    await velo.scrollIntoViewIfNeeded();
    const dots = velo.getByRole('group', { name: 'Palettes for Velo' });
    await expect(dots.getByRole('button', { name: 'Ivory & Champagne' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const before = await liveAccent(page);

    await dots.getByRole('button', { name: 'Sage' }).click();
    await expect(dots.getByRole('button', { name: 'Sage' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(velo).toHaveAttribute('data-palette', 'salvia');
    expect(await velo.evaluate((element) => element.style.getPropertyValue('--c-bg'))).toBe(
      '#F3F4EE',
    );
    await expect.poll(() => liveAccent(page)).not.toBe(before);
    // Elegir un color ya es pedir verla: la demo se enciende con esa paleta.
    await expect(velo.locator('iframe')).toHaveAttribute(
      'src',
      '/demo/en/velo/invitation?palette=salvia',
    );
  });

  test('del catálogo a la colección y al Estudio con la colección cargada', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en/collections');
    const velo = card(page, 'velo');
    await velo.scrollIntoViewIfNeeded();
    await velo.getByRole('button', { name: 'Sage' }).click();
    await velo.getByRole('link', { name: /Velo/ }).click();

    // La paleta elegida viaja con el teléfono.
    await expect(page).toHaveURL(/\/en\/collections\/velo\?palette=salvia$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Velo' })).toBeVisible();
    const palette = page.locator('.st-col__puntos');
    await expect(palette.getByRole('button', { name: 'Sage' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // La píldora ofrece personalizar esta colección.
    const pill = page.locator('.st-pill');
    await expect(pill).toHaveAttribute('data-mode', 'personalize');
    await pill.getByRole('link', { name: 'Personalize' }).click();
    await expect(page).toHaveURL(/\/en\/studio\/velo$/);
    await expect(
      page.frameLocator('iframe[src*="/preview/estudio"]').locator('.cl-velo'),
    ).toBeVisible({ timeout: 20_000 });
    expect(errors).toEqual([]);
  });

  test('el teléfono viaja de la tarjeta a la página de la colección', async ({
    page,
    isMobile,
  }) => {
    // En celular el teléfono de destino queda en parte fuera de la pantalla y
    // React no lo empareja: ahí la página cambia con la cortina.
    test.skip(isMobile, 'El viaje del teléfono es de escritorio.');
    await page.goto('/en/collections');
    test.skip(
      !(await page.evaluate(() => typeof document.startViewTransition === 'function')),
      'Sin View Transitions se usa la cortina (probada en sitio-cimientos).',
    );
    const velo = card(page, 'velo');
    await velo.scrollIntoViewIfNeeded();
    // Anota los elementos que viajan mientras dura la transición.
    await page.evaluate(() => {
      const seen = new Set<string>();
      (window as unknown as { __viaje: Set<string> }).__viaje = seen;
      const until = performance.now() + 4000;
      const look = () => {
        for (const animation of document.getAnimations()) {
          const pseudo = (animation.effect as KeyframeEffect | null)?.pseudoElement;
          if (pseudo) seen.add(pseudo);
        }
        if (performance.now() < until) requestAnimationFrame(look);
      };
      look();
    });
    await velo.getByRole('link', { name: /Velo/ }).click();
    await expect(page).toHaveURL(/\/en\/collections\/velo$/);
    await expect
      .poll(() => page.evaluate(() => [...(window as unknown as { __viaje: Set<string> }).__viaje]))
      .toContain('::view-transition-group(telefono-velo)');
  });

  test('"Back to collections" vuelve al catálogo', async ({ page }) => {
    await page.goto('/en/collections/marea');
    await page.getByRole('link', { name: 'Back to collections' }).click();
    await expect(page).toHaveURL(/\/en\/collections$/);
    await expect(card(page, 'marea')).toBeVisible();
  });
});

test.describe('página de colección', () => {
  test('los selectores de paleta y tipografía cambian la demo', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en/collections/velo');
    await wake(page);
    const frame = page.locator('.st-col__phone iframe');
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/invitation');
    const before = await liveAccent(page);

    await page
      .locator('.st-col__puntos')
      .getByRole('button', { name: 'Blush & Terracotta' })
      .click();
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/invitation?palette=rubor-terracota');
    await expect.poll(() => liveAccent(page)).not.toBe(before);

    await page
      .getByRole('group', { name: 'Typeface' })
      .getByRole('button', { name: 'Cormorant Garamond' })
      .click();
    await expect(frame).toHaveAttribute(
      'src',
      '/demo/en/velo/invitation?palette=rubor-terracota&font=romantica',
    );
    const piece = page.frameLocator('.st-col__phone iframe').locator('.cl-velo');
    await expect(piece).toBeVisible();
    await expect(piece).toHaveAttribute('data-font-pair', 'romantica');

    // El enlace a pantalla completa lleva lo elegido.
    await expect(page.getByRole('link', { name: /Open the live demo/ })).toHaveAttribute(
      'href',
      '/demo/en/velo/invitation?palette=rubor-terracota&font=romantica',
    );
    expect(errors).toEqual([]);
  });

  test('una colección con dos aperturas deja elegirla', async ({ page, isMobile }) => {
    test.skip(isMobile, 'En celular la apertura se elige dentro de las historias (otra prueba).');
    await page.goto('/en/collections/corona-de-luz');
    await wake(page);
    await page
      .getByRole('group', { name: 'Opening' })
      .getByRole('button', { name: 'A glass dome that shatters' })
      .click();
    await expect(page.locator('.st-col__phone iframe')).toHaveAttribute(
      'src',
      '/demo/en/corona-de-luz/invitation?intro=cupula',
    );
  });

  test('en escritorio cada capítulo cambia lo que muestra el teléfono', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'En celular los capítulos son historias.');
    await page.goto('/en/collections/velo');
    await wake(page);
    const frame = page.locator('.st-col__phone iframe');
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/invitation');
    for (const title of [
      'How it opens',
      'How it moves',
      'What people film',
      'One design, 3 pieces',
      'Where your pictures go',
      '5 ways to wear it',
      'Make it yours',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeAttached();
    }

    await page.getByRole('heading', { level: 2, name: 'How it moves' }).scrollIntoViewIfNeeded();
    await page
      .locator('[data-cap="signature"]')
      .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/site');
    await expect(page.locator('.st-col__ahora')).toContainText('Event page');

    // "Qué incluye": elegir una pieza la pone en el teléfono.
    await page
      .locator('[data-cap="includes"]')
      .evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page
      .getByRole('group', { name: 'Piece in the phone' })
      .getByRole('button', { name: /Album/ })
      .click();
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/album');

    // "Tus fotos y videos": cada espacio con su etiqueta.
    const media = page.locator('[data-cap="media"]');
    await expect(media.getByRole('listitem')).toHaveCount(2);
    await expect(media.getByText('Required', { exact: true })).toHaveCount(1);
    await expect(media.getByText('Optional', { exact: true })).toHaveCount(1);
  });

  test('en celular los capítulos son historias con tap y barra de progreso', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Las historias son el formato de celular.');
    const errors = collectErrors(page);
    await page.goto('/en/collections/velo');
    const stories = page.getByRole('group', { name: 'Velo, chapter by chapter' });
    await expect(stories).toBeVisible();
    await expect(stories.locator('.mk-stories__bar')).toHaveCount(7);
    await expect(stories.getByRole('heading', { name: 'How it opens' })).toBeVisible();

    await stories.getByRole('button', { name: 'Next chapter' }).click();
    await expect(stories.getByRole('heading', { name: 'How it moves' })).toBeVisible();
    await expect(stories.getByRole('heading', { name: 'How it opens' })).toBeHidden();
    await expect(stories.locator('.mk-stories__bar[data-state="past"]')).toHaveCount(1);
    // El teléfono pasa a la página del evento.
    await expect(page.locator('.st-col__phone iframe')).toHaveAttribute(
      'src',
      '/demo/en/velo/site',
    );

    await stories.getByRole('button', { name: 'Previous chapter' }).click();
    await expect(stories.getByRole('heading', { name: 'How it opens' })).toBeVisible();

    // La última tarjeta es "Personalize this collection" y lleva al Estudio.
    await stories.focus();
    await page.keyboard.press('End');
    const last = stories.getByRole('link', { name: 'Personalize this collection' });
    await expect(last).toBeVisible();
    await last.click();
    await expect(page).toHaveURL(/\/en\/studio\/velo$/);
    expect(errors).toEqual([]);
  });

  test('una colección de pura ilustración lo dice en su capítulo de medios', async ({ page }) => {
    await page.goto('/es/colecciones/contraluz');
    await expect(page.locator('[data-cap="media"]').first()).toContainText(
      'Esta colección es pura ilustración',
    );
    await expect(page.getByRole('group', { name: 'Tipografía' })).toHaveCount(0);
  });
});

test.describe('precio', () => {
  test('las preguntas son un acordeón accesible', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en/pricing');
    const first = page.getByRole('button', { name: 'When do I pay?' });
    const second = page.getByRole('button', { name: 'Do I pay per guest?' });
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('region', { name: 'When do I pay?' })).toBeVisible();
    await expect(page.getByText('The price is per event, not per guest.')).toBeHidden();

    await second.focus();
    await page.keyboard.press('Enter');
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('region', { name: 'Do I pay per guest?' })).toContainText(
      'The price is per event, not per guest.',
    );
    await expect(page.getByRole('region', { name: 'When do I pay?' })).toBeHidden();

    await page.keyboard.press('Space');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    expect(errors).toEqual([]);
  });

  test('cuenta qué te llevas y avisa que publicar aún no abre', async ({ page }) => {
    await page.goto('/es/precios');
    const get = page.getByRole('region', { name: /Todo, una sola vez/ });
    for (const name of [
      'Una invitación por invitado',
      'La página del evento',
      'El álbum compartido',
      'Inglés y español',
      'Cambios ilimitados',
    ]) {
      await expect(get.getByRole('term').filter({ hasText: name })).toHaveCount(1);
    }
    await expect(page.getByText('Publicar todavía no está disponible.')).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);
    // El precio vive en un solo punto de la página.
    await expect(page.locator('[data-precio-escena]')).toHaveCount(1);
    await expect(
      page.locator('[data-precio-escena]').getByText('$790', { exact: true }),
    ).toBeVisible();
  });
});

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' });

  test('el catálogo no enciende demos solo y el filtro sigue funcionando', async ({ page }) => {
    await page.goto('/en/collections');
    await expect(page.locator('.sitio')).toHaveAttribute('data-level', 'minimo');
    await card(page, 'contraluz').hover();
    await page.waitForTimeout(600);
    await expect(page.locator('[data-card] iframe')).toHaveCount(0);

    await page
      .getByRole('group', { name: 'Filter by event type' })
      .getByRole('button', { name: 'Graduation' })
      .click();
    expect(await slugs(page)).toEqual(['promocion']);
    const moving = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-flip]')).some((element) =>
        element
          .getAnimations()
          .some((animation) =>
            (animation.effect as KeyframeEffect)
              .getKeyframes()
              .some((frame) => 'transform' in frame),
          ),
      ),
    );
    expect(moving).toBe(false);
  });

  test('la colección espera a que pidan la demo', async ({ page }) => {
    await page.goto('/en/collections/velo');
    await wake(page);
    await page.waitForTimeout(600);
    await expect(page.locator('.st-col__phone iframe')).toHaveCount(0);
    await page.getByRole('button', { name: 'Play it in the phone' }).click();
    await expect(page.locator('.st-col__phone iframe')).toHaveAttribute(
      'src',
      '/demo/en/velo/invitation',
    );
  });

  test('el acordeón abre sin moverse', async ({ page }) => {
    await page.goto('/en/pricing');
    await page.getByRole('button', { name: 'Is it a subscription?' }).click();
    await expect(page.getByRole('region', { name: 'Is it a subscription?' })).toBeVisible();
  });
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('la colección y el precio se leen completos', async ({ page }) => {
    await page.goto('/en/collections/velo');
    for (const title of [
      'How it opens',
      'How it moves',
      'Where your pictures go',
      'Make it yours',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await page.goto('/en/pricing');
    await expect(page.getByText('The price is per event, not per guest.')).toBeVisible();
    await expect(page.getByText('It is deleted.')).toBeVisible();
    await page.goto('/en/collections');
    await expect(page.locator('[data-card]')).toHaveCount(12);
  });
});

test.describe('en 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const path of [
    '/es/colecciones',
    '/en/collections/velo',
    '/es/colecciones/neon-dulce',
    '/en/collections/promocion',
    '/en/pricing',
    '/es/precios',
  ]) {
    test(`${path} no tiene scroll horizontal ni errores de consola`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(path);
      await wake(page);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }
});
