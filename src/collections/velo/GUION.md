# Guion de escenas · Velo

## La idea en una línea

Una franja de seda acompaña toda la pieza: se levanta para descubrir los nombres, cruza
cada capítulo en otra postura y cada capítulo nuevo llega pintado a brochazos sobre el
anterior. Papel, seda y pintura; nada más.

## Vocabulario

| Pieza del vocabulario       | En esta colección                                                                                                                                                                                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Elemento persistente (R4)   | **El velo**: una franja de seda con pliegues (`VeilRibbon`, SVG propio) que viaja, gira y cambia de tamaño en cada capítulo                                                                                                                                                                      |
| Transición entre capítulos  | `brush` · `scrub` · variación propia (`Cut`): cinco brochazos curvos que van y vienen y suben desde el pie de la pantalla, con punta de cerdas desiguales (`clip-path: path()`), una aguada clara que se adelanta y, ya pintado dentro, el título del capítulo con su cifra enorme en línea fina |
| Textura de fondo            | `grain` en tinta al 9 %: una sola capa fija a la pantalla, por encima de todo (como grano de película), igual en cada capítulo y en cada brochazo                                                                                                                                                |
| Curvas propias              | `seda` (0.22, 0.82, 0.14, 1): todo lo que flota o se posa · `caída` (0.6, 0, 0.12, 1): tela que cae o se levanta con peso · `brocha` (0.76, 0.02, 0.32, 1): ataque rápido y final seco, para lo que se pinta                                                                                     |
| Piel de la cuenta regresiva | `pages`: hojas de papel de un calendario de taco, ladeadas; los días son la cifra gigante                                                                                                                                                                                                        |
| Tipografía gigante          | La de títulos del par elegido (Bodoni Moda por defecto), peso `[400, 700]` con eje variable; fecha en tres renglones de cifras a todo el ancho                                                                                                                                                   |

Colores de capítulo (los cuatro salen de la paleta): **marfil** (`base`), **lino** (`soft`),
**tinta** (`ink`, el capítulo oscuro) y **pintura** (el acento rebajado con marfil).

## Invitación personal

Cinco escenas con scroll propio (1, 2, 3, 4 y 5) y dos momentos a pantalla completa.

| #   | Escena / capítulo                        | Tramo de scroll                | Qué se transforma con el scroll                                                                                                                                            | Módulos                                | Composición                                                                                        | Energía    | Transición de salida |
| --- | ---------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------- | -------------------- |
| 0   | Apertura (antes del scroll)              | —                              | El velo de dos capas se levanta y los nombres ganan peso letra por letra (se conserva)                                                                                     | `Intro`                                | Centrado                                                                                           | pico       | —                    |
| 1   | Portada → **la fecha gigante** (`cover`) | 1.5 pantallas, fijada          | Los nombres se separan como dos telas (uno sube a la izquierda, otro baja a la derecha) y por el hueco crece la fecha, renglón por renglón, hasta ocupar toda la pantalla  | `Pinned`                               | Centrado que se abre; al final, tres cifras a sangre alineadas a la izquierda                      | pico       | `brush` → lino       |
| 2   | La carta (`letter`)                      | 1.6 pantallas, fijada          | El mensaje se entinta palabra por palabra con el avance; al final aparece sola la línea de los lugares, girada, sobre un brochazo que se pinta                             | `Pinned`                               | Saludo en cursiva arriba a la izquierda, mensaje ancho, la línea final girada −3° a la derecha     | pausa      | —                    |
| 2b  | Las familias (mismo capítulo)            | flujo                          | —                                                                                                                                                                          | —                                      | Alineado a la derecha, un nombre por renglón                                                       | pausa      | `brush` → tinta      |
| 3   | El día (`day`)                           | 1 pantalla, flujo con avance   | La fecha larga cruza la pantalla de lado a lado con el scroll (un renglón que no cabe y se desliza); las hojas del calendario cambian solas                                | `Countdown` (`pages`), avance propio   | Oscuro; cifra de días gigante y ladeada, el renglón de la fecha saliéndose por los dos márgenes    | pico       | `brush` → pintura    |
| 4   | **El lugar a sangre** (`place`)          | 1.2 pantallas por sede, fijada | Una ventana en arco se abre hasta ocupar toda la pantalla; dentro, el paisaje se mueve en tres capas y el sol baja; al pasar a la recepción cambian el edificio y el texto | `Pinned` con marcas                    | Imagen a sangre; la hora gigante y el nombre del lugar sobre la colina clara, abajo a la izquierda | pico       | `brush` → marfil     |
| 5   | Confirmación (`rsvp`)                    | flujo con avance               | El formulario llega bajo una seda que se levanta con el scroll (dobladillo curvo); al enviar, el brochazo de siempre cubre la tarjeta y deja el agradecimiento             | avance propio, `Curtain` (se conserva) | Título enorme centrado, tarjeta de papel girada 1°                                                 | pico final | `brush` → tinta      |
| 6   | Lo demás (`more`)                        | flujo                          | —                                                                                                                                                                          | —                                      | Oscuro, centrado, una frase y un botón; monograma y "Levantar el velo otra vez"                    | pausa      | —                    |

