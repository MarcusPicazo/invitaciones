import { expect, test } from '@playwright/test';

/** Páginas públicas de la plataforma, en sus dos idiomas. */
const PAGES = [
  { es: '/es', en: '/en' },
  { es: '/es/colecciones', en: '/en/collections' },
  { es: '/es/colecciones/contraluz', en: '/en/collections/contraluz' },
  { es: '/es/colecciones/quince-vueltas', en: '/en/collections/quince-vueltas' },
  { es: '/es/precios', en: '/en/pricing' },
  { es: '/es/privacidad', en: '/en/privacy' },
  { es: '/es/terminos', en: '/en/terms' },
] as const;

/** Así se ve un texto sin traducir: "Home.title", "Pricing.features.album.title". */
const RAW_KEY =
  /\b(Meta|Common|Nav|Home|Footer|NotFound|Pieces|EventTypes|Collections|CollectionPage|CollectionChapters|Pricing|Legal)\.[a-z][A-Za-z]+/;

// La obertura de la portada solo sale en la primera visita de la sesión; sus
// pruebas están en `sitio-cimientos.spec.ts`. Aquí se da por vista.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.sessionStorage.setItem('sitio:obertura', '1'));
});

test.describe('páginas de la plataforma', () => {
  for (const pair of PAGES) {
    for (const locale of ['es', 'en'] as const) {
      const path = pair[locale];

      test(`${path} carga sin textos faltantes ni desbordes`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => {
          if (message.type() === 'error') errors.push(message.text());
        });

        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        const text = await page.locator('body').innerText();
        expect(text).not.toMatch(RAW_KEY);

        // Nada se sale por la derecha.
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
      });

      test(`${path} enlaza su versión en el otro idioma`, async ({ page }) => {
        await page.goto(path);
        const other = locale === 'es' ? 'en' : 'es';
        const href = await page
          .locator(`link[rel="alternate"][hreflang="${other}"]`)
          .getAttribute('href');
        expect(new URL(href ?? '').pathname).toBe(pair[other]);
      });
    }
  }
});

