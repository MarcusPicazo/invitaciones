# Etapa 2.5 — Biblioteca de movimiento, colecciones nuevas y menú de personalización

> Pega este mensaje completo en la sesión de Claude Code del repositorio `MarcusPicazo/invitaciones`. Si la sesión está terminando algo de la etapa 1 o 2, que lo cierre primero y luego siga con esto.

---

## 0. Qué cambia respecto al plan anterior (léelo primero)

1. **Las etapas 3 a 9 quedan en pausa.** Nada de Supabase, Stripe, Resend, cuentas, envío, impresos ni WhatsApp. Todo lo de esta etapa funciona sin servidor: los borradores viven en el navegador. Cuando todas las colecciones y el menú de personalización estén terminados, entonces se retoma la etapa 3 y se monta en producción.
2. **Contraluz y Quince Vueltas no se tocan.** Su diseño, su animación, sus textos y sus demos se quedan exactamente como están. Lo único permitido en ellas es: (a) agregar paletas nuevas, (b) registrar sus espacios de medios y sus pares tipográficos en el manifiesto, (c) conectarlas al menú de personalización y a la biblioteca de movimiento **sin cambiar lo que el invitado ve hoy** con la paleta original. Si para conectarlas hay que cambiar algo visible, no lo hagas: anótalo en `docs/DECISIONES.md` y pregunta.
3. **El modelo de negocio no cambia:** un solo producto de pago único por evento (lanzamiento USD 59 / MXN 790, normal USD 79 / MXN 990), inglés por defecto y español segundo. Todas las colecciones se incluyen en ese precio; no hay colecciones "premium".
4. **Sí hay más colecciones.** La nota anterior de "quedan fuera más colecciones" se cancela. Esta etapa agrega 10 colecciones nuevas: 7 de boda, 2 de XV años y Sweet 16, 1 de graduación.
5. **Todo con la calidad de los ganadores de los Webby Awards.** En `docs/inspiracion/webby/` está el barrido de los sitios ganadores 2025 y 2026 (fichas por sitio: apertura, scroll, transiciones, cursor, WebGL, color, sonido, móvil). Léelo completo antes de diseñar la biblioteca de movimiento y cada colección. No copies sitios: copia **comportamientos** y adáptalos a invitaciones.

## 1. Cómo trabajar con Marcus (igual que antes)

- Marcus no programa a mano; tú escribes todo el código. Explícale en español sencillo, sin tecnicismos, qué hiciste y qué decidiste.
- Avanza por tandas, con commits pequeños y descriptivos en español, y un pull request por tanda. No esperes respuesta para continuar: toma la decisión razonable, anótala en `docs/DECISIONES.md` y sigue.
- Cada colección y cada pantalla del menú se prueba en celular (390 px) y escritorio (1280 px) con Playwright, se captura y se guarda en `docs/capturas/etapa-2-5/`. Mira las capturas y corrige lo que se vea mal antes de dar algo por terminado.
- Usa ayudantes (subagentes) en paralelo para construir colecciones, como en la etapa 1: una colección por ayudante, con este documento y las fichas de inspiración como contexto. Tú integras, revisas y pruebas.
- Mantén actualizados `docs/ESTADO.md`, `docs/PLAN-MAESTRO.md` (agrega la sección de esta etapa) y `docs/COMO-AGREGAR-UNA-COLECCION.md` (con los campos nuevos del manifiesto).

## 2. Qué se construye en esta etapa

| Parte                                            | Qué es                                                                                                                                                                        | Dónde vive                                 |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| **A. Biblioteca de movimiento** (`motion-kit`)   | Piezas reutilizables de apertura, scroll, transición, texto, cursor, partículas, medios y sonido, con niveles de intensidad y respeto a movimiento reducido                   | `src/collections/_runtime/motion-kit/`     |
| **B. Paletas, tipografías y espacios de medios** | Biblioteca de paletas por tipo de evento; pares tipográficos; declaración por colección de dónde van fotos o videos y si son obligatorios, opcionales o no aplican            | `src/collections/_contract/` + manifiestos |
| **C. Menú de personalización "Estudio"**         | Donde el cliente elige colección, paleta, color propio, tipografía, apertura, intensidad de movimiento, secciones, fotos y videos, textos e idiomas, con vista previa en vivo | `src/app/(site)/[locale]/studio/`          |
| **D. 10 colecciones nuevas**                     | Velo, Jardín Nocturno, Carta, Marea, Constelación, Pétalos, Piedra, Corona de Luz, Neón Dulce, Promoción                                                                      | `src/collections/<slug>/`                  |
| **E. Catálogo y demos**                          | Portada y catálogo con las 12 colecciones, filtros por evento y estilo, demo en vivo de cada una con selector de paleta                                                       | páginas existentes                         |

## 3. Reglas de rendimiento y calidad (aplican a todo)

- La invitación personal es lo que el invitado abre desde WhatsApp en un celular de gama media con 4G: **LCP ≤ 2.5 s y ≤ 200 KB de JavaScript inicial por pieza** (igual que antes). El contenido textual está en el HTML desde el primer pintado; las animaciones revelan, no esconden.
- Anima solo `transform`, `opacity` y `clip-path`. Nada de animar `filter`, `backdrop-filter` ni `mix-blend-mode` en elementos grandes. Partículas y WebGL se pausan fuera de pantalla y limitan `devicePixelRatio` a 2 (1.5 en modo "Suave").
- **Tres niveles de movimiento** en toda la plataforma: `cine` (todo), `suave` (sin partículas pesadas, transiciones más cortas, sin WebGL) y `minimo` (solo fundidos). `prefers-reduced-motion` fuerza `minimo`. Además, cada pieza muestra un interruptor visible "Animaciones ON/OFF" (patrón premiado en KOKUYO, e.l.f. y Olson Kundig).
- **WebGL es opcional y declarado:** solo las colecciones que lo marquen en su manifiesto lo cargan, siempre con respaldo en canvas 2D o CSS si falla, y nunca en el nivel `suave` o `minimo`.
- **Sonido siempre opt-in:** un botón "Entrar con sonido / sin sonido" en la apertura; nunca autoplay con audio. Los cues (por ejemplo, al confirmar asistencia) respetan esa elección.
- `gsap.ticker` es el único reloj; Lenis es un singleton sincronizado con él. Nadie llama `requestAnimationFrame` directo fuera de la biblioteca.
- GSAP y todos sus plugins (SplitText, ScrollTrigger, MorphSVG, Draggable, etc.) son gratuitos desde 2025: úsalos desde npm, no desde CDN.
- Español e inglés en todo, movimiento reducido en todo, `npm run collections:check` en verde para cada colección, Lighthouse móvil con rendimiento ≥ 90 y accesibilidad ≥ 95 en cada demo.

