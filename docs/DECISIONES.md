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

- **La tarea programada arrancó aunque había un commit reciente en `main`.** Era el de Marcus con el encargo de esta etapa (sin ramas ni PR de otra sesión), no otra sesión trabajando.
- **Compilar sin red: `npm run build:offline` y `npm run dev:offline`.** La nube de Claude Code no deja bajar las fuentes de Google, así que se usan copias locales (Fontsource, desde npm) solo para probar. GitHub Actions y producción siguen usando las fuentes reales.
- **Lenis es la única dependencia nueva** (scroll suave). GSAP y sus plugins ya estaban; se cargan siempre después del primer pintado.
- **Un solo reloj:** todo lo animado pide su cuadro con `onTick` (sobre `gsap.ticker`). En nivel `minimo` no se carga GSAP ni corre ningún cuadro; una prueba de Playwright lo verifica.
- **Los textos de la biblioteca viven en la propia biblioteca** (`motion-kit/messages`): "Entrar con sonido", "Saltar", "Animaciones"… Así las 12 colecciones dicen lo mismo.
- **`/dev/motion-kit` solo existe al desarrollar o con `ENABLE_DEV_PAGES=1`** (la revisión automática lo activa para sus pruebas). En producción responde 404.
- **`Scene` y `Track` se fijan con `position: sticky`** y GSAP solo lleva el avance: es más suave en celulares que el "pin" de ScrollTrigger, que queda de respaldo.
- **Los sonidos cortos (sello, campanita) se generan en el navegador**, sin archivos de audio. En iPhone la música entra y sale sin fundido (Safari no deja cambiar el volumen).
- **Las paletas llegan a la pieza como variables `--pal-*`** y cada colección las reparte en las suyas. Junto con los cinco colores viajan versiones ya ajustadas para leerse (`--pal-accent-on-ink`, `--pal-on-accent`…): así el contraste AA se resuelve una vez, con prueba.
- **El manifiesto separa `palettes` (propias) y `libraryPalettes` (ids de la biblioteca)** en lugar de mezclarlas en una lista: se valida mejor y el catálogo las junta con `collectionPalettes()`.
- **Campos nuevos de `appearance` opcionales o con valor por defecto**, para que los eventos ya guardados sigan valiendo. `motion` vale `cine` si no se dice otra cosa.
- **"Mi color" parte de una paleta de la biblioteca** (de ahí salen el fondo y el texto) y deriva el color de apoyo y el tono suave con el mismo tono. Si el color no se distingue del fondo, se propone el más cercano que sí.
- **Contraluz con paletas nuevas:** el sol toma el color de firma, aclarado lo justo para que el texto oscuro se lea encima. En "Vino y rosa viejo" eso lo vuelve un rosa intenso: un sol color vino sobre fondo vino no se vería.
- **Quince Vueltas con paletas nuevas:** el color principal es el de firma, oscurecido lo justo para que el texto claro se lea encima (el oro rosa queda terracota; el lila, violeta).
- **Contraluz y Quince Vueltas no muestran el interruptor "Animaciones"** ni cambian el orden de sus secciones: sería un cambio visible. Las 10 colecciones nuevas sí lo llevan. _(Pregunta para Marcus: ¿lo quiere también en esas dos?)_
- **Contraluz y Quince Vueltas declaran solo dos niveles de movimiento** (`cine` y `minimo`): su diseño no distingue `suave`. Un celular modesto las ve completas, como hasta hoy.
- **"Idéntico" se demuestra con huellas:** `scripts/visual-compare.mjs` captura cada pieza con el reloj congelado y compara el SHA-256 de cada imagen antes y después. El informe está en `docs/capturas/etapa-2-5/tanda-1/COMPARACION.md`; en el repositorio se guarda una copia ligera de las capturas, no las 48 originales (36 MB).
- **Lighthouse se queda con el umbral de 85 para las dos colecciones existentes** (Contraluz mide 85–90 y no se puede tocar). Las colecciones nuevas deberán dar 90 o más.
- **Dos sesiones coincidieron en la tanda 1.** La tarea programada lanzó otra a las 6 horas porque esta aún no había subido nada. Quedó el trabajo de esta (completo y probado); de la otra se retiraron tres archivos que repetían lo mismo. Desde ahora cada avance se sube enseguida y el pull request se abre al empezar la tanda.

