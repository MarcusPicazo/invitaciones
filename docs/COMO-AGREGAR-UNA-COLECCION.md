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
3. **Llena** `manifest.ts` (paletas, pares tipográficos, aperturas, secciones, espacios
   de medios, niveles de movimiento y estilo), `sample-data.ts` y los textos en
   `messages/en.json` y `messages/es.json`.
4. **Regístrala** con una entrada en `src/collections/_contract/registry.ts` y otra en
   `src/collections/_contract/pieces.tsx` (carga diferida).
5. **Verifícala** con `npm run collections:check`.
6. **Genera las miniaturas** con `npm run collections:previews -- <slug>` (con la app
   corriendo) y mírala en `/en/collections/<slug>`.

## Qué hay en la carpeta

```
src/collections/<slug>/
  manifest.ts        Nombre, tipos de evento, piezas, paletas, pares tipográficos,
                     aperturas, secciones, espacios de medios, movimiento y estilo
  Invitation.tsx     Pieza 1: invitación personal (con confirmación de asistencia)
  EventSite.tsx      Pieza 2: página del evento
  shared.tsx         Partes que comparten las piezas (opcional)
  fonts.ts           Fuentes con next/font (las de todos sus pares tipográficos)
  theme.css          Todos los estilos, bajo la clase raíz .cl-<slug>, pintados con
                     las variables --p-* de la paleta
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

| Archivo           | Qué define                                                                 |
| ----------------- | -------------------------------------------------------------------------- |
| `schema.ts`       | `EventData`: los datos de un evento, validados con Zod                     |
| `types.ts`        | `PieceProps`, `CollectionManifest` y sus ayudantes, invitado, confirmación |
| `palettes.ts`     | Biblioteca de 23 paletas, contraste, "Mi color" y variables `--p-*`        |
| `fontPairs.ts`    | Los 7 pares tipográficos                                                   |
| `motion-level.ts` | Niveles de movimiento (`cine`, `suave`, `minimo`) y cómo se resuelven      |
| `media.ts`        | Reglas de los espacios de medios: qué archivo cabe y qué falta             |
| `appearance.ts`   | `resolveSections` y `applyAppearance`: secciones visibles y su orden       |
| `event-view.ts`   | `createEventView`: textos en el idioma correcto y fechas con `Intl`        |
| `text.ts`         | `createTranslator` y `pickText`                                            |
| `registry.ts`     | Lista de colecciones (manifiestos y datos de ejemplo)                      |
| `pieces.tsx`      | Piezas con carga diferida                                                  |
| `check.ts`        | Reglas del verificador y variantes de datos de prueba                      |

Cada pieza recibe `PieceProps`:

- `data`: el evento.
- `locale` y `onLocaleChange`: idioma actual y cómo cambiarlo sin recargar. Si
  `onLocaleChange` no llega, el evento tiene un solo idioma: no muestres el botón.
  El control de idioma lleva `data-switch-locale` con el idioma **al que cambia**
  (`<button data-switch-locale="en">`): así lo encuentran las pruebas sin conocer el
  diseño. Si tiene `aria-label`, este debe contener el texto visible del botón.
- `mode`: `live`, `preview` o `demo`.
- `motionLevel`: `cine`, `suave` o `minimo`, ya resuelto por la plataforma (ver
  "Movimiento"). Es lo que una colección nueva debe leer.
- `motionControl`: `{ enabled, setEnabled }` para pintar el interruptor visible
  "Animaciones ON/OFF". La elección se guarda en el navegador del invitado.
- `reducedMotion` y `lite`: se conservan para las colecciones anteriores a los niveles.
  `reducedMotion` es `motionLevel === 'minimo'` y `lite` también es `true` en `suave`.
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

## El manifiesto, campo por campo

Además de nombre, tipos de evento, piezas, fuentes y miniaturas, el manifiesto declara
todo lo que el cliente puede personalizar en el Estudio. La plantilla trae un ejemplo
completo y comentado.

| Campo                          | Qué es                                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------------------------- |
| `palettes`, `defaultPalette`   | Ids de la biblioteca (`'salvia'`) y, si hace falta, paletas propias (`{ id, name, swatches }`)  |
| `fontPairs`, `defaultFontPair` | De uno a tres ids de `fontPairs.ts`                                                             |
| `intros`, `defaultIntro`       | Variantes de apertura: `{ id, name: { es, en } }`. Al menos una                                 |
| `sections`, `sectionOrder`     | Secciones de la página del evento, en su orden por defecto, y si se respeta el orden del evento |
| `mediaSlots`                   | Dónde puede ir una foto, un video o un audio del cliente                                        |
| `webgl`                        | `true` solo si la colección usa WebGL (con respaldo, y nunca en `suave` ni `minimo`)            |
| `motionLevels`                 | Niveles que soporta. `minimo` es obligatorio                                                    |
| `style`                        | Etiquetas para el filtro del catálogo                                                           |

Para leer el manifiesto desde la plataforma usa los ayudantes de `types.ts`:
`collectionPalettes(manifest)` (paletas ya resueltas, con `source: 'library' | 'own'`),
`collectionHasPalette`, `defaultCollectionPalette` y `mediaSummary` (`photos`, `video`
o `art`, para la etiqueta "con tus fotos / con video / pura ilustración").

### Paletas

La biblioteca (`_contract/palettes.ts`) tiene 23 paletas. Cada una son cinco valores:
`ink` (texto o fondo oscuro), `base` (fondo claro), `accent` (color de firma), `accent2`
(apoyo) y `soft` (fondo secundario). Una colección oscura pinta el fondo con `ink`; una
clara, con `base`.

Cuando el evento usa una paleta de la biblioteca, `PieceRoot` marca el elemento raíz con
`data-palette-mode="tokens"` y le pone estas variables en `style`:

| Variable                                    | Para qué                                                    |
| ------------------------------------------- | ----------------------------------------------------------- |
| `--p-ink`, `--p-base`                       | Tinta y fondo                                               |
| `--p-accent`, `--p-accent2`, `--p-soft`     | Los colores de la paleta tal cual: rellenos, líneas, adorno |
| `--p-accent-on-ink`, `--p-accent-on-base`   | `accent` ya legible como **texto** sobre `ink` o `base`     |
| `--p-accent2-on-ink`, `--p-accent2-on-base` | Lo mismo para `accent2`                                     |
| `--p-accent-fill`, `--p-on-accent`          | Relleno de botón o banda, y el texto que se lee encima      |
| `--p-on-soft`                               | El texto que se lee sobre un fondo `soft`                   |

Reglas:

- **Una colección nueva se pinta solo con `--p-*`** (como la plantilla): no escribe
  colores. Los tonos intermedios salen de `color-mix(in oklab, …)`.
- **Texto pequeño de color: siempre una variante `-on-*`.** Son las que garantizan
  contraste AA (una prueba lo verifica para las 23 paletas). `--p-accent` solo no lo
  garantiza: úsalo para rellenos y adornos.
- **"Mi color"** (`appearance.customAccent`) funciona solo: `PieceRoot` deriva la paleta
  (misma tinta y fondo, el color del cliente como acento) y entrega las mismas variables.
  Solo se aplica sobre una paleta de la biblioteca.
- El fondo del documento (`:root:has(.cl-<slug>)`) no ve las variables de la pieza: ahí
  sí va el color escrito, una regla por paleta con `[data-palette='<id>']`.
- **Paletas propias** (como `atardecer` en Contraluz): sus colores viven en el CSS de la
  colección bajo `[data-palette='<id>']` y la pieza queda en `data-palette-mode="own"`,
  sin variables `--p-*`. Si una colección mezcla propias y de biblioteca, agrega un
  bloque `.cl-<slug>[data-palette-mode='tokens'] { … }` que reparte `--p-*` entre sus
  variables. El id de una paleta propia no puede ser el de una de la biblioteca.

### Pares tipográficos

`fontPairs.ts` define siete pares (display + texto): `editorial`, `romantica`, `moderna`,
`romana`, `caligrafica`, `grotesca` y `fiesta`. Para cada par que ofrezcas:

1. Declara sus familias en `fonts.ts` con `next/font`, todas con `preload: false`, cada
   una con su variable CSS. El navegador solo descarga las del par en uso.
2. Lístalas en `fonts` del manifiesto.
3. En `theme.css`, elige las familias con `[data-font-pair='<id>']` (el par por defecto
   no necesita selector).

### Aperturas

`intros` lista las variantes de apertura de la invitación. La elegida llega al elemento
raíz como `data-intro-variant="<id>"` y en `data.appearance.intro` (si falta, usa
`manifest.defaultIntro`). El atributo `data-intro` queda libre para que cada colección
marque la fase de su apertura, como hacen Contraluz y Quince Vueltas.

### Secciones

`sections` son las secciones que tu página del evento sabe pintar, en su orden por
defecto. Los ids son las claves de `EventData.sections` (`countdown`, `venues`, `story`,
`schedule`, `dressCode`, `gifts`, `lodging`, `notes`, `gallery`, `music`, `closing`) más
los propios de la colección (`court`, `travel`). Con `fixed: true` no se puede ocultar.

El cliente decide orden y visibilidad en `appearance.sections`. La plataforma ya hace la
mitad del trabajo: antes de pintar, `applyAppearance` pone `enabled: false` en cada
sección de `EventData.sections` que el cliente ocultó. Si tu pieza ya respeta `enabled`,
no tienes que hacer nada más. Para respetar también el **orden**, declara
`sectionOrder: true` y pinta en el orden de
`resolveSections(manifest, data.appearance.sections)`. Una sección propia (que no está
en `EventData.sections`) solo puede ocultarse si tu pieza lee ese resultado.

### Espacios de medios

Cada colección declara dónde puede ir una foto, un video o un audio del cliente:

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
    label: { es: 'Fotos de su historia', en: 'Photos of your story' },
  },
  {
    id: 'opening',
    piece: 'invitation',
    section: 'opening',
    kind: 'none',
    label: { es: 'Apertura', en: 'Opening' },
  },
];
```