## 4. A. Biblioteca de movimiento (`motion-kit`)

Construye estos módulos como funciones y componentes React con la misma API para todas las colecciones. Cada uno acepta `level: 'cine' | 'suave' | 'minimo'` y se degrada solo.

| Módulo                | Qué hace                                                                                                                                                                                                                                                                                  | De dónde viene el patrón (ver fichas)                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `Intro`               | Ritual de entrada: pantalla de llegada con el nombre del invitado, botón "Entrar con sonido / sin sonido", apertura animada de 3–6 s que se puede saltar con un toque, y respaldo CSS si el JS tarda. Variantes por colección.                                                            | Mouthful of Dust (enter + audífonos + skip), Nite Riot ("la obertura"), Warhol (letras que estallan)                   |
| `Curtain`             | Transición entre piezas y secciones: bandas, iris circular, barrido diagonal, máscara con forma de la colección (ola, pétalo, arco). Usa View Transitions API donde exista y clip-path como respaldo.                                                                                     | Nite Riot (Barba + GSAP), Savor (transición "burbuja" en un solo canvas), portafolios con clip-path wipes              |
| `SplitReveal`         | Texto que se arma por caracteres, palabras o líneas; máscaras de línea; scramble opcional; se deshace al salir del viewport. GSAP SplitText.                                                                                                                                              | Warhol (SplitText + ciclo de color), Urban Jürgensen (text loading), Emotion Agency (decode)                           |
| `Scene`               | Sección fijada con scrub: capas en parallax de profundidad, cámara que avanza, ilustración plana puesta en 3D (CSS 3D o canvas).                                                                                                                                                          | KOKUYO (pop-up en capas), Through Sliding Doors, Tracing Art                                                           |
| `Rail`                | Barra de progreso vertical con capítulos para líneas de tiempo largas ("nuestra historia", itinerario).                                                                                                                                                                                   | Tracing Art (1669→1944), Telefónica 100, Dropbox×McLaren (velocímetro)                                                 |
| `Track`               | Pista horizontal fijada (corte de honor, galería, itinerario) con arrastre e inercia en móvil.                                                                                                                                                                                            | Nite Riot, ComPsych, Quince Vueltas ya lo tiene                                                                        |
| `Magnetic` + `Cursor` | Botones magnéticos y cursor propio solo en escritorio con puntero fino. En móvil no existen.                                                                                                                                                                                              | Patrón común en Features & Design                                                                                      |
| `Tilt`                | Parallax por giroscopio en móvil (Device Orientation API, con permiso en iOS) y por mouse en escritorio.                                                                                                                                                                                  | Nite Riot (404), MetaMask (mascota que sigue)                                                                          |
| `ImageTrail`          | Estela de fotos que sigue al dedo o al cursor sobre una sección (historia, álbum).                                                                                                                                                                                                        | Warhol Art, Gelato La Boca                                                                                             |
| `Particles`           | Canvas 2D con presupuesto (≤ 300 partículas en móvil): pétalos, luciérnagas, estrellas, confeti, burbujas; reaccionan al toque; se pausan fuera de pantalla.                                                                                                                              | Savor (burbujas), Tracing Art (esfera de partículas), Quince Vueltas (confeti)                                         |
| `MediaFrame`          | Foto o video del cliente con poster, carga diferida, recorte por punto focal, versión ligera en datos móviles, y respaldo al arte de la colección si el espacio está vacío. Video: ≤ 15 s, sin audio, loop, ≤ 6 MB.                                                                       | Lady Gaga (video como latido), KOKUYO (loops en hero), Peace Post                                                      |
| `Sound`               | Audio opt-in: música de fondo por URL o archivo, cues cortos (sello al confirmar), control persistente de mute.                                                                                                                                                                           | Docusign (audio cues), ToyFight, The Lot Radio (player persistente)                                                    |
| `MotionLevel`         | Contexto global con el nivel, el interruptor visible y la lectura de `prefers-reduced-motion`.                                                                                                                                                                                            | KOKUYO, e.l.f., Olson Kundig                                                                                           |
| `Easings`             | Presets: `expo` `cubic-bezier(0.16,1,0.3,1)`, `quint` `cubic-bezier(0.83,0,0.17,1)`, `riot` `cubic-bezier(0.75,0,0,1)`, duración base 0.6 s.                                                                                                                                              | Nite Riot, Emotion Agency (0.618 s)                                                                                    |
| `FrameSequence`       | Secuencia de cuadros WebP controlada por el scroll (start/end frame, precarga por rangos). Para ilustraciones o personajes de la colección que "colocan" los textos. En iPhone es más suave que WebGL.                                                                                    | Apple (iMac, Mac mini), Ribbit (descartó WebGL por Safari), Renaissance Edition (Theatre.js)                           |
| `Stories`             | Formato de tarjetas verticales con tap (siguiente/anterior), barra de progreso arriba, para la invitación en móvil y para un "resumen del evento" en el álbum.                                                                                                                            | 10 Years of Wrapped, Song Psychic, Ottografie ("tap para siguiente")                                                   |
| `Confirm`             | Rituales de confirmación de asistencia intercambiables por colección: **mantener presionado** (remolino de color + música, al soltar aparece la tarjeta), **sello** que se imprime, **boleto que se rasga**, **estrella que se enciende**. Siempre con alternativa accesible de un toque. | Song Psychic (press-and-hold), Docusign (audio cue), Aurel's Grand Theater (boleto), Carta y Constelación de este plan |
| `Anchors`             | Scroll con anclas suaves: al soltar, la página "aterriza" sola en el punto de interés más cercano, con interpolación larga. Opcional por colección.                                                                                                                                       | Aether 1 (7 anclas, 200 keyframes), The Spark (cada escena posee su tramo)                                             |

Entrega de A: cada módulo con una página de demostración interna en `/dev/motion-kit` (solo en desarrollo), pruebas unitarias de las funciones puras y una prueba de Playwright que verifica que con `prefers-reduced-motion` ninguna animación corre.

### 4.1 Técnicas estrella del barrido Webby (qué copiar exactamente)

Las fichas completas están en `docs/inspiracion/webby/`. Estas son las que más rinden para invitaciones y cómo lograrlas barato (sin WebGL salvo donde se dice):

