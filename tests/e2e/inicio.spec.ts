import { expect, test } from '@playwright/test';

// La obertura solo sale en la primera visita de la sesión (ver `sitio-cimientos.spec.ts`).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.sessionStorage.setItem('sitio:obertura', '1'));
});

test.describe('página de inicio', () => {
  test('la raíz abre en inglés, el idioma por defecto', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.ok()).toBe(true);
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('existe en español', async ({ page }) => {
    await page.goto('/es');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Créditos iniciales.');
  });

  test('existe en inglés', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Opening credits.');
  });

  test('el selector cambia de idioma sin perder la página', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('link', { name: 'Cambiar a English' }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.getByRole('link', { name: 'Switch to Español' }).click();
    await expect(page).toHaveURL(/\/es$/);
  });

  test('la versión por defecto para buscadores es la inglesa', async ({ page }) => {
    await page.goto('/es');
    const href = await page
      .locator('link[rel="alternate"][hreflang="x-default"]')
      .getAttribute('href');
    expect(new URL(href ?? '').pathname).toBe('/en');
  });

  test('una ruta desconocida muestra el 404 traducido', async ({ page }) => {
    const response = await page.goto('/en/esto-no-existe');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist');
  });
});

test.describe('página de inicio con el navegador en español', () => {
  test.use({ locale: 'es-MX' });

  test('la raíz abre en español', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });
});
