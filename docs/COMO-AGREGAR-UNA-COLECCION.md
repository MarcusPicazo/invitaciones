# Cómo agregar una colección

Una **colección** es un diseño completo: la invitación, la página del evento y (más
adelante) el álbum. Todas las colecciones reciben **los mismos datos**
(`EventData`) y cada una los pinta a su manera. Por eso un evento puede cambiar de
colección, o mezclar piezas de varias, sin volver a capturar nada.

Esta guía sirve igual para una persona que para una sesión de Claude Code.

## En 6 pasos

1. **Copia la plantilla** `src/collections/_template` a `src/collections/<slug>`.
   El slug va en minúsculas con guiones (`hora-dorada`).
2. **Diseña las piezas** `Invitation.tsx` y `EventSite.tsx` siguiendo el contrato
   `PieceProps`. Ningún dato fijo: todo sale del evento, del invitado o de los textos
   de la colección.
3. **Llena** `manifest.ts`, `sample-data.ts` y los textos en `messages/en.json` y
   `messages/es.json`.
4. **Regístrala** con una entrada en `src/collections/_contract/registry.ts` y otra en
   `src/collections/_contract/pieces.tsx` (carga diferida).
5. **Verifícala** con `npm run collections:check`.
6. **Genera las miniaturas** con `npm run collections:previews -- <slug>` (con la app
   corriendo) y mírala en `/en/collections/<slug>`.

## Qué hay en la carpeta

```
src/collections/<slug>/
  manifest.ts        Nombre, tipos de evento, piezas, paletas, tipografías, aperturas,
                     secciones, espacios de medios, niveles de movimiento, estilo
  Invitation.tsx     Pieza 1: invitación personal (con confirmación de asistencia)
  EventSite.tsx      Pieza 2: página del evento
  shared.tsx         Partes que comparten las piezas (opcional)
  fonts.ts           Fuentes con next/font
  theme.css          Todos los estilos, bajo la clase raíz .cl-<slug>
  messages/es.json   Textos fijos de la colección
  messages/en.json
  messages.ts        Junta los textos y crea el traductor
  sample-data.ts     Evento e invitados de ejemplo, en español e inglés
  preview/           Miniaturas para el catálogo, por idioma (se generan solas)
```

Puedes sumar más archivos (por ejemplo `motion.ts` o `art.tsx` con ilustraciones), pero
todo lo de la colección vive dentro de su carpeta.

## El contrato

Está en `src/collections/_contract/`. Lo esencial:

| Archivo         | Qué define                                                           |
| --------------- | -------------------------------------------------------------------- |
| `schema.ts`     | `EventData`: los datos de un evento, validados con Zod               |
| `types.ts`      | `PieceProps`, `CollectionManifest`, invitado, confirmación, ejemplos |
| `event-view.ts` | `createEventView`: textos en el idioma correcto y fechas con `Intl`  |
| `text.ts`       | `createTranslator` y `pickText`                                      |
| `registry.ts`   | Lista de colecciones (manifiestos y datos de ejemplo)                |
| `pieces.tsx`    | Piezas con carga diferida                                            |
| `check.ts`      | Reglas del verificador y variantes de datos de prueba                |
| `palettes.ts`   | Biblioteca de 23 paletas, contraste y "Mi color"                     |
| `fontPairs.ts`  | Los 7 pares tipográficos (títulos + texto)                           |
| `appearance.ts` | Qué paleta, tipografía, secciones y medios se pintan de verdad       |

Cada pieza recibe `PieceProps`:

- `data`: el evento.
- `locale` y `onLocaleChange`: idioma actual y cómo cambiarlo sin recargar. Si
  `onLocaleChange` no llega, el evento tiene un solo idioma: no muestres el botón.
  El control de idioma lleva `data-switch-locale` con el idioma **al que cambia**
  (`<button data-switch-locale="en">`): así lo encuentran las pruebas sin conocer el
  diseño. Si tiene `aria-label`, este debe contener el texto visible del botón.
- `mode`: `live`, `preview` o `demo`.
- `reducedMotion` y `lite`: lo que pide el dispositivo del invitado.
- `motion`: nivel de movimiento (`cine`, `suave`, `minimo`) y el interruptor
  "Animaciones". Léelo con `motionFromProps(props)` y repártelo con
  `<MotionLevelProvider>`. `reducedMotion` equivale a `motion.level === 'minimo'`.
