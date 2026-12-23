import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

/**
 * El Estudio: el menú donde se personaliza la invitación, sin cuenta ni servidor.
 *
 * Aquí se prueba el armazón: vista previa en vivo, datos, exportar, importar,
 * recargar y el enlace de vista previa. Los pasos de paleta, tipografía,
 * movimiento, secciones y fotos tienen su propia prueba.
 */

/** Colección con la que se prueba. El encargo pide "velo": cámbiala cuando exista. */
const COLLECTION = 'contraluz';
const COLLECTION_ROOT = `[data-collection="${COLLECTION}"]`;
/** Otra colección, de otro tipo de evento, para probar el cambio de colección. */
const OTHER_COLLECTION = 'quince-vueltas';

const studioPath = (locale: 'en' | 'es' = 'en') =>
  locale === 'en' ? `/en/studio/${COLLECTION}` : `/es/estudio/${COLLECTION}`;

async function openStudio(page: Page, path = studioPath()) {
  await page.goto(path);
  await expect(page.getByTestId('studio')).toHaveAttribute('data-ready', 'true');
}

/** La pieza real, dentro del marco de la vista previa. */
const preview = (page: Page) => page.frameLocator('[data-testid="studio-preview-frame"]');
const piece = (page: Page) => preview(page).locator(COLLECTION_ROOT);

async function openStep(page: Page, step: string) {
  await page.getByTestId(`studio-tab-${step}`).click();
  await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', step);
}

async function waitSaved(page: Page) {
  await expect(page.getByTestId('studio-save-state')).toHaveAttribute('data-state', 'saved');
}

async function renameHost(page: Page, name: string) {
  await openStep(page, 'details');
  const field = page.getByTestId('studio-details-host-0-name');
  // El paso se descarga aparte: si el campo ya se ve pero React aún no lo conecta, lo
  // escrito se pierde. Se reintenta hasta que la pieza muestre el nombre.
  await expect(async () => {
    await field.fill('');
    await field.fill(name);
    await expect(piece(page)).toContainText(name, { timeout: 2_000 });
  }).toPass();
}

/** Descarga el borrador con el botón Exportar y lo devuelve ya leído. */
async function exportDraft(page: Page) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('studio-export').click(),
  ]);
  const text = await readFile(await download.path(), 'utf8');
  return { name: download.suggestedFilename(), text, draft: JSON.parse(text) };
}

test.describe('Estudio: armazón', () => {
  test('abre con encabezado propio, sin el pie del sitio, y no se indexa', async ({ page }) => {
    await openStudio(page);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('footer')).toHaveCount(0);
    await expect(page.getByTestId('studio-home')).toHaveAttribute('href', '/en');
    await expect(page.getByTestId('studio-title')).toHaveText('Sofía & Mateo');
    await expect(page.getByTestId('studio-save-state')).toContainText('this browser');
    await expect(page.getByTestId('studio-export')).toBeEnabled();
    await expect(page.getByTestId('studio-import')).toBeEnabled();
  });

  test('las pestañas de los pasos se recorren con el teclado y con Anterior / Siguiente', async ({
    page,
  }) => {
    await openStudio(page);
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(10);
    await expect(page.getByTestId('studio-tab-details')).toHaveAttribute('aria-selected', 'true');

    await page.getByTestId('studio-tab-details').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('studio-tab-palette')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('studio-tab-palette')).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'review');
    await page.keyboard.press('Home');
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'guide');
    await expect(page.getByTestId('studio-prev')).toBeDisabled();

    await page.getByTestId('studio-next').click();
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'collection');
    await page.getByTestId('studio-prev').click();
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'guide');
  });

  test('sin colección en la dirección abre el paso Colección', async ({ page }) => {
    await openStudio(page, '/es/estudio');
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'collection');
    await expect(page.getByTestId(`studio-collection-${COLLECTION}`)).toBeVisible();
    // La dirección se completa con la colección del borrador.
    await expect(page).toHaveURL(/\/es\/estudio\/[a-z-]+$/);
  });

  test('en el celular los controles van en una hoja con tres alturas', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'La hoja deslizable solo existe en pantallas angostas');
    await openStudio(page);
    const studio = page.getByTestId('studio');
    const handle = page.getByTestId('studio-sheet-handle');
    await expect(studio).toHaveAttribute('data-sheet', 'half');

    await page.getByTestId('studio-sheet-bigger').click();
    await expect(studio).toHaveAttribute('data-sheet', 'full');
    await page.getByTestId('studio-sheet-smaller').click();
    await page.getByTestId('studio-sheet-smaller').click();
    await expect(studio).toHaveAttribute('data-sheet', 'peek');
    // Asomada: quedan las pestañas, y la pieza ocupa casi toda la pantalla.
    await expect(page.getByTestId('studio-tab-details')).toBeVisible();
    await expect(page.getByTestId('studio-next')).toBeHidden();

    // También con el teclado, desde el asa.
    await handle.focus();
    await page.keyboard.press('ArrowUp');
    await expect(studio).toHaveAttribute('data-sheet', 'half');
    await expect(handle).toHaveAttribute('aria-valuenow', '1');
  });
});

