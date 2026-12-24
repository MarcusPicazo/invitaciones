# motion-kit · biblioteca de movimiento

Piezas reutilizables de apertura, scroll, transición, texto, cursor, partículas, medios y
sonido. Todas las colecciones nuevas las usan, para que la plataforma se mueva "de una sola
mano" y para que el rendimiento y la accesibilidad se resuelvan una vez.

Se prueba en `/dev/motion-kit` (solo en desarrollo o con `ENABLE_DEV_PAGES=1`):
`?level=cine|suave|minimo`, `?only=<módulo>`, `?lang=es`, `?motion=reduced`.

## Núcleo (ya escrito, no se duplica)

| Archivo           | Qué da                                                                                                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `levels.ts`       | `MotionLevel` (`cine`, `suave`, `minimo`), `resolveLevel`, `allows.*`, `dprCap`, `particleCount`, `isLowPower`. Puro.                                                           |
| `easings.ts`      | Curvas `expo`, `quint`, `riot` (`EASE` para CSS, `ease` para JS, `gsapEase('expo')` → `'mk.expo'`), `BASE_DURATION`, `durationFor(level)`, `clamp`, `lerp`, `progressIn`. Puro. |
| `clock.ts`        | `loadKitGsap()` (GSAP + ScrollTrigger con las curvas registradas), `onTick`, `onVisibleTick`, `acquireSmoothScroll()` (Lenis único).                                            |
| `MotionLevel.tsx` | `useMotionLevel()`, `useMotionControlContext()`, `MotionLevelProvider`, `MotionToggle`, `useMotionControl` (anfitrión), `motionFromProps`.                                      |
| `messages.ts`     | `getKitTranslator(locale)`: textos comunes ("Entrar con sonido", "Saltar"…), en `messages/en.json` y `messages/es.json`.                                                        |
| `kit.css`         | Variables `--mk-*`, `.mk-sr`, `.mk-toggle` y la red de seguridad del nivel `minimo`.                                                                                            |

## Reglas para todo módulo

1. **Nivel.** Cada módulo lee el nivel con `useMotionLevel()` y acepta `level?: MotionLevel`
   para forzarlo. Se degrada solo:
   - `cine`: todo.
   - `suave`: sin partículas pesadas, sin escenas con profundidad, duraciones más cortas
     (`durationFor`), sin WebGL, sin scroll suave ni efectos de cursor.
   - `minimo`: **solo fundidos de opacidad**. No se carga GSAP, no se pide ningún cuadro al
     reloj (`window.__motionKit.tickers` debe quedar en 0), no hay lienzos animados.
2. **Un solo reloj.** Prohibido `requestAnimationFrame` y `setInterval` para animar: usa
   `onTick` / `onVisibleTick` de `clock.ts`. Los lienzos se pausan fuera de pantalla
   (`onVisibleTick`) y limitan el `devicePixelRatio` con `dprCap(level)`.
3. **GSAP llega después del primer pintado.** Nunca `import gsap from 'gsap'` arriba del
   archivo: siempre `await loadKitGsap()` dentro de un efecto. Los plugins (SplitText,
   Draggable, MorphSVGPlugin, InertiaPlugin, Observer) con `import('gsap/SplitText')` dinámico
   y `gsap.registerPlugin`. Todo lo que crees se deshace al desmontar (`gsap.context`).
4. **Solo `transform`, `opacity` y `clip-path`.** Nada de animar `filter`, `backdrop-filter`,
   `width`, `top`, sombras ni `mix-blend-mode` en elementos grandes.
5. **El contenido está en el HTML desde el primer pintado.** Las animaciones revelan, no
   esconden: si JavaScript falla o tarda, todo se lee. Si un estado inicial oculto es
   inevitable, se arma desde JS (`data-mk-armed`) o tiene respaldo CSS con tiempo límite.
6. **Sin textos fijos.** Todo rótulo llega por props (`labels`). Las colecciones los sacan de
   `getKitTranslator(locale)` o de sus propios textos. Si falta una clave común, agrégala en
   `messages/en.json` **y** `messages/es.json`.
7. **Accesibilidad.** Controles de 44 × 44 px, foco visible, teclado, `aria-*` correcto; lo
   decorativo con `aria-hidden`. Un texto partido en letras se lee completo. Todo gesto
   (arrastrar, mantener presionado, inclinar) tiene alternativa de un toque.
