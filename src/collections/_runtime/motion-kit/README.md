# motion-kit · biblioteca de movimiento de las colecciones

Piezas de movimiento listas para usar dentro de una colección. Todas comparten la misma
API y las mismas reglas, así una colección nueva se dedica a su diseño y no a reinventar
el scroll, las partículas o la confirmación.

Demo de cada módulo: `/dev/motion-kit` (solo en desarrollo; acepta `?level=cine|suave|minimo`
y `?motion=reduced`).

## Reglas que cumple todo el kit

1. **Un archivo por módulo; se importa por archivo.** No hay barril: cada pieza tiene un
   presupuesto de 45 KB de JavaScript (gzip) y solo debe pagar lo que usa.

   ```ts
   import { Intro } from '../_runtime/motion-kit/Intro';
   import { Particles } from '../_runtime/motion-kit/Particles';
   ```

   El kit completo pesa ~17.8 KB de JS y ~3.8 KB de CSS (gzip). Cada módulo, entre 0.5 y
   3.1 KB (tabla al final).

2. **Misma API.** Todos aceptan `level?: 'cine' | 'suave' | 'minimo'` (tipo `MotionLevel` de
   `_contract/motion-level.ts`). Si no llega, lo leen del contexto (`MotionLevelProvider`).
   Fuera de un proveedor el nivel es `cine`.
3. **Se degradan solos.**
   - `cine`: todo.
   - `suave`: duraciones al 60 %, menos partículas, sin letras sueltas, `devicePixelRatio` ≤ 1.5.
   - `minimo`: solo fundidos de opacidad. No hay canvas animado, parallax, giros, video en
     bucle, ni se descarga GSAP ni Lenis.
4. **Ningún texto visible vive en el kit.** Todo rótulo llega por `labels`. Pasa los textos
   traducidos de tu colección (`t('intro.enter')`).
5. **El contenido está en el HTML desde el primer pintado.** Las animaciones revelan, no
   esconden. Si JavaScript falla o tarda, todo se lee.
6. **Solo se anima `transform`, `opacity` y `clip-path`.** (Única excepción: el anillo
   pequeño de "mantener presionado", que anima una variable con `@property`.)
7. **GSAP y Lenis llegan después del primer pintado** con `import()` dinámico.
8. **Un solo reloj.** Nadie llama `requestAnimationFrame` fuera de esta carpeta: usa
   `onTick()`.
9. **Compatible con servidor.** Ningún módulo toca `window` al pintarse.

### Nombres de archivo

- `Modulo.tsx`: el componente (cliente).
- `modulo.logic.ts`: sus funciones puras, con pruebas en `modulo.logic.test.ts`. Llevan el
  sufijo `.logic` para que `particles.logic.ts` y `Particles.tsx` no choquen en sistemas de
  archivos que no distinguen mayúsculas (macOS, Windows).
- `easings.ts`, `level.ts`, `clock.ts`, `scroll.ts`: cimientos sin React.

### Estilos

`motion-kit.css` trae el CSS mínimo (cada componente lo importa solo; no hay que hacer nada).
Todas las clases empiezan con `mk-` y se visten con variables `--mk-*` desde el `theme.css` de
la colección:

```css
.cl-velo {
  --mk-accent: var(--velo-gold); /* anillos, barras, brillos */
  --mk-focus: var(--velo-ink); /* contorno de foco */
  --mk-radius: 999px; /* botones e interruptores */
  --mk-intro-bg: var(--velo-paper);
  --mk-intro-ink: var(--velo-ink);
  --mk-curtain-color: var(--velo-ink);
  --mk-particle-colors: #e8b4b8, #f3d9b1; /* lista separada por comas */
}
```

El CSS del kit respeta `[data-motion='reduced']` y `[data-motion-level='minimo']` (los pone
`PieceRoot`) y además cada módulo marca su raíz con `data-mk-level`. En `minimo` se apagan
todas las animaciones y transiciones que no sean de opacidad.

