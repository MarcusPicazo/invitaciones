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