- `kind`: `image`, `video`, `image|video`, `audio` o `none` (solo arte de la colección).
- `required`: la colección no se ve completa sin él. Los datos de ejemplo deben llenarlo
  con una ilustración de muestra y el Estudio no da el evento por listo hasta que esté.
- `optional`: si está vacío, la colección pinta su propio arte. Nunca un hueco gris.
- `max`: cuántos archivos caben (uno si no se indica).
- La pieza lee lo que hay con `mediaFor(data, '<id>')` (`_contract/media.ts`): una lista
  de `{ kind, src, poster?, focal?, width?, height?, alt?, durationSeconds? }`. Recorta
  con el punto focal (`object-position`).
- Video: `muted`, `playsInline`, `loop`, con póster, de hasta 15 s y 6 MB (MP4 o WebM);
  con ahorro de datos se muestra solo el póster. Imagen: hasta 12 MB antes de
  redimensionar (JPG, PNG o WebP). `validateMediaFile` aplica estas reglas y
  `missingRequiredMedia` dice qué espacios obligatorios faltan.
- `fills: 'storyMilestones'` es para colecciones que pintan `sections.story.milestones[].photo`
  (Contraluz): la plataforma reparte ahí las fotos del espacio.

**Biblioteca de movimiento.** Aperturas, texto que se arma, partículas, pistas, rituales de
confirmación, sonido y el interruptor de animaciones ya existen en
`src/collections/_runtime/motion-kit/`. Lee su `README.md` antes de animar nada a mano e
importa cada módulo por su archivo (`_runtime/motion-kit/Intro`), no por un índice.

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
- Los colores salen de las variables `--p-*` de la paleta (ver "Paletas"). Solo una
  paleta propia de la colección escribe colores, bajo `[data-palette='<id>']`.