**Elemento persistente, estado por capítulo:**

| Capítulo (`data-chapter`) | Posición (x, y en %) | Escala | Giro | Opacidad | Qué cuenta                                     |
| ------------------------- | -------------------- | ------ | ---- | -------- | ---------------------------------------------- |
| `cover`                   | 88, 42               | 1      | 82°  | 0.9      | Cuelga a la derecha, recién levantado          |
| `letter`                  | 50, 9                | 1.1    | −4°  | 0.85     | Cruza por arriba, como un dosel sobre la carta |
| `day`                     | 50, 56               | 1.5    | −24° | 0.3      | Atraviesa en diagonal detrás de la cifra       |
| `place`                   | 6, 50                | 0.9    | 96°  | 0        | Se retira: la imagen ocupa todo                |
| `rsvp`                    | 14, 30               | 1.2    | 74°  | 0.8      | Baja por la izquierda hacia la tarjeta         |
| `more`                    | 50, 14               | 1.3    | 6°   | 0.4      | Se tiende arriba, horizontal                   |

**Momentos a pantalla completa (R3):**

1. Escena 1: la fecha en tres renglones de cifras gigantes (`05 / 22 / 27`), a todo el ancho.
2. Escena 4: el lugar como imagen a sangre, con la hora gigante y el nombre encima.

**Curva de energía (R5):** apertura y fecha gigante (pico) → carta y familias (pausa: una
frase que se entinta despacio, luego nombres solos a la derecha con mucho aire) → el día en
oscuro con la cifra de días (pico) → el lugar a sangre (pico sostenido, el más largo) →
confirmación (pico final: la seda se levanta otra vez) → lo demás (pausa, una frase).

## Página del evento

Diez escenas con scroll propio (1, 2, 3, 4, 5, 6, 8, 9 y 11, más la portada que se encoge) y tres momentos a pantalla completa.

