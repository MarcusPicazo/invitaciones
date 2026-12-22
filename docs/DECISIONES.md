# Decisiones técnicas

Una línea por decisión. Las más recientes van abajo dentro de cada etapa.

## Etapa 0 — Cimientos

- **Nombre provisional de la marca: "Convite".** Vive en `src/config/brand.ts`; cambiarlo toma un minuto.
- **TypeScript 6.0 y no 7.x.** La versión 7 (recién salida) rompe `typescript-eslint`, que usa `eslint-config-next`. Se sube cuando haya soporte.
- **Playwright 1.66 con el Chromium ya instalado en la nube de Claude Code** mediante `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. En GitHub Actions se descarga el navegador que corresponde.
- **Las pruebas de Playwright corren contra la versión compilada** (`next build` + `next start`), no contra `next dev`, para medir lo que verá el invitado.
- **Rutas traducidas con next-intl (`pathnames`).** La carpeta interna es la española (`/colecciones`) y en inglés se muestra `/en/collections`.
- **El idioma se lee con `next/root-params`**, como recomienda next-intl 4 para Next.js 16. Por eso el layout raíz es `src/app/(site)/[locale]/layout.tsx`.
- **Dos layouts raíz con grupos de rutas:** `(site)` para la plataforma (con Tailwind) y `(pieces)` para las piezas públicas a pantalla completa (sin Tailwind, lo más ligero posible).
- **Los textos de la plataforma no viajan al navegador** (`NextIntlClientProvider messages={null}`): los componentes de cliente reciben sus textos ya traducidos como propiedades.
- **Tailwind 4 con el cargador `@tailwindcss/turbopack`**, que es lo que genera hoy `create-next-app`.
- **Tipografías de la plataforma: Fraunces (títulos) y Geist (texto).** Dos familias, con `next/font`.
- **Precios en centavos y en un solo archivo** (`src/config/plans.ts`), con las funciones que validan límites.
- **Las dos primeras colecciones quedan en nivel `standard`** para que cualquier plan pueda usarlas mientras el catálogo sea de dos. Se cambia en una línea del manifiesto de cada colección. _(Decisión de producto provisional: confirmar con Marcus.)_
- **Acciones de GitHub en su versión 7** (`checkout`, `setup-node`, `upload-artifact`), que ya corren sobre Node 24.

## Etapa 1 — Contrato y dos primeras colecciones

- **Nombres propuestos por colección.** Boda: "Contraluz" (el que se usa) o "Hora Dorada". XV: "Quince Vueltas" (el que se usa) o "Órbita". Se cambian en el `manifest.ts` de cada una. _(Marcus elige.)_
- **Las piezas son componentes de cliente que reciben todo por props.** No leen la base de datos ni conocen rutas; así la misma pieza sirve en la demo, en el editor y en vivo.
- **El idioma cambia sin recargar.** Cada pieza viaja con sus dos diccionarios (unos pocos KB) y un formateador propio (`_contract/text.ts`) en lugar del de next-intl, para no pasar de 200 KB de JavaScript.
- **Carga diferida en dos archivos:** `registry.ts` (manifiestos, ligero, lo usa el servidor) y `pieces.tsx` (piezas con `next/dynamic`). Abrir una colección no descarga el JavaScript ni el CSS de las otras; una prueba de Playwright lo verifica.
- **CSS de cada colección bajo su clase raíz `.cl-<slug>`**, sin Tailwind. Permite portar el CSS de las demos casi literal y evita choques entre colecciones.
- **Movimiento en dos capas:** la entrada en CSS (arranca en el primer pintado) y lo que depende del scroll con GSAP, que se carga después del primer pintado y nunca con movimiento reducido.
- **Movimiento reducido y modo ligero se marcan antes del primer pintado** con un script en `<head>` (`data-motion`, `data-lite` en `<html>`), para que no haya destello.
- **Fechas del evento sin librerías:** fecha y hora locales más zona horaria IANA; el instante exacto y el formato salen de `Intl` (`src/lib/datetime/zoned.ts`).
- **Demos a pantalla completa en `/demo/<idioma>/<colección>/<pieza>`**, con su propio layout raíz sin Tailwind. El catálogo las muestra dentro de un marco de teléfono con `iframe`, así la pieza se comporta igual que en un celular.
- **Tipografías de las colecciones:** se conservan las de las demos (tres familias en Contraluz, cuatro en Quince Vueltas) porque son parte del diseño, pero solo dos se precargan; el resto llega después. El verificador exige "máximo dos precargadas".
- **`collections:check` corre con Vitest** (configuración propia) y mide el peso de cada pieza con esbuild: hasta 45 KB de JavaScript y 25 KB de CSS comprimidos, sin contar React, Next.js ni GSAP.
- **Las miniaturas del catálogo se generan con un script** (`npm run collections:previews`) que toma capturas de la demo.
- **Fuera por ahora:** el formulario "sugiere una canción" de la demo de XV (necesita servidor y moderación) y los enlaces al álbum (llegan en la etapa 8).

## Etapa 2 — Página de inicio y catálogo

- **Sin botón "Crear" todavía.** El editor llega en la etapa 4; hasta entonces los llamados a la acción llevan a ver colecciones y precios. Nada de botones que no hacen nada.
- **La demo en vivo se carga hasta que la persona la toca.** Antes solo se ve la miniatura dentro del marco de teléfono. Así la página de inicio no descarga una invitación completa que quizá nadie abra.
- **La tabla de precios no escribe nada a mano:** `src/lib/pricing/plan-features.ts` convierte los límites de `plans.ts` en filas. Cambiar un límite cambia la página.
- **Moneda por idioma:** en español se muestran pesos (MXN) y en inglés dólares (USD); el visitante puede cambiarla. En la etapa 6 se afinará con el país del visitante.
- **Plan destacado: Premium.** Se cambia en `POPULAR_PLAN`. _(Decisión de producto provisional.)_
- **Privacidad y términos viven en `src/content/legal/`** como texto por idioma, con aviso visible de "borrador". Falta la revisión de un abogado (etapa 9).
- **Imágenes para compartir (Open Graph) generadas con `next/og`:** una de la marca y una por colección con los colores de su paleta. Usan copias TTF de Fraunces y Geist en `src/assets/fonts` porque `next/og` no acepta WOFF2.
- **Las claves de traducción se revisan con TypeScript** (`src/i18n/types.d.ts`): pedir un texto que no existe es un error de tipos. Además, un texto faltante detiene la compilación.
- **`hreflang`, `sitemap.xml` y `robots.txt`:** cada página enlaza su versión en el otro idioma; los buscadores no entran a `/demo`, `/e`, `/i`, `/a` ni `/vivo`.
- **Ícono del sitio provisional:** el diafragma dorado de la marca (`src/app/icon.svg`).
- **Lighthouse con `npm run lighthouse`:** mide inicio, catálogo, precios y las piezas de cada colección como celular con 4G lento. Falla si rendimiento < 85, accesibilidad < 95, LCP > 2.5 s o CLS ≥ 0.1. Corre en la revisión automática.
- **"JavaScript inicial" de la invitación = todo el JavaScript necesario para verla y usarla**, medido con movimiento reducido (sin la librería de animación, que llega después del primer pintado). Límite: 200 KB comprimidos, verificado por Playwright.
- **El control de idioma de cada pieza lleva `data-switch-locale` con el idioma al que cambia.** Así las pruebas lo encuentran sin conocer el diseño, sea un botón o un interruptor.
