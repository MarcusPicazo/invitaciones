# Estado del proyecto

Última actualización: 23 de diciembre de 2026.

Una sesión nueva debe poder leer este archivo y continuar. El plan completo está en
[`PLAN-MAESTRO.md`](PLAN-MAESTRO.md) y las decisiones en [`DECISIONES.md`](DECISIONES.md).

## Etapa actual

**Etapa 2.5 — Biblioteca de movimiento, colecciones nuevas y Estudio.** Va antes de la
etapa 3: las etapas 3 a 9 (Supabase, pagos, invitados, envío, álbum) están en pausa hasta
terminarla. El encargo completo está en [`ETAPA-2-5-PROMPT.md`](ETAPA-2-5-PROMPT.md).

| Tanda | Qué entrega                                                          | Estado    |
| ----- | -------------------------------------------------------------------- | --------- |
| 1     | Cimientos: biblioteca de movimiento, paletas, tipografías, esquema   | Terminada |
| 2     | Estudio (menú de personalización) con las dos colecciones            | Terminada |
| 3     | Velo, Jardín Nocturno, Carta, Marea                                  | Terminada |
| 4     | Constelación, Pétalos, Piedra, Corona de Luz                         | Terminada |
| 5     | Neón Dulce y Promoción                                               | Terminada |
| 6     | Rediseño completo del sitio público (`ETAPA-2-5-SITIO.md`)           | Terminada |
| 7     | Pulido cinematográfico de las 12 colecciones (`ETAPA-2-5-PULIDO.md`) | En curso  |
| 8     | Cierre: documentación e informe final                                | Pendiente |

Una tarea programada («Invitaciones: colecciones y personalización (relevo cada 6 h)»)
relanza una sesión cada 6 horas para seguir desde la primera tanda sin terminar. Se apaga
sola cuando las ocho estén en `main`.

### Tanda 1 — qué quedó

- **Biblioteca de movimiento** en `src/collections/_runtime/motion-kit/` (léase su
  `README.md`): 16 módulos (`Intro`, `Curtain`, `SplitReveal`, `Scene`, `Rail`, `Track`,
  `Magnetic` y `Cursor`, `Tilt`, `Anchors`, `Stories`, `Particles`, `ImageTrail`,
  `MediaFrame`, `Sound`, `FrameSequence`, `Confirm`), tres niveles de movimiento, un solo
  reloj, interruptor "Animaciones" y sonido siempre opt-in. Tablero de pruebas en
  `/dev/motion-kit` (solo al desarrollar).
- **Paletas** (`_contract/palettes.ts`): 23, con prueba de contraste AA, y "Mi color".
  **Pares tipográficos** (`_contract/fontPairs.ts`): 7.
- **Esquema y manifiesto** ampliados: paleta, color propio, tipografía, apertura, nivel de
  movimiento, secciones, medios y música en el evento; paletas de la biblioteca, espacios
  de medios, niveles, WebGL y etiquetas de estilo en cada colección. Ayudantes en
  `_contract/appearance.ts`.
- **Contraluz** suma 5 paletas y **Quince Vueltas** 4, sin cambiar la suya por defecto:
  24 capturas antes/después idénticas píxel por píxel
  (`docs/capturas/etapa-2-5/tanda-1/COMPARACION.md`).
- `collections:check` revisa lo nuevo (espacios de medios, paletas, pares, niveles,
  interruptor) y la plantilla `_template` ya usa todo, como modelo para las colecciones
  nuevas.
- `npm run build:offline` y `npm run dev:offline` compilan sin salida a Google Fonts.

### Tanda 2 — qué quedó

- **Estudio** en `/en/studio` y `/es/estudio` (con `/<colección>` abre esa colección): sin
  cuenta ni servidor. El borrador se guarda solo en el navegador (`localStorage` para los
  datos, IndexedDB para fotos, videos y música).
- **Vista previa en vivo** con la pieza real: cambia al instante y deja alternar
  invitación / página del evento, celular / escritorio, idioma e invitado de muestra.
- **Los diez pasos:** Guíame (5 preguntas y 3 recomendaciones), Colección, Datos, Paleta
  (con "Mi color"), Tipografía, Apertura y movimiento (con música opt-in), Secciones,
  Fotos y video, Idiomas y Revisar (pendientes, enlace de vista previa y Publicar, que
  lleva al precio).
