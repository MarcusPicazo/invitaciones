import { expect, test, type Page } from '@playwright/test';

/**
 * Apariencia de las piezas: paletas de la biblioteca, "Mi color", par
 * tipográfico, apertura, niveles de movimiento e interruptor de animaciones.
 * Se prueba desde la demo, que acepta todo por la dirección.
 */

const root = (page: Page) => page.locator('[data-collection]');

/** Color de fondo de la pieza ya calculado por el navegador. */
const background = (page: Page) =>
  root(page).evaluate((element) => getComputedStyle(element).backgroundColor);

test('la paleta por defecto no lleva variables de la biblioteca', async ({ page }) => {
  await page.goto('/demo/en/contraluz/invitation');
  await expect(root(page)).toHaveAttribute('data-palette', 'atardecer');
  await expect(root(page)).toHaveAttribute('data-palette-mode', 'own');
  await expect(root(page)).toHaveAttribute('data-font-pair', 'editorial');
  await expect(root(page)).toHaveAttribute('data-intro-variant', 'amanecer');
  expect(await root(page).getAttribute('style')).toBeNull();
  expect(await background(page)).toBe('rgb(10, 18, 16)');
});

test('una paleta de la biblioteca re-tiñe la pieza y el fondo del documento', async ({ page }) => {
  await page.goto('/demo/en/contraluz/invitation?palette=medianoche-oro');
  await expect(root(page)).toHaveAttribute('data-palette-mode', 'tokens');
  // El fondo sale de la tinta de la paleta (#0C1222).
  expect(await background(page)).toBe('rgb(12, 18, 34)');
  expect(
    await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),
  ).toBe('rgb(12, 18, 34)');
  expect(
    await root(page).evaluate((element) => getComputedStyle(element).getPropertyValue('--ctz-sol')),
  ).toBe('#d4b46a');

  await page.goto('/demo/en/quince-vueltas/site?palette=rojo-oro');
  await expect(root(page)).toHaveAttribute('data-palette-mode', 'tokens');
  expect(await background(page)).toBe('rgb(30, 10, 12)');
});

test('Mi color cambia el acento solo sobre una paleta de la biblioteca', async ({ page }) => {
  await page.goto('/demo/en/quince-vueltas/invitation?palette=lila-plata&accent=1F6FEB');
  await expect(root(page)).toHaveAttribute('data-palette-mode', 'tokens');
  expect(await root(page).evaluate((element) => element.style.getPropertyValue('--p-accent'))).toBe(
    '#1f6feb',
  );
  expect(await root(page).evaluate((element) => element.style.getPropertyValue('--p-ink'))).toBe(
    '#231b33',
  );

  // Con una paleta propia de la colección, "Mi color" se ignora.
  await page.goto('/demo/en/quince-vueltas/invitation?palette=ultravioleta&accent=1F6FEB');
  await expect(root(page)).toHaveAttribute('data-palette', 'ultravioleta');
  await expect(root(page)).toHaveAttribute('data-palette-mode', 'own');
  expect(await root(page).getAttribute('style')).toBeNull();
});

test('una paleta, un par o una apertura que la colección no ofrece se ignoran', async ({
  page,
}) => {
  await page.goto(
    '/demo/en/contraluz/site?palette=neon-rosa&font=grotesca&intro=otra&motion=turbo',
  );
  await expect(root(page)).toHaveAttribute('data-palette', 'atardecer');
  await expect(root(page)).toHaveAttribute('data-palette-mode', 'own');
  await expect(root(page)).toHaveAttribute('data-font-pair', 'editorial');
  await expect(root(page)).toHaveAttribute('data-intro-variant', 'amanecer');
  await expect(root(page)).toHaveAttribute('data-motion-level', 'cine');
});

test('los niveles de movimiento llegan a la pieza', async ({ page }) => {
  await page.goto('/demo/en/quince-vueltas/site');
  await expect(root(page)).toHaveAttribute('data-motion-level', 'cine');
  await expect(root(page)).toHaveAttribute('data-motion', 'full');
  await expect(root(page)).toHaveAttribute('data-lite', 'false');

  // `suave` usa el modo ligero de las colecciones.
  await page.goto('/demo/en/quince-vueltas/site?motion=suave');
  await expect(root(page)).toHaveAttribute('data-motion-level', 'suave');
  await expect(root(page)).toHaveAttribute('data-motion', 'full');
  await expect(root(page)).toHaveAttribute('data-lite', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-lite', 'true');

  // `minimo` es el movimiento reducido, marcado antes del primer pintado.
  await page.goto('/demo/en/quince-vueltas/site?motion=minimo');
  await expect(root(page)).toHaveAttribute('data-motion-level', 'minimo');
  await expect(root(page)).toHaveAttribute('data-motion', 'reduced');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
});

test('el movimiento reducido del sistema manda sobre lo que pide el anfitrión', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/demo/en/contraluz/invitation?motion=cine');
  await expect(root(page)).toHaveAttribute('data-motion-level', 'minimo');
  await expect(root(page)).toHaveAttribute('data-motion', 'reduced');
});

test('apagar las animaciones se recuerda y no carga la librería de animación', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('motion-off', '1'));
  const scripts: string[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.url());
  });
  await page.goto('/demo/en/contraluz/site', { waitUntil: 'networkidle' });
  // Lo marca el script de `<head>`, antes de que React arranque.
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(root(page)).toHaveAttribute('data-motion-level', 'minimo');
  await expect(root(page)).toHaveAttribute('data-motion', 'reduced');

  const withMotion: string[] = [];
  const other = await page.context().newPage();
  await other.addInitScript(() => window.localStorage.removeItem('motion-off'));
  other.on('response', (response) => {
    if (response.request().resourceType() === 'script') withMotion.push(response.url());
  });
  await other.goto('/demo/en/contraluz/site', { waitUntil: 'networkidle' });
  await expect(root(other)).toHaveAttribute('data-motion-level', 'cine');
  // Con animaciones se descarga más JavaScript (GSAP); apagadas, no.
  expect(scripts.length).toBeLessThan(withMotion.length);
});