- El par tipográfico se elige con `[data-font-pair='<id>']`.
- Fuentes con `next/font` en `fonts.ts`, todas con `preload: false`: Next.js precarga
  por ruta, no por colección, y con precarga cada invitado descargaría también las
  fuentes de las demás. Si usas una familia nueva, agrégala también en
  `tests/collections/stubs/next-font.ts`.

**Movimiento**

- La entrada (lo primero que se ve) va en **CSS**: arranca sin esperar a JavaScript.
- Lo que depende del scroll o del puntero va con `useMotion` (GSAP + ScrollTrigger,
  cargado después del primer pintado). Pasa el idioma en las dependencias para que se
  rehaga al cambiarlo.
- **Tres niveles** (`motionLevel`, y `data-motion-level` en el elemento raíz):
  `cine` (todo), `suave` (sin partículas pesadas ni WebGL, transiciones más cortas) y
  `minimo` (solo fundidos). El anfitrión elige uno en el Estudio (`appearance.motion`),
  pero el invitado manda: movimiento reducido en su sistema o el interruptor
  "Animaciones ON/OFF" apagado dan `minimo`, y el modo ligero baja `cine` a `suave`. La
  pieza recibe el nivel ya resuelto; declara en `motionLevels` los que soporta.
- **El nivel `minimo` es obligatorio** (es el movimiento reducido de siempre). Con él
  `useMotion` no carga nada (pásale `motionLevel !== 'minimo'`), y `theme.css` debe
  tener un bloque
  `:is([data-motion='reduced'] .cl-<slug>, .cl-<slug>[data-motion='reduced'])` que deje
  solo fundidos suaves: sin parallax, sin giros, sin letras volando.