| Técnica                                                                                                                                                        | Vista en                                                                                                         | Pieza donde va                                                           | Cómo se hace ligero                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| El preloader es el permiso de audio: timeline de 5 s que termina en "Entrar", y ese gesto desbloquea la música                                                 | DICH™ (BL/S), Pendragon Cycle, Mouthful of Dust                                                                  | Apertura de todas las colecciones (`Intro`)                              | GSAP timeline + botón; respaldo CSS a los 6 s                                                           |
| Partículas que se reorganizan para formar el monograma o los nombres, con brillo según velocidad                                                               | Igloo Inc, Phantom.Land (rostros con 78k partículas desde foto), Aether 1                                        | Apertura de Constelación y Piedra; opcional "retrato de partículas"      | Canvas 2D con atractores por píxel de un SVG rasterizado; ≤ 3,000 puntos en móvil                       |
| Transición con máscara textural: pincelada, escarcha, arena, bloques de píxeles                                                                                | Renaissance Edition (pincelada), Igloo (escarcha + aberración), Blue Desert (arena), Synthetic Theatre (píxeles) | `Curtain` con máscara por colección                                      | `clip-path` con path animado o `mask-image` con una textura PNG que se desplaza; sin filtros            |
| Fotos tratadas como cuadros con parallax de 3 capas (fondo, sujeto, primer plano)                                                                              | Renaissance Edition                                                                                              | Historia de la pareja en Velo, Piedra, Carta                             | Tres capas con `transform` por scroll; la capa del sujeto la recorta el cliente con el punto focal      |
| Ilustración plana puesta en profundidad 3D y giro de página con superficie de Bézier ligera                                                                    | KOKUYO Curiosity is Life (mount inc.)                                                                            | Jardín Nocturno (capas), Carta (páginas)                                 | CSS 3D `preserve-3d` + `rotateY`, sombras pintadas, sin WebGL                                           |
| Press-and-hold para confirmar: mantener el dedo mientras gira un remolino de color y suena la música                                                           | Song Psychic (Spotify)                                                                                           | `Confirm` en Neón Dulce, Promoción y como opción en las demás            | `pointerdown` + temporizador + `conic-gradient` animado por `@property`                                 |
| Un objeto que sigue al cursor en escritorio y al giroscopio en móvil                                                                                           | MetaMask, Nite Riot (404), Noomo Labs                                                                            | Corona de Luz (la corona), Constelación (el cielo), Jardín (luciérnagas) | `Tilt` con `deviceorientation` y permiso iOS; fallback a arrastre                                       |
| Esfera o cúpula de vidrio que se rompe al tocar y cuyos fragmentos acompañan el scroll                                                                         | Noomo Labs                                                                                                       | Variante de apertura de Corona de Luz                                    | SVG de fragmentos + física simple en canvas; vidrio con gradientes, no shader                           |
| Álbum como paredes de galería horizontales, fotos nunca recortadas, portada aleatoria por visita, "tap para bloquear a pantalla completa y navegar con gestos" | Foam Talent, Ottografie, Lando Norris ("tap to lock")                                                            | Vista estática del álbum en todas las colecciones                        | `Track` + scroll-snap; `object-fit: contain`; pantalla completa con `requestFullscreen` y respaldo fijo |
| Anillo 3D de fotos girando alrededor del monograma                                                                                                             | FOLLOW.ART (Vide Infra)                                                                                          | Portada del álbum en Velo y Constelación                                 | CSS 3D: N tarjetas con `rotateY(i·360/N) translateZ(r)` y giro por arrastre                             |
| Formato "historias" con tap y un "Wrapped de la boda" al final (173 fotos, canción más bailada, invitado más fotografiado)                                     | 10 Years of Wrapped                                                                                              | `Stories` en Neón Dulce y Promoción; resumen del álbum (etapa 8)         | DOM + GSAP; Lottie solo para adornos genéricos                                                          |
| Scroll con anclas suaves y "modo Cine" que recorre la página solo                                                                                              | Aether 1, Mouthful of Dust (Cinema/Manual)                                                                       | Marea y Piedra                                                           | `Anchors` con Lenis `scrollTo`; botón que pausa al tocar                                                |
| Arco narrativo: la paleta pasa de fría a cálida y la tipografía de neutra a humana conforme avanza la historia                                                 | The Spark                                                                                                        | Historia de la pareja en Velo y Carta (opcional por sección)             | Variables CSS interpoladas por ScrollTrigger                                                            |
| Monograma en line-art que hace morph hacia los nombres                                                                                                         | Synthetic Theatre, SOLK (logo → objeto)                                                                          | Apertura de Carta y Piedra                                               | MorphSVG (GSAP) entre dos paths del mismo número de puntos                                              |
| Bajorrelieve 3D del monograma con luz que sigue el cursor o el giroscopio; numerales romanos como anclas de sección                                            | Immersive Garden                                                                                                 | Piedra                                                                   | SVG con dos capas (luz y sombra) desplazadas según el puntero; nada de WebGL                            |
| Video que se encoge a picture-in-picture y acompaña mientras lees fecha, lugar y RSVP                                                                          | Konpo                                                                                                            | `MediaFrame` en Velo, Marea y Neón Dulce                                 | Video fijo que cambia de tamaño con `transform` según el scroll                                         |
| Grid infinito de fotos con física, arrastre y zoom, y un easter egg escondido                                                                                  | Cash App Brand Guidelines, Aurel's Grand Theater                                                                 | Neón Dulce (grid), Corona de Luz (corte de honor)                        | Canvas 2D o DOM con `Draggable` + inercia; límite de 60 tarjetas                                        |
| Customizador que persiste y "enciende" la escena conforme eliges; selector de color que re-tiñe toda la escena en vivo                                         | Noomo Labs y Noomo Beat, Apple iMac, Dropbox Brand Guidelines                                                    | Estudio (sección 6)                                                      | Variables CSS en el raíz de la pieza + estado en `localStorage`                                         |
| Estela de fotos que sigue al dedo o al cursor                                                                                                                  | Warhol Art, Gelato La Boca                                                                                       | `ImageTrail` en Pétalos y en la historia de Velo                         | Pool de 12 `<img>` reciclados; `transform` + `opacity`                                                  |
| Panorámica del lugar recorrida por el scroll mientras el cielo pasa de día a noche                                                                             | Boteti River (NatGeo), Air.inc (escena según la hora del invitado)                                               | Marea (opcional con la foto del lugar)                                   | Una sola imagen ancha + gradiente de cielo interpolado                                                  |
| Invitación en formato chat: los anfitriones "te escriben" y las respuestas llevan al RSVP                                                                      | Coercive Control (Locomotive)                                                                                    | Colección de reserva "Mensaje" (sección 7, al final)                     | DOM puro con burbujas y "escribiendo…"                                                                  |
| Ritmo: "picos y pausas, no todo tiene que moverse"; presets automáticos de calidad para móvil; degradar sin que se note                                        | Dropbox Brand Guidelines, Bruno's Portfolio, Noomo, Madar, Renaissance (70 % del tráfico móvil a 60 fps)         | Regla general de todas las colecciones                                   | `MotionLevel` + detección de hardware (`deviceMemory`, `hardwareConcurrency`, `saveData`)               |

