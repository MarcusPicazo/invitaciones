# Guion de escenas · Jardín Nocturno

## La idea en una línea

Una luciérnaga te lleva de la mano por un jardín de noche: aparta las ramas, escribe los
nombres, enciende los faroles del camino uno por uno y termina prendiendo la guirnalda del
claro donde es la fiesta. La noche empieza fría y verde y termina cálida.

## Vocabulario

| Pieza del vocabulario       | En esta colección                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Elemento persistente (R4)   | **La luciérnaga guía**: un punto de luz con halo y estela, por delante del contenido. En cada capítulo cambia de sitio, tamaño y temperatura (ver tablas).                                                                                                                                                                                                                            |
| Transición entre capítulos  | `leaf` de `SceneTransition`, en `scrub` entre los capítulos grandes y en `play` (0.75 s) entre los de logística. El origen de la hoja alterna de sitio, cada capítulo cambia de tono de noche (musgo, noche, ocaso, tinta, brasa) y dentro de la hoja se descubre **el cartel del capítulo** (su nombre en cursiva gigante, con una rama en línea de oro), como el rótulo de un acto. |
| Textura de fondo            | `grain` de `Texture` con el color de la luz (`--jn-glow`), al 10 %, en una sola capa fija sobre toda la pieza; además, follaje en las esquinas de cada capítulo y resplandor cálido en el claro.                                                                                                                                                                                      |
| Curvas propias              | `--jn-ease-drift` (0.3, 0, 0.1, 1): el vuelo de la luciérnaga, lento al salir y con planeo largo. `--jn-ease-part` (0.7, 0, 0.2, 1): ramas y hojas, con peso al arrancar. `--jn-ease-glow` (0.1, 0.7, 0.1, 1): la luz que se enciende de golpe y se asienta despacio.                                                                                                                 |
| Piel de la cuenta regresiva | **Propia, de luciérnagas**, sobre `Countdown` (dígitos con `scramble`): la cifra de días gigante dentro de un enjambre de sesenta luciérnagas; cada segundo se apaga una y al minuto vuelven todas.                                                                                                                                                                                   |
| Tipografía gigante          | Cormorant Garamond (o Bodoni Moda con el par editorial), pesos `[300, 600]` con eje variable, remate en cursiva dorada.                                                                                                                                                                                                                                                               |

## Invitación personal

| #   | Escena / capítulo        | Tramo de scroll                   | Qué se transforma con el scroll                                                                                                                                                              | Módulos                            | Composición                                                                                                 | Energía    | Transición de salida                |
| --- | ------------------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------- |
| 0   | Apertura (se conserva)   | Sin scroll: 5 s, saltable         | Las dos ramas se apartan y la luciérnaga escribe los nombres.                                                                                                                                | `Intro`                            | Centrado, a sangre                                                                                          | pico       | —                                   |
| 1   | `hero` · Entre las ramas | Fijada 1.5 pantallas              | **Las ramas en 5 capas se abren** (cada capa a su velocidad y hacia su esquina), la cámara avanza, los nombres se quedan atrás y aparece **la fecha gigante** en el claro.                   | `Pinned`, `BigWord`                | Centrado; la fecha a todo el ancho con el remate en cursiva                                                 | pico       | `leaf` desde abajo a la izquierda   |
| 2   | `letter` · La carta      | Fijada 1.2 pantallas              | **La luciérnaga escribe el nombre del invitado** (trazo de izquierda a derecha con la luz en la punta) y luego **ilumina el mensaje palabra por palabra**.                                   | `Pinned`                           | A la izquierda, el nombre en cursiva enorme girado −3°; el mensaje con sangría; la nota, sola, a la derecha | pausa      | `leaf` desde la derecha             |
| 3   | `count` · La espera      | 1 pantalla (pausa)                | El enjambre de la cuenta regresiva respira y pierde una luz por segundo; las luciérnagas del lienzo **huyen del dedo** y vuelven.                                                            | `Countdown`, `Particles`           | Centrado: una cifra gigante sola y una línea                                                                | pausa      | `leaf` desde arriba                 |
| 4   | `path` · El camino       | Fijada 1 pantalla por lugar       | **La luz cálida crece hacia la recepción**: se recorre un sendero dibujado a sangre, cada farol se enciende al llegar y el resplandor del fondo se abre; los datos de cada lugar se relevan. | `Pinned`                           | Ilustración a sangre; el texto abajo, alternando izquierda y derecha, con el nombre del lugar enorme        | pico       | `leaf` desde el farol               |
| 5   | `rsvp` · El claro        | Fijada 1 pantalla + el formulario | **La guirnalda se enciende foco por foco** mientras entra la pregunta gigante; después el formulario, en flujo normal. Al confirmar, las luciérnagas salen de la tarjeta (se conserva).      | `Pinned`, `BigWord`, `useRsvpForm` | Pregunta gigante centrada; formulario sin tarjeta, sobre el resplandor                                      | pico final | — (cierra con los enlaces y el pie) |

