import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { expect, test, type Page } from '@playwright/test';

/**
 * Pruebas de las piezas de cada colección con sus datos de ejemplo.
 *
 * No conocen el diseño de ninguna colección: solo revisan lo que el contrato
 * promete (ver `docs/COMO-AGREGAR-UNA-COLECCION.md`). Una colección nueva queda
 * cubierta en cuanto existe su carpeta.
 */

const collectionsDir = join(__dirname, '..', '..', 'src', 'collections');
const SLUGS = readdirSync(collectionsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
  .map((entry) => entry.name)
  .sort();
const PIECES = ['invitation', 'site'] as const;
const LOCALES = ['es', 'en'] as const;

/** Presupuesto de JavaScript inicial de una pieza, comprimido (sección 10 del plan). */
const INITIAL_JS_BUDGET_BYTES = 200_000;

/** Solo la versión de producción tiene pesos reales: `next dev` no comprime ni reduce. */
const IS_DEV_SERVER = !!process.env.PLAYWRIGHT_DEV_SERVER;

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

/** Recorre la página de arriba abajo para que se monten las secciones perezosas. */
async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = window.innerHeight;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
}

for (const slug of SLUGS) {
  test.describe(`colección ${slug}`, () => {
    for (const piece of PIECES) {
      for (const locale of LOCALES) {
        test(`${piece} carga en ${locale}`, async ({ page }) => {
          const errors = watchErrors(page);
          const response = await page.goto(`/demo/${locale}/${slug}/${piece}`);
          expect(response?.status()).toBe(200);

          const root = page.locator(`.cl-${slug}[data-piece="${piece}"]`);
          await expect(root).toBeVisible();
          await expect(root).toHaveAttribute('lang', locale);
          await expect(page.locator('html')).toHaveAttribute('lang', locale);
          await expect(page.locator('h1')).toHaveCount(1);

          // Las piezas de demostración no deben aparecer en buscadores.
          await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

          await scrollThrough(page);
          expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
          expect(errors).toEqual([]);
        });
      }

      test(`${piece} aguanta nombres muy largos sin desbordarse`, async ({ page }) => {
        const errors = watchErrors(page);
        await page.goto(`/demo/es/${slug}/${piece}?stress=long&motion=reduced`);
        await expect(page.locator(`.cl-${slug}`)).toBeVisible();
        // La variante de prueba llega un instante después: se espera a que esté pintada.
        await expect(page.locator(`.cl-${slug}`)).toContainText('Guadalupe');
        await scrollThrough(page);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
      });

      test(`${piece} se sostiene con los datos mínimos`, async ({ page }) => {
        const errors = watchErrors(page);
        await page.goto(`/demo/es/${slug}/${piece}?stress=minimal&motion=reduced`);
        await expect(page.locator(`.cl-${slug}`)).toBeVisible();
        await expect(page.locator('h1')).toHaveCount(1);
        await scrollThrough(page);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
      });

      test(`${piece} respeta el movimiento reducido`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const scripts: string[] = [];
        page.on('response', (response) => {
          if (response.request().resourceType() === 'script') scripts.push(response.url());
        });
        await page.goto(`/demo/es/${slug}/${piece}`, { waitUntil: 'networkidle' });
        await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
        await expect(page.locator(`.cl-${slug}`)).toHaveAttribute('data-motion', 'reduced');
        await scrollThrough(page);

        // Sin movimiento no hace falta la librería de animación: no se descarga.
        // Se reconoce por "pin-spacer", un texto que solo existe dentro de GSAP
        // ScrollTrigger (el nombre "ScrollTrigger" también lo usan las piezas).
        const bodies = await Promise.all(
          scripts.map(async (url) => (await page.request.get(url)).text()),
        );
        expect(bodies.some((body) => body.includes('pin-spacer'))).toBe(false);
        // Y el contenido se ve completo, sin esperar a ninguna animación.
        await expect(page.locator('h1')).toBeVisible();
      });
    }

    test('cambia de idioma sin recargar la página', async ({ page }) => {
      await page.goto(`/demo/es/${slug}/invitation?motion=reduced`);
      const root = page.locator(`.cl-${slug}`);
      await expect(root).toHaveAttribute('lang', 'es');

      // Si la página se recargara, esta marca desaparecería.
      await page.evaluate(() => {
        (window as unknown as { __sameDocument: boolean }).__sameDocument = true;
      });
      // El contrato pide que el control de idioma diga a qué idioma cambia.
      await root.locator('[data-switch-locale="en"]').first().click();
      await expect(root).toHaveAttribute('lang', 'en');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page).toHaveURL(new RegExp(`/demo/en/${slug}/invitation`));
      expect(
        await page.evaluate(
          () => (window as unknown as { __sameDocument?: boolean }).__sameDocument,
        ),
      ).toBe(true);
    });

    test('la invitación termina con el enlace "Create yours" y la página del evento no', async ({
      page,
    }) => {
      for (const [locale, label] of [
        ['en', 'Create yours'],
        ['es', 'Crea la tuya'],
      ] as const) {
        await page.goto(`/demo/${locale}/${slug}/invitation?motion=reduced`);
        const link = page.getByRole('link', { name: label, exact: true });
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('href', `/${locale}`);
        // Dentro del marco de las demos debe abrir la plataforma, no quedarse en el marco.
        await expect(link).toHaveAttribute('target', '_top');
        // Es lo último de la invitación: no queda ningún otro enlace después.
        const isLast = await link.evaluate((element) => {
          const links = [...document.querySelectorAll('a[href]')];
          return links[links.length - 1] === element;
        });
        expect(isLast).toBe(true);
      }

      await page.goto(`/demo/en/${slug}/site?motion=reduced`);
      await expect(page.getByRole('link', { name: 'Create yours', exact: true })).toHaveCount(0);
    });

    test('solo descarga los archivos de su propia colección', async ({ page }) => {
      const assets: string[] = [];
      page.on('response', (response) => {
        const type = response.request().resourceType();
        if (type === 'script' || type === 'stylesheet') assets.push(response.url());
      });
      await page.goto(`/demo/es/${slug}/invitation`, { waitUntil: 'networkidle' });
      await scrollThrough(page);
      await page.waitForLoadState('networkidle');

      const bodies = await Promise.all(
        assets.map(async (url) => ({ url, body: await (await page.request.get(url)).text() })),
      );
      const css = bodies.filter(({ url }) => url.split('?')[0]?.endsWith('.css'));
      expect(css.some(({ body }) => body.includes(`.cl-${slug}`))).toBe(true);

      for (const other of SLUGS.filter((candidate) => candidate !== slug)) {
        const leaked = css
          .filter(({ body }) => body.includes(`.cl-${other}`))
          .map(({ url }) => url);
        expect(leaked, `estilos de ${other} cargados en ${slug}`).toEqual([]);
      }
    });

    test('el JavaScript inicial de la invitación cabe en el presupuesto', async ({ page }) => {
      test.skip(IS_DEV_SERVER, 'El peso solo se mide contra la versión de producción.');

      const client = await page.context().newCDPSession(page);
      await client.send('Network.enable');
      const types = new Map<string, string>();
      let scriptBytes = 0;
      client.on('Network.responseReceived', (event) => types.set(event.requestId, event.type));
      client.on('Network.loadingFinished', (event) => {
        if (types.get(event.requestId) === 'Script') scriptBytes += event.encodedDataLength;
      });

      // Con movimiento reducido no se descarga la librería de animación, que en
      // el caso normal llega después del primer pintado: lo que queda es
      // exactamente el JavaScript necesario para ver y usar la invitación.
      await page.goto(`/demo/es/${slug}/invitation?motion=reduced`, { waitUntil: 'networkidle' });
      await expect(page.locator(`.cl-${slug}`)).toBeVisible();

      test.info().annotations.push({
        type: 'peso',
        description: `${slug}: ${(scriptBytes / 1000).toFixed(1)} KB de JavaScript inicial`,
      });
      expect(scriptBytes).toBeGreaterThan(0);
      expect(scriptBytes).toBeLessThanOrEqual(INITIAL_JS_BUDGET_BYTES);
    });
  });
}