8. **Sonido siempre opt-in.** Nunca se reproduce nada sin un gesto del invitado.
9. **Móvil primero.** Cursor y efectos magnéticos solo con puntero fino (`useFinePointer`).
   Giroscopio con permiso en iOS y respaldo por arrastre.
10. **Peso.** Cada módulo se importa por su archivo (`motion-kit/Particles`), sin barril, para
    que una pieza solo cargue lo que usa. Lo pesado (física, muestreo de formas) va en
    funciones puras aparte o con `import()` dinámico. Sin dependencias nuevas.
11. **Estilos.** CSS propio por módulo (`Intro.css`, importado por `Intro.tsx`), clases con
    prefijo `mk-<módulo>`, colores por variables (`--mk-ink`, `--mk-base`, `--mk-accent`) y
    `currentColor`. Sin Tailwind.
12. **Pruebas.** La lógica pura va en `<módulo>.logic.ts` con `<módulo>.logic.test.ts`
    (Vitest). Cada módulo tiene su demostración en `demos/<Módulo>Demo.tsx`
    (`export default function XDemo({ locale }: { locale: Locale })`), registrada en
    `demos/group-a.ts` o `demos/group-b.ts` con `next/dynamic`.

## Módulos

| Módulo                | Archivo             | Qué hace                                                                                           |
| --------------------- | ------------------- | -------------------------------------------------------------------------------------------------- |
| `Intro`               | `Intro.tsx`         | Ritual de entrada: llegada con el nombre del invitado, "Entrar con/sin sonido", apertura saltable  |
| `Curtain`             | `Curtain.tsx`       | Transición entre piezas y secciones: bandas, iris, diagonal, máscara con forma                     |
| `SplitReveal`         | `SplitReveal.tsx`   | Texto que se arma por letras, palabras o líneas; máscara de línea; scramble                        |
| `Scene`               | `Scene.tsx`         | Sección fijada con scrub y capas en profundidad                                                    |
| `Rail`                | `Rail.tsx`          | Barra vertical de progreso con capítulos                                                           |
| `Track`               | `Track.tsx`         | Pista horizontal fijada; arrastre con inercia en móvil                                             |
| `Magnetic` + `Cursor` | `Magnetic.tsx`      | Botones magnéticos y cursor propio (solo escritorio)                                               |
| `Tilt`                | `Tilt.tsx`          | Parallax por giroscopio o por mouse                                                                |
| `Anchors`             | `Anchors.tsx`       | Scroll con anclas suaves y "modo cine" que recorre la página solo                                  |
| `Stories`             | `Stories.tsx`       | Tarjetas verticales con tap y barra de progreso                                                    |
| `Particles`           | `Particles.tsx`     | Lienzo 2D con presupuesto: pétalos, luciérnagas, estrellas, confeti, burbujas; formación de figura |
| `ImageTrail`          | `ImageTrail.tsx`    | Estela de fotos que sigue al dedo o al cursor                                                      |
| `MediaFrame`          | `MediaFrame.tsx`    | Foto o video del cliente con póster, punto focal, modo ligero y respaldo al arte de la colección   |
| `Sound`               | `Sound.tsx`         | Audio opt-in: música, cues cortos, control de silencio                                             |
| `FrameSequence`       | `FrameSequence.tsx` | Secuencia de cuadros controlada por el scroll                                                      |
| `Confirm`             | `Confirm.tsx`       | Rituales de confirmación: mantener presionado, sello, boleto, estrella                             |

Las herramientas del pulido (tanda 7) tienen su propia sección más abajo.

Archivos de apoyo: `scroll.ts` y `scroll.logic.ts` (seguimiento del scroll con el reloj
único: lo comparten `Pinned`, `SceneTransition` y `BigWord`), `internal.ts` (ganchos y utilidades que comparten los módulos),
`particles.draw.ts` y `particles.shape.ts` (dibujo y muestreo de figuras; el segundo se
carga con `import()` solo cuando se forma un monograma) y `cues.logic.ts` (recetas de los
sonidos cortos).

## Lo que conviene saber al usarla

- `Scene` y `Track` se fijan con `position: sticky`; si un antepasado tiene
  `overflow: hidden/auto`, caen solos al "pin" de ScrollTrigger.
- `Intro` acepta `contained` para vivir dentro de un marco (Estudio, demos) en lugar de
  tapar toda la pantalla, y se retira sola a los 6 s si JavaScript no llega.
