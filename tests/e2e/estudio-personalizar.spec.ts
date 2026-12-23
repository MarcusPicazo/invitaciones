import { existsSync } from 'node:fs';
import path from 'node:path';

import { expect, test, type Page } from '@playwright/test';

/**
 * La prueba que pide la sección 6 del encargo de la etapa 2.5: una persona
 * personaliza su invitación en el Estudio, recarga y todo sigue ahí.
 *
 * Elige la colección, cambia la paleta, la tipografía, sube una foto al espacio
 * obligatorio, apaga la sección de hospedaje, baja el nivel de movimiento,
 * recarga y comprueba que se conservó y que la vista previa lo refleja en inglés
 * y en español. Corre en celular y en escritorio.
 *
 * Cada colección ofrece cosas distintas (Contraluz no pide fotos ni tiene un
 * segundo par tipográfico): los pasos que la colección no ofrece se saltan solos.
 */

interface Plan {
  collection: string;
  /** Paleta de la biblioteca que se elige y su color de firma. */
  palette: string;
  accent: string;
  /** Segundo par tipográfico de la colección, si tiene más de uno. */
  fontPair?: string;
  /** Espacio de medios obligatorio de la colección, si lo tiene. */
  requiredSlot?: string;
  /** Nivel de movimiento que se elige (el más bajo que no sea el de fábrica). */
  motion: 'suave' | 'minimo';
  /** Selector, dentro de la página del evento, de la sección de hospedaje. */
  lodging: string;
}

const PLANS: Plan[] = [
  {
    collection: 'contraluz',
    palette: 'salvia',
    accent: '#7C8F7A',
    motion: 'minimo',
    lodging: '#ctz-stay',
  },
  {
    collection: 'velo',
    palette: 'salvia',
    accent: '#7C8F7A',
    fontPair: 'romantica',
    requiredSlot: 'cover',
    motion: 'suave',
    lodging: '[data-section="lodging"]',
  },
];

/** Un PNG de 2×2 píxeles: la foto que se sube al espacio obligatorio. */
const PHOTO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP8z8Dwn4GBgYGJAQoAHxcCAr7cSwkAAAAASUVORK5CYII=',
  'base64',
);

const preview = (page: Page) => page.frameLocator('[data-testid="studio-preview-frame"]');

async function openStudio(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByTestId('studio')).toHaveAttribute('data-ready', 'true');
}

async function openStep(page: Page, step: string) {
  await page.getByTestId(`studio-tab-${step}`).click();
  await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', step);
}

async function waitSaved(page: Page) {
  await expect(page.getByTestId('studio-save-state')).toHaveAttribute('data-state', 'saved');
}

/** El borrador guardado en este navegador, tal como quedó en `localStorage`. */
async function storedDraft(page: Page) {
  return page.evaluate(() => {
    const id = window.localStorage.getItem('studio:current');
    const raw = id ? window.localStorage.getItem(`studio:draft:${id}`) : null;
    return JSON.parse(raw ?? 'null');
  });
}

