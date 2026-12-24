import { expect, test, type Page } from '@playwright/test';

/**
 * Capítulos de la portada debajo del hero (tanda 6): el reel, cómo funciona,
 * un diseño tres piezas, el capítulo de papel, el precio y el cierre.
 */

test.beforeEach(async ({ page }) => {
  // La obertura solo sale en la primera visita de la sesión: aquí se da por vista.
  await page.addInitScript(() => window.sessionStorage.setItem('sitio:obertura', '1'));
});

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

const accent = (page: Page) =>
  page.evaluate(() => document.documentElement.style.getPropertyValue('--acento-vivo'));

/** Lleva el scroll a una fracción (0–1) del recorrido de una escena fijada. */
async function scrubTo(page: Page, selector: string, fraction: number) {
  await page.evaluate(
    ([target, amount]) => {
      const element = document.querySelector(target as string);
      if (!element) throw new Error(`No existe ${target}`);
      const rect = element.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      window.scrollTo({
        top: rect.top + window.scrollY + travel * (amount as number),
        behavior: 'instant',
      });
    },
    [selector, fraction] as const,
  );
}

/** Trae un elemento al centro de la pantalla, sin animación. */
const center = (page: Page, selector: string) =>
  page.evaluate((target) => {
    document.querySelector(target)?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, selector);

const activeSlug = (page: Page) =>
  page.locator('.st-reel__item[data-activa]').getAttribute('data-slug');

test.describe('el reel', () => {
  test('muestra las 12 colecciones por tipo de fiesta, con numerales romanos', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('.st-reel__item')).toHaveCount(12);
    await expect(page.locator('.st-reel__numeral')).toHaveText(['I', 'II', 'III']);
    const slugs = await page
      .locator('.st-reel__item')
      .evaluateAll((items) => items.map((item) => item.getAttribute('data-slug')));
    // Bodas primero; XV y Sweet 16 después; la graduación al final.
    expect(slugs[0]).toBe('contraluz');
    expect(slugs.indexOf('quince-vueltas')).toBeGreaterThan(slugs.indexOf('piedra'));
    expect(slugs.at(-1)).toBe('promocion');
  });

  test('se recorre con el teclado y la colección al centro re-tiñe el sitio', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en');
    await center(page, '.st-reel__banda');
    const track = page.getByRole('group', { name: 'Collections reel' });
    await expect.poll(() => activeSlug(page)).toBe('contraluz');
    await expect.poll(() => accent(page)).toBe('#FF5A36');

    await track.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => activeSlug(page)).toBe('velo');
    await expect.poll(() => accent(page)).not.toBe('#FF5A36');
    // La que está en foco queda al centro de la pantalla.
    await expect
      .poll(async () => {
        const box = await page.locator('.st-reel__item[data-activa] .st-phone').boundingBox();
        const width = page.viewportSize()?.width ?? 0;
        return box ? Math.abs(box.x + box.width / 2 - width / 2) : 999;
      })
      .toBeLessThan(24);

    // La demo que se enciende puede llevarse el foco un instante: se vuelve a la banda.
    await track.focus();
    await page.keyboard.press('End');
    await expect.poll(() => activeSlug(page)).toBe('promocion');
    await track.focus();
    await page.keyboard.press('Home');
    await expect.poll(() => activeSlug(page)).toBe('contraluz');

    // Los botones hacen lo mismo que las flechas.
    await page.getByRole('button', { name: 'Next collection' }).click();
    await expect.poll(() => activeSlug(page)).toBe('velo');
    expect(errors).toEqual([]);
  });

  test('se arrastra con inercia y soltar no abre la demo', async ({ page }) => {
    await page.goto('/en');
    await center(page, '.st-reel__banda');
    await expect.poll(() => activeSlug(page)).toBe('contraluz');
    const box = await page.locator('.st-reel__item[data-activa] .st-phone').boundingBox();
    if (!box) throw new Error('No se ve el teléfono en foco');
    const y = box.y + box.height / 2;
    const x = box.x + box.width / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y, { steps: 4 });
    await page.mouse.move(x - 260, y, { steps: 8 });
    await page.mouse.up();

    await expect.poll(() => activeSlug(page)).not.toBe('contraluz');
    await expect(page.locator('.st-reel__banda')).not.toHaveAttribute('data-arrastra', '');
    await expect(page).toHaveURL(/\/en$/);
  });

  test('la colección en foco reproduce su apertura y las demás quedan en póster', async ({
    page,
  }) => {
    await page.goto('/en');
    await center(page, '.st-reel__banda');
    const live = page.locator('.st-reel__item [data-live-phone="live"]');
    await expect(live).toHaveCount(1);
    await expect(page.locator('.st-reel__item[data-activa] iframe')).toHaveAttribute(
      'src',
      '/demo/en/contraluz/invitation',
    );
    await page.getByRole('group', { name: 'Collections reel' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.st-reel__item[data-activa] iframe')).toHaveAttribute(
      'src',
      '/demo/en/velo/invitation',
    );
    await expect(live).toHaveCount(1);
  });

  test('un toque abre la demo y "Personalize" el Estudio con esa colección', async ({ page }) => {
    await page.goto('/en');
    await center(page, '.st-reel__banda');
    await expect(page.getByRole('link', { name: 'Personalize Contraluz' })).toHaveAttribute(
      'href',
      '/en/studio/contraluz',
    );
    await page.getByRole('link', { name: 'Contraluz: open the live demo' }).click();
    await expect(page).toHaveURL(/\/demo\/en\/contraluz\/invitation$/);
  });
});

