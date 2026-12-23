import { expect, test, type Page } from '@playwright/test';

/**
 * Pruebas de la biblioteca de movimiento sobre su página interna
 * (`/dev/motion-kit`, que solo existe si se compila con `NEXT_PUBLIC_DEV_PAGES=1`).
 *
 * Lo que importa: con movimiento reducido o en el nivel `minimo` NADA se anima
 * y todo se lee; en `cine` los módulos sí arrancan.
 */

const DEMO = '/dev/motion-kit';

/** Textos que solo existen dentro de cada librería (sobreviven a la minificación). */
const GSAP_MARK = 'pin-spacer';
const LENIS_MARK = 'lenis-scrolling';

declare global {
  interface Window {
    __mkDraws: number;
  }
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

function watchScripts(page: Page): string[] {
  const scripts: string[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.url());
  });
  return scripts;
}

/** Qué librerías de movimiento se descargaron hasta ahora. */
async function loadedLibraries(page: Page, scripts: string[]) {
  const bodies = await Promise.all(
    [...new Set(scripts)].map(async (url) => (await page.request.get(url)).text()),
  );
  return {
    gsap: bodies.some((body) => body.includes(GSAP_MARK)),
    lenis: bodies.some((body) => body.includes(LENIS_MARK)),
  };
}

/** Cuenta cada operación de dibujo en cualquier canvas 2D de la página. */
async function countCanvasDraws(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.__mkDraws = 0;
    const proto = CanvasRenderingContext2D.prototype as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    for (const method of ['clearRect', 'fillRect', 'drawImage', 'fill', 'stroke', 'fillText']) {
      const original = proto[method];
      if (!original) continue;
      proto[method] = function (this: unknown, ...args: unknown[]) {
        window.__mkDraws += 1;
        return original.apply(this, args);
      };
    }
  });
}

const canvasDraws = (page: Page) => page.evaluate(() => window.__mkDraws);

/** Recorre la página de arriba abajo, como un invitado que la lee completa. */
async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    window.scrollTo(0, 0);
  });
}

/**
 * Animaciones en curso que NO son un fundido: cualquier animación o transición
 * CSS (o de la Web Animations API) que toque algo distinto de la opacidad.
 */
async function movingAnimations(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const FADE = new Set(['opacity', 'visibility']);
    const META = new Set(['offset', 'computedOffset', 'easing', 'composite']);
    return document
      .getAnimations()
      .filter((animation) => animation.playState === 'running')
      .flatMap((animation) => {
        const effect = animation.effect as KeyframeEffect | null;
        const properties = new Set<string>();
        for (const frame of effect?.getKeyframes() ?? []) {
          for (const key of Object.keys(frame)) if (!META.has(key)) properties.add(key);
        }
        const moving = [...properties].filter((property) => !FADE.has(property));
        if (moving.length === 0) return [];
        const target = effect?.target;
        const where = target instanceof Element ? `${target.tagName}.${target.className}` : '?';
        return [`${where}: ${moving.join(', ')}`];
      });
  });
}

/**
 * Textos que están en el HTML pero no se ven: transparentes, escondidos o
 * recortados por una animación que no terminó. No cuenta lo que es adorno
 * (`aria-hidden`) ni el texto que es solo para lectores de pantalla.
 */
async function hiddenTexts(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const hidden: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const parent = node.parentElement;
      if (!text || !parent) continue;
      if (parent.closest('script, style, noscript, [aria-hidden="true"], .mk-sr')) continue;

      let opacity = 1;
      let reason = '';
      for (let element: Element | null = parent; element; element = element.parentElement) {
        const style = getComputedStyle(element);
        opacity *= Number(style.opacity);
        if (style.display === 'none') reason = 'display: none';
        if (style.visibility === 'hidden') reason = 'visibility: hidden';
        if (style.clipPath !== 'none') reason = `clip-path: ${style.clipPath}`;
      }
      // Un texto atenuado a propósito (una pista, un capítulo que aún no llega)
      // se lee; uno a medio revelar, no.
      if (!reason && opacity < 0.5) reason = `opacity: ${opacity.toFixed(2)}`;
      const box = parent.getBoundingClientRect();
      if (!reason && (box.width === 0 || box.height === 0)) reason = 'sin tamaño';
      if (reason) hidden.push(`"${text.slice(0, 40)}" (${reason})`);
    }
    return hidden;
  });
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

const STILL_MODES = [
  { name: 'con prefers-reduced-motion', query: '', reduceMotion: true },
  { name: 'con ?level=minimo', query: '?level=minimo', reduceMotion: false },
  { name: 'con ?motion=reduced', query: '?motion=reduced', reduceMotion: false },
];