| #   | Escena / capítulo                             | Tramo de scroll                     | Qué se transforma con el scroll                                                                                                                                                                                                                                                                                         | Módulos                         | Composición                                                                                                                                                            | Energía          | Transición de salida |
| --- | --------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | -------------------- |
| 1   | Portada: **la foto crece a sangre** (`cover`) | 1.6 pantallas, fijada               | La foto de portada espera en una ventana ladeada con marco de papel y sombra, bajo un velo a medio levantar (asoma el pie de la foto y el resto se adivina a través de la seda); con el primer gesto el velo termina de levantarse y la ventana crece hasta ocupar toda la pantalla; queda una etiqueta con los nombres | `Pinned`, `MediaFrame`          | Nombres a la izquierda, ventana enmarcada abajo a la derecha, solapada; luego imagen a sangre                                                                          | pico             | (la foto se encoge)  |
| 2   | **El video se encoge a miniatura** (`date`)   | primera pantalla de la escena 3     | La misma foto o video se encoge desde toda la pantalla hasta una miniatura en la esquina y ahí se queda mientras se lee la fecha y la cuenta regresiva                                                                                                                                                                  | `Pinned` (avance)               | Miniatura abajo a la derecha; el texto de la escena nunca ocupa esa esquina                                                                                            | pico             | —                    |
| 3   | **La fecha gigante** y la cuenta (`date`)     | 2.4 pantallas, fijada               | Las tres cifras de la fecha entran cada una por un lado y se arman; después se recogen arriba y sube la cuenta regresiva en hojas de papel                                                                                                                                                                              | `Pinned`, `Countdown` (`pages`) | Cifras a sangre a la izquierda; cuenta centrada a la izquierda, días gigantes                                                                                          | pico             | `brush` → lino       |
| 4   | Dónde y cuándo (`venues`)                     | flujo con avance, una por sede      | Cada sede tiene un arco grande (dos tercios del ancho) que se sale por un margen: empieza como ventana pequeña y se abre hacia arriba y a los lados con el scroll, mientras el paisaje de adentro se aleja y se mueve en tres capas                                                                                     | avance propio                   | El arco a sangre por la derecha y la hora gigante pisándole el pie; la segunda sede al revés (arco por la izquierda, texto a la derecha)                               | pausa            | `brush` → tinta      |
| 5   | **Historia en cuadros** (`story`)             | 1.1 pantallas por cuadro, fijada    | Los cuadros pasan de lado como en una galería; cada uno tiene tres capas que se mueven a distinta velocidad y el año, enorme y en línea fina, cruza por detrás en sentido contrario; el último cuadro no espera quieto: crece y se endereza hasta que lo cubre el brochazo                                              | `Pinned`                        | Oscuro (pared de galería); cuadro ladeado al centro, año gigante detrás, texto abajo                                                                                   | pico             | `brush` → marfil     |
| 6   | El día, hora por hora (`schedule`)            | flujo con avance                    | El título llega arriba y el itinerario entra con él (sin pantalla de espera); un hilo de seda baja con el scroll y cada hora se entinta cuando el hilo la alcanza                                                                                                                                                       | avance propio                   | Título arriba a la izquierda, media cifra enorme saliéndose por la derecha, detrás; horas grandes a la izquierda del hilo                                              | pausa            | `brush` → pintura    |
| 7   | **Código de vestimenta** (`dressCode`)        | flujo                               | La frase gigante entra por máscara y gana peso                                                                                                                                                                                                                                                                          | `BigWord`                       | Centrado; el código a toda la pantalla; muestras de tela grandes y solapadas                                                                                           | pico             | `brush` → marfil     |
| 8   | Dónde hospedarse (`lodging`)                  | flujo con avance, uno por hospedaje | Cada nombre, gigante, entra de lado con el scroll (uno por la derecha, el siguiente por la izquierda) y luego aparecen sus datos                                                                                                                                                                                        | avance propio                   | Título a la derecha con la cifra saliéndose por la izquierda; nombres enormes a la derecha, el segundo en cursiva y color de firma                                     | pausa            | `brush` → lino       |
| 9   | **Regalos** (`gifts`)                         | 2.5 pantallas, fijada               | La cita ocupa la pantalla y se entinta palabra por palabra mientras el título y la cifra se van; luego sube y se achica, y las ideas entran como dos papeles ladeados, uno por cada lado, que se montan                                                                                                                 | `Pinned`                        | Cifra enorme centrada detrás; cita grande a la izquierda; dos papeles distintos (uno blanco y ancho, otro del color de la pintura, más angosto y en cursiva) solapados | pausa con scroll | `brush` → marfil     |
| 10  | Para tomar en cuenta (`notes`)                | flujo                               | El título llega arriba y las preguntas entran con él                                                                                                                                                                                                                                                                    | —                               | Preguntas grandes en la tipografía de títulos (una recta, otra en cursiva), la cifra enorme al pie, cortada por abajo y por la izquierda                               | pausa            | `brush` → tinta      |
| 11  | **Cierre** (`closing`)                        | 1 pantalla, flujo con avance        | El monograma, grande, crece de verdad con el scroll (de un tercio a más del doble) y gira un poco; la firma se desliza; el velo se posa                                                                                                                                                                                 | avance propio                   | Oscuro, centrado, mensaje a todo el ancho                                                                                                                              | pico final       | `brush` → marfil     |
| 12  | Enlaces (`more`)                              | flujo                               | —                                                                                                                                                                                                                                                                                                                       | —                               | Centrado, un botón                                                                                                                                                     | pausa            | —                    |