- **Modo ligero** (`lite` / `[data-lite='true']`): sin lienzos animados, sin video de
  fondo, sin filtros pesados. El nivel `suave` también lo activa.
- **Interruptor visible "Animaciones ON/OFF":** píntalo con `motionControl`. (Contraluz
  y Quince Vueltas no lo muestran: su diseño no se toca.)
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
| `…?motion=cine` · `suave` · `minimo`    | Nivel de movimiento que pide el anfitrión   |
| `…?lite=1`                              | Modo ligero                                 |
| `…?stress=long`                         | Nombres y lugares muy largos                |
| `…?stress=minimal`                      | Solo lo obligatorio                         |
| `…?palette=<id>`                        | Otra paleta de la colección                 |
| `…?palette=<id>&accent=1F6FEB`          | "Mi color" (hex sin `#`) sobre esa paleta   |
| `…?font=<par>`                          | Otro par tipográfico de la colección        |
| `…?intro=<id>`                          | Otra apertura de la colección               |
| `/demo/en/<slug>/invitation/<tipo>`     | Otro tipo de evento que la colección admita |
| `/es/colecciones/<slug>`                | La colección en el catálogo                 |

Revísala a 390 px de ancho y en escritorio, en los dos idiomas.

`npm run collections:check` revisa por ti:

- que el manifiesto sea válido y cada pieza tenga su archivo y su miniatura;
- que las paletas existan (en la biblioteca o como propias, sin ids repetidos), que
  cada par tipográfico exista y sus familias estén en `fonts`, que haya al menos una
  apertura, que `motionLevels` incluya `minimo` y que `style` no esté vacío;
- que los espacios de medios tengan ids únicos, una pieza válida, `requirement` (salvo
  los `none`) y videos de 15 s como mucho;
- que `theme.css` responda a lo que ofrece el manifiesto: modo `tokens` si hay paletas
  de la biblioteca, cada paleta propia y cada par tipográfico;
- que los datos de ejemplo llenen todos los espacios de medios obligatorios;
- que cada pieza se pinte con cada paleta, con "Mi color", con cada par tipográfico,
  cada apertura y cada nivel de movimiento, y que el elemento raíz lleve
  `data-palette-mode`, `data-font-pair`, `data-intro-variant` y `data-motion-level`;
- que los textos tengan las mismas claves y variables en español e inglés;
- que los datos de ejemplo cumplan el esquema, en ambos idiomas, con un invitado de un
  pase y otro de varios;
- que cada pieza se pinte en cada idioma, con y sin movimiento reducido, con lo
  opcional vacío y con nombres muy largos, sin textos rotos (`undefined`, variables
  sin reemplazar);
- que con el nivel `minimo` (movimiento reducido) no se cargue GSAP;
- que cada pieza se pinte con cada tipo de evento que declara el manifiesto;
- que la invitación termine con el enlace a la plataforma y el control de idioma diga
  a qué idioma cambia;
- que ninguna fuente lleve precarga;
- que el peso de cada pieza respete el presupuesto.

## Si el esquema no alcanza

Si un diseño necesita un dato que `EventData` no tiene, agrégalo a `schema.ts` como
campo **opcional** (o con valor por defecto), para que los eventos ya guardados sigan
siendo válidos, y anótalo en `docs/DECISIONES.md`. Nunca guardes datos de un evento en
los textos de la colección.