- `SplitReveal` no debe usarse con `prepaint` en el texto que es el LCP de la pieza.
- `Particles`: `formShape(await sampleShape(...))` forma un monograma con puntos extra
  (hasta 3,000 en móvil) y suelta la mitad sola si el dispositivo no da el ritmo.
- `Confirm` solo sustituye al botón de enviar: el formulario lo sigue llevando
  `useRsvpForm`. Conecta sus sonidos con `onCue={useSound().playCue}`.
- `Sound`: en iPhone el volumen no se puede cambiar por código, así que la música entra
  y sale sin fundido.
- Sin verificar todavía en dispositivos reales: giroscopio y permiso de iOS (`Tilt`),
  Safari y Firefox en general. Todo se probó en Chromium, con toque simulado.

## Herramientas del pulido

Seis módulos para que cada sección sea una escena (ver `docs/ETAPA-2-5-PULIDO.md`). Cumplen
las doce reglas de arriba, se importan por archivo y se prueban en
`/dev/motion-kit?only=scene-transition|pinned|big-word|countdown|persistent|texture`.

| Módulo            | Archivo               | Qué hace                                                                      |
| ----------------- | --------------------- | ----------------------------------------------------------------------------- |
| `SceneTransition` | `SceneTransition.tsx` | Transición entre dos capítulos al hacer scroll, con doce máscaras             |
| `Pinned`          | `Pinned.tsx`          | Escena fijada (`sticky`) que expone su avance 0–1; también en `suave`         |
| `BigWord`         | `BigWord.tsx`         | Palabra o cifra a pantalla completa: máscara por letras, peso animado, salida |
| `Countdown`       | `Countdown.tsx`       | Cuenta regresiva como escena, con seis pieles                                 |
| `Persistent`      | `Persistent.tsx`      | Elemento fijo que cambia de estado en cada capítulo                           |
| `Texture`         | `Texture.tsx`         | Fondo texturizado en una sola capa (grano, papel, tinta, ruido)               |

Cómo se degradan todas: en `suave` funcionan igual (duraciones más cortas); en `minimo`, con
movimiento reducido y sin JavaScript nada se fija ni ocupa tramo, el contenido va en flujo
normal en su estado final, no se pide ningún cuadro al reloj y no se descarga GSAP. El alto
de lo que se fija lo reserva el CSS desde el primer pintado (sin salto de maquetación).

### `SceneTransition`

Se escribe **entre dos secciones**. Mientras se recorre su tramo, el suelo del capítulo
siguiente (el panel, de color `to`) entra sobre el final del anterior con la máscara elegida;
al terminar, el capítulo siguiente llega justo debajo. **El capítulo siguiente debe tener el
mismo fondo que `to`.**

```tsx
import { SceneTransition } from '../_runtime/motion-kit/SceneTransition';

<section data-chapter="story">…</section>
<SceneTransition preset="brush" to="var(--vl-ink)" ink="var(--vl-paper)" accent="var(--vl-gold)" from="var(--vl-paper)">
  <BigWord text={t('place.word')} />   {/* opcional: la entrada del capítulo siguiente */}
</SceneTransition>
<section data-chapter="place">…</section>
```

| Prop                          | Para qué                                                                                                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `preset`                      | `brush`, `leaf`, `pageTurn`, `wave`, `iris`, `petals`, `stoneCurtain`, `glowSweep`, `blackout`, `diagonalWipe`, `sunset`, `spin15`                               |
| `mode`                        | `scrub` (por defecto: pegada al scroll) o `play` (al cruzar el umbral corre sola en `duration` s, 0.5–0.9; se deshace al volver)                                 |
| `travel`                      | Pantallas de scroll que dura (0.9 en `scrub`, 0.45 en `play`)                                                                                                    |
| `overlap` / `hold`            | Pantallas que se monta sobre el final del capítulo anterior (1). `hold`: todo el tramo; si el anterior es un `Pinned` con `length ≥ travel`, sigue quieto        |
| `to`, `ink`, `accent`, `from` | Colores (o las variables `--mk-st-to`, `--mk-st-ink`, `--mk-st-accent`, `--mk-st-from`). `from` pinta el hueco bajo el capítulo que sale y el reverso de la hoja |
| `origin`                      | Origen de `iris`, `leaf` y `petals` (`[0.5, 0.5]`)                                                                                                               |
| `smooth`, `onProgress`        | Suavizado del `scrub` (0.12 s) y aviso del avance. También quedan `--p` y `data-state="before                                                                    | during | after"`en`.mk-st` |
| `children`                    | Lo que se ve dentro del panel, recortado con él                                                                                                                  |