Las secciones opcionales pueden faltar o cambiar de orden: cada una trae su transición de
entrada, así que nunca queda un cambio de capítulo sin brochazo. Si el anfitrión mueve la
cuenta regresiva lejos de la portada, se pinta como capítulo propio (oscuro) en su sitio.

**Elemento persistente, estado por capítulo:**

| Capítulo    | Posición (x, y en %) | Escala | Giro | Opacidad | Qué cuenta                                 |
| ----------- | -------------------- | ------ | ---- | -------- | ------------------------------------------ |
| `cover`     | 12, 46               | 1      | 86°  | 0.9      | Cuelga a la izquierda, junto a los nombres |
| `date`      | 50, 90               | 1.2    | −5°  | 0.75     | Se tiende abajo, bajo las cifras           |
| `countdown` | 50, 50               | 1.5    | −22° | 0.3      | (solo si la cuenta va aparte) En diagonal  |
| `venues`    | 50, 50               | 1.5    | −58° | 0.45     | Cruza en diagonal, detrás de los arcos     |
| `story`     | 50, 10               | 1.3    | 3°   | 0.35     | Dosel sobre la galería                     |
| `schedule`  | 98, 55               | 0.9    | 80°  | 0.8      | Paralelo al hilo                           |
| `dressCode` | 50, 52               | 1.7    | −14° | 0.55     | Tela extendida detrás de la frase          |
| `lodging`   | 10, 50               | 1      | 94°  | 0.8      | A la izquierda (el texto va a la derecha)  |
| `gifts`     | 50, 12               | 1.1    | −3°  | 0.8      | Arriba, como moño                          |
| `notes`     | 90, 50               | 0.9    | 84°  | 0.7      | A la derecha (el texto va a la izquierda)  |
| `closing`   | 50, 78               | 1.6    | 8°   | 0.4      | Se posa                                    |
| `more`      | 50, 92               | 1.1    | −2°  | 0.7      | Dobladillo al pie                          |

**Momentos a pantalla completa (R3):**

1. Escena 1: la portada a sangre con la etiqueta de los nombres encima.
2. Escena 3: la fecha en tres cifras gigantes.
3. Escena 7: el código de vestimenta como frase gigante (y, en oscuro, el cierre).

**Curva de energía (R5):** portada que crece, miniatura y fecha gigante (pico largo) →
dónde y cuándo (pausa con arcos que se abren) → historia en cuadros, en oscuro (pico) →
itinerario (pausa: un hilo y horas) → vestimenta (pico tipográfico) → hospedaje, regalos y
notas (tres pausas con composición distinta y mucho aire) → cierre en oscuro (pico final).

## Álbum

| #   | Escena / capítulo         | Tramo de scroll                 | Qué se transforma con el scroll                                                                                                                                                                                                                     | Módulos                  | Composición                                                                                      | Energía | Transición de salida |
| --- | ------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------ | ------- | -------------------- |
| 1   | **El anillo** (`ring`)    | 1.4 pantallas, fijada           | El anillo de fotos gira con el scroll y crece hasta salirse de la pantalla; debajo, la palabra gigante                                                                                                                                              | `Pinned`, `BigWord`      | Nombres arriba, anillo a sangre, "El álbum" enorme al pie                                        | pico    | `brush` → lino       |
| 2   | La ceremonia (`ceremony`) | flujo con avance (tira de lado) | El título llega pintado y la pared sube hasta quedar bajo él; la tira se desliza de lado mientras cruza la pantalla (así se entiende que se recorre de lado)                                                                                        | `BigWord`, avance propio | Título gigante a la izquierda; cuadros colgados                                                  | pausa   | `brush` → tinta      |
| 3   | La fiesta (`party`)       | flujo (tira de lado)            | Igual, en oscuro                                                                                                                                                                                                                                    | `BigWord`                | Título gigante a la derecha                                                                      | pico    | `brush` → pintura    |
| 4   | Retratos (`portraits`)    | flujo (tira de lado)            | Igual                                                                                                                                                                                                                                               | `BigWord`                | Título gigante centrado                                                                          | pausa   | `brush` → marfil     |
| 5   | **Última foto** (`last`)  | 1.6 pantallas, fijada           | El brochazo trae pintado el cuadro en su marco, al centro; la escena lo toma en el mismo sitio (sin tramo en blanco) y la foto crece desde su marco hasta ocupar toda la pantalla; al final llega, encima, un papel ladeado con el texto y el botón | `Pinned`                 | Imagen a sangre encuadrada para que el árbol entre completo; papel con el aviso y el botón abajo | pico    | —                    |