## Etapa 2.5 — Tanda 2: Estudio

- **La vista previa es la pieza real dentro de un `<iframe>` del mismo origen** (`/preview/estudio`), no un componente suelto. Las piezas ocupan toda la pantalla (unidades de viewport, `position: fixed`, reglas `:root:has(...)`): solo dentro de un marco se comportan como en un celular de 390 px estando en una pantalla grande, y Contraluz y Quince Vueltas no se pueden tocar. El Estudio le manda el borrador con `postMessage` en cada cambio y la pieza se vuelve a pintar al instante, sin recargar.
- **La vista previa no espera mensajes para pintar:** al cargar lee el borrador de `localStorage` (y los medios de IndexedDB, que comparte con el Estudio por ser el mismo origen). Los mensajes solo traen los cambios.
- **En la vista previa, lo que no cambió conserva su identidad** (`reuse` en `src/lib/studio/reuse.ts`). Las piezas rehacen su animación cuando reciben un objeto de datos nuevo; sin esto, cada mensaje repetido reiniciaba la apertura.
- **`/preview` queda fuera del proxy de idiomas, de `robots.txt` y del mapa del sitio**, igual que `/demo`. Tiene su propio layout raíz sin Tailwind.
- **El Estudio no lleva el encabezado ni el pie del sitio.** Para eso las páginas normales se movieron al grupo de rutas `(site)/[locale]/(web)/`, que es quien los pinta; las direcciones no cambian. El Estudio vive en `(site)/[locale]/estudio/` con su encabezado propio.
- **El Estudio es la única parte cuyos textos viajan al navegador**, y solo los espacios `Studio`, `StudioPanel`, `EventTypes` y `Pieces` (lo decide `estudio/layout.tsx`). Todo ahí es interactivo; el resto de la plataforma sigue con `messages={null}`.
- **Rutas del Estudio marcadas como herramienta** (`toolPathnames` en `routing.ts`): llevan `noindex` y la prueba del mapa del sitio las excluye a propósito.
- **Borrador:** `studio:draft:<id>` y `studio:current` en `localStorage`, guardado 300 ms después del último cambio y al salir de la página. El paso abierto y los controles de la vista previa se recuerdan por pestaña (`sessionStorage`, `studio:ui`).
- **`update` guarda lo que la persona escribió tal cual, si cumple el esquema** (no la versión recortada), para que un espacio al final no "desaparezca" mientras escribe. Los datos se normalizan al exportar, compartir y volver a leer.
- **Un dato que no cumple no se guarda, pero el campo conserva lo escrito y lo dice** (`TextInput`). La vista previa se queda con el último valor válido.
- **Datos de ejemplo sin tocar (`fromSample`, campo nuevo y opcional del borrador):** mientras el anfitrión no escriba nada suyo, cambiar de colección muestra el ejemplo de la colección nueva (nadie quiere ver la boda de muestra en un diseño de XV años). En cuanto escribe algo, sus datos se conservan siempre. Con datos de ejemplo no se puede publicar: es el primer pendiente de "Revisar".
- **La dirección manda al abrir** (`/studio/<colección>` cambia el borrador a esa colección), salvo que el cambio se llevara fotos: entonces el borrador se queda como está y se abre el paso "Colección", que pregunta antes.
- **Un espacio de medios de un solo archivo se reemplaza al subir otro;** `slot-full` solo aplica a los espacios de varios archivos.
- **Al quitar un medio o cambiar de colección se borra su archivo de IndexedDB,** y al arrancar se limpian los archivos a los que ya no apunta ningún borrador guardado.
- **Enlace de vista previa:** el borrador va en el fragmento `#d=` (nunca llega al servidor), comprimido con `CompressionStream` (`z.`) o sin comprimir si el navegador no puede (`j.`). Las fotos y los videos locales no viajan. `shareUrl()` da la versión sin comprimir al instante y `createShareUrl()` la comprimida.
- **Abrir un borrador compartido o importar uno no borra el que ya había:** queda guardado y el encabezado ofrece "Volver a mi borrador".
- **Pendientes para publicar ("Revisar"):** datos de ejemplo, fecha ya pasada, ningún lugar, fecha límite de confirmación posterior al evento, espacios de medios obligatorios vacíos y contraste de "Mi color". Las traducciones que faltan son sugerencia.
- **Cada paso del panel se descarga aparte y dentro de su propio `<Suspense>`.** Sin eso, abrir una pestaña suspendía el Estudio entero y React volvía a conectar todos sus efectos. Los pasos restantes se descargan en un rato libre.
- **Hoja de controles del celular con tres alturas** (asomada, media, completa): se arrastra, tiene botones de subir y bajar y se maneja con flechas. La pieza conserva su altura completa y se encoge en lugar de recortarse.
- **El Estudio solo anima un fundido al cambiar de paso.** La hoja cambia de altura sin animación.
- **La prueba de la sección 6 se escribió con un plan por colección** (`estudio-personalizar.spec.ts`). El encargo la pide con Velo, que llega en la tanda 3: hoy corre con Contraluz (paleta `salvia`, hospedaje apagado, nivel `minimo`, recarga, vista previa en inglés y español) y el plan de Velo (con tipografía, foto obligatoria y nivel `suave`) ya está escrito y se activa solo cuando exista la colección.
- **Relevo de la tanda 2:** la sesión que la empezó se apagó con el Estudio ya construido y el PR en borrador. Esta sesión lo revisó, agregó la prueba de la sección 6 y las capturas, y lo fusionó.
- **El panel del invitado de muestra ya no se cierra cuando la ventana pierde el foco.** Algunas piezas ponen el foco en su apertura al pintarse con el invitado nuevo y el panel se cerraba a media palabra (la prueba fallaba a ratos). Ahora se cierra con Escape, al tocar fuera o al tocar la pieza, y el cursor vuelve al campo si la pieza se lo lleva.