for (const mode of STILL_MODES) {
  test(`${mode.name} ninguna animación corre y todo se lee`, async ({ page }) => {
    const errors = watchErrors(page);
    const scripts = watchScripts(page);
    await countCanvasDraws(page);
    if (mode.reduceMotion) await page.emulateMedia({ reducedMotion: 'reduce' });

    const response = await page.goto(`${DEMO}${mode.query}`, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByTestId('level')).toHaveText('minimo');
    await expect(page.locator('.dk')).toHaveAttribute('data-motion-level', 'minimo');
    if (mode.query !== '?level=minimo') {
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
    }

    // La apertura muestra su texto y se quita con un toque (un fundido).
    const intro = page.getByRole('dialog', { name: 'Bienvenida' });
    await expect(intro.getByText('Familia Rodríguez')).toBeVisible();
    await intro.getByRole('button', { name: 'Entrar sin sonido' }).click();
    await expect(intro).toHaveCount(0);
    await expect(page.getByTestId('intro-result')).toHaveText('Entró sin sonido.');

    await scrollThrough(page);

    // Los módulos siguen funcionando sin animación.
    await page.locator('[data-curtain="bands"]').click();
    await expect(page.getByTestId('curtain-chapter')).toContainText('Capítulo II');
    await page.locator('[data-ritual="stamp"] [data-mk-confirm]').click();
    await page.locator('[data-ritual="hold"] [data-mk-confirm]').click();
    await expect(page.getByTestId('confirm-result')).toContainText('stamp, hold');
    await page.locator('.mk-stories-viewport').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.mk-stories > .mk-sr')).toHaveText('2 de 4');
    await expect(page.locator('.mk-curtain[data-state="idle"]')).toHaveCount(5);

    // 1. No se descargó GSAP ni Lenis.
    expect(await loadedLibraries(page, scripts)).toEqual({ gsap: false, lenis: false });

    // 2. No hay animaciones en curso que no sean fundidos (se revisa varias veces).
    const moving = new Set<string>();
    for (let check = 0; check < 6; check += 1) {
      for (const animation of await movingAnimations(page)) moving.add(animation);
      await page.waitForTimeout(150);
    }
    expect([...moving]).toEqual([]);

    // 3. No hay lienzos animados: ni existen ni se dibuja un solo cuadro.
    await expect(page.locator('canvas')).toHaveCount(0);
    const draws = await canvasDraws(page);
    await page.waitForTimeout(500);
    expect(await canvasDraws(page)).toBe(draws);
    expect(draws).toBe(0);
    await expect(page.locator('video')).toHaveCount(0);

    // 4. Todo el texto se ve.
    expect(await hiddenTexts(page)).toEqual([]);
    for (const text of ['Nos casamos', 'Hacienda San Gabriel', 'Nuestra historia', 'Celebremos']) {
      await expect(page.getByText(text, { exact: true }).first()).toBeAttached();
    }

    // Sin secciones fijadas, sin modo Cine, sin cursor propio.
    await expect(page.locator('.mk-scene-pin')).toHaveCSS('position', 'relative');
    await expect(page.locator('[data-mk-cine]')).toHaveCount(0);
    await expect(page.locator('.mk-cursor')).toHaveCount(0);

    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test('en nivel cine los módulos arrancan', async ({ page }) => {
  const errors = watchErrors(page);
  const scripts = watchScripts(page);
  await countCanvasDraws(page);

  const response = await page.goto(`${DEMO}?level=cine`, { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(200);
  await expect(page.getByTestId('level')).toHaveText('cine');
  await expect(page.locator('h1')).toHaveCount(1);

  // GSAP y Lenis llegan después del primer pintado.
  await expect
    .poll(() => loadedLibraries(page, scripts), { timeout: 15_000 })
    .toEqual({ gsap: true, lenis: true });

  // Intro: entrar con sonido desbloquea el audio, y la apertura se salta.
  const intro = page.getByRole('dialog', { name: 'Bienvenida' });
  await intro.getByRole('button', { name: 'Entrar con sonido' }).click();
  await expect(intro).toHaveAttribute('data-phase', 'opening');
  await intro.getByRole('button', { name: 'Saltar' }).click();
  await expect(intro).toHaveCount(0);
  await expect(page.getByTestId('sound-state')).toHaveText('Desbloqueado, con sonido.');
  await expect(page.locator('[data-mk-sound]').first()).toHaveAttribute('aria-pressed', 'true');
  // El sonido se apaga para el resto de la prueba (y queda guardado).
  await page.locator('[data-mk-sound]').first().click();
  await expect(page.getByTestId('sound-state')).toHaveText('Desbloqueado, en silencio.');
  expect(await page.evaluate(() => localStorage.getItem('mk-sound-muted'))).toBe('1');

  // Curtain: cubre, cambia el contenido y descubre.
  const bands = page.locator('.dk-box .mk-curtain[data-variant="bands"]');
  await page.locator('[data-curtain="bands"]').click();
  await expect(bands).not.toHaveAttribute('data-state', 'idle');
  await expect(page.getByTestId('curtain-chapter')).toContainText('Capítulo II');
  await expect(bands).toHaveAttribute('data-state', 'idle');

  // SplitReveal: al entrar en pantalla, SplitText ya partió el texto.
  await page.locator('#demo-split').scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.locator('#demo-split [data-mk-split] div').count(), { timeout: 15_000 })
    .toBeGreaterThan(3);

  // Scene: el scroll mueve el avance de la escena fijada.
  await expect(page.locator('.mk-scene-pin')).toHaveCSS('position', 'sticky');
  await page.evaluate(() => {
    const scene = document.querySelector('.mk-scene');
    if (!scene) return;
    const box = scene.getBoundingClientRect();
    window.scrollTo(0, box.top + window.scrollY + box.height * 0.4);
  });
  await expect
    .poll(() =>
      page.evaluate(() =>
        Number(
          document.querySelector<HTMLElement>('.mk-scene')?.style.getPropertyValue('--mk-progress'),
        ),
      ),
    )
    .toBeGreaterThan(0.05);

  // Rail: marca el capítulo en curso.
  await page.locator('#dk-2021').scrollIntoViewIfNeeded();
  await expect(page.locator('.mk-rail-link[aria-current="step"]')).toHaveCount(1);

  // Particles: el lienzo dibuja cuadros nuevos mientras está en pantalla.
  await page.locator('#demo-particles').scrollIntoViewIfNeeded();
  await expect(page.locator('canvas.mk-particles')).toBeVisible();
  const before = await canvasDraws(page);
  await expect.poll(() => canvasDraws(page), { timeout: 15_000 }).toBeGreaterThan(before + 50);
  await page.locator('[data-burst]').click();

  // ParticleMonogram: las partículas toman el lugar del texto.
  await page.locator('#demo-monogram').scrollIntoViewIfNeeded();
  await expect(page.locator('.mk-monogram')).toHaveAttribute('data-live', '', { timeout: 15_000 });

  // MediaFrame: el video se monta al entrar en pantalla, sin audio y en bucle.
  await page.locator('#demo-media').scrollIntoViewIfNeeded();
  const video = page.locator('.mk-media video');
  await expect(video).toHaveCount(1);
  expect(await video.evaluate((element: HTMLVideoElement) => element.muted && element.loop)).toBe(
    true,
  );
  await expect(page.locator('.mk-media[data-kind="fallback"]')).toContainText('A · M');

  // FrameSequence: dibuja un cuadro en su canvas.
  await page.locator('#demo-frames').scrollIntoViewIfNeeded();
  await expect(page.locator('.mk-frames')).toHaveAttribute('data-live', '', { timeout: 15_000 });

  // Stories: toque a la derecha avanza, a la izquierda regresa.
  const stories = page.locator('.mk-stories-viewport');
  await stories.scrollIntoViewIfNeeded();
  const box = await stories.boundingBox();
  if (!box) throw new Error('Stories no tiene tamaño');
  await stories.click({ position: { x: box.width * 0.75, y: box.height * 0.7 } });
  await expect(page.locator('.mk-stories > .mk-sr')).toHaveText('2 de 4');
  await stories.click({ position: { x: box.width * 0.2, y: box.height * 0.7 } });
  await expect(page.locator('.mk-stories > .mk-sr')).toHaveText('1 de 4');

  // Confirm: sello de un toque; mantener presionado necesita tiempo.
  await page.locator('[data-ritual="stamp"] [data-mk-confirm]').click();
  await expect(page.getByTestId('confirm-result')).toContainText('stamp');
  const hold = page.locator('[data-ritual="hold"] [data-mk-confirm]');
  await hold.click();
  await expect(page.getByTestId('confirm-result')).not.toContainText('hold');
  await hold.dispatchEvent('pointerdown', { button: 0, pointerType: 'mouse' });
  await expect(page.locator('[data-ritual="hold"]')).toHaveAttribute('data-state', 'done', {
    timeout: 5_000,
  });
  await expect(page.getByTestId('confirm-result')).toContainText('hold');

  // Modo Cine: recorre la página solo y se detiene al tocar.
  await page.evaluate(() => window.scrollTo(0, 0));
  const cine = page.locator('[data-mk-cine]');
  await cine.click();
  await expect(cine).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 15_000 })
    .toBeGreaterThan(40);
  await page.mouse.wheel(0, 10);
  await expect(cine).toHaveAttribute('aria-pressed', 'false');

  // El interruptor visible apaga todo: nivel mínimo, sin lienzos.
  await page.evaluate(() => window.scrollTo(0, 0));
  const toggle = page.locator('[data-mk-toggle]');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByTestId('level')).toHaveText('minimo');
  await expect(page.locator('canvas')).toHaveCount(0);

  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test('en nivel suave los lienzos limitan el devicePixelRatio a 1.5', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  await page.goto(`${DEMO}?level=suave`, { waitUntil: 'networkidle' });
  await expect(page.getByTestId('level')).toHaveText('suave');
  await page.locator('#demo-particles').scrollIntoViewIfNeeded();
  const canvas = page.locator('canvas.mk-particles');
  await expect(canvas).toBeVisible();
  await expect
    .poll(() =>
      canvas.evaluate((element: HTMLCanvasElement) => element.width / element.clientWidth),
    )
    .toBeCloseTo(1.5, 1);
  await context.close();
});