- **Exportar, importar y enlace de vista previa** (el borrador viaja en la dirección, no
  pasa por ningún servidor).
- **Pruebas:** `tests/e2e/estudio.spec.ts` (armazón) y
  `tests/e2e/estudio-personalizar.spec.ts` (la prueba de la sección 6 del encargo), en
  celular y escritorio. Capturas de los pasos en `docs/capturas/etapa-2-5/tanda-2/`
  (`node scripts/studio-captures.mjs` las repite).

### Tanda 3 — qué quedó

Cuatro colecciones de boda, cada una con invitación (con confirmación), página del evento
y álbum de muestra, en inglés y español, con sus paletas, "Mi color", pares tipográficos,
tres niveles de movimiento, interruptor "Animaciones" y "Entrar con / sin sonido":

| Colección           | Apertura                                              | Lo que la distingue                                                                   |
| ------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Velo**            | Un velo de seda se levanta y descubre los nombres     | Portada que se encoge a miniatura flotante; historia en cuadros; cortina de pincelada |
| **Jardín Nocturno** | Dos ramas se apartan y una luciérnaga escribe         | Luciérnagas que huyen del dedo; hojas en 5 capas; luz que crece hacia la recepción    |
| **Carta**           | Un sobre, una carta en tres pliegues y sello de lacre | Cuaderno cuyas hojas giran; al confirmar, el sello se derrite y se imprime            |
| **Marea**           | La marea baja y descubre los nombres en la arena      | Huellas que la ola borra; sección Viaje con panorámica día → noche; Modo Cine         |

- El esquema ganó `sections.travel` (opcional), para bodas de destino. Por ahora solo
  Marea lo pinta y el Estudio todavía no tiene campos para capturarlo.
- La prueba del Estudio que pide el encargo ya corre con Velo (paleta, tipografía, foto
  obligatoria, hospedaje apagado, nivel suave, recarga, inglés y español).
- Lighthouse en celular (una corrida, máquina de 2 núcleos; varía ±6 entre corridas):
  Velo 93 / 94, Jardín Nocturno 90 / 95, Carta 90 / 87, Marea 93 / 86 (invitación /
  página); accesibilidad 100 en todas; LCP entre 0.9 y 2.0 s. Los ayudantes midieron
  Carta 93–95 y Marea 94–96 en sus páginas. **Falta volver a medir Carta y Marea (página)
  en un equipo estable** para confirmar el 90.
- Capturas en `docs/capturas/etapa-2-5/tanda-3/<colección>/`.

Pendientes conocidos (no bloquean; van a la revisión final de la tanda 8):

- Todo se probó solo en Chromium con toque simulado: faltan Safari de iPhone y Firefox
  (giroscopio, `content-visibility`, unidades `cqi`, anillo 3D de Velo).
- Velo: video de portada sin probar con un archivo real; la miniatura flotante tapa algo
  de texto abajo a la derecha en celular.
- Carta: la hoja del cuaderno gira rígida (sin curva); el paso de la carta 3D a la hoja
  real es un fundido.
- Marea: al bajar con el dedo casi no se forman huellas (sí al deslizar de lado).
- Jardín Nocturno: sin gesto, el jardín tarda 10 s en animarse.

### Tanda 4 — qué quedó

Tres colecciones de boda y una de XV años y Sweet 16, con lo mismo que las de la tanda 3
(invitación con confirmación, página del evento, álbum de muestra, inglés y español,
paletas, "Mi color", tipografías, tres niveles de movimiento, interruptor "Animaciones" y
"Entrar con / sin sonido"):

| Colección         | Apertura                                                  | Lo que la distingue                                                                     |
| ----------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Constelación**  | Polvo de estrellas forma los nombres y los une con líneas | Cielo que gira con el teléfono; al confirmar se enciende tu estrella; esfera de fotos   |
| **Pétalos**       | Los pétalos se juntan en el monograma y se dispersan      | Pétalos que se apartan del dedo; flor que se abre; estela de fotos; lluvia al confirmar |
| **Piedra**        | La luz entra por un arco y recorta los nombres            | La cámara avanza por tres arcos hasta el altar; monograma en relieve; Modo Cine         |
| **Corona de Luz** | Destellos arman una corona que baja hasta el nombre       | La corona gira con el teléfono; corte de honor; padrinos que se voltean; XV y Sweet 16  |