test.describe('el reel fijado (escritorio, nivel cine)', () => {
  test.skip(({ isMobile }) => isMobile, 'La banda solo se fija con puntero fino');

  test('el scroll vertical mueve la banda a lo ancho', async ({ page }) => {
    await asCapableDevice(page);
    await page.goto('/en');
    await expect(page.locator('.sitio')).toHaveAttribute('data-level', 'cine');
    const track = page.locator('.st-reel__banda .mk-track');
    await expect(track).toHaveAttribute('data-mode', 'pinned');
    await expect(track).toHaveAttribute('data-pin', /sticky|fixed/);

    const top = await track.evaluate(
      (element) => element.getBoundingClientRect().top + window.scrollY,
    );
    await page.evaluate((y) => window.scrollTo({ top: y + 900, behavior: 'instant' }), top);
    await expect.poll(() => activeSlug(page)).not.toBe('contraluz');
    // Sigue fijada: la banda no se ha ido de la pantalla.
    const stage = await track.locator('.mk-track__stage').boundingBox();
    expect(Math.abs(stage?.y ?? 99)).toBeLessThan(2);

    // Arrastrar con el ratón también la mueve (avanza el scroll de la página).
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(700, 420);
    await page.mouse.down();
    await page.mouse.move(640, 420, { steps: 3 });
    await page.mouse.move(400, 420, { steps: 6 });
    await page.mouse.up();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 200);
  });
});