test.describe('Estudio: vista previa en vivo', () => {
  test('pinta la pieza real con los datos de ejemplo', async ({ page }) => {
    await openStudio(page);
    const root = piece(page);
    await expect(root).toHaveAttribute('data-piece', 'invitation');
    await expect(root).toHaveAttribute('data-mode', 'preview');
    // El Estudio muestra el nivel elegido aunque el equipo de la prueba sea modesto.
    await expect(root).toHaveAttribute('data-level', 'cine');
    await expect(root).toContainText('Mateo');
    await expect(root).toContainText('Familia Rodríguez');
  });

  test('un cambio en Datos se refleja sin recargar la pieza', async ({ page }) => {
    await openStudio(page);
    await expect(piece(page)).toContainText('Mateo');
    const frame = page.frame({ url: /\/preview\/estudio/ });
    expect(frame).not.toBeNull();
    // Una marca en la ventana de la pieza: si se recargara, desaparecería.
    await frame!.evaluate(() => {
      (window as Window & { studioMark?: string }).studioMark = 'sigue';
    });

    await renameHost(page, 'Renata');
    await expect(piece(page)).toContainText('Renata');
    await page.getByTestId('studio-details-title').fill('Renata & Mateo');
    await expect(page.getByTestId('studio-title')).toHaveText('Renata & Mateo');
    await expect(piece(page)).toContainText('Renata & Mateo');

    expect(
      await frame!.evaluate(() => (window as Window & { studioMark?: string }).studioMark),
    ).toBe('sigue');
  });

  test('un dato que no sirve no se guarda: el campo avisa y la pieza conserva el anterior', async ({
    page,
  }) => {
    await openStudio(page);
    await openStep(page, 'details');
    const name = page.getByTestId('studio-details-host-0-name');
    await name.fill('');
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveValue('');
    await expect(piece(page)).toContainText('Sofía');
    await name.fill('Lucía');
    await expect(name).not.toHaveAttribute('aria-invalid', 'true');
    await expect(piece(page)).toContainText('Lucía');
  });

  test('cambia de pieza, de idioma y de tamaño de pantalla', async ({ page }) => {
    await openStudio(page);
    const root = piece(page);
    await expect(root).toHaveAttribute('data-piece', 'invitation');
    // Ninguna colección trae álbum todavía: ese botón no existe.
    await expect(page.getByTestId('studio-preview-piece-album')).toHaveCount(0);

    await page.getByTestId('studio-preview-piece-site').click();
    await expect(root).toHaveAttribute('data-piece', 'site');
    await expect(page.getByTestId('studio-preview')).toHaveAttribute('data-piece', 'site');

    const html = preview(page).locator('html');
    await page.getByTestId('studio-preview-locale-es').click();
    await expect(html).toHaveAttribute('lang', 'es');
    await page.getByTestId('studio-preview-locale-en').click();
    await expect(html).toHaveAttribute('lang', 'en');

    const frame = page.getByTestId('studio-preview-frame');
    await page.getByTestId('studio-preview-device-desktop').click();
    await expect(frame).toHaveCSS('width', '1280px');
    await page.getByTestId('studio-preview-device-mobile').click();
    await expect(frame).not.toHaveCSS('width', '1280px');
  });

  test('el invitado de muestra se edita y "Ver apertura otra vez" vuelve a montar la pieza', async ({
    page,
  }) => {
    await openStudio(page);
    await page.getByTestId('studio-guest-toggle').click();
    await expect(page.getByTestId('studio-guest-panel')).toBeVisible();
    await page.getByTestId('studio-guest-name').fill('Tía Carmen');
    await page.getByTestId('studio-guest-passes').fill('1');
    await expect(piece(page)).toContainText('Tía Carmen');
    await expect(page.getByTestId('studio-guest-summary')).toHaveText('Tía Carmen');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('studio-guest-panel')).toBeHidden();

    const frame = page.frame({ url: /\/preview\/estudio/ });
    await frame!.evaluate((selector) => {
      document.querySelector(selector)?.setAttribute('data-marca', 'vieja');
    }, COLLECTION_ROOT);
    await expect(piece(page)).toHaveAttribute('data-marca', 'vieja');
    await page.getByTestId('studio-preview-replay').click();
    await expect(piece(page)).not.toHaveAttribute('data-marca', 'vieja');
    await expect(piece(page)).toContainText('Tía Carmen');
  });
});