Tu `theme.css` puede colgarse de los atributos que publican los módulos (`data-phase`,
`data-state`, `data-live`, `--mk-progress`, `--mk-tilt-x`…), descritos abajo.

---

## Cimientos

### `MotionLevel.tsx` — contexto, hook e interruptor

```tsx
import { MotionLevelProvider, MotionToggle, useLevel, useMotionLevel } from '../_runtime/motion-kit/MotionLevel';

export default function Invitation(props: PieceProps) {
  return (
    <MotionLevelProvider level={props.motionLevel} control={props.motionControl}>
      <PieceRoot …>
        …
        <MotionToggle labels={{ label: t('motion.label'), on: t('motion.on'), off: t('motion.off') }} />
      </PieceRoot>
    </MotionLevelProvider>
  );
}
```

| Exporta               | Qué es                                                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MotionLevelProvider` | Props: `level` (ya resuelto por la plataforma), `control?: { enabled, setEnabled }`. Si el sistema pide movimiento reducido fuerza `minimo` (doble candado). No pinta ningún elemento.       |
| `useMotionLevel()`    | `{ level, control? }` del contexto.                                                                                                                                                          |
| `useLevel(level?)`    | El nivel que debe usar un componente: su prop, o el del contexto, o `cine`. Úsalo en los componentes de tu colección.                                                                        |
| `MotionToggle`        | Interruptor visible "Animaciones ON/OFF". Botón de ≥ 44 px con `aria-pressed`; llama `control.setEnabled`. **Sin `control` no se pinta.** Props: `labels: { label, on, off }`, `className?`. |

### `level.ts` — detección de hardware

- `suggestLevel(hints)`: nivel sugerido para un aparato. Movimiento reducido → `minimo`;
  ahorro de datos, 2G/3G, menos de 4 GB o menos de 4 núcleos → `suave`; lo demás → `cine`.
  Es una sugerencia: la plataforma la cruza con lo que eligió el anfitrión (`calmer()`).
- `readHardwareHints()`: lee `deviceMemory`, `hardwareConcurrency`, `saveData`,
  `effectiveType` y `prefers-reduced-motion`. En el servidor devuelve `{}`.
- `maxPixelRatio(level)` / `pixelRatioFor(level, dpr)`: tope de 2, 1.5 y 1.
- `detectMobile()`, `isMobileViewport(width, coarse)`, `isSlowConnection(type)`.

### `easings.ts` — curvas y duraciones

```ts
import { durationFor, EASINGS, GSAP_EASES } from '../_runtime/motion-kit/easings';

gsap.to(el, { y: 0, duration: durationFor(level, 1.2), ease: GSAP_EASES.expo });
// CSS: transition: transform 0.6s ${EASINGS.expo};
```

| Preset  | CSS (`EASINGS`)               | GSAP (`GSAP_EASES`) | Úsalo para                   |
| ------- | ----------------------------- | ------------------- | ---------------------------- |
| `expo`  | `cubic-bezier(0.16,1,0.3,1)`  | `expo.out`          | Entradas                     |
| `quint` | `cubic-bezier(0.83,0,0.17,1)` | `quint.inOut`       | Transiciones de ida y vuelta |
| `riot`  | `cubic-bezier(0.75,0,0,1)`    | `expo.inOut`        | Cortes de cortina            |

- `BASE_DURATION = 0.6` s. `durationFor(level, seconds = 0.6)`: `cine` × 1, `suave` × 0.6,
  `minimo` × 0.35 con tope de 0.3 s. `durationMs()` da milisegundos enteros.
- `EASE_FUNCTIONS`: las mismas curvas como funciones `(t) => t` (para canvas o Lenis).
- `clamp`, `lerp`, `damp(from, to, lambda, deltaMs)` (acercamiento independiente de los fps).

### `clock.ts` — el único reloj

```ts
import { onTick, whileVisible } from '../_runtime/motion-kit/clock';