Escenas con scroll propio: **1, 2, 4 y 5** (y la 3 responde al dedo).

**Elemento persistente, estado por capítulo:**

| Capítulo | Posición (x, y en %) | Escala | Color      | Qué cuenta                                                            |
| -------- | -------------------- | ------ | ---------- | --------------------------------------------------------------------- |
| `hero`   | 70, 30               | 1      | luz        | Espera junto a los nombres que acaba de escribir.                     |
| `letter` | 14, 22               | 0.7    | luz        | Se posa arriba a la izquierda: es la pluma de la carta.               |
| `count`  | 50, 16               | 1.6    | luz        | Sube y se queda sobre la cifra, como la primera del enjambre.         |
| `path`   | 84, 34               | 0.9    | oro        | Va por delante, del lado hacia el que se camina.                      |
| `rsvp`   | 90, 12               | 1.3    | luz cálida | Se aparta a una esquina, junto a la guirnalda: no tapa el formulario. |

**Momentos a pantalla completa (R3):**

1. Escena 1: la **fecha gigante** («13.11.27» con el día y la hora en cursiva) llenando el claro.
2. Escena 5: la **pregunta gigante** («¿Vienes?» / «Will you?») bajo la guirnalda.
   (Y la cifra de días de la escena 3, que también ocupa la pantalla.)

**Curva de energía (R5):** apertura (pico) → ramas y fecha (pico) → carta (pausa: una sola
voz, texto que se ilumina) → cuenta regresiva (pausa: una cifra y silencio) → camino (pico:
ilustración a sangre y luz que crece) → claro y RSVP (pico final). Las pausas se diseñan con
aire: la carta no tiene título y la cuenta es una cifra con una línea.

## Página del evento

El anfitrión puede apagar y reordenar secciones: las transiciones se generan **entre cada par
de capítulos que quedaron** y el tono de noche se reparte por posición.

| #   | Escena / capítulo           | Tramo de scroll                   | Qué se transforma con el scroll                                                                                                                            | Módulos                | Composición                                                                                      | Energía    | Transición de salida |
| --- | --------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------ | ---------- | -------------------- |
| 1   | `hero` · Entre las ramas    | Fijada 1.5 pantallas              | **Las ramas en 5 capas se abren**, los nombres se quedan atrás y aparece la **fecha gigante**. Viva desde el primer pintado (vaivén y luciérnagas en CSS). | `Pinned`, `BigWord`    | Centrado                                                                                         | pico       | `leaf` (scrub)       |
| 2   | `people` (dentro de `hero`) | 1 pantalla                        | Entrada de bienvenida: la frase del sitio y los padres y padrinos.                                                                                         | —                      | Dos columnas desiguales: la frase en cursiva a la izquierda, los nombres a la derecha y más bajo | pausa      | `leaf` (scrub)       |
| 3   | `countdown` · La espera     | 1 pantalla                        | Enjambre de sesenta luciérnagas alrededor de la cifra; **huyen del dedo**.                                                                                 | `Countdown`            | Cifra gigante centrada y una línea                                                               | pausa      | `leaf` (scrub)       |
| 4   | `story` · Cuatro noches     | Fijada 0.9 pantallas por recuerdo | Cada recuerdo es una lámina grande que **se descubre con una máscara de hoja atada al scroll**; el año gigante pasa por detrás y el texto se releva.       | `Pinned`, `MediaFrame` | Lámina a 3/4 de pantalla, corrida a un lado; año gigante girado detrás; texto solapado abajo     | pico       | `leaf` (scrub)       |
| 5   | `venues` · El camino        | Fijada 1 pantalla por lugar       | **La luz cálida crece hacia la recepción**: sendero a sangre, faroles que se encienden, resplandor que se abre.                                            | `Pinned`               | A sangre; texto abajo alternando lados                                                           | pico       | `leaf` (scrub)       |
| 6   | `schedule` · La noche       | Fijada ~0.4 pantallas por momento | **La luna cruza el cielo** de un lado a otro y la luz baja por la línea del programa: cada momento se enciende al pasar.                                   | `Pinned`               | Horas enormes a la izquierda, títulos a la derecha; el momento estelar en cursiva                | pausa      | `leaf` (play)        |
| 7   | `dressCode` · Vestimenta    | 1 pantalla                        | El código de vestimenta como palabra gigante; los colores son luces que se encienden.                                                                      | `BigWord`              | Centrado, a pantalla completa; colores como puntos de luz solapados                              | pico       | `leaf` (scrub)       |
| 8   | `gallery` · Momentos        | Fijada 0.5 pantallas por imagen   | **Una cinta horizontal de láminas** de tamaños y giros distintos cruza la pantalla con el scroll.                                                          | `Pinned`, `MediaFrame` | Cinta a sangre, láminas a distinta altura                                                        | pico       | `leaf` (play)        |
| 9   | `gifts` · Regalos           | Flujo                             | —                                                                                                                                                          | —                      | Una frase sola en cursiva y renglones a la derecha (sin tarjetas)                                | pausa      | `leaf` (play)        |
| 10  | `lodging` · Dónde quedarse  | Flujo                             | —                                                                                                                                                          | —                      | A la izquierda, numerales grandes en oro; el segundo renglón corrido                             | pausa      | `leaf` (play)        |
| 11  | `notes` · Para tomar nota   | Flujo                             | —                                                                                                                                                          | —                      | Columna angosta a la derecha                                                                     | pausa      | `leaf` (scrub)       |
| 12  | `closing` · El claro        | Fijada 1.2 pantallas              | **La firma se escribe con luz** (la luciérnaga traza los nombres), la guirnalda se enciende foco por foco y el resplandor crece.                           | `Pinned`               | Centrado, firma gigante en cursiva                                                               | pico final | —                    |