- `guest` y `rsvp`: solo en la invitación.
- `branding`: el enlace discreto "Create yours" hacia la plataforma. Llega solo a la
  invitación y va al final, como `<a href={branding.href} target="_top">`.
- `data.type`: si la colección admite varios tipos de evento (por ejemplo `quince` y
  `sweet16`), sus textos fijos deben cambiar con él. El primer tipo del manifiesto es el de la demo
  principal; cada uno de los demás tiene su demo en `/demo/<idioma>/<slug>/<pieza>/<tipo>`.
  Si los datos de ejemplo nombran el tipo ("mis XV"), agrega una muestra propia en
  `sample.variants.<tipo>`.
- `links`: enlaces a las otras piezas. Si falta uno, no muestres ese botón.
- `branding`: marca de la plataforma; si llega, muéstrala discreta en el pie.

Utilidades listas en `src/collections/_runtime/` (opcionales, salvo `PieceRoot`):
`PieceRoot`, `Chars`, `Emphasis`, `useMotion`, `useCountdown`, `useRsvpForm`,
`useFinePointer`.

## Lo que declara el manifiesto

Además de nombre, tipos de evento, piezas y miniaturas, `manifest.ts` declara lo que el
Estudio (el menú de personalización) le deja cambiar al cliente. La plantilla
`_template` trae un ejemplo de cada campo.

| Campo                             | Qué es                                                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `palettes`                        | Paletas propias de la colección (pueden ser cero)                                                            |
| `libraryPalettes`                 | Ids de la biblioteca (`_contract/palettes.ts`) que ofrece                                                    |
| `defaultPalette`                  | La que se ve si el evento no eligió otra                                                                     |
| `tone`                            | `dark` o `light`: el fondo principal. Contra él se revisa "Mi color"                                         |
| `customAccent`                    | `true` si admite "Mi color" (necesita al menos una paleta de la biblioteca)                                  |
| `fontPairs`, `defaultFontPair`    | De 1 a 3 pares de `_contract/fontPairs.ts`. Sus familias deben estar en `fonts`                              |
| `intros`, `defaultIntro`          | Variantes de apertura de la invitación (al menos una)                                                        |
| `sections`, `sectionsReorderable` | Secciones de la página del evento en su orden por defecto; `fixed` = no se oculta ni se mueve                |
| `mediaSlots`                      | Dónde va una foto, video o audio del cliente (ver abajo)                                                     |
| `webgl`                           | `true` solo si carga WebGL (siempre con respaldo y solo en nivel `cine`)                                     |
| `motionLevels`                    | Niveles que el diseño distingue. `minimo` es obligatorio; las colecciones nuevas declaran los tres           |
| `motionToggle`                    | `true` si muestra el interruptor "Animaciones" (todas las nuevas)                                            |
| `style`                           | Etiquetas para el filtro del catálogo: `editorial`, `botanica`, `clasica`, `playa`, `nocturna`, `romantica`… |

### Paletas

- Una paleta de la biblioteca llega a la pieza como variables CSS en su elemento raíz
  (las pone `PieceRoot`): `--pal-ink`, `--pal-base`, `--pal-accent`, `--pal-accent2`,
  `--pal-soft`, y colores ya ajustados para leerse con contraste AA:
  `--pal-accent-on-base`, `--pal-accent-on-ink` (el acento como texto sobre cada fondo),
  `--pal-on-accent`, `--pal-on-accent2`, `--pal-on-soft` (texto sobre esos fondos) y
  `--pal-glow` (un color de luz que siempre se ve sobre `ink`).
- Tu CSS las reparte en las variables de la colección dentro de un bloque
  `&[data-palette-source]` (vale para la biblioteca y para "Mi color"). Una colección
  oscura usa `ink` de fondo; una clara, `base`. **Para texto usa siempre las variantes
  ajustadas**, no `--pal-accent` a secas.
- El fondo del documento (`:root:has(.cl-<slug>[data-palette='<id>'])`) se declara por
  paleta: es lo que se ve al rebotar el scroll.