useEffect(() => {
  if (level === 'minimo') return; // en mínimo no hay reloj
  let stop: (() => void) | undefined;
  const unwatch = whileVisible(canvas, (visible) => {
    stop?.();
    stop = visible ? onTick((time, deltaMs) => draw(time, deltaMs)) : undefined;
  });
  return () => {
    unwatch();
    stop?.();
  };
}, [level]);
```

- `onTick(callback)`: suscribe a `gsap.ticker` (carga GSAP si hace falta, después del
  primer pintado). `time` en segundos, `deltaMs` en milisegundos. Devuelve la función que
  cancela. **Suscribirse descarga GSAP: comprueba el nivel antes.**
- `whileVisible(element, onChange)`: avisa `true`/`false` según el elemento esté en pantalla
  y la pestaña visible. Con esto se pausa cualquier canvas.
- `afterPaint(run)`: espera un cuadro (para no cargar nada durante la hidratación).

### `scroll.ts` y `useSmoothScroll.ts` — Lenis

```tsx
import { useSmoothScroll } from '../_runtime/motion-kit/useSmoothScroll';

useSmoothScroll({ syncTouch: false }); // dentro de la pieza, bajo el proveedor
```

- Una sola instancia de Lenis por página, con `lenis.raf` colgado de `gsap.ticker` y
  `ScrollTrigger.update` en su evento de scroll. No se crea en `minimo`.
- `useSmoothScroll({ syncTouch?, lerp?, level?, enabled? })`: la enciende mientras la pieza
  está montada. `syncTouch` (por defecto `false`) sincroniza también el dedo: actívalo solo
  si usas `Anchors` en móvil.
- `acquireSmoothScroll(level, options)` → función para soltarla (sin React).
- `scrollToTarget(target, { duration?, offset?, easing?, onComplete? })`: scroll animado a un
  número o elemento; sin Lenis salta de inmediato.
- `getSmoothScroll()`: la instancia, si existe.

### `../motion.ts` — GSAP

- `useMotion(rootRef, enabled, setup, deps)` y `loadGsap()` siguen igual.
- **Nuevo:** `loadGsapPlugin(name)` carga y registra un plugin desde npm, una sola vez:
  `'SplitText' | 'MorphSVG' | 'DrawSVG' | 'Draggable' | 'Inertia' | 'Observer' | 'Flip' |
'ScrambleText' | 'MotionPath' | 'CustomEase' | 'ScrollTo'`.

  ```ts
  useMotion(
    rootRef,
    level !== 'minimo',
    ({ gsap, root }) => {
      let cancelled = false;
      void loadGsapPlugin('MorphSVG').then(() => {
        if (!cancelled) gsap.to(root.querySelector('#monograma'), { morphSVG: '#nombres' });
      });
      return () => {
        cancelled = true;
      };
    },
    [locale],
  );
  ```

---

## Módulos

### `Intro` — ritual de entrada

Pantalla de llegada con el nombre del invitado y el botón de entrar con o sin sonido; al
entrar corre una apertura de 3 a 6 s que se salta con un toque, y la pantalla se retira.

| Prop                    | Tipo                                           | Notas                                                                                         |
| ----------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `labels`                | `{ title, enterWithSound, enterSilent, skip }` | `title` es el nombre accesible del diálogo.                                                   |
| `guestName`, `greeting` | `ReactNode`                                    | Nombre del invitado y la línea de arriba ("Con cariño para").                                 |
| `children`              | `ReactNode`                                    | Arte de la apertura. Anímalo con CSS usando `[data-phase='opening']` y `--mk-intro-duration`. |
| `variant`               | `'fade' \| 'rise' \| 'iris' \| 'curtain'`      | Cómo se retira.                                                                               |
| `duration`              | segundos                                       | Se limita a 3–6.                                                                              |
| `soundChoice`           | `boolean`                                      | `false`: un solo botón (`enterSilent`).                                                       |
| `sound`                 | controlador                                    | `getSound()`: el gesto de entrar lo desbloquea.                                               |
| `onEnter({ sound })`    |                                                | Corre dentro del gesto: pide aquí permisos (giroscopio).                                      |
| `onDone()`              |                                                | La pantalla ya se quitó.                                                                      |
| `contained`             | `boolean`                                      | Cubre solo a su contenedor.                                                                   |

Atributos: `data-phase="arrival|opening|leaving"`, `data-variant`. Variables:
`--mk-intro-bg`, `--mk-intro-ink`, `--mk-intro-z`.

**Respaldo:** es una capa sobre el contenido (que ya está en el HTML). Una animación CSS la
retira sola a los 6 s si JavaScript no llegó. **Niveles:** `suave` acorta la apertura al 60 %;
`minimo` no tiene apertura: entra y se quita con un fundido.

```tsx
<Intro
  labels={{
    title: t('intro.title'),
    enterWithSound: t('intro.sound'),
    enterSilent: t('intro.silent'),
    skip: t('intro.skip'),
  }}
  greeting={t('intro.for')}
  guestName={guest?.name}
  variant="iris"
  sound={getSound()}
  onEnter={() => void requestOrientationPermission()}
