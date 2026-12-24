# Etapa 2.5 · Tanda 7 — Pulido cinematográfico de las 12 colecciones

Este documento es el encargo entero de la tanda 7. Se ejecuta después de la tanda 6 (sitio) y antes del cierre. Aplica a las 12 colecciones en sus tres piezas (invitación personal, página del evento y álbum) y al Estudio en lo que muestre esas piezas.

## 0. Qué vio Marcus (léelo primero)

El 23 de diciembre de 2026 Marcus recorrió las colecciones en su iPhone y su veredicto fue: _"a pesar de tener animaciones y elementos impresionantes, les faltan elementos increíbles al scrollear y al pasar de una sección a otra, y aún se ve muy IA; como idea inicial va bien, pero tenemos que mejorar todo"_.

Revisado con capturas, el diagnóstico es concreto y se repite en todas:

1. **La apertura es la única escena.** Velo levanta el velo, Constelación dibuja el cielo… y a partir de ahí la pieza se convierte en un documento: columna de texto, bloque tras bloque, con el mismo ritmo (etiqueta en mono → título en serif → párrafo). Lo "wow" dura tres segundos y el resto es lectura.
2. **Nada posee el scroll.** Ninguna sección se queda fija mientras algo se transforma; el scroll solo desplaza. Los ganadores de los Webby hacen lo contrario: cada escena es dueña de un tramo de scroll y algo cambia mientras lo recorres (Aether 1, Apple, Ribbit, Madar, Kaizen).
3. **No hay transiciones entre capítulos.** El fondo es continuo y los capítulos se suceden sin corte, sin máscara, sin cambio de color ni de temperatura. Las "transiciones propias" que pedía el encargo (pincelada, hoja, giro de página, ola, iris, pétalos, cortina de piedra, brillo, apagón, barrido diagonal) no se ven al pasar de una sección a otra.
4. **Todo es texto.** No hay momentos a pantalla completa con una sola palabra gigante, ni imágenes grandes, ni texturas, ni elementos que persistan entre escenas. Los espacios de medios aparecen vacíos o con ilustraciones pequeñas tipo icono dentro de una tarjeta.
5. **Rejilla uniforme.** Todo alineado a la izquierda, al mismo ancho, con los mismos márgenes; tres tarjetas iguales en fila; cuenta regresiva en cajitas con dígitos. Eso es exactamente lo que se lee como "hecho por una IA".
6. **El ritmo es plano.** No hay picos y pausas: ni un segundo momento de clímax (la historia, el lugar, el RSVP).

La tanda 7 corrige esto en las 12 colecciones con criterios que se pueden verificar pieza por pieza.

## 1. Las seis reglas (no negociables)

**R1 · Cada sección es una escena.** Una escena tiene entrada, un tramo de scroll que le pertenece y salida. Mínimo **4 escenas con scroll propio en la invitación** y **6 en la página del evento**, donde "scroll propio" significa que algo se transforma de forma continua con el avance (una máscara que se abre, una cámara que avanza, una foto que crece, un texto que se arma, un objeto que viaja), no un simple fade-in al entrar.

**R2 · Entre dos capítulos siempre hay una transición de la colección.** La de su ficha (sección 7 del prompt) o una variación. Se implementan como presets de `motion-kit` (`SceneTransition`, ver sección 3) y se usan en **todos** los cambios de capítulo, no solo en uno. En movimiento reducido, la transición se vuelve un fundido de 200 ms.

**R3 · Dos momentos a pantalla completa como mínimo por pieza.** Una sola palabra o cifra gigante (la fecha, "Sí.", "Nos casamos.", el nombre del lugar), o una imagen a sangre con texto encima. Tipografía "Huge Type" (Jesko Jets, Apple): una palabra, remate en cursiva, peso variable animado.

**R4 · Un elemento persistente que viaja por toda la pieza.** El sol de Contraluz, el velo, una luciérnaga, el sello de lacre, la línea de la constelación, un pétalo, la luz del arco, la corona, el tubo de neón, el birrete. Vive fijo o en `Scene` y cambia de estado en cada capítulo: es el hilo que une la pieza (Madar: "líneas luminosas que conectan los capítulos").

