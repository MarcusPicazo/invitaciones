# Etapa 2.5 · Tanda 6 — El sitio también es una invitación

Rediseño completo del sitio público (portada, catálogo, página de colección, precios, navegación y transiciones). Este documento es el encargo entero de la tanda 6 y manda sobre la sección 8 del prompt de la etapa. Las colecciones, el Estudio, las demos y las rutas `/demo/...` no cambian aquí.

## 0. Por qué (léelo primero)

Marcus revisó el sitio en su celular el 23 de diciembre de 2026 y el veredicto fue claro: **el sitio contrasta con lo que producimos**. Es plano, se ve "hecho por una IA" (secciones oscuras apiladas, tarjetas con teléfonos, titulares estáticos) y no transmite, desde el primer segundo, la creatividad ni las animaciones de las colecciones. Quien entra tiene que abrir una demo para entender qué vendemos. Eso está al revés.

La regla de esta tanda: **la portada es la primera invitación que recibe el cliente.** Se abre, se mueve, cambia de color y cuenta una historia con los mismos recursos (`motion-kit`, paletas, tipografía) que usan las colecciones. Si alguien graba la portada con el celular y la manda por WhatsApp, debe parecer una pieza nuestra, no una página de software.

Inspiración obligatoria: las fichas de `docs/inspiracion/webby/`, sobre todo las de la categoría **Best Home Page** (Jesko Jets, ganador 2026; Phantom.Land, nominado; Explora Journeys, honoree) y las técnicas de la sección 2 de este documento. Cada decisión de movimiento debe poder rastrearse a una ficha.

## 1. Identidad visual del sitio

El sitio no compite con las colecciones: las enmarca y **toma prestado su color**.

### 1.1 Colores propios (tokens en `src/app/(site)/site-tokens.css` o equivalente)

| Token           | Hex       | Uso                                                                                 |
| --------------- | --------- | ----------------------------------------------------------------------------------- |
| `--tinta`       | `#0F0E0D` | Fondo base de los capítulos oscuros (negro cálido, no gris azulado)                 |
| `--tinta-2`     | `#1A1715` | Superficies elevadas, marcos de teléfono                                            |
| `--marfil`      | `#F2ECE2` | Texto sobre oscuro y fondo de los capítulos claros ("papel")                        |
| `--marfil-2`    | `#E4DACB` | Texto secundario sobre oscuro, líneas sobre papel                                   |
| `--oro`         | `#D4AF6A` | Acento de marca: botón principal, cursivas, numerales, progreso                     |
| `--oro-oscuro`  | `#9A7A3A` | Oro sobre papel (contraste AA)                                                      |
| `--acento-vivo` | dinámico  | **El acento de la colección en foco** (`palette.accent`), con guarda de contraste   |
| `--velo-vivo`   | dinámico  | Degradado radial muy suave (`palette.accent` al 10–14 %) detrás del teléfono activo |

Paleta base tomada de los ganadores de aspecto lujoso: negro cálido + marfil (Ottografie `#181716 / #F5F0EB`, Jesko Jets `#312726 / #FFF8ED`) con un acento oro. El acento vivo copia el patrón "la escena se re-tiñe con tu elección" (Apple iMac, Noomo Labs, Dropbox): cuando una colección entra en foco, `--acento-vivo` y `--velo-vivo` se interpolan en 600 ms hacia su paleta. El sitio nunca tiene un color fijo de producto porque **el producto es el color que elige cada pareja**.

Guarda de contraste: si `palette.accent` no alcanza AA sobre `--tinta` para texto, se usa solo en fondos y líneas y el texto queda en `--marfil`. La prueba de contraste ya existe en `_contract/palettes.ts`; reutilízala.

### 1.2 Tipografía

Tres voces, como en los ganadores: **serif con carácter** para lo emocional (titulares, cursivas), **grotesca neutra** para cuerpo y UI, **mono** para fechas, numerales y etiquetas técnicas. Usa el par tipográfico editorial de la biblioteca (`fontPairs.ts`) que ya carga el sitio; no añadas familias nuevas. Titulares de **una sola palabra gigante** con remate en cursiva ("Opening credits." / "Créditos iniciales.") al estilo Apple y Jesko Jets ("Huge Type"). Los nombres y titulares se revelan con `SplitText` por palabras y con el **peso variable animado de fino a negrita** (Bézier, Dropbox): 100 % CSS, nada de WebGL.

### 1.3 Marca

El nombre sigue siendo provisional y vive en `src/config/brand.ts`. El logotipo es **texto**, no imagen: un componente `Wordmark` que lee `brand.name` y se dibuja en line-art (trazo que se escribe con `stroke-dashoffset` en la apertura, como el emblema de Synthetic Theatre). Cambiar el nombre debe seguir siendo editar un archivo.