>
  <Monogram />
</Intro>
```

### `Sound` — audio opt-in

Nada suena hasta que el invitado hace un gesto. `sound.logic.ts` es el almacén (sin React);
`Sound.tsx` trae los componentes.

- `getSound()`: controlador compartido. `createSound({ storage?, storageKey?, createAudio? })`
  crea uno aparte (pruebas).
- Controlador: `unlock(withSound)`, `setMuted(b)`, `toggleMuted()`, `setMusic(src | Blob | null, { volume?, loop? })`,
  `cue(src, { volume? })`, `isAudible()`, `getState()`, `subscribe()`.
- `<Sound music={url | file} volume loop />`: registra la música; no pinta nada. Empieza
  cuando el invitado entra con sonido y se pausa con la pestaña oculta.
- `<SoundToggle labels={{ label, on, off }} />`: botón persistente (`aria-pressed`).
- `useSound()` → `{ unlocked, muted, sound }`.
- El silencio se guarda en `localStorage` (`mk-sound-muted`), con `try/catch`.

No depende del nivel: el sonido no es movimiento.

```tsx
<Sound music={data.music?.url} />
<SoundToggle labels={{ label: t('sound.label'), on: t('sound.on'), off: t('sound.off') }} />
// Al confirmar asistencia:
getSound().cue(stampSound);
```

### `Curtain` — transición entre secciones y piezas

| Prop                                  | Tipo                                         | Notas                                                           |
| ------------------------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| `ref`                                 | `CurtainHandle`                              | `run(update?)`, `cover()`, `reveal()`; todas devuelven promesa. |
| `variant`                             | `'bands' \| 'iris' \| 'diagonal' \| 'shape'` |                                                                 |
| `bands`                               | número                                       | Bandas (por defecto 5).                                         |
| `shape`, `shapeViewBox`, `shapeScale` |                                              | `d` de un path SVG (ola, pétalo, arco) que crece hasta tapar.   |
| `origin`                              | `{ x, y }` 0..1                              | Centro del iris o de la forma.                                  |
| `viewTransition`                      | `boolean`                                    | Usa View Transitions si existe (`iris` y `diagonal`).           |
| `contained`, `initiallyCovered`       | `boolean`                                    |                                                                 |

Color: `--mk-curtain-color`. Atributo: `data-state="idle|cover|covered|reveal"`.

`run(update)` cubre, corre `update` (cambia el estado de React ahí) y descubre. Con View
Transitions el navegador recorta la página nueva sobre la anterior; si no, una capa con
`clip-path`/`transform`. **Niveles:** `suave` más corta; `minimo` un fundido de 0.2 s.

```tsx
const curtain = useRef<CurtainHandle>(null);
<Curtain ref={curtain} variant="shape" shape={LEAF_PATH} />
<button onClick={() => void curtain.current?.run(() => setChapter(2))}>{t('next')}</button>
```

Para pasar a otra pieza: `await curtain.current?.cover(); window.location.assign(links.site)`,
y en la pieza de llegada `<Curtain initiallyCovered />` + `reveal()` al montar.

### `SplitReveal` — texto que se arma

| Prop          | Tipo                            | Notas                                                                           |
| ------------- | ------------------------------- | ------------------------------------------------------------------------------- |
| `text`        | `string`                        | Se pinta completo en el servidor.                                               |
| `as`          | etiqueta                        | Por defecto `p`.                                                                |
| `by`          | `'chars' \| 'words' \| 'lines'` |                                                                                 |
| `mask`        | `boolean`                       | Cada línea sale de detrás de una máscara.                                       |
| `scramble`    | `boolean`                       | El texto se "descifra" (solo `cine`).                                           |
| `once`        | `boolean`                       | `false`: se deshace al salir de pantalla.                                       |
| `whenVisible` | `'skip' \| 'play'`              | Si ya está en pantalla cuando llega GSAP: `skip` lo deja quieto (sin parpadeo). |
| `stagger`     | segundos                        |                                                                                 |

Accesible: pinta el texto una vez para lectores de pantalla (`.mk-sr`) y otra, `aria-hidden`,
que es la que se parte. Usa GSAP SplitText con `autoSplit` (se vuelve a partir si cambia el
ancho o cargan las fuentes). **Niveles:** `suave` nunca parte por letras (usa palabras) y no
hace scramble; `minimo` no carga nada.

Lo primero que se ve (el título de portada) va con CSS y `Chars`, como siempre; `SplitReveal`
es para lo que aparece con el scroll.

```tsx
<SplitReveal as="h2" by="lines" mask text={view.story.title} />
```

### `Scene` — sección fijada con capas

```tsx
<Scene length={2.5} travel={160} dolly={0.2} onProgress={(p) => …}>
  <SceneLayer depth={0} decorative><Sky /></SceneLayer>
  <SceneLayer depth={0.4} decorative><Arch /></SceneLayer>
  <SceneLayer depth={0.8}><h2>{view.venue.name}</h2></SceneLayer>