test.describe('Estudio: el borrador', () => {
  test('exporta el borrador, y al recargar todo se conservó', async ({ page }) => {
    await openStudio(page);
    await renameHost(page, 'Renata');
    await page.getByTestId('studio-preview-piece-site').click();
    await waitSaved(page);

    const exported = await exportDraft(page);
    expect(exported.name).toMatch(/\.json$/);
    expect(exported.draft.version).toBe(1);
    expect(exported.draft.collection).toBe(COLLECTION);
    expect(exported.draft.data.protagonists[0].name).toBe('Renata');
    // Lo que solo vive en este navegador no viaja en el archivo.
    expect(exported.text).not.toContain('idb:');

    await page.reload();
    await expect(page.getByTestId('studio')).toHaveAttribute('data-ready', 'true');
    // El paso, el dato y la pieza que se estaba viendo siguen ahí.
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'details');
    await expect(page.getByTestId('studio-details-host-0-name')).toHaveValue('Renata');
    await expect(piece(page)).toHaveAttribute('data-piece', 'site');
    await expect(piece(page)).toContainText('Renata');
  });

  test('importa un borrador y deja volver al anterior', async ({ page }) => {
    await openStudio(page);
    const { draft } = await exportDraft(page);
    const imported = {
      ...draft,
      id: 'd-importado',
      data: {
        ...draft.data,
        title: { es: 'Ana & Luis', en: 'Ana & Luis' },
        protagonists: [{ name: 'Ana' }, { name: 'Luis' }],
      },
    };

    await page.getByTestId('studio-import-input').setInputFiles({
      name: 'borrador.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(imported)),
    });
    await expect(page.getByTestId('studio-title')).toHaveText('Ana & Luis');
    await expect(piece(page)).toContainText('Ana');
    await expect(piece(page)).not.toContainText('Sofía');
    await expect(page.getByTestId('studio-message')).toContainText('imported');

    // El borrador que estaba abierto no se perdió.
    await page.getByTestId('studio-restore').click();
    await expect(page.getByTestId('studio-title')).toHaveText('Sofía & Mateo');
    await expect(page.getByTestId('studio-replaced')).toHaveCount(0);
  });

  test('rechaza un archivo que no es un borrador y no cambia nada', async ({ page }) => {
    await openStudio(page);
    const input = page.getByTestId('studio-import-input');
    await input.setInputFiles({
      name: 'notas.json',
      mimeType: 'application/json',
      buffer: Buffer.from('esto no es un borrador'),
    });
    await expect(page.getByTestId('studio-message')).toContainText('isn’t a draft');
    await input.setInputFiles({
      name: 'otro.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ version: 1, id: 'x', data: {} })),
    });
    await expect(page.getByTestId('studio-message')).toContainText('couldn’t read');
    await expect(page.getByTestId('studio-title')).toHaveText('Sofía & Mateo');
  });

  test('el enlace de vista previa reconstruye el borrador en otro navegador', async ({
    page,
    browser,
  }) => {
    await openStudio(page);
    await renameHost(page, 'Renata');
    await openStep(page, 'review');
    await page.getByTestId('studio-share-copy').click();
    const link = await page.getByTestId('studio-share-link').inputValue();
    expect(link).toContain(`/en/studio/${COLLECTION}#d=`);

    // Otro navegador, sin nada guardado: todo sale del enlace.
    const context = await browser.newContext();
    const other = await context.newPage();
    await other.goto(link);
    await expect(other.getByTestId('studio')).toHaveAttribute('data-ready', 'true');
    await expect(piece(other)).toContainText('Renata');
    // El borrador ya quedó guardado ahí: la dirección se limpia.
    await expect(other).toHaveURL(new RegExp(`/en/studio/${COLLECTION}$`));
    await openStep(other, 'details');
    await expect(other.getByTestId('studio-details-host-0-name')).toHaveValue('Renata');
    await context.close();
  });
});