Escenas con scroll propio: **1, 4, 5, 6, 8 y 12** (seis).

**Elemento persistente, estado por capítulo:** `hero` 70,30 · `people` 12,60 (0.6) ·
`countdown` 50,16 (1.6) · `story` 86,18 (0.8, oro) · `venues` 84,34 (0.9, oro) · `schedule`
10,24 (0.7) · `dressCode` 88,16 (1.1) · `gallery` 16,14 (0.7, oro) · `gifts` 88,30 (0.6) ·
`lodging` 12,74 (0.6) · `notes` 14,18 (0.6) · `closing` 90,12 (1.3, cálida).

**Momentos a pantalla completa (R3):** 1) la fecha gigante del claro (escena 1); 2) el
código de vestimenta gigante (escena 7); además, la cifra de días (3) y la firma con luz (12).

**Curva de energía (R5):** ramas y fecha (pico) → bienvenida y cuenta (pausa) → historia
(pico) → camino (pico) → programa (pausa con hilo de luz) → vestimenta y cinta de momentos
(pico) → regalos, hospedaje y notas (pausa larga, con aire y una composición distinta cada
una) → el claro (pico final).

## Álbum

| #   | Escena / capítulo        | Tramo de scroll                 | Qué se transforma con el scroll                                      | Módulos             | Composición                                          | Energía | Transición de salida |
| --- | ------------------------ | ------------------------------- | -------------------------------------------------------------------- | ------------------- | ---------------------------------------------------- | ------- | -------------------- |
| 1   | `hero` · Entre las ramas | Fijada 1.2 pantallas            | Las ramas se abren y aparece la **palabra gigante** del álbum.       | `Pinned`, `BigWord` | Centrado                                             | pico    | `leaf`               |
| 2   | `intro` · La promesa     | 1 pantalla                      | —                                                                    | —                   | A la izquierda, frase en cursiva grande, cuenta sola | pausa   | `leaf`               |
| 3   | `plates` · La cinta      | Fijada 0.5 pantallas por lámina | **Cinta horizontal de láminas** de tamaños y giros distintos.        | `Pinned`            | Cinta a sangre                                       | pico    | `leaf`               |
| 4   | `last` · Trae tu luz     | 1 pantalla                      | Una **lámina a sangre** con la frase de cierre encima y los enlaces. | —                   | Imagen a sangre, texto abajo                         | pico    | —                    |

**Elemento persistente:** `hero` 70,30 · `intro` 84,22 (0.7) · `plates` 14,14 (0.7, oro) ·
`last` 50,24 (2.2, cálida).