</Scene>
```

- `length`: largo del tramo en alturas de pantalla. `travel`: px que recorre la capa de
  profundidad 1. `dolly`: cuánto crece esa capa al final (la cámara avanza).
- `SceneLayer depth`: 0 = fondo quieto, 1 = primer plano. `decorative` la esconde a lectores.
- El fijado es `position: sticky` (CSS): **ningún ancestro puede tener `overflow: hidden`**.
- Publica `--mk-progress` (0..1) en la raíz para animar lo tuyo con CSS.
- Para 3D real (pop-up, páginas) usa `transform-style: preserve-3d` en tu CSS con `--mk-progress`.

**Niveles:** `suave` recorre la mitad, sin dolly; `minimo` es una sección normal, sin fijar
(alto mínimo `--mk-static-height`, 70svh).

### `Rail` — barra de progreso con capítulos

```tsx
<Rail
  chapters={story.map((s) => ({ id: s.id, label: s.title }))}
  labels={{ nav: t('story.nav') }}
/>
```

Lista de enlaces a cada capítulo (funciona sin JavaScript). Marca el capítulo en curso
(`aria-current="step"`, `data-state="reached|ahead"`) y llena la barra. La colección decide
dónde va (`position: sticky`, lateral, etc.). `readingLine` (0.4): fracción de pantalla que
cuenta como "leyendo". **Niveles:** en `minimo` la barra avanza a saltos por capítulo y el
enlace salta sin animación.

### `Track` — pista horizontal

```tsx
<Track labels={{ region: t('court.title') }} pin>
  {court.map((person) => (
    <PersonCard key={person.id} {...person} />
  ))}