## 2. Técnicas que se copian y de dónde

| Técnica                                                                               | Dónde se usa en el sitio                       | Ficha                                      |
| ------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------ |
| Preloader corto que fija el mood y pide el gesto del audio                            | Apertura de la portada (≤ 1.2 s, saltable)     | DICH, Jesko Jets, Synthetic Theatre        |
| Hero a pantalla completa con tipografía gigante y entrada coreografiada               | Hero                                           | Jesko Jets (Best Home Page 2026), Apple    |
| Escena que se re-tiñe con la elección del usuario                                     | Acento vivo en todo el sitio                   | Apple iMac, Noomo Labs, Dropbox            |
| Scroll por capítulos con anclas suaves y barra de progreso con capítulos              | Portada completa                               | Aether 1, Kaizen, Madar                    |
| Secciones pinneadas con secuencia controlada por scroll (sin WebGL)                   | "Cómo funciona"                                | Apple iPhone/iMac, Ribbit                  |
| Scroll horizontal de galería con inercia                                              | Banda de colecciones ("el reel")               | OddCommon, Foam Talent, Synthetic Theatre  |
| Texto que se arma: tecleo tipo feed, scramble de numerales                            | "Escribe una vez", precio                      | The Spark, Igloo, DICH                     |
| Chips de color con easing no lineal que re-tiñen una pieza en vivo                    | "Elige y personaliza"                          | Dropbox Brand Guidelines                   |
| Libro/tarjeta que se despliega con el scroll                                          | "Un diseño, tres piezas"                       | Ribbit                                     |
| Transición con máscara textural (pincelada) entre capítulo oscuro y capítulo de papel | Paso a "Hecho para nuestras fiestas" y precios | The Renaissance Edition, FOLLOW.ART        |
| Un solo control flotante que cambia de función (menú → idioma → "Crea la tuya")       | Navegación en móvil y escritorio               | Ottografie (Best Navigation 2026), Google  |
| Cursor con luz suave en escritorio; giroscopio en móvil                               | Hero y página de colección                     | Immersive Garden, Aether 1                 |
| Botones magnéticos solo con puntero fino                                              | Botón principal                                | Phantom.Land, Noomo                        |
| Presets automáticos de calidad y degradación invisible                                | Todo                                           | Madar, Noomo Labs, Aether 1                |
| Interruptor visible de animaciones y respeto a `prefers-reduced-motion`               | Todo                                           | Estándar del jurado (índice, punto 10)     |
| Sonido opt-in con cues cortos y filtro low-pass al pasar sobre botones                | Solo si el visitante lo enciende               | Aether 1, DICH                             |
| Easter egg que premia la exploración                                                  | Pie de página                                  | Renaissance Edition, Aurel's Grand Theater |

Lo que **no** se copia: WebGL como protagonista (el sitio debe pesar menos que una invitación), preloaders de 5 s, audio que arranca solo, efectos que "gatean" en móvil (The Spark), experiencias que exigen escritorio.

## 3. La portada, capítulo por capítulo

Mobile first: se diseña en 390 px y se expande a 1280 px, nunca al revés. Cada capítulo tiene su ancla suave y aparece en la barra de progreso (puntos finos a la derecha en escritorio, línea superior en móvil).

**0. Obertura (solo la primera visita de la sesión; ≤ 1.2 s; saltable con tap o tecla).** Fondo `--tinta`. El `Wordmark` se escribe en line-art (0.6 s), el eslogan aparece con `SplitText` (0.4 s) y se ofrecen dos botones pequeños: "Entrar con sonido" / "Entrar sin sonido". Con movimiento reducido o en visitas siguientes no hay obertura: el hero aparece directo. La elección de sonido se guarda en `sessionStorage`. Es la misma obertura que verá el invitado en una invitación, en miniatura: así se entiende el producto antes de leer una palabra.

**1. Hero.** Titular de una sola palabra gigante con remate en cursiva oro, por idioma (EN: "Opening credits." · ES: "Créditos iniciales."), revelado por palabras con peso variable de fino a negrita (1.1 s). Debajo, una línea: "An animated invitation for every guest, an event website and a shared album. One design, English and Spanish." Un teléfono (`PhoneFrame` con `PiecePreview` en vivo) muestra la apertura real de una colección y **rota cada 9 s entre las colecciones destacadas**, con transición de cortina (`Curtain`) y re-tiñendo el fondo con `--velo-vivo`. En escritorio, el teléfono se inclina 2–3° siguiendo el cursor y una luz suave sigue al puntero (`Tilt` + `Cursor`); en móvil, el giroscopio (`Tilt`, con permiso en iOS y sin pedirlo hasta que el usuario toque el teléfono). Botón principal "Browse collections" magnético solo con puntero fino; secundario "See pricing". El nombre de la colección en foco aparece en mono pequeño sobre el teléfono y es enlace a su demo.