test.describe('Estudio: pasos del armazón', () => {
  test('Colección: con datos de ejemplo muestra los de la nueva; con datos propios los conserva', async ({
    page,
  }) => {
    await openStudio(page);
    const other = preview(page).locator(`[data-collection="${OTHER_COLLECTION}"]`);

    // Sin haber escrito nada, la colección nueva llega con su propio ejemplo.
    await openStep(page, 'collection');
    await expect(page.getByTestId(`studio-collection-${COLLECTION}`)).toHaveAttribute(
      'data-selected',
      'true',
    );
    await page.getByTestId(`studio-collection-${OTHER_COLLECTION}-use`).click();
    await expect(page).toHaveURL(new RegExp(`/en/studio/${OTHER_COLLECTION}$`));
    await expect(page.getByTestId('studio-collection-switched')).toBeVisible();
    await expect(other).toBeVisible();
    await expect(other).not.toContainText('Mateo');
    await expect(page.getByTestId('studio-title')).not.toHaveText('Sofía & Mateo');

    // Con datos propios, cambiar de colección los conserva.
    await page.getByTestId(`studio-collection-${COLLECTION}-use`).click();
    await expect(page.getByTestId('studio-title')).toHaveText('Sofía & Mateo');
    await renameHost(page, 'Renata');
    await openStep(page, 'collection');
    await page.getByTestId(`studio-collection-${OTHER_COLLECTION}-use`).click();
    await expect(other).toContainText('Renata');
    await waitSaved(page);

    // Y la dirección nueva abre esa misma colección al recargar.
    await page.reload();
    await expect(page.getByTestId('studio')).toHaveAttribute('data-ready', 'true');
    await expect(other).toContainText('Renata');
  });

  test('Revisar lista lo pendiente, lleva al paso que lo resuelve y Publicar va al precio', async ({
    page,
  }) => {
    await openStudio(page);
    await openStep(page, 'review');
    // Con los datos de ejemplo todavía no se puede publicar.
    await expect(page.getByTestId('studio-check-field:sample')).toBeVisible();
    await page.getByTestId('studio-check-field:sample-go').click();
    await expect(page.getByTestId('studio-panel')).toHaveAttribute('data-step', 'details');

    await page.getByTestId('studio-details-host-0-name').fill('Renata');
    await openStep(page, 'review');
    await expect(page.getByTestId('studio-check-field:sample')).toHaveCount(0);
    await expect(page.getByTestId('studio-review-ready')).toBeVisible();

    await expect(page.getByTestId('studio-publish')).toHaveAttribute('href', '/en/pricing');
    await expect(page.getByTestId('studio-publish-note')).toHaveText(
      'Available when the platform opens',
    );
  });

  test('Idiomas: quitar una traducción la pide en Revisar y la pieza muestra el original', async ({
    page,
  }) => {
    await openStudio(page);
    await openStep(page, 'languages');
    await expect(page.getByTestId('studio-languages-second')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    // Las traducciones van agrupadas en secciones plegables.
    await page.getByTestId('studio-translations-invitation').getByRole('button').first().click();
    const tagline = page.getByTestId('studio-translation-invitation.tagline');
    await expect(tagline).toHaveValue('We’re getting married');
    await tagline.fill('');
    await openStep(page, 'review');
    await expect(page.getByTestId('studio-check-translation:en')).toHaveAttribute(
      'data-blocking',
      'false',
    );

    // Sin segundo idioma, la vista previa ya no ofrece cambiarlo.
    await openStep(page, 'languages');
    await page.getByTestId('studio-languages-second').click();
    await expect(page.getByTestId('studio-preview-locale-en')).toHaveCount(0);
    await expect(preview(page).locator('html')).toHaveAttribute('lang', 'es');
  });

  test('el Estudio en español usa sus rutas y sus textos', async ({ page }) => {
    await openStudio(page, studioPath('es'));
    await expect(page.getByTestId('studio-tab-details')).toContainText('Datos');
    await expect(page.getByTestId('studio-save-state')).toContainText('este navegador');
    await openStep(page, 'review');
    await expect(page.getByTestId('studio-publish')).toHaveAttribute('href', '/es/precios');
    await expect(page.getByTestId('studio-publish-note')).toHaveText(
      'Disponible al abrir la plataforma',
    );
  });
});