**R5 · Ritmo con picos y pausas.** Cada pieza declara su curva de energía: apertura (pico) → datos (pausa) → historia o lugar (pico) → logística (pausa) → RSVP (pico final). Las pausas también se diseñan: aire, una línea sola, silencio; no son "texto normal".

**R6 · La lista anti-IA** (sección 2) se revisa capítulo por capítulo. Un capítulo que incumpla dos puntos se rehace.

## 2. Lista anti-IA (qué delata una página hecha sin dirección de arte)

Prohibido o limitado:

- La pila **etiqueta mono → título serif → párrafo** más de dos veces seguidas. Alterna: título solo; párrafo solo; cifra gigante; imagen con pie; cita; lista de una palabra por línea.
- **Tres tarjetas iguales** en fila o en columna. Las tarjetas se evitan; si hace falta agrupar, se usan tamaños distintos, solapes o una cinta horizontal (`Track`).
- **Icono dentro de una tarjeta** como ilustración. Las ilustraciones son grandes, a sangre o solapadas con el texto, dibujadas en SVG o canvas con el vocabulario de la colección; nunca clip-art ni emoji.
- **Todo alineado a la izquierda y del mismo ancho.** Cada capítulo cambia de composición: centrado, a la derecha, texto que invade el margen, una palabra que se sale de la pantalla, dos columnas desiguales, elementos rotados 2–6°.
- **Cuenta regresiva en cajitas.** Se convierte en una escena propia de la colección: dígitos que giran como constelación, arena que cae, pétalos que se van, tubos de neón que se apagan, páginas que pasan. Los números cambian con `scramble` o `flip`, no con un simple reemplazo.
- **Espacios de medios vacíos en la demo.** Cada `mediaSlot` de la demo muestra una imagen o video de muestra: fotos ficticias generadas (en `public/muestras/<colección>/`, si existen) o arte procedural propio de la colección. Nunca fotos reales de terceros.
- **Easing por defecto.** Cada colección define sus `CustomEase` (dos o tres) y los usa en todo; nada de `ease-out` genérico.
- **Superficies planas.** Grano, papel, tinta, luz volumétrica, degradados con ruido: cada colección tiene una textura de fondo propia, barata (una imagen WebP repetida o un `filter` SVG estático), y la usa.
- **Secciones que terminan antes de que empiece la siguiente.** Las escenas se solapan: la siguiente empieza a entrar cuando la anterior aún no terminó de salir.
- **Textos de relleno simétricos.** Los datos de muestra tienen voz: frases cortas, una línea sola a veces, nombres y lugares inventados pero con carácter.

## 3. Herramientas nuevas en `motion-kit`

- `SceneTransition` con presets: `brush` (pincelada), `leaf` (máscara hoja), `pageTurn`, `wave`, `iris`, `petals`, `stoneCurtain` (tres bandas), `glowSweep`, `blackout` (apagón y encendido), `diagonalWipe`, `sunset` (cambio de temperatura de color), `spin15` (giro de 15 vueltas para Quince Vueltas). Todos con `clip-path`, `transform` y `opacity`; máscaras texturales con una imagen SVG/WebP ligera; duración 500–900 ms; respaldo a fundido con movimiento reducido.
- `Pinned` (o ampliación de `Scene`): fija una escena durante `n` alturas de pantalla y expone el progreso 0–1 para transformar lo que sea; con `scroll-snap` opcional en móvil.
- `BigWord`: palabra o cifra a pantalla completa con `SplitText`, peso variable animado y salida por máscara.
- `Countdown` como escena: recibe la fecha y una "piel" por colección (`constellation`, `sand`, `petals`, `neon`, `pages`, `flip`).
- `Persistent`: elemento fijo que recibe el capítulo activo y anima su cambio de estado (posición, escala, color, forma).
- `Texture`: fondo texturizado por colección, una sola capa, sin repintar en scroll.
- `filmstrip`: script de Playwright (`npm run filmstrip -- <colección> <pieza>`) que recorre la pieza en 12 posiciones de scroll en móvil y en 8 en escritorio y guarda una tira de capturas en `docs/capturas/etapa-2-5/tanda-7/<colección>/<pieza>-{movil,escritorio}.jpg`. Es lo que Marcus revisa y lo que el jurado califica.