**2. El reel.** Banda horizontal pinneada (`Track`) con **todas las colecciones** como teléfonos en vivo, ordenados por tipo de evento (bodas, XV y Sweet 16, graduación) con separadores de capítulo en numerales romanos. Al entrar al centro, cada teléfono reproduce su apertura y re-tiñe la página; los que salen se congelan en su póster. Máximo **dos piezas vivas a la vez en móvil y tres en escritorio**; el resto muestra su primer cuadro (`poster`). En móvil el `Track` se desplaza con arrastre e inercia y `scroll-snap` al centro; en escritorio, con el scroll vertical convertido en horizontal (como ya hace `Track`) y con arrastre. Tap o clic abre la demo con transición de cortina; un botón pequeño "Personalize" abre el Estudio con esa colección.

**3. Cómo funciona (tres capítulos pinneados, cada uno con su secuencia por scroll).**

- **"Write it once."** Un formulario vacío del Estudio se llena solo mientras haces scroll: los nombres, la fecha y el lugar se teclean como un feed en vivo (The Spark) y, a la derecha (abajo en móvil), la invitación los va recibiendo al instante.
- **"Pick a collection, make it yours."** Chips de paleta que entran con easing no lineal (Dropbox); al avanzar el scroll se "pulsa" un chip tras otro y la pieza en el teléfono se re-tiñe en vivo con cada uno; luego cambia el par tipográfico. Es la demostración del Estudio sin salir de la portada.
- **"Send one link per guest."** Una lista de nombres de muestra (ficticios) cae en cascada dentro de teléfonos en miniatura, cada uno con su invitación con nombre; termina en un botón "Try it as a guest" que abre la demo de Contraluz con el invitado de muestra.

**4. Un diseño, tres piezas.** Una sola tarjeta que se despliega como un libro con el scroll (Ribbit) y revela, de izquierda a derecha, la invitación personal, la página del evento y el álbum, cada una con una frase. En móvil se despliega hacia abajo en tres pasos con `scroll-snap`.

**5. Hecho para nuestras fiestas.** Transición con máscara de pincelada (`clip-path` animado con una textura SVG, Renaissance Edition) de `--tinta` a `--marfil`: capítulo de papel. Titular "Padrinos, chambelanes, mass and waltz have their place" y tres tarjetas finas (boda, XV, Sweet 16) con ilustración line-art que se dibuja al entrar. Aquí vive también el bloque de **inglés y español**: un mismo teléfono que alterna idioma con un tap.

**6. Precio.** Sobre papel. Un solo precio, numeral gigante que llega por scramble (Igloo) hasta quedarse en el precio de lanzamiento de `src/config/pricing.ts` (nunca escribas el número a mano), con la moneda según el idioma y un conmutador USD/MXN. Lista de lo que incluye con `stagger`. Nota de las invitaciones impresas como línea pequeña, sin casilla todavía (la casilla vive en el Estudio). Botón "Create yours" → Estudio.

**7. Cierre.** Vuelve a `--tinta` con cortina. El `Wordmark` gigante en line-art, enlaces (colecciones, precios, privacidad, términos, idioma), interruptor de animaciones y de sonido. Easter egg: mantener el dedo 1.5 s sobre el Wordmark lanza una lluvia breve de `Particles` (pétalos o confeti según la última colección en foco) y una frase oculta. Barato y memorable.

## 4. Catálogo (`/en/collections`, `/es/colecciones`)

- Encabezado con una palabra gigante ("Collections.") y filtros como chips con grilla anticolisión (Dropbox): por evento (todas, boda, XV, Sweet 16, graduación) y por estilo (etiquetas del manifiesto). Filtrar reordena las tarjetas con `FLIP` (animación de posición, solo `transform`).
- Tarjetas con el teléfono en vivo **solo al pasar el cursor o al estar centradas en móvil** (`IntersectionObserver`); si no, el póster. Debajo: nombre, una línea, puntos de paleta (tocar un punto re-tiñe la tarjeta y el fondo de la página) y la etiqueta de medios ("con tus fotos", "con video", "pura ilustración").
- Tocar la tarjeta abre la página de la colección con **transición de vista** (View Transitions API con `view-transition-name` en el teléfono; sin soporte, cortina de `motion-kit`): el teléfono viaja de la tarjeta a su lugar en la página.

## 5. Página de colección (`/en/collections/[slug]`)