- Corona de Luz tiene una segunda apertura, "cúpula de vidrio" (se elige en el Estudio), y
  su demo de Sweet 16 en `/demo/en/corona-de-luz/invitation/sweet16`.
- Lighthouse en celular (invitación / página): Constelación 92 / 96, Pétalos 91 / 92,
  Piedra 97 / 96, Corona de Luz 95 / 98; accesibilidad 100 en todas; LCP ≤ 1.3 s.
- Capturas en `docs/capturas/etapa-2-5/tanda-4/<colección>/`
  (`node scripts/collection-captures.mjs <slug> <carpeta> [paleta]` las repite).

Pendientes conocidos (no bloquean; van a la revisión final de la tanda 8):

- En equipos modestos (2 núcleos) las piezas bajan solas a nivel "suave": la nave de Piedra
  no se fija y la corona pierde su reflejo. Para verlas completas: `?level=cine`.
- Piedra: en celular vertical el cruce del arco en la apertura es breve; al cruzar los
  arcos el muro se ve algo borroso un instante. Su portada admite video, sin probar con un
  archivo real.
- Corona de Luz: la pista dice "Inclina tu teléfono" en cualquier pantalla táctil, tenga
  o no giroscopio. La apertura de cúpula no tiene dirección de demo propia.
- Pétalos: el botón flotante "Menú" tapa a ratos el borde de lo que pasa por debajo.
- Las cuatro: sin probar en iPhone real (giroscopio, Safari) ni dentro del Estudio paso a
  paso; solo la apertura automática.

### Tanda 5 — qué quedó

Las dos últimas colecciones. **Ya están las 12** (2 originales + 10 nuevas):

| Colección      | Apertura                                                            | Lo que la distingue                                                                                                         |
| -------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Neón Dulce** | El nombre se enciende tubo por tubo, con parpadeo                   | Stickers que se arrastran y lanzan; muro de fotos con una lámina secreta; mantener presionado para confirmar; Sweet 16 y XV |
| **Promoción**  | "Cargando… Arq. Valentina" y los años corren hasta el de graduación | El birrete se lanza con el dedo entre confeti; línea de tiempo de la carrera; voces de la familia                           |

- Las dos traen una segunda apertura en formato de historias (tarjetas que avanzan con un
  toque). En la demo se ve con `?intro=historias`.
- Promoción es la primera colección de graduación. El esquema ganó dos bloques opcionales:
  `graduation` (escuela, título, generación) y `sections.voices` (mensajes de la familia).
  **El Estudio todavía no tiene campos para capturarlos** (ni para `sections.travel` de
  Marea): hoy solo llegan con "Rellenar con ejemplo" o al importar un borrador.
- Lighthouse en celular (invitación / página): Neón Dulce 95 / 97, Promoción 96 / 97;
  accesibilidad 100; LCP 1.1 s.
- Capturas en `docs/capturas/etapa-2-5/tanda-5/<colección>/`.

Pendientes conocidos (van a la revisión final de la tanda 8):

- Neón Dulce: el zoom del muro es con botones (sin pellizco de dos dedos); la pantalla
  completa real no se pudo probar sin ventana; video de portada sin probar con un archivo.
- Promoción: en celular el año gigante de la portada queda medio tapado por el retrato y
  la etiqueta del capítulo activo se encima unos píxeles en la línea de tiempo; el
  reproductor de audio de las voces no se probó con un archivo real.
- Las dos: sin probar en iPhone real (arrastre con el dedo, Safari).

### Tanda 6 — qué quedó

El sitio público se rehízo entero según [`ETAPA-2-5-SITIO.md`](ETAPA-2-5-SITIO.md): ahora
la portada se abre, se mueve y cambia de color como una invitación.

- **Portada** (`/en`, `/es`): obertura corta y saltable ("entrar con / sin sonido"), titular
  gigante "Opening credits." / "Créditos iniciales.", teléfono que rota entre colecciones y
  tiñe la página; el **reel** con las 12 colecciones en vivo; "Cómo funciona" en tres
  escenas que avanzan con el scroll (el formulario se escribe solo, las paletas re-tiñen la
  pieza real, los invitados caen en cascada); la tarjeta de tres piezas que se despliega;
  el capítulo de papel con pincelada, nuestras fiestas e inglés/español; el precio que
  llega girando; y el cierre con el nombre gigante y una sorpresa al mantenerlo presionado.
