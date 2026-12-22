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
  manifest.ts        Nombre, tipos de evento, piezas, paletas, fuentes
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

Cada pieza recibe `PieceProps`:

- `data`: el evento.
- `locale` y `onLocaleChange`: idioma actual y cómo cambiarlo sin recargar. Si
  `onLocaleChange` no llega, el evento tiene un solo idioma: no muestres el botón.
  El control de idioma lleva `data-switch-locale` con el idioma **al que cambia**
  (`<button data-switch-locale="en">`): así lo encuentran las pruebas sin conocer el
  diseño. Si tiene `aria-label`, este debe contener el texto visible del botón.
- `mode`: `live`, `preview` o `demo`.
- `reducedMotion` y `lite`: lo que pide el dispositivo del invitado.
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
- Las paletas son variables CSS que cambian con `[data-palette='<id>']`.
- Fuentes con `next/font` en `fonts.ts`, todas con `preload: false`: Next.js precarga
  por ruta, no por colección, y con precarga cada invitado descargaría también las
  fuentes de las demás. Si usas una familia nueva, agrégala también en
  `tests/collections/stubs/next-font.ts`.

**Movimiento**

- La entrada (lo primero que se ve) va en **CSS**: arranca sin esperar a JavaScript.
- Lo que depende del scroll o del puntero va con `useMotion` (GSAP + ScrollTrigger,
  cargado después del primer pintado). Pasa el idioma en las dependencias para que se
  rehaga al cambiarlo.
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