test.describe('cómo funciona', () => {
  test('"Write it once": el formulario se teclea con el scroll y la invitación lo recibe', async ({
    page,
  }) => {
    await page.goto('/en');
    const scene = '.st-como--escribe';
    const names = page.locator('.st-escribe__nombres');
    const venue = page.locator('.st-escribe__lugar');

    await scrubTo(page, scene, 0);
    await expect(names).toHaveText('');
    await expect(page.locator('.st-escribe__guardado')).not.toHaveAttribute('data-on', '');

    await scrubTo(page, scene, 0.3);
    await expect(names).toHaveText(/^Valeria/);
    await expect(venue).toHaveText('');
    await expect(page.locator('.st-escribe__campo[data-typing]')).toHaveCount(1);

    await scrubTo(page, scene, 1);
    await expect(names).toHaveText('Valeria & Mateo');
    await expect(page.locator('.st-escribe__fecha')).toHaveText('October 16, 2027');
    await expect(venue).toHaveText('Hacienda Los Olivos');
    // El formulario y la invitación dicen lo mismo.
    await expect(page.locator('.st-escribe__valor').first()).toHaveText('Valeria & Mateo');
    await expect(page.locator('.st-escribe__guardado')).toHaveAttribute('data-on', '');
  });

  test('"Make it yours": el scroll pulsa paletas y tipografías y la pieza cambia', async ({
    page,
  }) => {
    await page.goto('/en');
    const scene = '.st-como--elige';
    const palettes = page.getByRole('group', { name: 'Palette' }).getByRole('button');
    const fonts = page.getByRole('group', { name: 'Type' }).getByRole('button');
    const frame = page.locator('.st-elige__telefono iframe');

    await scrubTo(page, scene, 0.02);
    await expect(palettes.first()).toHaveAttribute('aria-pressed', 'true');
    // La pieza espera su turno entre las piezas vivas: con el equipo cargado tarda más.
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/invitation', { timeout: 30_000 });

    await scrubTo(page, scene, 0.2);
    await expect(palettes.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(frame).toHaveAttribute('src', '/demo/en/velo/invitation?palette=salvia');
    await expect.poll(() => accent(page)).toBe('#7C8F7A');
    await expect(page.locator('.st-elige__estado')).toContainText('Sage');

    await scrubTo(page, scene, 1);
    await expect(palettes.last()).toHaveAttribute('aria-pressed', 'true');
    await expect(fonts.last()).toHaveAttribute('aria-pressed', 'true');
    await expect(frame).toHaveAttribute('src', /palette=lavanda-perla&font=moderna$/);

    // Los chips también se pulsan a mano.
    await palettes.nth(2).click();
    await expect(frame).toHaveAttribute('src', /palette=rubor-terracota&font=moderna$/);
  });

  test('"One link per guest": los invitados caen uno a uno y el botón abre la demo como invitado', async ({
    page,
  }) => {
    await page.goto('/en');
    const scene = '.st-como--envia';
    const landed = page.locator('.st-envia__mini[data-dentro]');

    await scrubTo(page, scene, 0);
    await expect(landed).toHaveCount(0);
    await scrubTo(page, scene, 0.4);
    await expect(landed).toHaveCount(3);
    await scrubTo(page, scene, 1);
    await expect(landed).toHaveCount(6);
    await expect(page.getByRole('list', { name: 'Sample guests' })).toContainText('The Millers');

    const cta = page.getByRole('link', { name: 'Try it as a guest' });
    await expect(cta).toHaveAttribute('href', '/demo/en/contraluz/invitation#the-millers');
    await cta.click();
    await expect(page).toHaveURL(/\/demo\/en\/contraluz\/invitation#the-millers$/);
  });
});

test.describe('un diseño, tres piezas', () => {
  test('la tarjeta se despliega en tres hojas con el scroll', async ({ page }) => {
    await page.goto('/en');
    const book = page.locator('#piezas');
    await scrubTo(page, '#piezas', 0);
    await expect(book).toHaveAttribute('data-step', '0');
    await expect(book.locator('.st-piezas__hoja').nth(1)).toHaveCSS('opacity', '0');
    await scrubTo(page, '#piezas', 0.4);
    await expect(book).toHaveAttribute('data-step', '1');
    await scrubTo(page, '#piezas', 1);
    await expect(book).toHaveAttribute('data-step', '2');
    for (const name of ['Personal invitation', 'Event website', 'Shared album']) {
      await expect(book.getByRole('heading', { name })).toBeVisible();
    }
    await expect(book.locator('.st-piezas__hoja').nth(2)).toHaveCSS('opacity', '1');
  });
});

test.describe('capítulo de papel', () => {
  test('la pincelada pasa de tinta a papel con el scroll', async ({ page }) => {
    await page.goto('/en');
    const brush = page.locator('.st-pincel');
    const progress = () =>
      brush.evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--p')));
    await page.evaluate(() => {
      const element = document.querySelector('.st-pincel');
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - window.innerHeight * 0.6, behavior: 'instant' });
    });
    await expect.poll(progress).toBeGreaterThan(0);
    expect(await progress()).toBeLessThan(1);
    await center(page, '#fiestas-titulo');
    await expect.poll(progress).toBe(1);
    await expect(page.locator('.st-papel')).toHaveCSS('background-color', 'rgb(242, 236, 226)');
  });

  test('las tres tarjetas dibujan su ilustración al entrar', async ({ page }) => {
    await page.goto('/en');
    const cards = page.locator('.st-fiestas__cards');
    await expect(cards.getByRole('heading')).toHaveText(['Weddings', 'Quinceañeras', 'Sweet 16']);
    await center(page, '.st-fiestas__cards');
    await expect(cards).toHaveAttribute('data-visto', '');
    await expect
      .poll(() =>
        cards
          .locator('.st-fiestas__arte path')
          .first()
          .evaluate((path) => getComputedStyle(path).strokeDashoffset),
      )
      .toBe('0px');
  });

  test('el teléfono alterna inglés y español con un toque y lo anuncia', async ({ page }) => {
    await page.goto('/en');
    await center(page, '.st-bilingue__telefono');
    const phone = page.locator('.st-bilingue__telefono');
    await expect(phone).toHaveAttribute('data-idioma', 'en');
    await expect(phone.locator('iframe')).toHaveAttribute(
      'src',
      '/demo/en/quince-vueltas/invitation',
    );

    await phone.getByRole('button', { name: 'Show the invitation in Español' }).click();
    await expect(phone).toHaveAttribute('data-idioma', 'es');
    await expect(phone.locator('iframe')).toHaveAttribute(
      'src',
      '/demo/es/quince-vueltas/invitation',
    );
    const status = page.locator('.st-bilingue__demo [role="status"]');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(status).toHaveText('Showing the invitation in Español');

    const group = page.getByRole('group', { name: 'Invitation language' });
    await expect(group.getByRole('button', { name: /^ES/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await group.getByRole('button', { name: /^EN/ }).click();
    await expect(phone).toHaveAttribute('data-idioma', 'en');
    await expect(status).toHaveText('Showing the invitation in English');
  });
});

test.describe('precio', () => {
  test('abre en dólares con el precio de lanzamiento y cambia a pesos con aviso', async ({
    page,
  }) => {
    await page.goto('/en');
    await center(page, '.st-precio__numeral');
    const scene = page.locator('article.st-precio');
    const numeral = scene.locator('.st-precio__numeral');
    // El numeral llega por scramble y se asienta en el precio.
    await expect(numeral).toHaveText('$59');
    await expect(scene.getByText('Regular price: $79')).toBeVisible();
    await expect(scene.getByRole('heading', { name: 'Everything for your event' })).toBeVisible();

    const currency = scene.getByRole('group', { name: 'Currency' });
    await expect(currency.getByRole('button', { name: /USD/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await currency.getByRole('button', { name: /MXN/ }).click();
    await expect(numeral).toHaveText('$790');
    await expect(scene.getByText('Regular price: $990')).toBeVisible();
    const status = scene.locator('[role="status"]');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    await expect(status).toHaveText('$790 MXN, one payment per event');

    await expect(scene.getByRole('listitem')).toHaveCount(4);
    await expect(scene.getByText(/printed invitations/i)).toBeVisible();
    await scene.getByRole('link', { name: 'Create yours' }).click();
    // El Estudio abre (y, si ya había un borrador, con su colección).
    await expect(page).toHaveURL(/\/en\/studio(\/|$)/);
  });

  test('en español abre en pesos', async ({ page }) => {
    await page.goto('/es');
    await center(page, '.st-precio__numeral');
    const scene = page.locator('article.st-precio');
    await expect(scene.locator('.st-precio__numeral')).toHaveText('$790');
    await expect(
      scene.getByRole('group', { name: 'Moneda' }).getByRole('button', { name: /MXN/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('cierre', () => {
  test('tiene el Wordmark gigante, los enlaces y los interruptores', async ({ page }) => {
    await page.goto('/en');
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer.locator('.st-wordmark[data-size="xl"]')).toBeVisible();
    const nav = footer.getByRole('navigation', { name: 'Footer' });
    for (const name of ['Home', 'Collections', 'Pricing', 'Privacy', 'Terms']) {
      await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
    }
    await expect(footer.getByRole('button', { name: /Animations/ })).toBeVisible();

    const sound = footer.getByRole('button', { name: /Sound/ });
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await sound.click();
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.sessionStorage.getItem('sitio:sonido'))).toBe('on');
  });

  test('la sorpresa del Wordmark se lanza con el teclado', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en');
    const footer = page.getByRole('contentinfo');
    const egg = footer.getByRole('button', { name: /Press and hold for a surprise/ });
    const phrase = footer.locator('.st-cierre__frase');
    await egg.scrollIntoViewIfNeeded();
    await expect(phrase).toHaveText('');
    await expect(phrase).toHaveAttribute('aria-live', 'polite');

    await egg.focus();
    await page.keyboard.press('Enter');
    await expect(phrase).toHaveText('The best part of every party is who shows up.');
    // Lluvia breve de partículas (un lienzo que no estorba a los toques).
    await expect(footer.locator('canvas.st-cierre__lluvia')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('con el dedo hay que mantener 1.5 s: un toque corto no la lanza', async ({ page }) => {
    await page.goto('/en');
    const footer = page.getByRole('contentinfo');
    const egg = footer.getByRole('button', { name: /Press and hold for a surprise/ });
    const phrase = footer.locator('.st-cierre__frase');
    await egg.scrollIntoViewIfNeeded();
    const box = await egg.boundingBox();
    if (!box) throw new Error('No se ve el Wordmark');
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    await expect(footer.getByText('Keep holding…')).toBeVisible();
    await page.waitForTimeout(400);
    await page.mouse.up();
    await expect(phrase).toHaveText('');

    await page.mouse.down();
    await expect(phrase).toHaveText('The best part of every party is who shows up.', {
      timeout: 4000,
    });
    await page.mouse.up();
  });
});

test.describe('capítulos y progreso', () => {
  test('cada capítulo tiene su ancla', async ({ page }) => {
    await page.goto('/en');
    for (const id of ['portada', 'reel', 'como', 'piezas', 'fiestas', 'precio', 'cierre']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test('en escritorio, los puntos llevan a su capítulo y marcan el actual', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'En celular la barra es una línea arriba');
    await page.goto('/en');
    const rail = page.getByRole('navigation', { name: 'Chapters' });
    await expect(rail.getByRole('link')).toHaveCount(7);
    await rail.getByRole('link', { name: 'Pricing' }).click();
    await expect(rail.getByRole('link', { name: 'Pricing' })).toHaveAttribute(
      'aria-current',
      'location',
    );
    await expect(page.locator('#precio')).toBeInViewport();
    // Sobre el papel, la barra se pinta en tinta.
    await expect(page.locator('.st-progreso')).toHaveAttribute('data-puntos', 'papel');
  });

  test('en celular, la línea de arriba se llena por capítulos', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'En escritorio la barra son puntos a la derecha');
    await page.goto('/en');
    const fills = page.locator('.st-progreso__lleno');
    await expect(fills).toHaveCount(7);
    await expect(page.getByRole('navigation', { name: 'Chapters' })).toBeHidden();
    await center(page, '#piezas-titulo');
    const scale = (index: number) =>
      fills.nth(index).evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).a);
    await expect.poll(() => scale(1)).toBe(1);
    await expect.poll(() => scale(5)).toBe(0);
  });
});

test.describe('máximo de piezas vivas', () => {
  for (const mode of ['suave', 'cine'] as const) {
    test(`nunca hay más piezas vivas que el cupo (${mode})`, async ({ page, isMobile }) => {
      test.setTimeout(120_000);
      const errors = collectErrors(page);
      if (mode === 'cine') await asCapableDevice(page);
      await page.goto('/en');
      await expect(page.locator('.sitio')).toHaveAttribute('data-level', mode);
      const cap = mode === 'suave' ? 1 : isMobile ? 2 : 3;

      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      const step = (page.viewportSize()?.height ?? 800) * 0.7;
      let most = 0;
      for (let y = 0; y < height; y += step) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(420);
        const live = await page.locator('.st-phone iframe').count();
        most = Math.max(most, live);
        expect(live, `piezas vivas en y=${Math.round(y)}`).toBeLessThanOrEqual(cap);
      }
      // Y sí hubo piezas vivas en el recorrido.
      expect(most).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    });
  }
});

test.describe('movimiento reducido', () => {
  test.use({ reducedMotion: 'reduce' });

  test('el reel es una lista vertical, nada se fija y todo se lee', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en');
    await expect(page.locator('.sitio')).toHaveAttribute('data-level', 'minimo');

    // Reel: lista vertical, sin pista horizontal.
    const list = page.getByRole('list', { name: 'Collections reel' });
    await expect(list.getByRole('listitem')).toHaveCount(12);
    await expect(page.locator('.st-reel .mk-track')).toHaveCount(0);
    const boxes = await list
      .locator('.st-reel__item')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().top));
    expect(new Set(boxes.map((top) => Math.round(top))).size).toBeGreaterThan(1);
    expect(await list.evaluate((element) => getComputedStyle(element).overflowX)).toBe('visible');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    // Nada fijado: las escenas son secciones normales en su estado final.
    const stages = page.locator('.st-escena__fija');
    await expect(stages).toHaveCount(4);
    for (const stage of await stages.all()) {
      await expect(stage).toHaveCSS('position', 'relative');
    }
    await expect(page.locator('.st-escena[data-step]')).toHaveCount(0);
    await expect(page.locator('.st-escribe__nombres')).toHaveText('Valeria & Mateo');
    await expect(page.locator('.st-escribe__lugar')).toHaveText('Hacienda Los Olivos');
    await expect(page.locator('.st-envia__mini[data-dentro]')).toHaveCount(6);
    await expect(page.locator('#piezas .st-piezas__hoja').nth(2)).toHaveCSS('opacity', '1');

    // Recorre la página: ninguna pieza viva se enciende sola.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 700) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(120);
    }
    await expect(page.locator('.st-phone iframe')).toHaveCount(0);
    expect(
      await page
        .locator('.st-pincel')
        .evaluate((element) => getComputedStyle(element).getPropertyValue('--p').trim()),
    ).toBe('1');

    // El precio no hace scramble y la sorpresa solo revela la frase.
    await expect(page.locator('.st-precio__numeral')).toHaveText('$59');
    const footer = page.getByRole('contentinfo');
    await footer.getByRole('button', { name: /Press and hold for a surprise/ }).focus();
    await page.keyboard.press('Enter');
    await expect(footer.locator('.st-cierre__frase')).toHaveText(
      'The best part of every party is who shows up.',
    );
    await expect(footer.locator('canvas')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('los chips de paleta siguen funcionando a mano', async ({ page }) => {
    await page.goto('/en');
    const palettes = page.getByRole('group', { name: 'Palette' }).getByRole('button');
    await palettes.nth(1).scrollIntoViewIfNeeded();
    await palettes.nth(1).click();
    await expect(palettes.nth(1)).toHaveAttribute('aria-pressed', 'true');
    // La pidió la persona: ahora sí se enciende la pieza, con esa paleta.
    await expect(page.locator('.st-elige__telefono iframe')).toHaveAttribute(
      'src',
      '/demo/en/velo/invitation?palette=salvia',
    );
  });
});

test.describe('en un celular de 390 px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const path of ['/en', '/es']) {
    test(`${path} no se desborda a lo ancho en ningún capítulo y no hay errores`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      const errors = collectErrors(page);
      await page.goto(path);
      const overflow = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      expect(await overflow()).toBeLessThanOrEqual(1);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 600) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(150);
        expect(await overflow(), `desborde en y=${y}`).toBeLessThanOrEqual(1);
        // Nada empuja la página hacia un lado.
        expect(await page.evaluate(() => window.scrollX)).toBe(0);
      }
      // Ningún texto quedó sin traducir.
      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/\b(Home|Footer|Pricing|Nav|Common)\.[a-z][A-Za-z]+/);
      expect(errors).toEqual([]);
    });
  }

  test('los capítulos fijados caben en la pantalla', async ({ page }) => {
    await page.goto('/en');
    for (const scene of ['.st-como--escribe', '.st-como--elige', '.st-como--envia', '#piezas']) {
      await scrubTo(page, scene, 0.9);
      const fits = await page.evaluate((selector) => {
        const stage = document.querySelector(`${selector} .st-escena__fija`);
        return stage ? stage.scrollHeight <= stage.clientHeight + 1 : false;
      }, scene);
      expect(fits, `${scene} cabe en la pantalla`).toBe(true);
    }
  });
});
