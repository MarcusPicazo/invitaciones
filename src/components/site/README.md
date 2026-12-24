# Sitio público · cimientos (tanda 6)

Lo que comparten todas las páginas de `src/app/(site)/[locale]/(web)/`. El layout de `(web)`
ya monta todo (`SiteMotionProvider`, `LiveAccentRoot`, `RouteTransition`, `SitePill`,
`SiteFooter`): una página nueva solo usa lo de abajo.

Reglas que valen para todo: textos desde `messages/*.json`; solo `transform`, `opacity` y
`clip-path`; lo primero que se ve entra moviéndose, no desde opacidad 0; con
`.sitio[data-level='minimo']` (animaciones apagadas o `prefers-reduced-motion`) todo queda
quieto o en fundidos de 200 ms. El Estudio comparte `site.css`: no cambies sus tokens
(`ink`, `paper`, `gold`, `wrap`, `label-caps`).

## Tokens y clases (`src/styles/site.css`, `src/styles/sitio.css`)

| Token CSS                                    | Utilidad Tailwind                           | Uso                                   |
| -------------------------------------------- | ------------------------------------------- | ------------------------------------- |
| `--tinta` `#0F0E0D`, `--tinta-2` `#1A1715`   | `bg-tinta`, `bg-tinta-2`, `text-tinta`      | fondo oscuro, superficies, marcos     |
| `--marfil` `#F2ECE2`, `--marfil-2` `#E4DACB` | `text-marfil`, `text-marfil-2`, `bg-marfil` | texto sobre oscuro, papel             |
| `--oro` `#D4AF6A`, `--oro-oscuro` `#9A7A3A`  | `text-oro`, `bg-oro`, `text-oro-oscuro`     | acento de marca (el oscuro, en papel) |
| `--acento-vivo`                              | `bg-vivo`, `border-vivo`                    | fondos y líneas de la colección       |
| `--acento-vivo-texto`                        | `text-vivo-texto`                           | texto con el acento (AA sobre tinta)  |
| `--sobre-acento-vivo`                        | `text-sobre-vivo`                           | texto encima del acento               |
| `--velo-vivo`                                | `velo-vivo` (degradado radial)              | resplandor detrás de una pieza        |
| —                                            | `border-raya`                               | línea fina sobre oscuro               |

Voces: `voz-serif` (Fraunces, titulares y cursivas), cuerpo en Geist (por defecto) y
`voz-mono` (pila mono del sistema: fechas, numerales, etiquetas). `titular-gigante` es el
titular de una palabra; su tamaño se cambia con `--titular`. Curvas: `var(--ease-expo)`,
`var(--ease-quint)`. Margen lateral del sitio: `var(--st-margen)` (o la clase `wrap`).
Las clases de componentes llevan el prefijo `st-`.

## Acento vivo · `LiveAccent.tsx` + `src/lib/site/*`

```tsx
// Servidor: acento ya resuelto (con guarda de contraste) de una colección y una de sus paletas.
const accent = collectionLiveAccent(manifest); // o collectionLiveAccent(manifest, 'salvia')
// Cliente:
setLiveAccent(accent); // re-tiñe el sitio en 600 ms; acepta también '#FF3FA4' o 'neon-rosa'
setLiveAccent(null); // vuelve al oro de la marca
<LiveAccent accent={accent} />; // lo fija mientras la página esté montada
const { accent, text, on, veil } = useLiveAccent(); // si hace falta en JS
```

`collectionLiveAccent` está en `src/lib/site/collection-accent.ts` (úsalo en el servidor y
pasa el resultado por props: no mandes manifiestos al navegador). Quien enfoca una colección
llama a `setLiveAccent`; quien se desmonta lo devuelve a `null`.

## Teléfono vivo · `LivePhone.tsx`

```tsx
<LivePhone src={demoHref(locale, slug, 'invitation')} title={t('frameTitle', …)} poster={{ ...thumbnail, alt }} when="visible" autoEnter />
```

