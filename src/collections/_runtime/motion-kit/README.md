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

Archivos de apoyo: `internal.ts` (ganchos y utilidades que comparten los módulos),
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