- Pruébalas con `?palette=<id>` y `?accent=RRGGBB`.

### Tipografías

Cada par que declares lleva sus familias en `fonts.ts` (con `next/font`, `preload: false`,
`display: 'swap'`) y una regla `[data-font-pair='<id>']` en el CSS que cambia las variables
de fuente. Declarar una familia no la descarga: el navegador solo baja las del par en uso.
Pruébalo con `?font=<id>`.

### Espacios de medios

```ts
mediaSlots: [
  {
    id: 'cover',
    piece: 'site',
    section: 'hero',
    kind: 'image|video',
    requirement: 'required',
    aspect: '4:5',
    maxVideoSeconds: 15,
    label: { es: 'Portada', en: 'Cover' },
  },
  {
    id: 'story',
    piece: 'site',
    section: 'story',
    kind: 'image',
    requirement: 'optional',
    aspect: '3:2',
    max: 6,
    label: { es: 'Fotos de la historia', en: 'Story photos' },
  },
  {
    id: 'opening',
    piece: 'invitation',
    section: 'opening',
    kind: 'none',
    requirement: 'none',
    label: { es: 'Apertura (arte de la colección)', en: 'Opening (collection artwork)' },
  },
];
```

- `required`: la colección no se ve completa sin él. **Los datos de ejemplo deben
  llenarlo con una ilustración de muestra** (un SVG propio de la colección, nunca una
  foto real) y la pieza la etiqueta "Imagen de muestra".
- `optional`: si está vacío, la colección pinta su propio arte ahí. Nunca un hueco gris.
- `none`: solo arte de la colección.
- Lee los medios con `mediaForSlot(manifest, data.appearance, 'cover')` y píntalos con
  `<MediaFrame>` de la biblioteca de movimiento (póster, punto focal, modo ligero, video
  sin audio en bucle, respaldo a tu arte).

### Secciones

`resolveSections(manifest, data.appearance)` devuelve las secciones en el orden y con la
visibilidad que eligió el cliente. Una sección visible igual se omite si no tiene datos.

## Biblioteca de movimiento

Todo el movimiento sale de `src/collections/_runtime/motion-kit/` (lee su `README.md`):
`Intro` (ritual de entrada con "Entrar con/sin sonido"), `Curtain` (transiciones),
`SplitReveal` (texto que se arma), `Scene`, `Rail`, `Track`, `Magnetic` y `Cursor`,
`Tilt`, `Anchors`, `Stories`, `Particles`, `ImageTrail`, `MediaFrame`, `Sound`,
`FrameSequence` y `Confirm` (rituales de confirmación). Se ven en `/dev/motion-kit`.

- Cada módulo se importa por su archivo (`../_runtime/motion-kit/Particles`) y se degrada
  solo según el nivel. Tu CSS propio también: usa `[data-level='suave']` y
  `[data-level='minimo']` en la raíz.
- Los textos comunes ("Entrar con sonido", "Saltar", "Animaciones") salen de
  `getKitTranslator(locale)`.
- Nada de `requestAnimationFrame` directo: `onTick` / `onVisibleTick` de
  `motion-kit/clock`. Solo se animan `transform`, `opacity` y `clip-path`.
- Toda colección nueva muestra el interruptor `<MotionToggle>` y, si tiene música o
  sonidos, el botón "Entrar con sonido / sin sonido" en la apertura. Nunca suena nada sin
  un gesto del invitado.

## Pulido cinematográfico: guion, tira y jurado

Una colección no está terminada cuando funciona, sino cuando **cada sección es una escena**.
Las reglas (R1–R6) y la lista anti-IA están en `docs/ETAPA-2-5-PULIDO.md`. El proceso:

1. **Guion antes que código.** Copia `src/collections/_template/GUION.md` a la carpeta de la
   colección y llénalo: escenas por pieza con su tramo de scroll, qué se transforma, la
   transición de salida, el elemento persistente, los dos momentos a pantalla completa y la
   curva de energía. Compruébalo contra R1–R6 y la lista anti-IA antes de construir.
