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
- **Tipografías de las colecciones:** se conservan las de las demos (tres familias en Contraluz, cuatro en Quince Vueltas) porque son parte del diseño. Ninguna se precarga (ver "Cambio de modelo de negocio").
- **`collections:check` corre con Vitest** (configuración propia) y mide el peso de cada pieza con esbuild: hasta 45 KB de JavaScript y 25 KB de CSS comprimidos, sin contar React, Next.js ni GSAP.
- **Las miniaturas del catálogo se generan con un script** (`npm run collections:previews`) que toma capturas de la demo.
- **Fuera por ahora:** el formulario "sugiere una canción" de la demo de XV (necesita servidor y moderación) y los enlaces al álbum (llegan en la etapa 8).

## Etapa 2 — Página de inicio y catálogo

- **Sin botón "Crear" todavía.** El editor llega en la etapa 4; hasta entonces los llamados a la acción llevan a ver colecciones y precios. Nada de botones que no hacen nada.
- **La demo en vivo se carga hasta que la persona la toca.** Antes solo se ve la miniatura dentro del marco de teléfono. Así la página de inicio no descarga una invitación completa que quizá nadie abra.
- **Moneda por idioma:** en inglés se muestran dólares (USD) y en español pesos (MXN); el visitante puede cambiarla. En la etapa 5 se afinará con el país del visitante.
- **Privacidad y términos viven en `src/content/legal/`** como texto por idioma, con aviso visible de "borrador". Falta la revisión de un abogado (etapa 9).
- **Imágenes para compartir (Open Graph) generadas con `next/og`:** una de la marca y una por colección con los colores de su paleta. Usan copias TTF de Fraunces y Geist en `src/assets/fonts` porque `next/og` no acepta WOFF2.
- **Las claves de traducción se revisan con TypeScript** (`src/i18n/types.d.ts`): pedir un texto que no existe es un error de tipos. Además, un texto faltante detiene la compilación.
- **`hreflang`, `sitemap.xml` y `robots.txt`:** cada página enlaza su versión en el otro idioma; los buscadores no entran a `/demo`, `/e`, `/i`, `/a` ni `/vivo`.
- **Ícono del sitio provisional:** el diafragma dorado de la marca (`src/app/icon.svg`).
- **Lighthouse con `npm run lighthouse`:** mide inicio, catálogo, precios y las piezas de cada colección como celular con 4G lento. Falla si rendimiento < 85, accesibilidad < 95, LCP > 2.5 s o CLS ≥ 0.1. Corre en la revisión automática.
- **"JavaScript inicial" de la invitación = todo el JavaScript necesario para verla y usarla**, medido con movimiento reducido (sin la librería de animación, que llega después del primer pintado). Límite: 200 KB comprimidos, verificado por Playwright.
- **El control de idioma de cada pieza lleva `data-switch-locale` con el idioma al que cambia.** Así las pruebas lo encuentran sin conocer el diseño, sea un botón o un interruptor.

## Cambio de modelo de negocio (22 de diciembre de 2026)

Marcus reemplazó todo lo de planes y precios. El detalle está en `PLAN-MAESTRO.md`.

- **Un solo producto de pago único por evento.** Precios en `src/config/pricing.ts`: `PRICES` (lanzamiento USD 59 / MXN 790; normal USD 79 / MXN 990) y `ACTIVE_PRICE`, que dice cuál se cobra hoy. Terminar el lanzamiento es cambiar esa línea a `'regular'`.
- **Se borraron los planes, los niveles de colección (`tier`) y todo lo de organizadores.** No quedan tablas ni huecos en el código.
- **Inglés por defecto.** `/` abre `/en` salvo que el navegador prefiera español; `x-default` apunta al inglés; los textos se tipan desde `messages/en.json`. Las carpetas internas siguen en español (`/colecciones`): solo cambia lo que ve la gente.
- **La página de precio avisa "Publicar todavía no está disponible"** hasta que existan los pagos (etapa 5). Sin botón de compra mientras tanto.
- **Los pagos pasan a la etapa 5 y los invitados a la 6.** Como ya no hay plan gratis, publicar siempre pasa por el pago; así cada etapa deja algo completo.
- **Enlace "Create yours":** llega a la pieza como `branding` y solo a la invitación, como pidió Marcus. En español dice "Crea la tuya". Lleva al inicio de la plataforma en el idioma de la invitación, con `target="_top"` para salir del marco de las demos.
- **Sweet 16 es un tipo de evento (`sweet16`) con los mismos campos que XV.** Quince Vueltas lo admite cambiando todo lo que dice "quince" por "dieciséis". La demo de Sweet 16 tiene dirección propia (`/demo/<idioma>/quince-vueltas/<pieza>/sweet16`), se genera al compilar y usa su propia muestra de datos, para que nada diga "XV". En la página de la colección se elige con un botón.
- **La casilla "Would you also like printed invitations?" va en la etapa 4** (panel del anfitrión) y se guarda en `events.wants_print`. No se conecta ninguna imprenta.
- **Miniaturas del catálogo en cada idioma** (`preview/<pieza>.<idioma>.jpg`): la página en inglés ya no muestra una invitación en español.
- **La demo en inglés saluda a un invitado con nombre en inglés** (el primero de los datos de ejemplo que habla ese idioma).
- **Las fuentes de las colecciones ya no se precargan.** Next.js precarga por ruta, no por colección, y la ruta de una pieza sirve a todas: cada invitado descargaba además las fuentes de la otra colección (100 a 140 KB de más). El verificador exige `preload: false`.
- **GSAP espera un cuadro antes de pedirse.** Al hidratar, el primer render todavía no sabe si el invitado pidió movimiento reducido y la librería alcanzaba a descargarse.
- **Avisos de contraste que se dejan en Contraluz:** Lighthouse marca el texto duplicado que el sol recorta (no se ve) y las palabras que se encienden al bajar. Son estados del efecto, no texto ilegible. La accesibilidad queda en 96 o más.
- **En Sweet 16 la marca de Quince Vueltas es "16"** (ocupa el lugar del "XV"): 16 anillos, contador de 01 a 16 y textos de "dieciséis". Los textos que cambian con la edad viven en `occasion.quince.*` y `occasion.sweet16.*`.
- **Muestras por tipo de evento:** `sample.variants.<tipo>` en los datos de ejemplo de la colección. Sin ella, la demo de ese tipo usa la muestra principal con el tipo cambiado.
- **Lo primero que se ve nunca entra desde transparente.** Chromium cuenta un texto que aparece desde opacidad 0 hasta que termina su animación, y eso subía el LCP de Quince Vueltas a 4.5 s. Ahora entra con movimiento y se pinta desde el primer cuadro (LCP de 1 s).
- **Quince Vueltas prepara su movimiento por tandas de 7 ms** (`runMotion`), de arriba hacia abajo, para no congelar un celular modesto al cargar. El ancho final del "XV" gigante se reserva (`MARK_EM`) para que no brinque al llegar la fuente.
- **El control de idioma de Quince Vueltas son dos botones** ("EN", "ES") de 44 px, en el orden de los idiomas de la plataforma.