| Prop           | Valores                                    | Qué hace                                                      |
| -------------- | ------------------------------------------ | ------------------------------------------------------------- |
| `src`, `title` | dirección de la demo y título del marco    | cambia `src` para re-teñir (`?palette=`, `?font=`, `?intro=`) |
| `poster`       | `{ src, width, height, blurDataURL, alt }` | la miniatura del manifiesto; es lo que se pinta primero       |
| `when`         | `manual` (def.), `visible`, `hover`        | cuándo quiere estar viva; con `manual` manda `live`           |
| `live`         | boolean                                    | solo con `when="manual"`                                      |
| `autoEnter`    | boolean                                    | toca "Entrar sin sonido" dentro de la demo: la apertura corre |
| `interactive`  | boolean (def. `true`)                      | `false`: decorativa (`inert`), los toques pasan a la página   |
| `priority`     | boolean                                    | póster con prioridad (solo el primero de la página)           |
| `sizes`        | string                                     | `sizes` del póster                                            |
| `onLiveChange` | `(live) => void`                           | avisa cuando se enciende o vuelve al póster                   |
| `children`     | nodos                                      | se pintan sobre la pantalla (una `Curtain contained`)         |

El cupo de piezas vivas (2 en celular, 3 en escritorio, 1 en nivel `suave` o `minimo`) lo lleva
`liveSlots` (`src/lib/site/live-slots.ts`): si entra una de más, la más antigua vuelve a su
póster sola. Con las animaciones apagadas, `visible` y `hover` no encienden nada. El ancho lo
pone el contenedor (`<div className="w-[260px]"><LivePhone … /></div>`); la demo siempre se
pinta a 390 px y se escala. Ojo: una demo `interactive` puede quedarse con el foco al
cargar; úsala así solo cuando la persona la pidió.

## Píldora de navegación · `PillMode.tsx`

La píldora (`SitePill` → `NavPill`) ya está en el layout. Una página le dice su modo así:

```tsx
// Página de colección: botón "Personalize" hacia el Estudio con esa colección.
<PillMode mode="personalize" href={{ pathname: '/estudio/[collection]', params: { collection: slug } }} />
// Página con hero: la píldora descansa (marca + menú) mientras el hero se ve; después, "Create yours".
<PillHero><section>…</section></PillHero>
```

Sin ninguno de los dos muestra "Create yours" → `/estudio`. `PillMode` acepta `mode`
(`create` | `personalize`), `href` y `label` opcionales. Vive abajo en celular (deja ~90 px
libres al final de la página; el pie ya los deja) y arriba en escritorio (deja ~90 px arriba).

## Transición entre rutas · `RouteTransition.tsx`

No hay que hacer nada: cualquier `<Link>` de `@/i18n/navigation` o `router.push()` pasa la
cortina del color del acento vivo (450 ms; fundido de 200 ms con movimiento reducido). Para
que un elemento viaje entre dos páginas (el teléfono del catálogo a la página de colección),
envuélvelo en las dos con `<ViewTransition name={`telefono-${slug}`}>` de `react`. Next conserva
la página anterior oculta en el documento: en las pruebas pregunta `toBeHidden()`, no
`toHaveCount(0)`, y limpia en el `return` de tus efectos lo que escribas fuera de tu componente.

## Wordmark · `Wordmark.tsx`

```tsx
<Wordmark />                         // píldora: pequeño, se escribe y se rellena
<Wordmark size="xl" />               // cierre: gigante, se queda en contorno
<Wordmark size="xl" draw="manual" /> // se escribe cuando un antepasado pasa de data-wordmark="wait" a "play"
```

Props: `size` (`sm` | `md` | `xl`), `draw` (`load` | `manual` | `none`), `filled`, `duration`
(segundos), `className`. Lee `brand.name`; color = `currentColor`; sirve en servidor y cliente.

## Nivel de movimiento · `SiteMotion.tsx`

```tsx
const level = useSiteMotionLevel(); // 'cine' | 'suave' | 'minimo' (componentes de cliente)
<SiteMotionToggle label={t('animations')} on={t('on')} off={t('off')} />;
```

Es el mismo `MotionLevel` de `motion-kit`: sus módulos (`Curtain`, `Track`, `Tilt`,
`Magnetic`…) se degradan solos dentro del sitio. `suave` llega solo con equipo modesto o
ahorro de datos (el equipo de pruebas de la nube tiene 2 núcleos: ahí todo corre en `suave`;
en Playwright, redefine `navigator.hardwareConcurrency` para probar `cine`). En CSS:
`.sitio[data-level='minimo'] .mi-cosa { animation: none; }`. Textos: `Nav.animations`,
`Nav.on`, `Nav.off`.