## 4. Guion de escenas por colección

Para cada colección se escribe antes de tocar código un `GUION.md` en su carpeta: lista de escenas por pieza con tramo de scroll, qué se transforma, transición de salida, elemento persistente, los dos momentos a pantalla completa y la curva de energía. El guion se aprueba contra las reglas y la lista anti-IA, y luego se construye. Las transiciones y escenas mínimas por colección:

| Colección           | Elemento persistente                         | Transición entre capítulos | Escenas de scroll propio obligatorias                                                                                               |
| ------------------- | -------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Velo**            | El velo (una franja de seda que se desplaza) | `brush`                    | Foto de portada que crece a sangre; historia en cuadros con parallax de 3 capas; video que se encoge a PiP; fecha gigante           |
| **Jardín Nocturno** | Una luciérnaga guía                          | `leaf`                     | Ramas en 5 capas que se abren; luz cálida que crece hacia la recepción; luciérnagas que huyen del dedo; nombres escritos por luz    |
| **Carta**           | El sello de lacre                            | `pageTurn`                 | Carta que se despliega en tres pliegues; cuaderno con páginas que giran; polaroids que se apilan; sello que se imprime              |
| **Marea**           | La línea del horizonte                       | `wave`                     | Marea que baja y descubre los nombres; luz que cambia con la hora; sección Viaje como mapa que se despliega; Modo Cine              |
| **Constelación**    | La línea que une las estrellas               | `iris`                     | Cámara que baja del cielo al lugar; constelación que se dibuja línea a línea; estrella del invitado que se enciende; fecha gigante  |
| **Pétalos**         | Un pétalo que cae                            | `petals`                   | Flor que se abre con el scroll (`FrameSequence`); `ImageTrail` en la historia; lluvia al confirmar; monograma de pétalos            |
| **Piedra**          | La luz del arco                              | `stoneCurtain`             | Avance por tres arcos hasta el altar (fijado); bajorrelieve con luz que sigue el dedo; numerales romanos como anclas; lugar gigante |
| **Corona de Luz**   | La corona                                    | `glowSweep`                | Corona que se arma y gira con el teléfono; corte de honor en `Track` con `Tilt`; padrinos que se voltean; vals opt-in               |
| **Neón Dulce**      | El tubo de neón del nombre                   | `blackout`                 | Encendido tubo por tubo; marquesinas; stickers con física; grid infinito con zoom; easter egg                                       |
| **Promoción**       | El birrete                                   | `diagonalWipe`             | Cuenta regresiva de años; línea de tiempo con `Rail`; lanzamiento del birrete; "voces" como escena                                  |
| **Contraluz**       | El sol                                       | `sunset`                   | El sol que baja y cambia la temperatura de toda la pieza; nombres recortados a contraluz; lugar al atardecer                        |
| **Quince Vueltas**  | El anillo que gira                           | `spin15`                   | Las 15 vueltas como capítulos; corte de honor orbitando; vals; cuenta regresiva en órbita                                           |

Contraluz y Quince Vueltas: las demos originales de `/referencias` **siguen intactas** (son el registro histórico); lo que se pule es su versión dentro de la plataforma. Es la única excepción a la regla de "no se tocan" del prompt de la etapa, y la pide Marcus.

## 5. Proceso por colección