Qué es cada una: `brush` cuatro pasadas de brocha con cerdas; `leaf` una hoja que crece
girando; `pageTurn` la hoja vieja se levanta desde la esquina (con reverso y sombra); `wave`
una ola con espuma que sube; `iris` un círculo con aro; `petals` una flor de seis pétalos y
tres sueltos; `stoneCurtain` tres losas que caen con peso; `glowSweep` un barrido con una
franja de luz; `blackout` parpadeo a negro, un tubo que se enciende y vuelve la luz;
`diagonalWipe` barrido inclinado con dos franjas gráficas; `sunset` la escena se entibia y un
horizonte con resplandor sube; `spin15` barrido de reloj con un anillo de quince marcas.

En `minimo` (y con movimiento reducido o sin `sticky`) no ocupa tramo: el panel, si tiene
hijos, va en flujo normal y entra con un fundido de 200 ms.

### `Pinned`

```tsx
import { Pinned, usePinnedProgress } from '../_runtime/motion-kit/Pinned';

<Pinned
  length={3}
  marks={[0.33, 0.66]}
  snap
  label={t('place.label')}
  chapter="place"
  onProgress={paint}
>
  <Photo /> {/* .photo { transform: scale(calc(1 + var(--p) * 0.4)) } */}
  <Steps /> {/* .mk-pinned[data-step='2'] .step-3 { opacity: 1 } */}
</Pinned>;
```

| Prop                           | Para qué                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| `length`                       | Pantallas que dura fijada (0.5–8; por defecto 2)                                             |
| `marks`, `onStep`              | Umbrales que cuentan como pasos: escribe `data-step` (0…n)                                   |
| `snap`                         | En celular el scroll aterriza en cada marca (`true`) o en `n` tramos iguales (`scroll-snap`) |
| `smooth`                       | Segundos de suavizado del avance (0)                                                         |
| `onProgress(p, { pinned })`    | Aviso en cada cambio. `usePinnedProgress(fn)` da lo mismo a cualquier descendiente           |
| `chapter`, `as`, `id`, `label` | `data-chapter` para `Persistent`, etiqueta y nombre accesible                                |

El avance queda en `--p` (lo heredan los hijos). A diferencia de `Scene`, **también se fija en
`suave`** y no usa ScrollTrigger. No se fija en `minimo`, con movimiento reducido, sin
JavaScript, con menos de 500 px de alto ni si un antepasado impide `sticky`
(`data-pin="flow"`): ahí `--p` vale 1, los avisos llegan una vez con `(1, { pinned: false })`
y la colección da el estado final con `.mk-pinned:not([data-pinned])`. `actProgress(p, a, b)`
(en `pinned.logic.ts`) reparte el avance en actos.

### `BigWord`

```tsx
import { BigWord } from '../_runtime/motion-kit/BigWord';

<BigWord as="h2" text={t('yes')} flourish={t('yes.tail')} weight={[250, 820]} exit />;
```

| Prop                      | Para qué                                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `text`, `flourish`        | La palabra y su remate en cursiva (`inline`: mismo renglón; `flourishSize`: 0.42 debajo)                        |
| `reveal`                  | `chars` (por defecto), `words` o `none`: máscara por pieza al entrar en pantalla                                |
| `weight`, `axis`          | `[desde, hasta]`. `axis="variable"` anima el peso; `axis="layers"` cruza dos capas si la familia no es variable |
| `exit`                    | Salida por máscara atada al scroll                                                                              |
| `when`                    | `false` retiene la entrada (hasta que termine la apertura)                                                      |
| `ratio`, `em`, `tracking` | Ajuste del ancho estimado: `ratio` por familia (1 serif de texto, ~1.1 las anchas), `em` a mano                 |
| `label`, `as`, `onShown`  | Texto para lectores si debe diferir, etiqueta y aviso                                                           |