2. **Construye con las herramientas del pulido** (`motion-kit/README.md`, sección
   "Herramientas del pulido"): `Pinned` para las escenas con scroll propio,
   `SceneTransition` en **todos** los cambios de capítulo, `BigWord` para los momentos a
   pantalla completa, `Persistent` para el hilo de la pieza, `Countdown` con la piel de la
   colección y `Texture` para la superficie. Commits pequeños que compilen y pasen las pruebas.
3. **Mira la tira.** Con la app corriendo (`npm run build:offline && npm run start -- --port 3100`):
   `npm run filmstrip -- <colección> invitation` (y `site`, `album`, y cada una con
   `--motion=reduced`). ¿Se ve cine o se ve documento?
4. **Jurado.** Un ayudante que no construyó la colección recibe las tiras, el guion y
   `docs/JURADO.md`, y califica diez criterios de 0 a 10. Pasa con 8 o más en todos. Si no,
   devuelve correcciones por escena; se corrige y se vuelve a calificar. Máximo tres rondas;
   si no pasa, se anota en `docs/DECISIONES.md` qué falta y por qué. El acta queda en
   `docs/capturas/etapa-2-5/tanda-7/<colección>/JURADO.md`.
5. **Cierre.** `npm run collections:check`, Lighthouse en celular (rendimiento ≥ 90,
   accesibilidad ≥ 95), las pruebas de Playwright de la colección, capturas antes/después y
   las tiras de movimiento reducido.

## Reglas que no se negocian

**Datos**

- Nada fijo en los componentes. Nombres, fechas, lugares y textos salen de `data`,
  de `guest` o de `messages/*.json`.
- Las piezas no leen la base de datos, no llaman servicios, no usan `fetch`, cookies ni
  el enrutador de Next.js. Los enlaces son `<a href>` con lo que llega en `links`.
- **Todo lo opcional puede faltar.** Una sección apagada o sin contenido no deja hueco,
  título vacío ni separador huérfano. Un evento con lo mínimo (título, fecha,
  protagonistas) debe verse bien.
- Los nombres pueden ser muy largos. Nada se desborda ni se encima: prueba con
  `?stress=long`.
- El texto del anfitrión se pinta como texto. Nunca `dangerouslySetInnerHTML`.

**Idiomas**

- Español de México e inglés de EE. UU., completos. Mismas claves en ambos archivos.
- Fechas, horas y números con `Intl` (usa `createEventView`), nunca escritos a mano.
- Plurales con `t.plural('clave', n)`: un invitado con 1 pase lee en singular.
- "XV años" en español; "quinceañera" o "quince" en inglés.

**Estilos**

- La raíz de cada pieza es `<PieceRoot>`. Todo el CSS vive bajo `.cl-<slug>` (usa
  anidamiento de CSS). Sin Tailwind dentro de las colecciones.
- Las paletas propias son variables CSS que cambian con `[data-palette='<id>']`; las de
  la biblioteca llegan como `--pal-*` (ver "Paletas" arriba).
- Fuentes con `next/font` en `fonts.ts`, todas con `preload: false`: Next.js precarga
  por ruta, no por colección, y con precarga cada invitado descargaría también las
  fuentes de las demás. Si usas una familia nueva, agrégala también en
  `tests/collections/stubs/next-font.ts`.

**Movimiento**

- La entrada (lo primero que se ve) va en **CSS**: arranca sin esperar a JavaScript.
- Lo que depende del scroll o del puntero va con `useMotion` (GSAP + ScrollTrigger,
  cargado después del primer pintado). Pasa el idioma en las dependencias para que se
  rehaga al cambiarlo.
- **Tres niveles:** `cine` (todo), `suave` (sin partículas pesadas ni escenas con
  profundidad, transiciones más cortas, sin WebGL) y `minimo` (solo fundidos).
- **Movimiento reducido es obligatorio.** Con `reducedMotion`, `useMotion` no carga
  nada, y `theme.css` debe tener un bloque
  `:is([data-motion='reduced'] .cl-<slug>, .cl-<slug>[data-motion='reduced'])` que deje
  solo fundidos suaves: sin parallax, sin giros, sin letras volando.
- **Modo ligero** (`lite` / `[data-lite='true']`): sin lienzos animados, sin video de
  fondo, sin filtros pesados.