## Sonido y obertura · `site-sound.ts`, `home/Overture.tsx`

```ts
const on = useSiteSound(); // lo que eligió en la obertura (sessionStorage)
setSiteSound(true); // interruptor del pie
playSiteCue('tap'); // cue corto; no suena si el sonido está apagado
```

La obertura solo existe en la portada y en la primera visita de la sesión. En Playwright se
da por vista con `page.addInitScript(() => sessionStorage.setItem('sitio:obertura', '1'))`.

## Otros

- `home/Hero.tsx` + `home/HeroPhone.tsx`: hero de la portada (`HERO_COLLECTIONS` son las que rotan).
- `src/lib/site/fit-text.ts`: `headlineEm(palabra, remate)` estima el ancho de un titular
  gigante para fijar `--ancho` desde el servidor (sin medir en el navegador).
- `SiteFooter.tsx`: el cierre de todo el sitio (`#cierre`): Wordmark gigante con su sorpresa
  (`FooterEgg`), enlaces, idioma e interruptores de animaciones y de sonido (`SiteSoundToggle`).

## Portada · capítulos debajo del hero (`home/`, `src/styles/sitio-portada.css`)

La portada (`(web)/page.tsx`) es: `ChapterProgress` · hero · `Reel` · `HowItWorks` ·
`ThreePieces` · `InkBrush` · papel (`Fiestas` + `PriceScene` + `InkCurtain`) · y el cierre,
que es `SiteFooter`. Piezas que sirven en otras páginas:

| Pieza                                 | Qué da                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------------- |
| `PriceScene` (`../PriceScene.tsx`)    | Escena del precio completa (servidor). Props en su comentario; ver abajo                |
| `home/ScrollScene`                    | Capítulo fijado (`sticky`, solo CSS) con avance por scroll: `onProgress`, `marks`→pasos |
| `home/ViewProgress`                   | Escribe `--p` (0→1) mientras su elemento cruza la pantalla                              |
| `home/Reveal`                         | Pone `data-visto` la primera vez que entra en pantalla (el CSS anima)                   |
| `home/ChapterHead` + `chapterEm`      | Contador mono + titular serif que engorda + bajada                                      |
| `home/Ink` (`InkBrush`, `InkCurtain`) | Pincelada de tinta a papel y cortina de papel a tinta (adorno, por scroll)              |
| `home/ChapterProgress`                | Puntos a la derecha (`Rail`) en escritorio y línea por tramos arriba en celular         |
| `src/lib/site/last-focus.ts`          | `setLastFocus` / `getLastFocus`: la última colección en foco (la usa el cierre)         |

```tsx
<PriceScene locale={locale} />                                          // portada: papel + enlace a precios
<PriceScene locale={locale} headingLevel="h1" detailsLink={false} />    // página de precios
<PriceScene locale={locale} tone="tinta" currency="mxn" id="precio" />  // sobre oscuro, abre en pesos
```

`PriceScene` es un `<article>` que pinta su propio fondo (`tone`: `papel` | `tinta`), lee
todo de `src/config/pricing.ts` y trae el numeral con scramble, el conmutador USD/MXN
(`aria-live`), la lista en cascada, la nota de impresos y el botón al Estudio. Para salir de
un capítulo de papel hacia el pie, pon `<InkCurtain />` al final (dentro de un contenedor
con fondo `bg-marfil`).

Reglas de estos capítulos: un capítulo de papel lleva `data-tono="papel"` (la barra de
progreso cambia a tinta); sobre papel el texto pequeño va en tinta (`--oro-oscuro` solo
alcanza AA en texto grande y líneas); los estados "antes de animar" van bajo
`@media (scripting: enabled)` y `.sitio:not([data-level='minimo'])`, para que sin JavaScript
o sin animaciones todo se lea en su estado final. Quien enfoque una colección (catálogo,
página de colección) puede llamar a `setLastFocus` para que la sorpresa del cierre use su color.