## Etapa 2.5 — Tanda 1: cimientos de movimiento y datos

- **La tarea programada arrancó aunque había un commit reciente en `main`.** Era el commit de Marcus que dejó listo el encargo (formato del prompt), no otra sesión trabajando: no había ramas `etapa25/…` ni PR abiertos.
- **Compilar sin Google Fonts:** la nube de Claude Code no llega a `fonts.googleapis.com`. `node scripts/fuentes-sin-red.mjs <comando>` instala las familias desde npm (Fontsource) y las sirve en local. Solo para compilar y probar aquí; en GitHub Actions y producción vienen de Google.
- **Paletas de la biblioteca como variables `--p-*`.** `PieceRoot` las pone en el `style` de la pieza (`data-palette-mode="tokens"`) y cada colección las mapea a sus colores en un bloque CSS. Incluye tonos ya corregidos para texto (`--p-accent-on-ink`, `--p-accent-on-base`, `--p-on-accent`, `--p-accent-fill`, `--p-on-soft`).
- **Cuatro paletas no llegan a 4.5 de contraste con texto sobre su acento** (`salvia`, `rubor-terracota`, `piedra-cobre`, `esmeralda-oro`). No se cambió ningún color de la tabla: para texto chico sobre relleno se usa `--p-accent-fill`, que sí pasa.
- **"Mi color" solo se aplica sobre una paleta de la biblioteca** (conserva su fondo y su texto, cambia el acento y deriva los tonos de apoyo). El Estudio cambia a una de biblioteca antes de activarlo.
- **La versión de los datos (`EVENT_DATA_VERSION`) sigue en 1:** todo lo nuevo de `appearance` es opcional o tiene valor por defecto.
- **Las colecciones existentes obedecen los tres niveles sin tocar su código:** `minimo` les llega como movimiento reducido y `suave` como modo ligero. Con `cine` (por defecto) nada cambia.
- **Contraluz y Quince Vueltas NO muestran el interruptor "Animaciones ON/OFF"** porque sería un cambio visible. Las colecciones nuevas sí. _(Pregunta para Marcus: ¿se agrega también a esas dos?)_
- **En esas dos colecciones el Estudio podrá ocultar secciones pero no reordenarlas** (`sectionOrder: false`): reordenar exigiría tocar su diseño.
- **El atributo de la variante de apertura es `data-intro-variant`**, porque Contraluz y Quince Vueltas ya usan `data-intro` para la fase de su apertura.
- **Sol de Contraluz con paletas nuevas:** usa el acento aclarado hasta que se lea sobre el fondo (en `vino-rosa-viejo` queda frambuesa, en `salvia` verde salvia). _(Marcus puede pedir otro tono por paleta.)_
- **Límites de medios:** video ≤ 15 s y ≤ 6 MB, imagen ≤ 12 MB antes de redimensionar, audio ≤ 60 s y ≤ 3 MB (el audio no venía en el encargo).
- **motion-kit:** un archivo por módulo en `src/collections/_runtime/motion-kit/` (el kit entero pesa 17.8 KB de JS comprimido); su guía es el `README.md` de esa carpeta. `Track` y `Stories` son carruseles nativos con `scroll-snap` (funcionan sin JavaScript); `Scene` y `FrameSequence` se fijan con `position: sticky`.
- **`/dev/motion-kit` solo existe en desarrollo** o al compilar con `NEXT_PUBLIC_DEV_PAGES=1` (lo usan las pruebas). En producción responde 404.
- **Capturas comparativas:** `scripts/capturas-comparativas.mjs` (reloj detenido, azar con semilla, movimiento reducido). Resultado de la tanda 1 en `docs/capturas/etapa-2-5/tanda-1/comparativa/`.
- **Pendiente de revisar:** intermitencia que ya existía en `main`: en la página del evento de Quince Vueltas en celular, con movimiento reducido, el nombre de la portada a veces tarda en pintarse.