**Momentos a pantalla completa (R3):** 1) la palabra gigante del álbum (escena 1); 2) la
lámina a sangre con texto encima (escena 4).

## Niveles

| Nivel    | Qué cambia                                                                                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cine`   | Todo: lienzo de luciérnagas, inclinación del teléfono, vaivén de las ramas, estela de la guía.                                                                             |
| `suave`  | Un tercio de luciérnagas y sin seguir al dedo (solo al toque), sin inclinación ni vaivén. Las escenas fijadas y las transiciones siguen.                                   |
| `minimo` | Nada se fija: cada escena en flujo normal y en su estado final (ramas abiertas, nombres escritos, faroles y guirnalda encendidos, cinta como carrusel nativo); sin lienzo. |

## Los carteles

Cada hoja trae dentro el nombre del capítulo que entra (decorativo, `aria-hidden`; el título
real sigue en el capítulo como encabezado). Invitación: «Para ti», «La espera», «El camino»,
«El claro». Página: el título de cada sección. Álbum: «Álbum», «Una por una», «El claro».
Con movimiento reducido quedan como rótulos entre capítulos, con un fundido de 200 ms.

## Chequeo de las reglas

- [x] **R1** Invitación: 4 escenas con scroll propio (1, 2, 4, 5). Página: 6 (1, 4, 5, 6, 8, 12).
- [x] **R2** Todos los cambios de capítulo llevan `leaf`; en la página se generan entre los capítulos que queden.
- [x] **R3** Dos momentos a pantalla completa por pieza.
- [x] **R4** La luciérnaga guía tiene estado en todos los capítulos.
- [x] **R5** Tres picos o más por pieza y pausas con aire.
- [x] **R6** Lista anti-IA revisada (abajo).

## Chequeo anti-IA, capítulo por capítulo

Ningún capítulo incumple. Cómo se evita cada punto:

| Punto                       | Cómo se evita                                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Pila mono → serif → párrafo | Solo aparece en la historia. Carta sin título; cuenta con una cifra y una línea; camino con nombre gigante; regalos con una frase sola. |
| Tres tarjetas iguales       | No quedan tarjetas: regalos y hospedaje son renglones con composición distinta; el formulario va sobre el resplandor.                   |
| Icono en tarjeta            | Los faroles pasan a ser parte del sendero a sangre; las láminas son grandes.                                                            |
| Todo a la izquierda         | Centrado, izquierda, derecha, dos columnas desiguales, cinta a sangre, giros de 2–4°.                                                   |
| Cuenta en cajitas           | Piel propia de luciérnagas con `scramble`.                                                                                              |
| Medios vacíos               | Historia, galería y álbum usan las seis láminas botánicas de la colección (SVG propio), grandes.                                        |
| Movimiento genérico         | Tres curvas propias; lo que entra lo hace con máscara de hoja, trazo de luz o encendido.                                                |
| Superficie plana            | Grano en cada capítulo, follaje en los bordes y resplandor.                                                                             |
| Sin solape                  | Cada `leaf` se monta una pantalla sobre el capítulo anterior.                                                                           |
| Texto de relleno            | Datos de muestra reescritos con frases cortas y líneas solas.                                                                           |

## Rendimiento

- El LCP son los nombres (texto en el HTML, sin estado oculto). La portada se siente viva
  desde el primer pintado sin esperar a nadie: las ramas se mecen (CSS, nivel `cine`), la
  luciérnaga guía flota y hay nueve luciérnagas quietas en CSS. El lienzo con las que vuelan
  y huyen del dedo llega con el primer gesto o a los 9 s (antes, toda la pieza esperaba 10 s).
- Nada anima dentro de un SVG ni pide cuadros fuera de pantalla: las entradas son
  transiciones CSS que suelta un solo `IntersectionObserver`.
- Las capas del follaje se mueven con `translate`/`scale` atados a `--p` de `Pinned` (sin
  JavaScript por cuadro). Solo `transform`, `opacity` y `clip-path`.
- Medios de muestra: láminas SVG de la colección (`art.tsx`), sin fotos.

## Qué grabar con el celular

1. La apertura completa y, sin soltar, bajar despacio: las ramas se abren y aparece la fecha.
2. La carta: bajar lento para ver a la luciérnaga escribir el nombre e iluminar el mensaje.
3. El camino: los dos faroles encendiéndose y la luz que crece; después la hoja que cierra.
4. Tocar la cuenta regresiva varias veces (las luciérnagas huyen) y confirmar asistencia.
