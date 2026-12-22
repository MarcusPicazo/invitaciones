import { expect, test } from '@playwright/test';

test.describe('página de inicio', () => {
  test('la raíz redirige a un idioma', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.ok()).toBe(true);
    await expect(page).toHaveURL(/\/(es|en)$/);
  });

  test('existe en español', async ({ page }) => {
    await page.goto('/es');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('créditos de apertura');
  });

  test('existe en inglés', async ({ page }) => {
    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('opening credits');
  });

  test('el selector cambia de idioma sin perder la página', async ({ page }) => {
    await page.goto('/es');
    await page.getByRole('link', { name: 'Cambiar a English' }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.getByRole('link', { name: 'Switch to Español' }).click();
    await expect(page).toHaveURL(/\/es$/);
  });

  test('una ruta desconocida muestra el 404 traducido', async ({ page }) => {
    const response = await page.goto('/en/esto-no-existe');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist');
  });
});