test.describe('navegación', () => {
  test('la píldora lleva a colecciones y precios', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Colecciones' })
      .click();
    await expect(page).toHaveURL(/\/es\/colecciones$/);
    // El menú se cierra solo al cambiar de página.
    await expect(page.getByRole('navigation', { name: 'Principal' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Precio' })
      .click();
    await expect(page).toHaveURL(/\/es\/precios$/);
  });

  test('cambiar de idioma conserva la página y traduce la dirección', async ({ page }) => {
    await page.goto('/es/precios');
    await page.getByRole('link', { name: 'Cambiar a English' }).click();
    await expect(page).toHaveURL(/\/en\/pricing$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One price');
  });

  test('el pie enlaza privacidad y términos', async ({ page }) => {
    await page.goto('/en');
    const footer = page.getByRole('navigation', { name: 'Footer' });
    await footer.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/en\/privacy$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy');
    await expect(page.getByText('This text is a draft')).toBeVisible();
  });
});

test.describe('catálogo', () => {
  test('filtra las colecciones por tipo de evento', async ({ page }) => {
    await page.goto('/es/colecciones');
    const filter = page.getByRole('group', { name: 'Filtrar por tipo de evento' });
    const contraluz = page.getByRole('link', { name: /Contraluz/ });
    const quince = page.getByRole('link', { name: /Quince Vueltas/ });

    await expect(filter.getByRole('button', { name: 'Todas' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(contraluz).toBeVisible();
    await expect(quince).toBeVisible();

    await filter.getByRole('button', { name: 'XV años' }).click();
    await expect(filter.getByRole('button', { name: 'XV años' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(quince).toBeVisible();
    await expect(contraluz).toHaveCount(0);

    // Quince Vueltas también sirve para Sweet 16.
    await filter.getByRole('button', { name: 'Sweet 16' }).click();
    await expect(quince).toBeVisible();
    await expect(contraluz).toHaveCount(0);

    await filter.getByRole('button', { name: 'Boda' }).click();
    await expect(contraluz).toBeVisible();
    await expect(quince).toHaveCount(0);

    await filter.getByRole('button', { name: 'Todas' }).click();
    await expect(contraluz).toBeVisible();
    await expect(quince).toBeVisible();
  });

  test('una tarjeta abre la colección y su demo en vivo', async ({ page }) => {
    await page.goto('/en/collections');
    await page.getByRole('link', { name: /Quince Vueltas/ }).click();
    await expect(page).toHaveURL(/\/en\/collections\/quince-vueltas$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Quince Vueltas' })).toBeVisible();

    // La demo vive en el teléfono de la página; se monta tras el primer gesto.
    await page.mouse.move(40, 40);
    await page.mouse.down();
    await page.mouse.up();
    const frame = page.frameLocator('.st-col__phone iframe');
    await expect(frame.locator('.cl-quince-vueltas')).toBeVisible();
    // Y se abre a pantalla completa en otra pestaña.
    await expect(page.getByRole('link', { name: /Open the live demo/ })).toHaveAttribute(
      'href',
      '/demo/en/quince-vueltas/invitation',
    );
  });

  test('Quince Vueltas deja ver su demo como Sweet 16', async ({ page }) => {
    await page.goto('/en/collections/quince-vueltas');
    const types = page.getByRole('group', { name: 'Event type on display' });
    await expect(types.getByRole('button', { name: 'Quinceañera' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Elegir el otro tipo de evento ya es pedir la demo: se monta de una vez.
    await types.getByRole('button', { name: 'Sweet 16' }).click();
    await expect(page.locator('.st-col__phone iframe')).toHaveAttribute(
      'src',
      '/demo/en/quince-vueltas/invitation/sweet16',
    );
    await expect(
      page.frameLocator('.st-col__phone iframe').locator('.cl-quince-vueltas'),
    ).toBeVisible();

    // Una colección con un solo tipo de evento no muestra ese selector.
    await page.goto('/en/collections/contraluz');
    await expect(page.getByRole('group', { name: 'Event type on display' })).toHaveCount(0);
  });
});

test.describe('precio', () => {
  test('en inglés abre en dólares con el precio de lanzamiento y cambia a pesos', async ({
    page,
  }) => {
    await page.goto('/en/pricing');
    const currency = page.getByRole('group', { name: 'Currency' });
    const main = page.getByRole('main');
    await expect(currency.getByRole('button', { name: /USD/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(main.getByText('$59', { exact: true })).toBeVisible();
    await expect(main.getByText('Launch price')).toBeVisible();
    await expect(main.getByText('Regular price: $79')).toBeVisible();

    await currency.getByRole('button', { name: /MXN/ }).click();
    await expect(currency.getByRole('button', { name: /MXN/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(main.getByText('$790', { exact: true })).toBeVisible();
    await expect(main.getByText('Regular price: $990')).toBeVisible();
    await expect(main.getByText('$59', { exact: true })).toHaveCount(0);
  });

  test('en español abre en pesos', async ({ page }) => {
    await page.goto('/es/precios');
    await expect(
      page.getByRole('group', { name: 'Moneda' }).getByRole('button', { name: /MXN/ }),
    ).toHaveAttribute('aria-pressed', 'true');
    const main = page.getByRole('main');
    await expect(main.getByText('$790', { exact: true })).toBeVisible();
    await expect(main.getByText('Precio normal: $990')).toBeVisible();
  });

  test('es un solo producto con sus cuatro cosas incluidas', async ({ page }) => {
    await page.goto('/en/pricing');
    const card = page.getByRole('article');
    await expect(card).toHaveCount(1);
    await expect(card.getByRole('listitem')).toHaveCount(4);
    for (const feature of [
      'Animated invitation for every guest',
      'Event website',
      'Guest list and RSVPs',
      'Shared album',
    ]) {
      await expect(card.getByText(feature)).toBeVisible();
    }
    await expect(card.getByText('We keep it for 6 months.')).toBeVisible();
    await expect(page.getByRole('table')).toHaveCount(0);
  });

  test('el inicio muestra el mismo precio', async ({ page }) => {
    await page.goto('/en');
    await expect(page.getByRole('article').getByText('$59', { exact: true })).toBeVisible();
  });
});

test.describe('vista previa al compartir', () => {
  for (const path of ['/es', '/en/collections/contraluz', '/es/precios']) {
    test(`${path} tiene imagen Open Graph`, async ({ page, request }) => {
      await page.goto(path);
      const image = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(image).toBeTruthy();
      const response = await request.get(
        new URL(image ?? '').pathname + new URL(image ?? '').search,
      );
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('image/png');
    });
  }

  test('robots y mapa del sitio excluyen las páginas con token', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    for (const path of ['/i/', '/a/', '/vivo/', '/demo/']) {
      expect(robots).toContain(`Disallow: ${path}`);
    }
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/es/colecciones/contraluz');
    expect(sitemap).toContain('/en/pricing');
    expect(sitemap).not.toContain('/demo/');
  });
});