## Etapa 2.5 — Tanda 3: Velo, Jardín Nocturno, Carta y Marea

- **Con movimiento reducido la biblioteca ya no descarga GSAP nunca.** Varios módulos (`Curtain`, `SplitReveal`, `MediaFrame`) lo pedían al montarse, antes de que React supiera el nivel real; ahora el reloj mira lo que dejó escrito el guion previo al pintado (`<html data-motion>`). Lo poco que aún necesita un reloj en ese caso (el fundido de la música) usa el del navegador.
- **La demo y las miniaturas admiten la pieza álbum** en las colecciones que la declaran. Es una vista estática con ilustraciones de muestra; el álbum real llega en la etapa 8.
- **Cada colección nueva se construyó en su propio árbol de trabajo** (un ayudante por colección, dos a la vez) y se unió aquí; así dos compilaciones no se pisan.
- **Velo:** el "peso variable" de los nombres se simula con dos capas por letra (contorno fino y relleno), porque dos de sus tres familias no tienen eje de peso. En celular la primera pantalla de la página es solo tipografía y la portada queda justo debajo, bajo su velo (así lo primero que pinta es texto). La portada "gana tamaño" con un paspartú que se abre, y luego se encoge a miniatura flotante hasta el final de "Dónde y cuándo". Confirmar usa la cortina de pincelada. Sus secciones se pueden reordenar; portada y lugares son fijas.
- **Jardín Nocturno:** el jardín "despierta" al primer gesto (toque, scroll, tecla) o a los 10 segundos; hasta entonces no carga GSAP ni lienzo, para que la página se lea de inmediato. Los controles van arriba, no fijos. La luna vive en la portada. Sin fotos, la galería y la historia muestran láminas botánicas propias. El permiso del giroscopio en iPhone se pide al tocar "Entrar".
- **"Entrar con sonido" se ofrece siempre en las colecciones nuevas**, aunque el evento no tenga música: enciende los sonidos cortos (apertura y confirmación).
- **Carta:** el cuaderno es de espiral arriba, para que el giro de página coincida con el scroll vertical. El sello de lacre se forma con MorphSVG, que se pide al primer gesto (sin él, el sello se ve ya formado). Pinyon Script solo en nombres y firma; el "&" va en Cormorant porque el de la caligráfica no se reconoce. Las hojas lejanas usan `content-visibility`.
- **Marea:** `sections.travel` (nuevo y opcional en el esquema) es una lista de tarjetas por tipo (vuelo, traslado, clima, qué llevar); el hospedaje sigue en su sección. La luz de la escena sale de la hora del evento. Sin WebGL: el mar y las huellas son un lienzo 2D. En `azul-polvo-plata` el mar usa el azul, no la plata. La invitación no repite Viaje: enlaza a la página con "Planear el viaje".
- **El Modo Cine se detiene de verdad al tocar.** Lenis ignoraba la orden de parar en el punto actual y la página seguía hasta la siguiente parada; se corrigió en `Anchors` (con prueba).
- **Pruebas del Estudio más firmes:** escribir un nombre se reintenta hasta que la pieza lo muestra (el paso "Datos" se descarga aparte y, con la máquina cargada, el campo se veía antes de estar conectado).
- **Lighthouse se queda con el umbral de 85 en la revisión automática.** Las colecciones nuevas miden 90 o más en la mayoría de las corridas, pero en máquinas de 2 núcleos la misma página varía ±6 puntos; exigir 90 ahí haría fallar la revisión por azar.