</Track>
```

La base es un carrusel nativo con `scroll-snap`: el dedo lo arrastra con la inercia del
sistema y funciona sin JavaScript. Encima: arrastre con ratón e inercia, y con `pin` (solo
escritorio con ratón) la sección se fija y el scroll vertical recorre la pista. Variables:
`--mk-track-gap`, `--mk-track-pad`. **Niveles:** `minimo` deja solo el carrusel nativo.

### `Magnetic` y `Cursor` — solo con puntero fino

```tsx
<Cursor />  {/* una vez por pieza */}
<Magnetic strength={0.3}><a className="velo-btn" href={links.site}>{t('cta')}</a></Magnetic>
```

- `Magnetic`: props `strength` (0.3), `reach` (24 px). En móvil es un `<span>` sin efecto.
- `Cursor`: halo que sigue al ratón y crece sobre `a, button, [data-mk-cursor]` (prop
  `targets`). Publica `data-active` y `data-kind` (el valor de `data-mk-cursor`). Variables
  `--mk-cursor-size`, `--mk-cursor-color`. No esconde el cursor del sistema.
- **Niveles:** `suave` imán a la mitad; `minimo` (y táctil) no existen.

### `Tilt` — giroscopio y ratón

```tsx
<Tilt max={14}><Crown /></Tilt>
<Tilt rotate={false} className="cielo">…capas que usan var(--mk-tilt-x)…</Tilt>
```

Publica `--mk-tilt-x` y `--mk-tilt-y` (−1..1) y, salvo `rotate={false}`, gira el contenedor.
En escritorio sigue al ratón; en móvil al giroscopio, y si no hay, al dedo que se arrastra
encima. **iOS:** el permiso se pide con el primer toque sobre el objeto, o mejor en
`onEnter` de `Intro` con `requestOrientationPermission()` (de `tilt.logic.ts`).
**Niveles:** `suave` la mitad del giro; `minimo` nada. Se pausa fuera de pantalla.

### `ImageTrail` — estela de fotos

```tsx
<ImageTrail images={story.photos.map((p) => p.url)}>
  <StoryText />
</ImageTrail>
```

Pool fijo de 12 `<img>` reciclados (6 en `suave`), decorativos y sin `src` hasta que se usan.
`threshold` (90 px): distancia entre fotos. Variables: `--mk-trail-size`, `--mk-trail-ratio`,
`--mk-trail-radius`. **`minimo`:** no existe, solo el contenido.

### `Particles` — canvas con presupuesto

```tsx
const confetti = useRef<ParticlesHandle>(null);
<section style={{ position: 'relative' }}>
  <Particles ref={confetti} variant="petals" colors={palette.particles} />…
</section>;
// al confirmar: confetti.current?.burst();
```

| Prop                        | Notas                                                           |
| --------------------------- | --------------------------------------------------------------- |
| `variant`                   | `'petals' \| 'fireflies' \| 'stars' \| 'confetti' \| 'bubbles'` |
| `colors`                    | Si faltan: `--mk-particle-colors`, o el color del texto.        |
| `density`                   | Multiplicador (1). El presupuesto manda.                        |
| `interactive`               | Reacciona al dedo/cursor (`true`).                              |
| `ref.burst(x?, y?, count?)` | Estallido de confeti.                                           |

Presupuesto: ≤ 300 partículas en móvil, ≤ 600 en escritorio; `devicePixelRatio` ≤ 2; pausa
fuera de pantalla y con la pestaña oculta; tolera `getContext` nulo. El contenedor debe tener
`position: relative`. **Niveles:** `suave` 50 % (30 % en `fireflies` y `confetti`), sin halo,
DPR 1.5; `minimo` no se pinta.

### `ParticleMonogram` — partículas que forman el monograma

```tsx
<ParticleMonogram text={`${a} & ${b}`} formed={opened}>
  <p className="velo-monogram">
    {a} &amp; {b}
  </p>