Lo que **no** se copia: experiencias que se "gatean" en móvil (The Spark), WebGL como protagonista en la invitación personal, autoplay con audio, y efectos sobre `filter`.

## 5. B. Paletas, tipografías y espacios de medios

### 5.1 Biblioteca de paletas (`src/collections/_contract/palettes.ts`)

Cada paleta tiene `id`, nombre ES/EN, tipo de evento sugerido y 5 valores: `ink` (texto/fondo oscuro), `base` (fondo claro), `accent` (color de firma), `accent2` (apoyo), `soft` (tono suave para fondos secundarios). Cada colección decide cómo mapea estos cinco valores a sus propias variables CSS; una colección oscura usa `ink` como fondo y una clara usa `base`. Toda combinación texto/fondo debe pasar contraste AA (verifícalo con una prueba).

**Bodas (la pareja elige; estas son las que faltaban):**

| id                 | Nombre                                   | ink     | base    | accent  | accent2 | soft    |
| ------------------ | ---------------------------------------- | ------- | ------- | ------- | ------- | ------- |
| `marfil-champana`  | Marfil y champaña / Ivory & Champagne    | #1C1A17 | #F6F1E7 | #C9A96E | #8C7A5B | #EFE6D6 |
| `salvia`           | Salvia / Sage                            | #1E2A24 | #F3F4EE | #7C8F7A | #B9A77A | #E3E8DC |
| `rubor-terracota`  | Rubor y terracota / Blush & Terracotta   | #2B1A17 | #FBF3EE | #C96A4F | #E8B4A6 | #F4E1DA |
| `medianoche-oro`   | Medianoche y oro / Midnight & Gold       | #0C1222 | #F2EEE6 | #D4B46A | #6C7A99 | #1A2340 |
| `vino-rosa-viejo`  | Vino y rosa viejo / Wine & Dusty Rose    | #2A0E16 | #F7EEF0 | #7A1F3D | #D9A5B3 | #4A1A2C |
| `azul-polvo-plata` | Azul polvo y plata / Dusty Blue & Silver | #1B2430 | #F2F5F8 | #8FA8C8 | #C5CCD6 | #E1E8F0 |
| `bosque-oro`       | Bosque y oro / Forest & Gold             | #0F1F18 | #F1EFE6 | #C8A95A | #4F7A5E | #1C3328 |
| `arena-coral`      | Arena y coral / Sand & Coral             | #2A2320 | #F8F2E8 | #E8846A | #2E6F8E | #F0E4D2 |
| `lavanda-perla`    | Lavanda y gris perla / Lavender & Pearl  | #231F2E | #F6F4F9 | #9B8BC4 | #CFC9DA | #ECE8F3 |
| `esmoquin`         | Esmoquin / Tuxedo                        | #0B0B0B | #FFFFFF | #C9A96E | #6B6B6B | #EFEFEF |
| `durazno-oliva`    | Durazno y oliva / Peach & Olive          | #26231B | #FBF4EC | #F0A98A | #8A8F5C | #F5E6D8 |
| `piedra-cobre`     | Piedra y cobre / Stone & Copper          | #1F1D1B | #EDE9E3 | #B5704A | #8E8A82 | #DDD7CE |

**XV años y Sweet 16:**

| id               | Nombre                                 | ink     | base    | accent  | accent2 | soft    |
| ---------------- | -------------------------------------- | ------- | ------- | ------- | ------- | ------- |
| `oro-rosa-perla` | Oro rosa y perla / Rose Gold & Pearl   | #2B1B1E | #FBF5F3 | #D9A08F | #EBD0C8 | #F6E9E5 |
| `lila-plata`     | Lila y plata / Lilac & Silver          | #231B33 | #F7F4FB | #B59BDA | #D2D2DC | #EDE7F6 |
| `rojo-oro`       | Rojo y oro / Red & Gold                | #1E0A0C | #FBF3EE | #B5121B | #D4A64A | #3A1013 |
| `azul-rey-plata` | Azul rey y plata / Royal Blue & Silver | #0B1540 | #F3F5FA | #2546C8 | #C9CED8 | #16246A |
| `esmeralda-oro`  | Esmeralda y oro / Emerald & Gold       | #07231B | #F2F5F1 | #0E8A5F | #D4B46A | #0D3B2E |
| `neon-rosa`      | Rosa neón y negro / Neon Pink & Black  | #0A0A0A | #FFF4FA | #FF3FA4 | #7CF5E6 | #1A1A1A |
| `menta-lila`     | Menta y lila / Mint & Lilac            | #1B2A28 | #F2FBF8 | #5FE0C0 | #C7A7F5 | #E0F7F0 |
| `sol-violeta`    | Sol y violeta / Sun & Violet           | #1D1333 | #FFF9E8 | #FFC83D | #6A3FD9 | #FFF1C9 |

**Graduación:**

| id               | Nombre                              | ink     | base    | accent  | accent2 | soft    |
| ---------------- | ----------------------------------- | ------- | ------- | ------- | ------- | ------- |
| `marino-oro`     | Marino y oro / Navy & Gold          | #0E1A33 | #F4F2EC | #D4B46A | #5B6B8F | #18264A |
| `vino-crema`     | Vino y crema / Wine & Cream         | #2C0F17 | #F8F2EA | #8A1E3C | #D6B98A | #45182A |
| `grafito-blanco` | Grafito y blanco / Graphite & White | #141414 | #FFFFFF | #E8E8E8 | #FF4F00 | #2A2A2A |

Además de estas, el cliente puede definir **"Mi color"**: elige un `accent` y la plataforma deriva `accent2` y `soft` automáticamente (HSL: misma tonalidad, menos saturación y más luz) y comprueba el contraste; si no pasa, propone el ajuste más cercano. Contraluz conserva `atardecer` como paleta por defecto y suma `medianoche-oro`, `bosque-oro`, `vino-rosa-viejo`, `salvia` y `marfil-champana` (en Contraluz el sol toma `accent` y la bruma `base`). Quince Vueltas conserva las suyas y suma `oro-rosa-perla`, `lila-plata`, `rojo-oro` y `esmeralda-oro`.