## Etapa 2.5 — Tanda 4: Constelación, Pétalos, Piedra y Corona de Luz

- **Dos sesiones coincidieron otra vez.** La de la tanda 3 seguía viva sin haber subido nada en dos horas y el relevo la dio por apagada; ambas abrieron PR de la tanda 4. Se cerró el duplicado (#5) y quedó el #6, con Constelación y Pétalos de una sesión y Piedra y Corona de Luz de la otra. Lección: subir al menos un commit cada 30 minutos.
- **La etapa pasó de 6 a 7 tandas** (Marcus, 23 de diciembre): la 5 son solo las dos colecciones que faltan, la 6 es el rediseño del sitio público (`ETAPA-2-5-SITIO.md`) y la 7 el cierre.
- **Constelación:** tono oscuro. El cielo es un lienzo 2D propio que gira con el giroscopio o el puntero; los nombres se forman con polvo de estrellas y se unen con líneas; el álbum abre con una esfera de láminas en CSS 3D que se arrastra o se mueve con flechas.
- **Pétalos:** nada decorativo arranca hasta el primer gesto o 3 segundos después de cargar, para que la página se lea de inmediato. La flor es un SVG que se abre con CSS (no una secuencia de imágenes). El monograma de la apertura se calcula solo al tocar "Entrar".
- **Piedra:** el sello del monograma se transforma en el arco que enmarca los nombres (no en las letras: haría falta una librería nueva). La nave de tres arcos va pegada a la portada y no se puede ocultar ni mover en el Estudio; en niveles "suave" y "mínimo" se ve quieta. El monograma en relieve es además un botón que mueve la luz, como alternativa a inclinar el teléfono.
- **Corona de Luz:** tono oscuro. La corona es una tiara de líneas en 3D dibujada en un lienzo propio (con una versión quieta en SVG desde el primer pintado); un toque le da una vuelta completa. Trae dos aperturas: "destellos" (por defecto) y "cúpula de vidrio". El retrato de muestra es un archivo SVG, no una imagen incrustada (así carga igual que cargará una foto real). No pinta historia ni viaje: sus secciones propias son corte de honor y padrinos.
- **"Guíame" del Estudio ahora recomienda Corona de Luz** a quien elige XV años con estilo romántico (antes solo existía Quince Vueltas); se ajustó esa prueba.
- **Los espacios de medios vacíos pintan el arte de la colección directo**, sin montar `MediaFrame` (Piedra y Corona de Luz): menos trabajo al cargar.
- **`scripts/collection-captures.mjs`** toma las capturas estándar de una colección (llegada, apertura, invitación, página, álbum, paleta alterna).

## Etapa 2.5 — Tanda 5: Neón Dulce y Promoción

- **Neón Dulce:** tono oscuro; Sweet 16 es su tipo principal y XV el segundo (`/demo/<idioma>/neon-dulce/<pieza>/quince`). El brillo del neón son sombras fijas y trazos en capas: solo se anima la opacidad, sin lienzo. Los stickers viven en la invitación y el muro de fotos en la página y el álbum. En celular el muro no roba el scroll: se toca para explorarlo y se sale con "Volver al scroll". Hay dos láminas secretas (bajo los stickers y en el muro) y un botón "Dame una pista".
- **Promoción:** tono oscuro. Lo gigante es el año en contorno; el nombre ocupa todo el ancho (la tipografía es muy ancha para ponerlo más grande). En inglés el título va después del nombre ("Valentina, B.Arch."). La cuenta de años va del año de ingreso al de graduación (o 4 años si no hay dato, nunca más de 12). La línea de tiempo reutiliza los momentos de "historia". Las voces de muestra van solo en texto; la pieza ya pinta audio con transcripción si el cliente lo sube.
- **Esquema:** bloques nuevos y opcionales `graduation` (`school`, `degree`, `honorific`, `classYear`, `startYear`) y `sections.voices`. Falta darles campos en el Estudio.
- **La demo acepta `?intro=<id>`** para ver una apertura que no es la de por defecto (historias en Neón Dulce y Promoción, cúpula en Corona de Luz). Un id desconocido deja la de siempre.
- **"Guíame" del Estudio** ya ofrece graduación (recomienda Promoción) y, con tres colecciones de Sweet 16, dejó de mostrar "vienen más diseños" para ese tipo; se ajustaron esas pruebas.
- **Catálogo y portada no se tocaron:** muestran las 12 colecciones con el diseño de la etapa 2 hasta el rediseño de la tanda 6.

## Etapa 2.5 — Tanda 6: el sitio también es una invitación

- **La etapa pasó a 8 tandas** (Marcus, 24 de diciembre): la 7 es el pulido de las 12 colecciones (`ETAPA-2-5-PULIDO.md`) y la 8 el cierre.
- **Las piezas vivas del sitio son la demo real dentro de un marco** (`LivePhone`): primero la miniatura, la demo solo cuando hace falta, y nunca más de 2 a la vez en celular, 3 en escritorio o 1 en equipo modesto (`live-slots`). Para re-teñir se cambia la dirección de la demo (`?palette=`, `?font=`).
- **Sin tipografías nuevas:** Fraunces (su peso variable hace el "de fino a negrita") y Geist; la voz mono es la del sistema.
- **Acento vivo:** el color de la colección en foco se escribe en la raíz del sitio; si es muy oscuro se usa el de apoyo, y como texto solo si alcanza contraste AA.
- **Obertura:** 1.2 s, una vez por sesión, se va con cualquier toque o tecla y sola a los 6 s. Sin JavaScript, con movimiento reducido o con animaciones apagadas no existe. El titular va antes que ella en el HTML para que la carga no dependa de la obertura.
- **Colecciones del hero:** Contraluz, Quince Vueltas, Pétalos, Neón Dulce y Promoción (una por tipo de fiesta, con colores distintos). Jardín Nocturno quedó fuera porque su demo no arranca hasta el primer gesto.
- **Tamaño de los titulares gigantes:** lo estima el servidor según la palabra (`fit-text`), para que quepan en una línea en los dos idiomas sin medir en el navegador.
- **Píldora:** el menú es un desplegable con foco atrapado. Cada página declara su modo con `PillMode` ("Create yours" por defecto, "Personalize" en una colección).
- **Transición entre páginas:** View Transitions de React donde existe; si no, una cortina que tapa y se recoge. Nunca pantalla en blanco. Al abrir una demo desde el reel, cortina propia del color de la colección.
- **Escenas con scroll del sitio:** se fijan con `position: sticky` y una escucha pasiva (`ScrollScene`), no con `Scene` de la biblioteca, porque deben funcionar también en equipos modestos. No se fijan sin JavaScript, con movimiento reducido ni en pantallas muy bajas. Las "secuencias" son DOM y CSS, no carpetas de imágenes.
- **Reel:** en celular se desliza con el dedo (nativo, con imán al centro); en escritorio el scroll vertical lo mueve y también se arrastra. No tiene imán en escritorio.
- **No se activó el aterrizaje automático del scroll** en la portada: pelea con las escenas fijadas. Los puntos de progreso llevan a cada capítulo con scroll suave.
- **"Hazla tuya" usa la demo real de Velo;** "Un enlace por invitado" abre Contraluz con el invitado de muestra; las tres piezas muestran las miniaturas de Velo; el bloque bilingüe usa Quince Vueltas.
- **El cierre es el pie de todo el sitio** (nombre gigante, sorpresa, enlaces e interruptores). El nombre ya no es enlace a inicio (mantener presionado un enlace abre el menú del celular): hay un enlace "Home" aparte.
- **Oro sobre papel solo en texto grande y líneas** (no alcanza contraste para texto pequeño, que va en tinta).
- **Catálogo:** el filtro de estilo solo ofrece estilos que existen para el evento elegido; la etiqueta de graduación se llama "Toga y birrete". La paleta elegida en una tarjeta viaja a la página de la colección.
- **Página de colección:** los textos de apertura, firma y momento "wow" de las 12 viven en `messages` (`CollectionChapters`), no en las colecciones. Qué pieza muestra cada capítulo está en `src/lib/site/collection-chapters.ts`. Se genera completa en el servidor (sin `Suspense`) para que se lea sin JavaScript y el teléfono pueda "viajar".
- **Precios:** se quitó "Cómo se paga" en tres pasos; su contenido pasó a dos preguntas del acordeón.
- **Se retiraron los componentes del sitio anterior** (`SiteHeader`, `CollectionCard`, `CollectionFilter`, `PiecePreview`, `PriceCard`, `CurrencySwitch`, `SectionHeading`, `PhoneFrame`).
- **Miniaturas de Constelación regeneradas:** la de la invitación en español era la de Marea (se cruzaron al unir ramas en la tanda 4).
- **Dos pruebas de la portada se afianzaron** (la demo que se enciende puede llevarse el foco un instante; la pieza espera su turno entre las piezas vivas): fallaban a ratos con el equipo cargado.

## Etapa 2.5 — Tanda 7.1: herramientas del pulido

- **`Pinned` es un módulo nuevo, no una ampliación de `Scene`:** se fija con `position: sticky` y mide el avance con el reloj único, sin ScrollTrigger; por eso funciona también en nivel "suave". No se fija sin JavaScript ni en pantallas de menos de 500 px de alto.
- **`SceneTransition` es una costura entre dos secciones** (no una cortina a pantalla completa, que sigue siendo `Curtain`): el color del capítulo siguiente entra recortado sobre el final del anterior y avanza con el scroll. La sección siguiente debe tener el mismo fondo que la transición.
- **"Giro de quince" (`spin15`)** es un barrido de reloj con un anillo de 15 marcas; quince vueltas reales en menos de un segundo no se verían.
- **`BigWord` no usa SplitText:** el texto ya viene partido desde el servidor y todo es CSS; su tamaño se estima sin medir en el navegador (queda algo conservador y se afina por colección).
- **`Countdown`:** la primera unidad va gigante y el resto en una línea; con movimiento mínimo queda una sola línea de texto.
- **`Persistent` cambia de estado por capítulo** (transición de 1.4 s), no va atado al scroll cuadro a cuadro; vive en un ancla pegada dentro de la pieza, no fija a la ventana, para servir también dentro del marco del Estudio.
- **La tira (`filmstrip`) se arma con el propio navegador**, sin dependencias nuevas, y fuerza el nivel "cine" (el equipo de la nube baja solo a "suave").
- **Por afinar al usarlas:** la pincelada (`brush`) se ve de hebras rectas y el giro de página sin curvatura; el imán de `Pinned` en celular (`snap`) hay que sentirlo en un iPhone real antes de usarlo en todas las escenas.