for (const plan of PLANS) {
  test.describe(`Estudio: personalizar ${plan.collection}`, () => {
    test('paleta, tipografía, foto, secciones y movimiento se conservan al recargar', async ({
      page,
    }) => {
      // Las colecciones de la lista que todavía no existen se saltan solas.
      const manifest = path.join(process.cwd(), 'src/collections', plan.collection, 'manifest.ts');
      test.skip(!existsSync(manifest), `La colección ${plan.collection} todavía no existe`);

      const root = preview(page).locator(`[data-collection="${plan.collection}"]`);
      const accentInPiece = () =>
        root.evaluate((node) =>
          getComputedStyle(node).getPropertyValue('--pal-accent').trim().toUpperCase(),
        );

      await openStudio(page, `/en/studio/${plan.collection}`);
      await expect(root).toBeVisible();

      // Paleta: la vista previa se re-tiñe sin recargar.
      await openStep(page, 'palette');
      await page.getByTestId(`palette-option-${plan.palette}`).click();
      await expect(page.getByTestId(`palette-option-${plan.palette}`)).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await expect.poll(accentInPiece).toBe(plan.accent);

      // Tipografía (si la colección ofrece más de un par).
      if (plan.fontPair) {
        await openStep(page, 'type');
        await page.getByTestId(`font-pair-${plan.fontPair}`).click();
        await expect(page.getByTestId(`font-pair-${plan.fontPair}`)).toHaveAttribute(
          'aria-checked',
          'true',
        );
      }

      // Foto en el espacio obligatorio (si la colección lo tiene).
      if (plan.requiredSlot) {
        await openStep(page, 'media');
        await page
          .getByTestId(`media-slot-${plan.requiredSlot}`)
          .locator('input[type="file"]')
          .first()
          .setInputFiles({ name: 'portada.png', mimeType: 'image/png', buffer: PHOTO });
        await expect(page.getByTestId(`media-item-${plan.requiredSlot}-0`)).toBeVisible();
      }

      // Secciones: se apaga el hospedaje.
      await openStep(page, 'sections');
      const lodgingToggle = page.getByTestId('section-toggle-lodging');
      await lodgingToggle.click();
      await expect(lodgingToggle).toHaveAttribute('aria-checked', 'false');

      // Movimiento.
      await openStep(page, 'motion');
      await page.getByTestId(`motion-level-${plan.motion}`).click();
      await expect(page.getByTestId(`motion-level-${plan.motion}`)).toHaveAttribute(
        'aria-checked',
        'true',
      );

      await waitSaved(page);
      await page.reload();
      await expect(page.getByTestId('studio')).toHaveAttribute('data-ready', 'true');

      // Todo se conservó en el borrador…
      const draft = await storedDraft(page);
      expect(draft.collection).toBe(plan.collection);
      expect(draft.data.appearance.palette).toBe(plan.palette);
      expect(draft.data.appearance.motion).toBe(plan.motion);
      expect(draft.data.appearance.sections).toContainEqual({ id: 'lodging', visible: false });
      if (plan.fontPair) expect(draft.data.appearance.fontPair).toBe(plan.fontPair);
      if (plan.requiredSlot) {
        expect(draft.data.appearance.media[plan.requiredSlot]).toHaveLength(1);
      }

      // …y en los controles.
      await openStep(page, 'palette');
      await expect(page.getByTestId(`palette-option-${plan.palette}`)).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await openStep(page, 'motion');
      await expect(page.getByTestId(`motion-level-${plan.motion}`)).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await openStep(page, 'sections');
      await expect(page.getByTestId('section-toggle-lodging')).toHaveAttribute(
        'aria-checked',
        'false',
      );
      if (plan.fontPair) {
        await openStep(page, 'type');
        await expect(page.getByTestId(`font-pair-${plan.fontPair}`)).toHaveAttribute(
          'aria-checked',
          'true',
        );
      }
      if (plan.requiredSlot) {
        await openStep(page, 'media');
        await expect(page.getByTestId(`media-item-${plan.requiredSlot}-0`)).toBeVisible();
        // Con la foto puesta, "Revisar" ya no la pide.
        await openStep(page, 'review');
        await expect(page.getByTestId(`studio-check-media:${plan.requiredSlot}`)).toHaveCount(0);
      }

      // La vista previa lo refleja, en inglés y en español.
      await page.getByTestId('studio-preview-piece-site').click();
      await expect(root).toHaveAttribute('data-piece', 'site');
      const html = preview(page).locator('html');
      for (const locale of ['en', 'es'] as const) {
        await page.getByTestId(`studio-preview-locale-${locale}`).click();
        await expect(html).toHaveAttribute('lang', locale);
        await expect.poll(accentInPiece).toBe(plan.accent);
        await expect(preview(page).locator(plan.lodging)).toHaveCount(0);
      }

      // Al encender el hospedaje, vuelve.
      await openStep(page, 'sections');
      await page.getByTestId('section-toggle-lodging').click();
      await expect(preview(page).locator(plan.lodging)).toHaveCount(1);
    });
  });
}