- **Catálogo** (`/en/collections`): las 12 en tarjetas con arco, filtros por evento y por
  estilo que reordenan las tarjetas, teléfono vivo al acercarse, puntos de paleta que
  re-tiñen y etiqueta de medios ("con tus fotos", "con video", "pura ilustración").
- **Página de colección**: teléfono con la demo, selector de paleta y tipografía, capítulos
  que cambian lo que muestra el teléfono (en celular, historias que avanzan con un toque) y
  "Personalizar esta colección", que abre el Estudio con ella.
- **Precios**: la misma escena del precio, "qué te llevas" y preguntas en acordeón.
- **Navegación**: una sola píldora flotante (abajo en celular, arriba en escritorio) que
  cambia de función, y cortina del color en foco al pasar de una página a otra.
- El color del sitio lo pone la colección que está en foco ("acento vivo"). Interruptor de
  animaciones y de sonido en la píldora y en el pie; con movimiento reducido todo son
  fundidos y el reel es una lista.
- Lighthouse en celular: portada 98, catálogo 98, colección 94–96, precios 98;
  accesibilidad 100 en las cuatro; LCP ≤ 1.6 s.
- Las demos y el Estudio no cambiaron: ver
  `docs/capturas/etapa-2-5/tanda-6/COMPARACION.md` y `DEMOS.md`.
- Guía de los componentes del sitio: `src/components/site/README.md`.

Pendientes conocidos (van a la revisión final de la tanda 8):

- Sin probar en iPhone ni Safari reales (escenas fijadas, giroscopio del teléfono del hero,
  mantener presionado, transición entre páginas). Todo se probó en Chromium.
- En un equipo modesto el sitio baja solo a nivel "suave": sin inclinación del teléfono ni
  botón magnético.
- El teléfono solo "viaja" del catálogo a la colección en escritorio y de ida; en celular
  y al volver entra la cortina.
- Página de colección en celular: en la historia "Paletas", con cinco paletas los botones
  tapan parte del teléfono; en "Qué incluye" se avanza tocando sobre el teléfono.
- El sonido del sitio es un solo toque corto; el filtro al pasar sobre botones no se hizo.
- Quedaron textos sin uso en `messages` (`Pricing.how.*`).

### Tanda 7 — pulido cinematográfico (en curso)

El encargo está en [`ETAPA-2-5-PULIDO.md`](ETAPA-2-5-PULIDO.md). Va por sub-tandas, cada
una con su rama `etapa25/tanda-7-<n>` y su PR:

| Sub-tanda | Qué entrega                                               | Estado    |
| --------- | --------------------------------------------------------- | --------- |
| 7.1       | Herramientas: transiciones, escenas fijadas, tira, jurado | Terminada |
| 7.2       | Velo, Jardín Nocturno, Carta, Marea                       | Sigue     |
| 7.3       | Constelación, Pétalos, Piedra                             | Pendiente |
| 7.4       | Corona de Luz, Neón Dulce, Promoción                      | Pendiente |
| 7.5       | Contraluz y Quince Vueltas (su versión en la plataforma)  | Pendiente |
| 7.6       | Estudio y catálogo con las piezas pulidas                 | Pendiente |

**7.1 — qué quedó** (todo en `src/collections/_runtime/motion-kit/`, con su guía en la
sección "Herramientas del pulido" del `README.md` y su demostración en `/dev/motion-kit`):

- `SceneTransition`: las 12 transiciones entre capítulos (pincelada, hoja, giro de página,
  ola, iris, pétalos, cortina de piedra, brillo, apagón, barrido diagonal, atardecer y
  giro de quince), que avanzan con el scroll.
- `Pinned`: escena que se queda fija mientras algo se transforma (también en equipos
  modestos). `BigWord`: palabra o cifra a pantalla completa. `Countdown`: la cuenta
  regresiva como escena, con seis pieles. `Persistent`: el elemento que viaja por toda la
  pieza. `Texture`: fondo con grano, papel o tinta.
- `npm run filmstrip -- <colección> <pieza>`: recorre una pieza y guarda una tira de 12
  capturas en celular y 8 en escritorio en `docs/capturas/etapa-2-5/tanda-7/`. Es lo que
  revisa Marcus y lo que califica el jurado.