1. Escribir `GUION.md`. Comprobar contra las reglas R1–R6 y la lista anti-IA.
2. Construir. Commits pequeños que compilen y pasen las pruebas.
3. Correr `filmstrip` en móvil y escritorio y mirar la tira: ¿se ve cine o se ve documento?
4. **Jurado.** Un ayudante (subagente) que **no construyó la colección** recibe la tira, el guion y la rúbrica de la sección 6 y califica. Si alguna pieza queda por debajo de 8/10 en cualquier criterio, devuelve una lista de correcciones concretas por escena; se corrige y se vuelve a calificar. Máximo tres rondas; si tras tres rondas no pasa, se anota en `DECISIONES.md` qué falta y por qué.
5. `collections:check`, Lighthouse móvil (rendimiento ≥ 90, accesibilidad ≥ 95), pruebas de Playwright de la colección, capturas comparativas antes/después y movimiento reducido.

## 6. Rúbrica del jurado (0–10 por criterio; pasa con ≥ 8 en todos)

1. **Apertura:** ¿da el "wow" en los primeros 3 segundos y ya cuenta de qué va la pieza?
2. **Scroll:** ¿hay al menos 4/6 escenas donde el scroll transforma algo de forma continua?
3. **Transiciones:** ¿cada cambio de capítulo tiene la transición de la colección y se nota?
4. **Ritmo:** ¿hay picos y pausas diseñados? ¿Hay un segundo y un tercer clímax?
5. **Composición:** ¿cada capítulo tiene una composición distinta? ¿Hay dos momentos a pantalla completa?
6. **Anti-IA:** ¿cuántos puntos de la lista incumple? (Dos en un capítulo = reprobado.)
7. **Vocabulario propio:** ¿todo lo que se mueve pertenece a la metáfora de la colección? ¿Se distingue de las otras once a simple vista?
8. **Móvil:** ¿se siente fluido a 60 fps en un celular medio? ¿Nada se tapa, nada se corta, nada exige escritorio?
9. **Texto y datos:** ¿los datos de muestra tienen voz? ¿Inglés y español cuidan igual la tipografía?
10. **Accesibilidad y reducción de movimiento:** ¿la versión sin movimiento sigue siendo bella y completa?

## 7. Rendimiento (igual que siempre)

LCP ≤ 2.5 s en 4G con celular medio, ≤ 200 KB de JS inicial por pieza, solo `transform`/`opacity`/`clip-path`, un solo `gsap.ticker`, `Particles` con presupuesto, secuencias de cuadros en WebP y cargadas un capítulo antes, texturas de una sola capa, nada de WebGL salvo lo ya declarado (Marea en `cine`). Si una escena no cabe en el presupuesto, se degrada en el nivel `suave` y se apaga en `minimo`, nunca se tira la escena del nivel `cine`.

## 8. Orden de trabajo

- **7.1 Herramientas:** sección 3 completa con sus demostraciones en `/dev/motion-kit`, `filmstrip` funcionando, rúbrica en `docs/JURADO.md`, plantilla de `GUION.md`.
- **7.2 Bodas A:** Velo, Jardín Nocturno, Carta, Marea.
- **7.3 Bodas B:** Constelación, Pétalos, Piedra.
- **7.4 XV, Sweet 16 y graduación:** Corona de Luz, Neón Dulce, Promoción.
- **7.5 Las dos originales en la plataforma:** Contraluz y Quince Vueltas.
- **7.6 Estudio y catálogo:** que la vista previa, los pósters y el reel del sitio reflejen las piezas pulidas; capturas nuevas.

Cada sub-tanda es una rama `etapa25/tanda-7-<n>` y un PR; se fusiona cuando el jurado aprobó todas sus colecciones y el CI está verde.

## 9. Terminado cuando

- Las 12 colecciones tienen `GUION.md`, pasan la rúbrica con ≥ 8 en todo (acta del jurado en `docs/capturas/etapa-2-5/tanda-7/<colección>/JURADO.md`) y sus tiras de capturas están en el repo.
- `collections:check`, pruebas, Lighthouse y CI en verde; capturas de movimiento reducido para cada pieza.
- `/referencias` intacto; el Estudio muestra las piezas pulidas; `docs/ESTADO.md` y `docs/DECISIONES.md` al día.
- Informe breve para Marcus en español: por colección, qué escenas nuevas tiene, qué transición usa y qué debe grabar con el celular para enseñarlo.