</ParticleMonogram>
// o desde un SVG: path={MONOGRAM_PATH} pathSize={{ width: 200, height: 120 }}
```

Rasteriza el texto (con la fuente del contenedor) o el path en un lienzo fuera de pantalla y
usa sus píxeles como destinos. Hasta 3 000 puntos en móvil (6 000 escritorio; 40 % en
`suave`). Brillan más cuanto más rápido van y se apartan del dedo. `formed={false}` las
dispersa. `children` es el monograma "de verdad": se ve sin JavaScript, sin canvas y en
`minimo`, y es lo que leen los lectores de pantalla; solo se desvanece cuando las partículas
ya se dibujaron (`data-live`). Dale alto al contenedor.

### `MediaFrame` — foto o video del cliente

```tsx
<MediaFrame
  aspect="4 / 5"
  lite={lite}
  priority
  media={
    cover
      ? { kind: 'video', src: cover.url, poster: cover.poster, alt: cover.alt, focal: cover.focal }
      : null
  }
  fallback={<CoverArt />}
/>
```

- `media`: `{ kind: 'image', src, alt?, focal?, srcSet?, sizes?, width?, height? }` o
  `{ kind: 'video', src, poster, … }` (**`poster` obligatorio**). `null` → `fallback`.
- Recorte por punto focal (`focal: { x, y }` de 0 a 1 → `object-position`). `fit`: `cover` o
  `contain` (álbum: fotos nunca recortadas).
- Carga diferida (`priority` la quita para lo primero que se ve). Sin `next/image`.
- Video: `muted playsInline loop`; se monta al entrar en pantalla y se pausa al salir.
  **Solo poster** con ahorro de datos, 2G/3G, `lite` o nivel `minimo`.

### `FrameSequence` — cuadros por scroll

```tsx
<FrameSequence
  count={48}
  src={(i) => frames[i]}
  poster={frames[47]}
  alt={t('flower.alt')}
  width={960}
  height={960}
  length={3}
  fit="contain"
>
  <h2>{view.title}</h2>
</FrameSequence>
```

Canvas fijado (`sticky`) que dibuja el cuadro que toca según el scroll. Precarga por rangos:
el vecindario del cuadro actual, luego una pasada gruesa y al final el resto (`concurrency`,
4 a la vez); si un cuadro no ha llegado pinta el más cercano. `start`/`end` acotan el tramo.
El `poster` está en el HTML. **Niveles:** `suave` usa uno de cada dos cuadros y DPR 1.5;
`minimo`, ahorro de datos, 2G/3G o sin canvas: solo el poster, sin fijar.

### `Stories` — tarjetas con toque

```tsx
<Stories
  labels={{
    region: t('stories.region'),
    next: t('stories.next'),
    previous: t('stories.prev'),
    position: (a, b) => t('stories.position', { current: a, total: b }),
  }}
  autoAdvance={6}
  onEnd={goToRsvp}
>
  <CoverCard /> <DateCard /> <PlaceCard /> <RsvpCard />
</Stories>
```

Cada hijo es una tarjeta. Toque en el tercio izquierdo regresa, en el resto avanza; flechas,
Espacio, Inicio y Fin con teclado; barra de progreso arriba; `autoAdvance` (segundos, 0 = no)
se pausa al mantener el dedo y fuera de pantalla. Los toques sobre enlaces, botones y campos
(o `data-mk-no-tap`) no cambian de tarjeta. Por debajo es un carrusel nativo: sin JavaScript
se desliza. Alto: `--mk-stories-height` (100svh). **`minimo`:** cambio sin deslizamiento y sin
avance automático.

### `Confirm` — rituales de confirmación

```tsx
<Confirm
  ritual="stamp"
  labels={{
    action: t('rsvp.confirm'),
    hint: t('rsvp.stampHint'),
    quick: t('rsvp.quick'),
    done: t('rsvp.done'),
  }}
  confirmed={rsvpForm.status === 'saved'}
  onConfirm={() => {
    getSound().cue(stampSound);
    void rsvpForm.submit();
  }}