- En escritorio, teléfono fijo a la derecha con la demo en vivo y **selector de paleta y de tipografía** encima (ya pedido en la sección 8 del prompt); a la izquierda, capítulos que se revelan con el scroll: Apertura · Firma de scroll · Momento wow · Qué incluye · Tus fotos y videos (espacios de medios con su etiqueta) · Paletas. Cada capítulo cambia la pieza del teléfono a la pantalla que describe (`deep link` interno de la demo si existe; si no, el teléfono hace scroll solo hasta esa sección).
- En móvil, formato de historias (`Stories`): tarjetas verticales con tap, barra de progreso arriba; la última es "Personalize this collection".
- Botones: "Open the live demo" (pantalla completa), "Personalize this collection" (Estudio con esa colección y los datos de muestra), "Back to collections" con la transición inversa.

## 6. Precios (`/en/pricing`)

Misma escena del capítulo 6 de la portada, ampliada: precio con scramble, lista completa, conmutador USD/MXN, preguntas frecuentes en acordeón con `clip-path`, y una comparación corta "qué te llevas" (invitación por invitado, página del evento, álbum, idiomas, cambios ilimitados antes del evento). Sin planes, sin tablas de tres columnas: **es un solo producto**.

## 7. Navegación y transiciones

- **Una sola píldora flotante** (Ottografie): en reposo muestra el `Wordmark` pequeño y el icono de menú; al abrir, despliega los enlaces y el idioma con `stagger`; tras pasar el hero se convierte en "Create yours"; dentro de una página de colección se convierte en "Personalize". En móvil vive abajo, al alcance del pulgar; en escritorio, arriba.
- Transiciones entre rutas con `Curtain` de `motion-kit` (o View Transitions cuando el navegador las soporta), 450 ms, color `--acento-vivo`. Nunca una pantalla en blanco.
- `Lenis` como instancia única compartida con las piezas (ya existe el singleton; el sitio no crea otra).
- Interruptor de animaciones visible en la píldora y en el pie; con `prefers-reduced-motion` todo se vuelve fundidos de 200 ms y el reel es una lista vertical.

## 8. Rendimiento y calidad (no negociables)

- Portada: **LCP ≤ 2.5 s en 4G con celular de gama media, ≤ 200 KB de JS inicial**; el hero no espera a ningún `PiecePreview`: primero se pinta el titular y el póster, después se hidrata la pieza viva.
- Solo `transform`, `opacity` y `clip-path`; `will-change` únicamente durante la animación; un único `gsap.ticker`.
- Piezas vivas: máximo 2 en móvil y 3 en escritorio a la vez; las demás, póster (`.webp` ≤ 40 KB). Las secuencias por scroll son WebP de ≤ 60 cuadros por capítulo, cargadas por `IntersectionObserver` un capítulo antes.
- Nada de WebGL en el sitio. `Particles` solo en el easter egg y con presupuesto móvil.
- Presets automáticos: con `navigator.hardwareConcurrency ≤ 4` o `saveData`, el reel muestra una sola pieza viva y las secuencias se reducen a la mitad de cuadros.
- Accesibilidad: foco visible, orden de tabulación lógico en la píldora y el reel, texto alternativo en pósters, `aria-live` para los cambios de precio y de idioma, contraste AA en todas las combinaciones (incluido el acento vivo).

## 9. Terminado cuando

- Capturas antes/después de portada, catálogo, página de colección y precios en 390 px y 1280 px en `docs/capturas/etapa-2-5/tanda-6/`, con un `COMPARACION.md` que explique en una línea qué se movió en cada capítulo.
- Playwright: portada completa en móvil y escritorio (obertura saltada, reel navegable con teclado y arrastre, los tres capítulos de "Cómo funciona" cambian la pieza, transición catálogo → colección → Estudio con la colección cargada, conmutador USD/MXN, interruptor de animaciones, movimiento reducido, sin scroll horizontal accidental, sin errores de consola).
- Lighthouse móvil: rendimiento ≥ 90, accesibilidad ≥ 95 en las cuatro páginas.
- `npm run format:check`, `lint`, `typecheck`, `test`, `collections:check` y `build` en verde; CI verde en el PR.
- `docs/ESTADO.md` y `docs/DECISIONES.md` al día; una entrada por cada decisión que tomaste solo (por ejemplo, qué colecciones destacaste en el hero y por qué).
- Las demos `/demo/...`, las piezas y el Estudio se ven **exactamente igual** que antes de la tanda (capturas comparativas idénticas).

## 10. Orden de trabajo sugerido

1. Tokens, `Wordmark`, píldora de navegación y transición entre rutas (sin esto nada se siente nuevo).
2. Hero con obertura y acento vivo.
3. El reel.
4. Los tres capítulos de "Cómo funciona".
5. Libro de tres piezas, capítulo de papel y precio.
6. Catálogo y página de colección.
7. Precios, pie, easter egg, pruebas, capturas, documentación.

Si el límite de uso corta la sesión, cada paso debe quedar en un commit que compile y pase las pruebas, para que la siguiente sesión continúe desde el último.