- `docs/JURADO.md` (la rúbrica) y `src/collections/_template/GUION.md` (plantilla del guion
  de escenas de cada colección).

**Cómo se hace cada colección (7.2 a 7.5):** un ayudante escribe `GUION.md` en la carpeta
de la colección, la reconstruye por escenas y corre `filmstrip`; otro ayudante que no la
construyó hace de jurado con `docs/JURADO.md` y deja su acta en
`docs/capturas/etapa-2-5/tanda-7/<colección>/JURADO.md`; se corrige hasta tener 8 o más en
todo (máximo tres rondas).

Para quien releve: en un árbol de trabajo, `node_modules` debe copiarse con enlaces duros
(`cp -al`), no con enlace simbólico (Turbopack no lo sigue); hay que quitar los árboles ya
unidos antes de compilar en el principal (se queda sin memoria); al apagar un servidor de
prueba hay que matar el proceso `next-server`, no solo `next start` (uno viejo sigue
respondiendo y falsea Lighthouse y las pruebas); y Playwright se corre con
`ENABLE_DEV_PAGES=1 npm run build:offline` primero y luego `PLAYWRIGHT_SKIP_BUILD=1`.

## Cambio de modelo de negocio (22 de diciembre de 2026)

Marcus reemplazó los cuatro planes por **un solo producto de pago único por evento**, con
todo incluido. Precio de lanzamiento USD 59 / MXN 790; precio normal USD 79 / MXN 990.
Se diseña y se previsualiza gratis; se paga al publicar. El mercado principal es Estados
Unidos: inglés por defecto, español segundo. Ya está aplicado en el plan, en el código y
en las páginas. Detalle en la sección 2 de `PLAN-MAESTRO.md`.

## Resumen por etapa

| Etapa | Nombre                              | Estado                                            |
| ----- | ----------------------------------- | ------------------------------------------------- |
| 0     | Cimientos                           | Terminada                                         |
| 1     | Contrato y dos primeras colecciones | Terminada                                         |
| 2     | Página de inicio, catálogo y precio | Terminada                                         |
| 2.5   | Movimiento, colecciones y Estudio   | En curso (6 de 8 tandas terminadas)               |
| 3     | Supabase, cuentas y despliegue      | Pendiente (necesita cuentas de Supabase y Vercel) |
| 4     | Editor por pasos con vista previa   | Pendiente                                         |
| 5     | Pagos al publicar                   | Pendiente (necesita cuenta de Stripe)             |
| 6     | Invitados, link personal y RSVP     | Pendiente                                         |
| 7     | Envío                               | Pendiente (necesita cuenta de Resend)             |
| 8     | Álbum compartido                    | Pendiente                                         |
| 9     | Privacidad, pulido y lanzamiento    | Pendiente                                         |

## Qué está terminado

### Etapa 0 — Cimientos

- Proyecto Next.js 16 con TypeScript estricto, Tailwind 4 y next-intl (inglés y español).
- ESLint, Prettier, Vitest y Playwright (celular y escritorio) configurados.
- Revisión automática en GitHub Actions: `.github/workflows/ci.yml`.
- `src/config/brand.ts` (marca provisional "Convite") y `src/config/pricing.ts` (producto
  único y precios, con pruebas).
- Prueba que falla si falta una traducción en algún idioma.

### Etapa 1 — Contrato y dos primeras colecciones

- Contrato en `src/collections/_contract/`: esquema `EventData` (Zod), tipos, registro,
  carga diferida de piezas y anfitrión de demos.
- Plantilla en `src/collections/_template/` y guía `COMO-AGREGAR-UNA-COLECCION.md`.
- **Contraluz** (bodas, la principal): invitación personal y página del evento.
- **Quince Vueltas** (XV años y Sweet 16): invitación personal y página del evento, con
  dos paletas.
- Cada pieza: inglés y español sin recargar, movimiento reducido, modo ligero, datos
  largos y datos mínimos sin romperse.
- Al final de cada invitación, el enlace discreto "Create yours" ("Crea la tuya").
- `npm run collections:check` revisa contrato, textos, datos de ejemplo y peso.
- Capturas del demo original junto a la versión nueva: `docs/capturas/etapa-1/`.