test.describe('Quince Vueltas como Sweet 16', () => {
  // La demo de otro tipo de evento tiene su propia dirección y llega ya pintada
  // así desde el servidor: nada dice "XV" ni "quince" ni un instante.
  const FIFTEEN = /\bXV\b|quince|fifteen/i;

  for (const piece of PIECES) {
    for (const locale of LOCALES) {
      test(`${piece} en ${locale} habla de dieciséis`, async ({ page, request }) => {
        const url = `/demo/${locale}/quince-vueltas/${piece}/sweet16`;

        // El HTML que manda el servidor, antes de cualquier JavaScript.
        const html = await (await request.get(url)).text();
        const served = html
          .replace(/<script[\s\S]*?<\/script>/g, '')
          .replace(/<style[\s\S]*?<\/style>/g, '')
          .replace(/<head[\s\S]*?<\/head>/, '')
          .replace(/<[^>]+>/g, ' ');
        expect(served).toContain('16');
        expect(served).not.toMatch(FIFTEEN);

        const errors = watchErrors(page);
        await page.goto(`${url}?motion=reduced`, { waitUntil: 'networkidle' });
        await scrollThrough(page);
        const shown = await page.locator('.cl-quince-vueltas').innerText();
        // Sin distinguir mayúsculas: los rótulos se pintan en versalitas.
        expect(shown).toMatch(/sweet\s*16/i);
        expect(shown).not.toMatch(FIFTEEN);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
      });
    }
  }

  test('conserva el tipo de evento al cambiar de idioma', async ({ page }) => {
    await page.goto('/demo/es/quince-vueltas/invitation/sweet16?motion=reduced');
    const root = page.locator('.cl-quince-vueltas');
    await root.locator('[data-switch-locale="en"]').first().click();
    await expect(root).toHaveAttribute('lang', 'en');
    await expect(page).toHaveURL(/\/demo\/en\/quince-vueltas\/invitation\/sweet16/);
  });

  test('una colección no tiene demo de un tipo de evento que no admite', async ({ page }) => {
    await page.goto('/demo/en/contraluz/invitation/sweet16');
    await expect(page.locator('.cl-contraluz')).toHaveCount(0);
  });
});