El tamaño sale del ancho del contenedor (`cqi`) y de un ancho estimado en `em`: cabe en una
línea desde el primer pintado, sin medir. `--mk-bw-max` limita el alto (46svh). Los lectores
leen el texto una vez. **Nunca es el LCP invisible:** el estado oculto lo arma JavaScript y
solo si la palabra todavía no está en pantalla; lo primero que se ve solo anima su peso.

### `Countdown`

```tsx
import { Countdown } from '../_runtime/motion-kit/Countdown';

<Countdown
  target={eventStartMs}
  skin="constellation"
  labels={labels}
  describe={(spoken) => t('countdown', spoken)}
/>;
```

| Prop       | Para qué                                                                       |
| ---------- | ------------------------------------------------------------------------------ |
| `target`   | Instante del evento (ms o `Date`)                                              |
| `skin`     | `constellation`, `sand`, `petals`, `neon`, `pages`, `flip`                     |
| `change`   | `flip` u `scramble`; cada piel trae el suyo                                    |
| `units`    | Unidades en orden; la primera es la protagonista (gigante)                     |
| `labels`   | `days`, `hours`, `minutes`, `seconds` (texto o `(n) => texto`), `done`, `soon` |
| `describe` | Frase para lectores de pantalla, si la colección la redacta                    |

Un solo texto con `aria-live="polite"` que cambia cada hora, cada diez minutos el último día
y cada minuto la última hora (nunca cada segundo); los dígitos van con `aria-hidden`. En el
servidor pinta guiones del mismo ancho. El adorno de `constellation`, `sand` y `petals` es
un SVG que se carga aparte (`countdown-skins/`). En `minimo` es una línea de texto. Colores
y familia: `--mk-cd-ink`, `--mk-cd-accent`, `--mk-cd-card`, `--mk-cd-card-ink`, `--mk-cd-font`.

### `Persistent`

```tsx
import { Persistent } from '../_runtime/motion-kit/Persistent';

<div className="piece">
  {' '}
  {/* position: relative; isolation: isolate */}
  <Persistent
    states={{
      cover: { x: 50, y: 34 },
      story: { x: 84, y: 16, scale: 0.4, rotate: 40 },
      rsvp: { scale: 3, opacity: 0.3 },
    }}
  >
    <Sun />
  </Persistent>
  <section data-chapter="cover">…</section>
  <section data-chapter="story">…</section>
</div>;
```

| Prop                 | Para qué                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `states`             | Por capítulo: `x`, `y` (centro, % de la pantalla), `scale`, `rotate`, `opacity`, `color`, `clip` (forma) |
| `initial`            | Estado antes de detectar capítulo y en `minimo` (el primero)                                             |
| `chapters`, `within` | Selector de las secciones (`[data-chapter]`) y dónde buscarlas (el contenedor de la capa)                |
| `safe`               | Zona segura en % (`{ top: 9, right: 8, bottom: 14, left: 8 }`): el centro nunca entra ahí                |
| `layer`              | `behind` (detrás del contenido, por defecto) o `front`                                                   |
| `onChapter`          | Aviso del capítulo activo (también `data-chapter-active` en la capa)                                     |

Va como **primer hijo del contenedor alto de la pieza**. El capítulo activo es el que cruza
el centro de la pantalla (`IntersectionObserver`, sin escuchar el scroll). No recibe toques,
lleva `aria-hidden`, se oculta y pausa fuera de pantalla y en `minimo` se queda quieto en su
primer estado. Las secciones se buscan al montar: si la pieza agrega capítulos después,
cambia `chapters` o vuelve a montar.

### `Texture`

```tsx
import { Texture } from '../_runtime/motion-kit/Texture';

<section style={{ position: 'relative' }}>
  <Texture kind="paper" color="var(--ink)" opacity={0.12} />…
</section>;
```

`kind`: `grain`, `paper`, `ink`, `noise`. `color` (por defecto `currentColor`), `opacity`,
`size` (lado de la loseta, px), `seed`, `blend`. Es un SVG en línea de menos de 1 KB usado
como máscara: se pinta una vez y no se repinta con el scroll. No necesita JavaScript (sirve
en componentes de servidor) y se apaga sola en modo ligero. El contenido de la sección debe
ir por encima (`position: relative`).

### Tira de capturas

`npm run filmstrip -- <colección> <invitation|site|album>` recorre la demo de la pieza y
guarda una imagen por formato con los cuadros numerados (ver `scripts/filmstrip.mjs` y
`docs/JURADO.md`).