### 5.2 Pares tipográficos (`fontPairs.ts`)

Cada colección ofrece 2 o 3 pares (display + texto), siempre de Google Fonts con subconjunto latino y `font-display: swap`; máximo dos familias precargadas por colección. Pares base, para repartir según la colección:

| id            | Display                                  | Texto           | Carácter                     |
| ------------- | ---------------------------------------- | --------------- | ---------------------------- |
| `editorial`   | Bodoni Moda                              | Hanken Grotesk  | Alto contraste, revista      |
| `romantica`   | Cormorant Garamond (itálica)             | Figtree         | Clásica, suave               |
| `moderna`     | Instrument Serif                         | Instrument Sans | Fresca, 2026                 |
| `romana`      | Cinzel                                   | Jost            | Arquitectónica, mayúsculas   |
| `caligrafica` | Pinyon Script (solo nombres) + Cormorant | Work Sans       | Carta manuscrita             |
| `grotesca`    | Unbounded                                | Manrope         | Audaz, Sweet 16 y graduación |
| `fiesta`      | Gloock                                   | Figtree         | La de Quince Vueltas         |

### 5.3 Espacios de medios (`mediaSlots` en el manifiesto)

Cada colección declara dónde puede ir una foto o un video del cliente:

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
  },
  {
    id: 'story',
    piece: 'site',
    section: 'story',
    kind: 'image',
    requirement: 'optional',
    aspect: '3:2',
    max: 6,
  },
  { id: 'inviteBg', piece: 'invitation', section: 'opening', kind: 'none' },
];
```

- `required`: la colección no se ve completa sin él; el Estudio no marca el evento como "listo" hasta que esté lleno, y la demo lo llena con una ilustración de muestra etiquetada.
- `optional`: si está vacío, la colección muestra su propio arte en ese lugar, nunca un hueco gris ni un placeholder.
- `none`: esa sección es solo arte de la colección (por ejemplo, la apertura de Contraluz).
- Reglas de video: `muted`, `playsInline`, `loop`, poster obligatorio, ≤ 15 s y ≤ 6 MB, y en conexión con `saveData` o 2G/3G se muestra solo el poster. Formatos: JPG/PNG/WebP y MP4/WebM. Mientras no hay backend, los archivos viven en el navegador (`URL.createObjectURL` + IndexedDB para que sobrevivan la recarga); el esquema ya guarda `src`, `poster`, `focal` y `kind` para que la subida real a Supabase, en la etapa 3, no cambie nada de las colecciones.

### 5.4 Cambios al esquema `EventData.appearance`

```ts
appearance: {
  palette: string,                 // id de la biblioteca o de la colección
  customAccent?: hex,              // "Mi color"
  fontPair: string,                // id de fontPairs permitido por la colección
  intro: string,                   // variante de apertura que ofrece la colección
  motion: 'cine' | 'suave' | 'minimo',
  sections: { id: string; visible: boolean }[],  // orden y visibilidad de la página del evento
  media: Record<slotId, { kind: 'image' | 'video'; src: string; poster?: string; focal?: { x: number; y: number } }[]>,
  music?: { src?: string; title?: string },       // opt-in siempre
  cover?: photo, photos: photo[]   // se mantienen por compatibilidad
}
```

Y al manifiesto: `palettes` (ids de la biblioteca + propias), `defaultPalette`, `fontPairs`, `defaultFontPair`, `intros`, `sections` (las que la página del evento soporta, con cuáles son fijas), `mediaSlots`, `webgl: boolean`, `motionLevels` soportados y `style` (etiquetas para el filtro del catálogo: `editorial`, `botanica`, `clasica`, `playa`, `nocturna`, `romantica`, `arquitectonica`, `fiesta`, `neon`, `graduacion`).

## 6. C. Menú de personalización "Estudio"

Ruta: `/en/studio/[collection]` y `/es/estudio/[collection]` (y `/studio` sin colección abre el selector). Sin cuenta ni pago: el borrador se guarda en `localStorage` + IndexedDB con un id local, y hay "Exportar / Importar borrador" (JSON) para no perderlo. El botón **Publicar** existe pero lleva a la página de precio con el texto "Disponible al abrir la plataforma"; eso se conecta en la etapa 5.

**Disposición:** en escritorio, panel de controles a la izquierda (380 px) y vista previa a la derecha dentro de un marco de teléfono o pantalla completa; en celular, la vista previa arriba y los controles en una hoja deslizable abajo. La vista previa es la pieza real renderizada con el borrador (misma app, sin iframe), cambia al instante y permite alternar **Invitación / Página del evento / Álbum**, **móvil / escritorio**, **invitado de muestra** (con nombre y pases) e **idioma**.

**Pasos del panel (tabs, en este orden):**

0. **Guíame (opcional):** un cuestionario de 5 preguntas (tipo de evento, ambiente, de día o de noche, con fotos o pura ilustración, color favorito) que va "encendiendo" la vista previa con cada respuesta y termina recomendando 3 colecciones con su paleta ya aplicada (patrón de Noomo Beat). Quien no quiera, se lo salta.
1. **Colección:** tarjetas con miniatura animada al pasar el dedo, filtro por evento y estilo. Cambiar de colección conserva los datos y los medios compatibles; avisa qué espacios de medios se pierden.
2. **Datos:** los campos de `EventData` que ya existen (nombres, fecha, lugares, historia, itinerario, vestimenta, hospedaje, regalos, preguntas), con autocompletado de muestra "Rellenar con ejemplo" para probar rápido.
3. **Paleta:** las paletas de la colección como círculos con los 5 colores; "Mi color" con selector y validación de contraste; la vista previa se re-tiñe en vivo, sin recargar, como el selector de color de Apple en la página del iMac.
4. **Tipografía:** los 2–3 pares permitidos, mostrados con el nombre real de la pareja.
5. **Apertura y movimiento:** variante de apertura de la colección, nivel de movimiento (Cine / Suave / Mínimo), música opt-in (URL o archivo, con aviso de derechos: solo música que el cliente tenga permiso de usar), y botón "Ver apertura otra vez".
6. **Secciones:** lista arrastrable de las secciones de la página del evento con interruptor de visible; las fijas no se pueden quitar.
7. **Fotos y video:** solo los espacios que la colección declara, cada uno con su etiqueta (Obligatorio / Opcional), tamaño recomendado, recorte por punto focal y vista previa; validación de peso y duración.
8. **Idiomas:** idioma principal y segundo, con campos de traducción donde el texto sea del cliente.
9. **Revisar:** checklist de lo que falta (espacios obligatorios vacíos, campos requeridos, contraste), botón "Copiar enlace de vista previa" (enlace local que reconstruye el borrador desde el JSON codificado) y el botón Publicar.

Accesibilidad del Estudio: controles de 44 px, foco visible, navegable con teclado, textos en ambos idiomas, y funciona sin JavaScript de animación (el Estudio en sí usa movimiento mínimo).

Pruebas de C: una prueba de Playwright en móvil que elige Velo, cambia a paleta `salvia`, cambia tipografía, sube una foto al espacio obligatorio, apaga la sección de hospedaje, cambia a `suave`, recarga la página y comprueba que todo se conservó y que la vista previa lo refleja en inglés y español.

## 7. D. Las 10 colecciones nuevas

Para cada colección: una metáfora, una apertura propia, una firma de scroll, una transición propia y un momento "wow" que la gente quiera grabar con el celular. Todas usan `motion-kit`, cumplen las reglas de la sección 3, tienen datos de muestra bilingües y pasan `collections:check`. En cada ficha de abajo se indican las referencias de las fichas Webby que debes releer antes de construirla. Nombra las piezas igual que en las colecciones existentes (`Invitation.tsx`, `EventSite.tsx`, `Rsvp.tsx`) y agrega `Album.tsx` solo como vista estática con fotos de muestra (el álbum real llega en la etapa 8).

### Bodas

**1. Velo** (`velo`) — editorial luminosa. Fondo marfil, serif enorme, mucho aire. Apertura: un velo de seda (máscara con gradiente y grano, clip-path animado) se levanta y descubre los nombres letra por letra, con el peso de la fuente variable animado de hairline a regular. Scroll: secciones que entran con máscaras de línea; la foto de portada se revela con un barrido suave y gana tamaño al hacer scroll; la historia se cuenta como "cuadros" con parallax de 3 capas. Transición: pincelada (máscara textural) entre capítulos. Wow: el velo que se levanta y el video que se encoge a picture-in-picture mientras lees. WebGL: no. Paletas: `marfil-champana`, `salvia`, `rubor-terracota`, `lavanda-perla`, `esmoquin`. Tipografía: `editorial`, `romantica`, `moderna`. Medios: `cover` (site/hero) **required** foto o video; `story` optional (hasta 6); apertura de la invitación `none`. Referencias: Ottografie (marfil #F5F0EB / negro cálido #181716, un solo control flotante), Renaissance Edition (cuadros con parallax, transición de pincelada), Konpo (video PiP), Nite Riot (`mix-blend-mode: difference` en el monograma), Bézier y Dropbox (fuente variable animada), Jesko Jets (tipografía gigante + preloader).

**2. Jardín Nocturno** (`jardin-nocturno`) — botánica oscura. Hojas y ramas en SVG en 5 capas de profundidad con parallax por scroll y por giroscopio; luciérnagas en canvas que huyen del dedo; luz cálida que crece hacia la recepción. Apertura: la noche se abre entre dos ramas (máscara orgánica) y una luciérnaga escribe los nombres. Transición: máscara con forma de hoja. Wow: tocar la pantalla y que las luciérnagas se dispersen y vuelvan. WebGL: no (canvas 2D). Paletas: `bosque-oro`, `vino-rosa-viejo`, `medianoche-oro`, `durazno-oliva`. Tipografía: `romantica`, `editorial`. Medios: todo `none` en la invitación; `story` optional; `gallery` optional (hasta 8). Referencias: KOKUYO (ilustración plana en capas 3D), Through Sliding Doors, Savor (partículas), Nite Riot (Device Orientation), The Blue Desert (la escena cambia de color donde la tocas), Boteti River (día a noche con el scroll).

**3. Carta** (`carta`) — papel, tinta y lacre. La invitación es una carta que se despliega en tres pliegues (CSS 3D con sombras reales) y un sello de lacre con el monograma que se forma con MorphSVG. Scroll: la página del evento es un cuaderno con páginas que giran (superficie de Bézier ligera, como KOKUYO). Transición: giro de página. Wow: el sello que se derrite y se imprime al confirmar asistencia, con cue de sonido opcional. WebGL: no. Paletas: `marfil-champana`, `rubor-terracota`, `azul-polvo-plata`, `vino-rosa-viejo`, `piedra-cobre`. Tipografía: `caligrafica`, `romantica`. Medios: `polaroids` optional (hasta 4 fotos tipo polaroid en la historia); video `none`. Referencias: KOKUYO (pop-up y giro de página), Synthetic Theatre (monograma en line-art que hace morph), Docusign (audio cue al "firmar"), Aurel's Grand Theater (boleto que se rasga como gesto alternativo), Peace Post (estampillas), The Spark (arco de color frío → cálido en la historia).

**4. Marea** (`marea`) — boda de destino, costa. Olas en canvas 2D por capas con espuma, arena con grano, luz dorada que cambia con la hora del evento; sección **Viaje** (vuelos, hotel, clima, qué llevar) propia de bodas de destino. Apertura: la marea baja y descubre los nombres escritos en la arena; el dedo deja huellas que la ola borra. **Modo Cine:** botón que recorre la página del evento solo, con scroll automático y pausas, para quien no quiere scrollear. Transición: barrido de ola. WebGL: opcional (shader de agua) solo en `cine`, con respaldo canvas. Paletas: `arena-coral`, `azul-polvo-plata`, `durazno-oliva`, `medianoche-oro`. Tipografía: `moderna`, `editorial`. Medios: `cover` **required** (video de 15 s o foto), `travel` optional (foto del lugar), `gallery` optional. Referencias: Mouthful of Dust (modo Cinema/Manual, ritual de entrada), Aether 1 (anclas suaves, `syncTouch` de Lenis en móvil), Savor (transición burbuja, Lenis), Lady Gaga (video como latido), Boteti River (panorámica del lugar que pasa de día a noche), Konpo (video PiP).

**5. Constelación** (`constelacion`) — noche estrellada. Campo de estrellas en canvas con profundidad y giroscopio; los nombres se dibujan como una constelación que se une línea a línea. Al confirmar asistencia, la estrella del invitado se enciende y se suma al cielo de la pareja (en la demo, con estrellas de muestra). Scroll: la cámara baja del cielo al lugar de la boda. Transición: iris que se abre como una estrella. Wow: inclinar el teléfono y que el cielo gire. WebGL: no. Paletas: `medianoche-oro`, `azul-polvo-plata`, `lavanda-perla`, `esmoquin`. Tipografía: `editorial`, `moderna`. Medios: `story` optional; álbum con portada de **esfera de fotos** (Tracing Art) optional. Referencias: Igloo Inc (partículas que se reorganizan en el monograma con brillo según velocidad), Phantom.Land (retrato de la pareja como nube de partículas desde una foto: opcional si suben foto), Tracing Art (esfera de fotos, rail de capítulos), FOLLOW.ART (anillo 3D de fotos), Nite Riot (giroscopio), Emotion Agency (partículas que reaccionan al cursor).

**6. Pétalos** (`petalos`) — romántica y primaveral. Pétalos que caen con física ligera y reaccionan al dedo; una flor grande en SVG se abre al cargar; `ImageTrail` de fotos de la pareja al pasar el dedo por la historia. Apertura: los pétalos se juntan para formar el monograma y se dispersan. Transición: ráfaga de pétalos. Wow: la lluvia de pétalos al confirmar. WebGL: no. Paletas: `rubor-terracota`, `vino-rosa-viejo`, `lavanda-perla`, `durazno-oliva`, `marfil-champana`. Tipografía: `romantica`, `caligrafica`. Medios: `story` optional (hasta 8 fotos, alimentan el ImageTrail); `cover` optional. Referencias: Warhol (ImageTrail), Ribbit (`FrameSequence`: una flor ilustrada que se abre cuadro a cuadro con el scroll, sin WebGL), DICH™ (pastel cálido con degradados y "polvo"), Savor, Quince Vueltas (confeti, pero con otro carácter).

**7. Piedra** (`piedra`) — arquitectónica y moderna (catedral, hacienda, museo). Arcos en SVG con luz volumétrica, tipografía romana en mayúsculas, escena fijada en la que la cámara avanza por tres arcos hasta el altar. Apertura: la luz entra por un arco y recorta los nombres. Transición: cortina de piedra en tres bandas. Wow: el avance por los arcos con el scroll. WebGL: no. Paletas: `piedra-cobre`, `esmoquin`, `medianoche-oro`, `arena-coral`. Tipografía: `romana`, `editorial`. Medios: `cover` optional (foto o video del lugar), `gallery` optional. Referencias: Immersive Garden (monograma en bajorrelieve 3D con luz que sigue al puntero; numerales romanos I · II · III como anclas de sección), SOLK (morph logo → objeto, zoom-túnel entre capítulos), Oculi Mundi (doble modo experiencia/info), Kaizen (crema #EFEAD7 + azul profundo #003C74), Dropbox×McLaren (progreso como instrumento).

### XV años y Sweet 16

**8. Corona de Luz** (`corona-de-luz`) — XV clásico y elegante. Una corona abstracta hecha de líneas de luz (SVG + canvas, nada de clip-art) que se arma al abrir; vals opt-in; corte de honor en tarjetas con `Tilt`; padrinos con tarjetas que se voltean. Apertura: destellos que se juntan en la corona y descienden hasta el nombre de la quinceañera. Transición: brillo que barre la pantalla. Wow: la corona que gira con el teléfono. WebGL: no. Paletas: `oro-rosa-perla`, `lila-plata`, `rojo-oro`, `azul-rey-plata`, `esmeralda-oro`. Tipografía: `romantica`, `fiesta`. Medios: `portrait` **required** (foto de la quinceañera en la portada de la página del evento), `court` optional (una foto por chambelán o dama), `gallery` optional. Referencias: Noomo Labs (cúpula de vidrio que se rompe al tocar como variante de apertura; customizador que persiste), MetaMask (objeto que sigue al cursor/giroscopio), Cash App (grid de coleccionables para la corte), DICH™ (preloader que desbloquea el vals), KOKUYO.

**9. Neón Dulce** (`neon-dulce`) — Sweet 16 y XV moderno. Neón pastel sobre oscuro, cursor con halo, marquesinas que corren, stickers arrastrables con física, grid infinito de fotos con zoom y arrastre, easter egg escondido (una foto secreta). Apertura: el nombre se enciende tubo por tubo con parpadeo. Transición: apagón y encendido. Wow: arrastrar los stickers y descubrir el easter egg. WebGL: no (canvas 2D para el glow). Paletas: `neon-rosa`, `menta-lila`, `sol-violeta`, `lila-plata`. Tipografía: `grotesca`, `fiesta`. Medios: `cover` optional (video corto o foto), `grid` optional (hasta 12 fotos para el grid con física). Referencias: Cash App Brand Guidelines (grid con física y easter egg), Song Psychic (press-and-hold para confirmar), 10 Years of Wrapped (`Stories` como variante de invitación en móvil), Lando Norris (oscuro + acento lima #D2FF00, "tap to lock" en la galería), Nite Riot (scroll infinito), ToyFight (juguete y modo escondido).

### Graduación

**10. Promoción** (`promocion`) — graduación. Tipografía display gigante, confeti, lanzamiento del birrete en canvas, línea de tiempo de la carrera con `Rail`, sección de "voces" (mensajes de familia en texto o audio corto). Apertura: cuenta regresiva de años (como Quince Vueltas cuenta 15) hasta el año de graduación y el birrete vuela. Transición: barrido diagonal. Wow: lanzar el birrete con el dedo. WebGL: no. Paletas: `marino-oro`, `vino-crema`, `grafito-blanco` y "Mi color" para los colores de la escuela. Tipografía: `grotesca`, `moderna`. Medios: `portrait` **required**, `timeline` optional (una foto por etapa), `voices` optional (audio corto). Referencias: Lando Norris (preloader con juego de palabras: aquí "Cargando… Lic. Valentina" con el nombre del graduado), 10 Years of Wrapped (`Stories` y resumen final), Telefónica 100 y Elders Project (voces con transcripción), Song Psychic (press-and-hold), Dropbox×McLaren, Warhol.

### De reserva (solo si las 10 anteriores quedaron terminadas y probadas)

**11. Mensaje** (`mensaje`) — invitación en formato chat para móvil: los anfitriones "te escriben" (burbujas, "escribiendo…", fotos y notas de voz opcionales) y las respuestas del invitado desembocan en el RSVP (¿vienes?, ¿cuántos?, ¿alergias?). Funciona para cualquier evento. Paletas: `esmoquin`, `marfil-champana`, `neon-rosa`, `menta-lila`. Tipografía: `moderna`, `grotesca`. Medios: `avatar` optional, `photos` optional. Referencia: Coercive Control / It's Not Violent (Locomotive), Grilled Pixels (audio-notas).

Reparto de medios en resumen: **con foto obligatoria** Velo, Marea, Corona de Luz, Promoción; **solo opcional** Pétalos, Piedra, Neón Dulce, Constelación, Carta; **sin fotos en la apertura y casi puro arte** Jardín Nocturno, Contraluz y Quince Vueltas. **Con video** Velo, Marea, Piedra y Neón Dulce.

## 8. E. Catálogo, portada y demos

El sitio público (portada, catálogo, página de colección, precios, navegación y transiciones) se **rediseña por completo** en la tanda 6 según [`ETAPA-2-5-SITIO.md`](ETAPA-2-5-SITIO.md), que manda sobre esta sección. Resumen de lo que ese documento exige:

- La portada es la primera invitación: obertura corta y saltable, hero con tipografía gigante, un "reel" horizontal con todas las colecciones en vivo que re-tiñen la página con su paleta, "Cómo funciona" en tres capítulos pinneados con secuencias por scroll, un capítulo de papel con máscara de pincelada, precio con scramble y pie con easter egg.
- Catálogo con todas las colecciones, filtros por evento y por estilo con reordenado animado, teléfono en vivo al pasar el cursor o al centrarse en móvil, puntos de paleta que re-tiñen la tarjeta y la etiqueta de medios ("con tus fotos", "con video", "pura ilustración").
- La página de cada colección muestra la demo en vivo con **selector de paleta y de tipografía** encima del teléfono, capítulos que cambian la pieza al hacer scroll (formato historias en móvil) y un botón "Personalizar esta colección" que abre el Estudio con esa colección y los datos de muestra cargados.
- Una sola píldora flotante de navegación que cambia de función, transiciones entre rutas con cortina, acento vivo tomado de la colección en foco, nada de WebGL en el sitio y el mismo presupuesto de rendimiento que una invitación.
- Las demos originales de `/referencias` y las rutas `/demo/...` siguen intactas.

## 9. Plan por tandas (en este orden)

**Tanda 1 — Cimientos de movimiento y datos.** `motion-kit` completo con `/dev/motion-kit`; biblioteca de paletas y pares tipográficos con prueba de contraste; cambios al esquema y al manifiesto con migración de los datos de muestra; `collections:check` ampliado para verificar `mediaSlots`, paletas y niveles de movimiento; Contraluz y Quince Vueltas registradas con sus paletas nuevas **sin cambio visible** en la paleta por defecto (prueba de captura comparativa antes/después que debe ser idéntica).
_Terminado cuando:_ pruebas y Lighthouse en verde, capturas comparativas idénticas, PR abierto.

**Tanda 2 — Estudio.** El menú completo con las dos colecciones existentes, borrador local, vista previa en vivo, exportar/importar, prueba de Playwright de la sección 6.
_Terminado cuando:_ la prueba pasa en móvil y escritorio y hay capturas de los 9 pasos.

**Tanda 3 — Colecciones de boda (Velo, Jardín Nocturno, Carta, Marea).** Cuatro ayudantes en paralelo; tú revisas cada una contra su ficha de la sección 7 y las referencias Webby, y pides una ronda de correcciones.
_Terminado cuando:_ cada una pasa `collections:check`, Lighthouse y sus capturas en móvil y escritorio están en `docs/capturas/etapa-2-5/`.

**Tanda 4 — Colecciones de boda (Constelación, Pétalos, Piedra) y Corona de Luz.** Igual que la tanda 3.

**Tanda 5 — Neón Dulce y Promoción.** Igual que la tanda 3. El catálogo y la portada ya no van aquí: se rehacen enteros en la tanda 6.

**Tanda 6 — El sitio también es una invitación.** Rediseño completo del sitio público según [`ETAPA-2-5-SITIO.md`](ETAPA-2-5-SITIO.md) (portada, catálogo, página de colección, precios, navegación y transiciones), con la inspiración de las fichas de Best Home Page y las técnicas de su sección 2.
_Terminado cuando:_ se cumple la sección 9 de ese documento (capturas antes/después, Playwright en móvil y escritorio, Lighthouse móvil ≥ 90 / ≥ 95, demos y Estudio idénticos a antes).

**Tanda 7 — Pulido cinematográfico de las 12 colecciones.** Según [`ETAPA-2-5-PULIDO.md`](ETAPA-2-5-PULIDO.md): cada sección es una escena con scroll propio, transición de la colección entre todos los capítulos, dos momentos a pantalla completa por pieza, un elemento persistente, ritmo con picos y pausas y la lista anti-IA; guion de escenas por colección, tiras de capturas (`filmstrip`) y un jurado independiente que califica con la rúbrica. Incluye, por pedido de Marcus, las versiones de Contraluz y Quince Vueltas dentro de la plataforma (las demos de `/referencias` siguen intactas). Se divide en sub-tandas 7.1 a 7.6.
_Terminado cuando:_ se cumple la sección 9 de ese documento.

**Tanda 8 — Cierre.** Documentación al día, informe final para Marcus en español sencillo: qué colección hace qué, qué decidiste por tu cuenta, qué quedó pendiente y qué revisar en el celular. Entonces, y solo entonces, se retoma la etapa 3 (Supabase) con el plan maestro.

## 10. Qué queda fuera de esta etapa

Supabase, cuentas, pagos, envío por correo o WhatsApp, impresos, dominio propio, álbum funcional (solo vista estática), IA generativa de textos o imágenes, y cualquier cambio visible a Contraluz y Quince Vueltas.

## 11. Empieza así

0. Trae lo último de `main`: `git fetch origin && git merge origin/main` (o parte de `main` si abres rama nueva). Ahí ya están `docs/inspiracion/webby/` (las fichas del barrido) y `docs/ETAPA-2-5-PROMPT.md` (una copia de este mensaje, por si la sesión se corta).
1. Lee este mensaje completo, `docs/ESTADO.md`, `docs/PLAN-MAESTRO.md`, `docs/COMO-AGREGAR-UNA-COLECCION.md` y las fichas de `docs/inspiracion/webby/` (las tres: `01-features-design.md`, `02-generales-a-f.md`, `03-generales-g-z.md`, con sus secciones "Patrones que se repiten" y "Top para invitaciones").
2. Muéstrale a Marcus, en español sencillo y en menos de 25 líneas, el plan de las 8 tandas con lo que vas a decidir tú solo.
3. Arranca la tanda 1 sin esperar respuesta.