- El contenido nunca depende de una animación para verse: si JavaScript falla, todo se lee.
- Música y video: jamás con reproducción automática.

**Accesibilidad**

- Contraste AA, todo se puede usar con teclado, foco visible.
- Botones y enlaces de al menos 44 × 44 px.
- Formularios con etiqueta. El formulario de confirmación funciona sin animaciones
  (usa `useRsvpForm`).
- Lo decorativo lleva `aria-hidden="true"`. Un título animado letra por letra se lee
  completo (usa `Chars`).

**Peso**

- Cada pieza: hasta 45 KB de JavaScript y 25 KB de CSS, comprimidos, sin contar React,
  Next.js ni GSAP. `collections:check` lo mide.
- Ilustraciones en SVG dentro del componente o como imagen optimizada. Nada de
  librerías pesadas (3D, video) sin cargarlas después del primer pintado.

## Probarla

Con la app corriendo (`npm run dev`):

| Dirección                               | Qué muestra                                 |
| --------------------------------------- | ------------------------------------------- |
| `/demo/es/<slug>/invitation`            | Invitación a pantalla completa              |
| `/demo/es/<slug>/invitation#<invitado>` | Con otro invitado de ejemplo                |
| `/demo/en/<slug>/site`                  | Página del evento en inglés                 |
| `…?motion=reduced`                      | Movimiento reducido                         |
| `…?lite=1`                              | Modo ligero                                 |
| `…?stress=long`                         | Nombres y lugares muy largos                |
| `…?stress=minimal`                      | Solo lo obligatorio                         |
| `…?palette=<id>`                        | Otra paleta de la colección                 |
| `…?accent=RRGGBB`                       | "Mi color"                                  |
| `…?font=<id>`                           | Otro par tipográfico                        |
| `…?intro=<id>`                          | Otra variante de apertura de la colección   |
| `…?level=cine`, `suave` o `minimo`      | Fuerza el nivel de movimiento               |
| `/demo/en/<slug>/invitation/<tipo>`     | Otro tipo de evento que la colección admita |
| `/es/colecciones/<slug>`                | La colección en el catálogo                 |

Revísala a 390 px de ancho y en escritorio, en los dos idiomas.

`npm run collections:check` revisa por ti:

- que el manifiesto sea válido y cada pieza tenga su archivo y su miniatura;
- que los textos tengan las mismas claves y variables en español e inglés;
- que los datos de ejemplo cumplan el esquema, en ambos idiomas, con un invitado de un
  pase y otro de varios;
- que cada pieza se pinte en cada idioma, con y sin movimiento reducido, con lo
  opcional vacío y con nombres muy largos, sin textos rotos (`undefined`, variables
  sin reemplazar);
- que con movimiento reducido no se cargue GSAP;
- que cada pieza se pinte con cada paleta (propias, de la biblioteca y "Mi color"), cada
  par tipográfico y cada nivel de movimiento, y que el CSS reparta las variables `--pal-*`;
- que los espacios de medios obligatorios vengan llenos en los datos de ejemplo y que
  ningún medio caiga en un espacio que no lo admite;
- que la pieza muestre el interruptor "Animaciones" si el manifiesto lo declara;
- que cada pieza se pinte con cada tipo de evento que declara el manifiesto;
- que la invitación termine con el enlace a la plataforma y el control de idioma diga
  a qué idioma cambia;
- que ninguna fuente lleve precarga;
- que el peso de cada pieza respete el presupuesto.

## Datos propios de una graduación

`EventData` trae dos bloques opcionales pensados para graduaciones (los demás tipos de
evento los ignoran): `graduation` (escuela, carrera o título, tratamiento que estrena,
generación y año de inicio) y `sections.voices` (mensajes cortos de familia y amigos; su
texto es la transcripción si el mensaje lleva audio en un espacio de medios `audio`).
La colección Promoción es el ejemplo.

## Si el esquema no alcanza

Si un diseño necesita un dato que `EventData` no tiene, agrégalo a `schema.ts` como
campo **opcional** (o con valor por defecto), para que los eventos ya guardados sigan
siendo válidos, y anótalo en `docs/DECISIONES.md`. Nunca guardes datos de un evento en
los textos de la colección.