**Elemento persistente:** `ring` (88, 50, giro 84°), `ceremony` (50, 8, −3°), `party`
(10, 50, 96°, opacidad 0.4), `portraits` (50, 90, 4°), `last` (50, 50, escala 1.8, −18°,
opacidad 0.35).

**Momentos a pantalla completa (R3):**

1. Escena 1: el anillo a sangre con "El álbum" gigante.
2. Los títulos de cada pared, gigantes, dentro del brochazo que abre el capítulo; y la
   última foto a sangre (escena 5).

**Curva de energía:** anillo (pico) → ceremonia (pausa clara) → fiesta en oscuro (pico) →
retratos (pausa) → última foto a sangre (pico final).

## Niveles

| Nivel    | Qué cambia                                                                                                                                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cine`   | Todo.                                                                                                                                                                                                              |
| `suave`  | Las escenas fijadas y los brochazos siguen. Sin parallax de capas dentro de los cuadros ni de los arcos, sin deriva del anillo, entradas más cortas.                                                               |
| `minimo` | Nada se fija: cada escena en flujo normal y en su estado final (la fecha armada, la carta entintada, el arco abierto, los cuadros en columna); la portada es una figura normal; brochazos como fundidos de 200 ms. |

## Chequeo de las reglas

- [x] **R1** Invitación: 5 escenas con scroll propio (1, 2, 3, 4, 5). Página: 10 (1, 2, 3, 4, 5, 6, 8, 9, 11 y la miniatura).
- [x] **R2** Todos los cambios de capítulo llevan el brochazo (`Cut`); cada sección trae el suyo.
- [x] **R3** Dos momentos a pantalla completa por pieza (tres en la página).
- [x] **R4** El velo aparece en todos los capítulos y cambia en cada uno (se retira solo cuando una imagen ocupa toda la pantalla).
- [x] **R5** Tres picos o más por pieza; las pausas son una frase, un renglón o una lista con aire.
- [x] **R6** Lista anti-IA revisada capítulo por capítulo (abajo).

## Chequeo anti-IA, capítulo por capítulo

Una marca (✗) es un incumplimiento. Ningún capítulo tiene dos.

| Capítulo            | Pila mono→serif→párrafo | Tres tarjetas iguales | Icono en tarjeta | Todo a la izquierda  | Cuenta en cajitas | Medios vacíos | Movimiento genérico | Superficie plana | Sin solape | Texto de relleno |
| ------------------- | ----------------------- | --------------------- | ---------------- | -------------------- | ----------------- | ------------- | ------------------- | ---------------- | ---------- | ---------------- |
| Inv · portada/fecha |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Inv · carta         |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Inv · el día        |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Inv · el lugar      |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Inv · confirmación  |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · portada       |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · fecha/cuenta  |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · sedes         |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · historia      |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · itinerario    |                         |                       |                  | ✗ (columna de horas) |                   |               |                     |                  |            |                  |
| Pág · vestimenta    |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · hospedaje     |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · regalos       |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · notas         |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Pág · cierre        |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Álbum · anillo      |                         |                       |                  |                      |                   |               |                     |                  |            |                  |
| Álbum · paredes     |                         |                       |                  |                      |                   |               |                     |                  |            |                  |

Cómo se evita cada punto: los títulos de capítulo viven dentro del brochazo (número sobre
una pincelada + título, cada uno con su alineación), así ninguna sección abre con la pila
etiqueta → título → párrafo; las sedes son dos planchas desiguales con arco, no tarjetas;
la cuenta son hojas de calendario ladeadas con la cifra de días gigante; todos los medios
de la demo llevan arte propio grande (portada, arcos, cuadros de tres capas); las entradas
usan las tres curvas propias; el papel y la aguada dan textura; cada brochazo se monta
sobre la última pantalla del capítulo anterior.

## Aperturas de capítulo (ronda 2)

No todos los capítulos abren igual. `Cut` tiene variantes (`look`):

| Capítulo de la página               | Apertura                                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------------- |
| Sedes, historia, vestimenta, cierre | Cifra enorme en línea fina sobre el título, al centro de la pantalla                     |
| Itinerario (`top`)                  | Título arriba y el contenido entra con él; media cifra saliéndose por la derecha, detrás |
| Hospedaje (`side`)                  | Título a la derecha; la cifra saliéndose por la izquierda                                |
| Regalos (`behind`)                  | Título arriba; la cifra centrada detrás, y la cita se entinta encima mientras se va      |
| Notas (`low`)                       | Título arriba con las preguntas; la cifra al pie, cortada por abajo y por la izquierda   |

En la invitación, "El día" abre con el título gigante (`giant`) y la fecha sube hasta él; la
tarjeta de confirmación también sube hasta su título. En el álbum las paredes suben hasta
el suyo. Lo que sube aparece cuando el brochazo ya pasó por ahí (`--vl-cut`).

## Ronda de correcciones (jurado, ronda 1)

Todo lo del acta se corrigió (ver arriba). Además: la portada de muestra se pinta con la
paleta del evento (es arte de la colección, ya no una imagen de color fijo); el saludo en
inglés quita el artículo ("Dear Harlows,"); horas, minutos y segundos van en un renglón en
cursiva, sin cajitas; la tarjeta de confirmación conserva su alto al enviar.

No se hizo: el velo "señalando a la derecha" en las paredes del álbum. Se eligió la otra
opción del acta (la tira que se desliza de lado con el scroll), que no depende de leer un gesto.

## Rendimiento

- JavaScript inicial por pieza ≤ 200 KB; LCP ≤ 2.5 s. En la invitación el LCP es la llegada
  (texto). En la página es la frase de entrada, que está en el HTML desde el primer pintado:
  la foto de portada espera en su ventana (entrevista bajo el velo) y es más chica que el
  texto. Con una foto real del anfitrión, la ventana se pinta cuando llega la foto.
- Solo `transform`, `opacity` y `clip-path`. Las escenas fijadas se mueven con una variable
  (`--p`) que escribe `Pinned`; los avances propios usan el reloj único (`onVisibleTick`) y
  solo mientras se ven. El parallax de capas se apaga en `suave`; todo se apaga en `minimo`.
- Medios de muestra: arte procedural de la colección en SVG (portada, lugares, cuadros).

## Qué grabar con el celular

1. **Invitación, de la entrada a la fecha:** tocar "Entrar", ver el velo levantarse y bajar
   despacio hasta que los nombres se abren y la fecha llena la pantalla.
2. **Invitación, el lugar:** el brochazo que pinta el capítulo, la ventana en arco que se
   abre hasta ocupar todo y el cambio de la capilla a la recepción.
3. **Página, la portada:** el velo que se levanta de la ventana al primer gesto, la foto
   que crece a sangre, se encoge a la esquina y acompaña
   mientras se arma la fecha y cae la cuenta regresiva.
4. **Página, sedes y regalos:** los dos arcos que se abren saliéndose del margen, y la cita
   de los regalos entintándose hasta que caen los dos papeles.
5. **Álbum, el final:** el brochazo que trae el cuadro y la foto que crece hasta llenar la
   pantalla.
6. **Página, la historia:** los tres cuadros pasando de lado en oscuro, con el año gigante
   cruzando por detrás.