>
  <Monogram />
</Confirm>
```

| `ritual` | Gesto                                                                                                       | Alternativa accesible                                        |
| -------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `hold`   | Mantener presionado `holdMs` (1400) mientras se llena el anillo (`conic-gradient` + `@property --mk-hold`). | Teclado confirma de inmediato; botón visible `labels.quick`. |
| `stamp`  | Toque: el sello se imprime.                                                                                 | Es un botón.                                                 |
| `ticket` | Arrastrar el talón, o toque: se rasga.                                                                      | Es un botón.                                                 |
| `star`   | Toque: la estrella se enciende.                                                                             | Es un botón.                                                 |

`onConfirm` se llama una sola vez. `confirmed` lo controla desde fuera; `disabled` lo bloquea.
`children` es el arte (decorativo). Atributos: `data-ritual`, `data-state="idle|holding|done"`;
variables `--mk-confirm-size`, `--mk-accent`, `--mk-tear`. La confirmación nunca depende de que
la animación corra. **`minimo`:** todos son de un toque y solo hay fundidos.

Úsalo como botón de envío visual; el formulario sigue siendo `useRsvpForm`.

### `Anchors` — anclas suaves y modo Cine

```tsx
<Anchors />  {/* o useAnchors({ reach: 0.3, duration: 1.4 }) */}
<section data-mk-anchor>…</section>
<CineModeButton labels={{ play: t('cine.play'), stop: t('cine.stop') }} />
```

- `Anchors` / `useAnchors({ selector?, reach?, duration?, touch?, enabled? })`: al soltar el
  scroll, la página aterriza en el `[data-mk-anchor]` más cercano si está a menos de `reach`
  pantallas. Pide Lenis por su cuenta (`touch: true` activa `syncTouch`).
- `CineModeButton` / `useCineMode({ selector?, pause?, speed? })`: recorre la página de ancla
  en ancla con pausas; se detiene al tocar, girar la rueda o usar el teclado.
- **`minimo`:** nada de esto existe (el botón no se pinta); el scroll es libre.

---

## Peso por módulo (gzip, sin React, GSAP ni Lenis)

| Módulo             | KB  | Módulo        | KB  |
| ------------------ | --- | ------------- | --- |
| `Particles`        | 3.1 | `Curtain`     | 1.8 |
| `ParticleMonogram` | 2.9 | `Confirm`     | 1.7 |
| `FrameSequence`    | 2.5 | `ImageTrail`  | 1.7 |
| `Anchors`          | 2.4 | `Intro`       | 1.6 |
| `Stories`          | 2.1 | `MediaFrame`  | 1.6 |
| `SplitReveal`      | 2.1 | `Rail`        | 1.6 |
| `Track`            | 2.1 | `Scene`       | 1.6 |
| `Tilt`             | 1.9 | `Magnetic`    | 1.3 |
| `Sound`            | 1.2 | `Cursor`      | 1.2 |
| `useSmoothScroll`  | 1.2 | `MotionLevel` | 0.8 |

Cada cifra es el módulo solo; los cimientos compartidos (reloj, nivel, easings) no se pagan
dos veces. Todo junto: 17.8 KB de JS y 3.8 KB de CSS.

## Lista de control para una colección

- [ ] Envuelve la pieza en `MotionLevelProvider` y muestra `MotionToggle`.
- [ ] Pasa `level !== 'minimo'` (no `!reducedMotion`) a tus propios `useMotion`.
- [ ] Nada de `requestAnimationFrame`: `onTick` + `whileVisible`.
- [ ] Todos los `labels` salen de `messages/*.json` de la colección.
- [ ] Prueba `?motion=reduced`: sin GSAP, sin canvas, todo legible.
- [ ] `npm run collections:check` (peso por pieza ≤ 45 KB de JS y 25 KB de CSS).