test('las colecciones no comparten su JavaScript de diseño', async ({ browser }) => {
  test.skip(SLUGS.length < 2, 'Hace falta más de una colección.');

  const loaded = new Map<string, Set<string>>();
  for (const slug of SLUGS) {
    const page = await browser.newPage();
    const scripts = new Set<string>();
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script') scripts.add(response.url());
    });
    await page.goto(`/demo/es/${slug}/invitation?motion=reduced`, { waitUntil: 'networkidle' });
    loaded.set(slug, scripts);
    await page.close();
  }

  // Cada colección trae al menos un archivo que las demás no descargan.
  for (const slug of SLUGS) {
    const own = [...(loaded.get(slug) ?? [])].filter((url) =>
      SLUGS.every((other) => other === slug || !loaded.get(other)?.has(url)),
    );
    expect(own.length, `archivos propios de ${slug}`).toBeGreaterThan(0);
  }
});

test.describe('Promoción', () => {
  test('la demo abre otra variante de apertura con ?intro= y las historias llevan a confirmar', async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto('/demo/es/promocion/invitation?intro=historias&motion=reduced');
    const root = page.locator('.cl-promocion');
    await expect(root).toHaveAttribute('data-opening', 'historias');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();

    await page.locator('[data-intro-enter="silent"]').click();
    // Un toque por tarjeta; el último lleva a la confirmación.
    const next = root.locator('[data-stories="next"]');
    const cards = await root.locator('.mk-stories__card').count();
    expect(cards).toBeGreaterThanOrEqual(3);
    for (let card = 0; card < cards; card += 1) await next.click({ position: { x: 20, y: 300 } });
    await expect(page.locator('#pr-rsvp')).toBeInViewport();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });

  test('una variante de apertura desconocida deja la de siempre', async ({ page }) => {
    await page.goto('/demo/es/promocion/invitation?intro=no-existe&motion=reduced');
    await expect(page.locator('.cl-promocion .pr-hero')).toBeVisible();
    await expect(page.locator('.cl-promocion .mk-stories')).toHaveCount(0);
  });

  test('el birrete se lanza con el teclado y lo anuncia', async ({ page }) => {
    await page.goto('/demo/es/promocion/invitation?motion=reduced');
    await page.locator('[data-intro-enter="silent"]').click();
    const cap = page.getByRole('button', { name: 'Lanzar el birrete' });
    await cap.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.pr-toss__done')).toHaveText('¡Birrete al aire!');
  });
});