### Etapa 2 — Página de inicio, catálogo y precio

- Inicio (`/en`, `/es`) con las dos colecciones y el precio.
- Catálogo (`/en/collections`, `/es/colecciones`) con filtro por tipo de evento, y página
  de cada colección con su demo en vivo dentro de un marco de teléfono.
- Página de precio (`/en/pricing`, `/es/precios`): un solo producto, precio de lanzamiento
  y precio normal, las cuatro cosas incluidas, cómo se paga y preguntas frecuentes.
- Aviso de privacidad y términos en borrador (falta revisión de un abogado, etapa 9).
- Imágenes para compartir, `sitemap.xml`, `robots.txt` y `hreflang`.
- `npm run lighthouse` mide rendimiento y accesibilidad en celular.

## Qué espera una acción de Marcus

- **Nada urgente para la etapa 2.5.** Una pregunta abierta: ¿quiere el interruptor visible
  "Animaciones sí/no" también en Contraluz y Quince Vueltas? Hoy no lo llevan porque
  sería un cambio visible en ellas.
- **Opcional:** permitir `fonts.googleapis.com` y `fonts.gstatic.com` en la nube de Claude
  (claude.ai → Settings → Capabilities). Sin eso se compila con `npm run build:offline`.
- **Crear las cuentas de Supabase y Vercel** con los pasos de
  [`CUENTAS-SUPABASE-Y-VERCEL.md`](CUENTAS-SUPABASE-Y-VERCEL.md). Hará falta al retomar
  la etapa 3, cuando termine la 2.5.
- **Confirmar decisiones provisionales** (no bloquean):
  - Nombre de marca "Convite" (el mercado principal ahora es Estados Unidos).
  - "Create yours" aparece solo en la invitación personal, no en la página del evento.
    En español dice "Crea la tuya".
  - Los pagos pasaron a la etapa 5 y los invitados a la 6.
  - Los eventos de ejemplo de las demos ocurren en México y su primer idioma es español.

## Qué falta para la etapa 3

Ver la sección 14 de `PLAN-MAESTRO.md`. Al arrancar hay que:

- Pedir las claves con la tarjeta segura (nunca en el chat) y permitir en el entorno el
  host del proyecto de Supabase.
- Crear las tablas con RLS activado en todas, sin excepción.
- Guardar `events.wants_print` desde el inicio: lo usa la casilla "Would you also like
  printed invitations?" de la etapa 4.

## Cómo ver lo que hay

- En una computadora: `npm install` y `npm run dev`, y abrir `http://localhost:3000`. En
  la nube de Claude Code: `npm run dev:offline` (no hay salida a Google Fonts).
- Paletas nuevas: `/demo/en/contraluz/invitation?palette=medianoche-oro` (también
  `bosque-oro`, `vino-rosa-viejo`, `salvia`, `marfil-champana`) y
  `/demo/en/quince-vueltas/invitation?palette=oro-rosa-perla` (también `lila-plata`,
  `rojo-oro`, `esmeralda-oro`). "Mi color": `?accent=0057B8`.
- Colecciones nuevas: `/demo/en/velo/invitation`, `/demo/en/jardin-nocturno/invitation`,
  `/demo/en/carta/invitation`, `/demo/en/marea/invitation`,
  `/demo/en/constelacion/invitation`, `/demo/en/petalos/invitation`,
  `/demo/en/piedra/invitation`, `/demo/en/corona-de-luz/invitation`,
  `/demo/en/neon-dulce/invitation`, `/demo/en/promocion/invitation` (cambia `invitation`
  por `site` o `album`; en Piedra y Corona de Luz agrega `?level=cine` si se ven quietas).
- Estudio: `/en/studio/velo` o `/es/estudio/quince-vueltas`.
- Biblioteca de movimiento: `/dev/motion-kit` (solo al desarrollar).
- Sitio nuevo: `/en`, `/en/collections`, `/en/collections/velo`, `/en/pricing` y sus
  versiones en `/es` (`/es/colecciones`, `/es/precios`).
- Demos a pantalla completa: `/demo/en/contraluz/invitation`,
  `/demo/en/quince-vueltas/invitation` y `/demo/en/quince-vueltas/invitation/sweet16`.
- Desde la etapa 3 habrá una dirección pública en Vercel.
