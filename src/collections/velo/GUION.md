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

Siete escenas con scroll propio (1, 2, 3, 4, 5, 6 y 8) y tres momentos a pantalla completa.

| #   | Escena / capítulo                             | Tramo de scroll                  | Qué se transforma con el scroll                                                                                                                                                             | Módulos                         | Composición                                                                          | Energía    | Transición de salida |
| --- | --------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------ | ---------- | -------------------- |
| 1   | Portada: **la foto crece a sangre** (`cover`) | 1.6 pantallas, fijada            | La foto de portada espera en una ventana ladeada, bajo su velo; con el primer gesto el velo se levanta y la ventana crece hasta ocupar toda la pantalla; queda una etiqueta con los nombres | `Pinned`, `MediaFrame`          | Nombres a la izquierda, ventana abajo a la derecha, solapada; luego imagen a sangre  | pico       | (la foto se encoge)  |
| 2   | **El video se encoge a miniatura** (`date`)   | primera pantalla de la escena 3  | La misma foto o video se encoge desde toda la pantalla hasta una miniatura en la esquina y ahí se queda mientras se lee la fecha y la cuenta regresiva                                      | `Pinned` (avance)               | Miniatura abajo a la derecha; el texto de la escena nunca ocupa esa esquina          | pico       | —                    |
| 3   | **La fecha gigante** y la cuenta (`date`)     | 2.4 pantallas, fijada            | Las tres cifras de la fecha entran cada una por un lado y se arman; después se recogen arriba y sube la cuenta regresiva en hojas de papel                                                  | `Pinned`, `Countdown` (`pages`) | Cifras a sangre a la izquierda; cuenta centrada a la izquierda, días gigantes        | pico       | `brush` → lino       |
| 4   | Dónde y cuándo (`venues`)                     | flujo con avance, una por sede   | Cada sede tiene su ventana en arco: se abre al acercarse (máscara) y el paisaje de adentro se desplaza en tres capas                                                                        | avance propio                   | Dos planchas desiguales: la primera con el arco a la derecha, la segunda al revés    | pausa      | `brush` → tinta      |
| 5   | **Historia en cuadros** (`story`)             | 1.1 pantallas por cuadro, fijada | Los cuadros pasan de lado como en una galería; cada uno tiene tres capas que se mueven a distinta velocidad y el año, enorme y en línea fina, cruza por detrás en sentido contrario         | `Pinned`                        | Oscuro (pared de galería); cuadro ladeado al centro, año gigante detrás, texto abajo | pico       | `brush` → marfil     |
| 6   | El día, hora por hora (`schedule`)            | flujo con avance                 | Un hilo de seda baja por el itinerario con el scroll y cada hora se entinta cuando el hilo la alcanza                                                                                       | avance propio                   | Horas grandes a la izquierda del hilo, el momento principal en cursiva gigante       | pausa      | `brush` → pintura    |
| 7   | **Código de vestimenta** (`dressCode`)        | flujo                            | La frase gigante entra por máscara y gana peso                                                                                                                                              | `BigWord`                       | Centrado; el código a toda la pantalla; muestras de tela grandes y solapadas         | pico       | `brush` → marfil     |
| 8   | Dónde hospedarse (`lodging`)                  | flujo                            | —                                                                                                                                                                                           | —                               | A la derecha, nombres grandes, renglones con filete                                  | pausa      | `brush` → lino       |
| 9   | Regalos (`gifts`)                             | flujo                            | —                                                                                                                                                                                           | —                               | Centrado, la frase de entrada como cita sola                                         | pausa      | `brush` → marfil     |
| 10  | Para tomar en cuenta (`notes`)                | flujo                            | —                                                                                                                                                                                           | —                               | Columna angosta a la izquierda, preguntas que se abren                               | pausa      | `brush` → tinta      |
| 11  | **Cierre** (`closing`)                        | 1 pantalla, flujo con avance     | El monograma crece con el scroll y la firma se desliza; el velo se posa                                                                                                                     | avance propio                   | Oscuro, centrado, mensaje enorme                                                     | pico final | `brush` → marfil     |
| 12  | Enlaces (`more`)                              | flujo                            | —                                                                                                                                                                                           | —                               | Centrado, un botón                                                                   | pausa      | —                    |

Las secciones opcionales pueden faltar o cambiar de orden: cada una trae su transición de
entrada, así que nunca queda un cambio de capítulo sin brochazo. Si el anfitrión mueve la
cuenta regresiva lejos de la portada, se pinta como capítulo propio (oscuro) en su sitio.

**Elemento persistente, estado por capítulo:**

| Capítulo    | Posición (x, y en %) | Escala | Giro | Opacidad | Qué cuenta                                 |
| ----------- | -------------------- | ------ | ---- | -------- | ------------------------------------------ |
| `cover`     | 12, 46               | 1      | 86°  | 0.9      | Cuelga a la izquierda, junto a los nombres |
| `date`      | 50, 90               | 1.2    | −5°  | 0.75     | Se tiende abajo, bajo las cifras           |
| `countdown` | 50, 50               | 1.5    | −22° | 0.3      | (solo si la cuenta va aparte) En diagonal  |
| `venues`    | 88, 50               | 1      | 98°  | 0.85     | Cuelga a la derecha                        |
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

| #   | Escena / capítulo         | Tramo de scroll       | Qué se transforma con el scroll                                                                        | Módulos             | Composición                                                  | Energía | Transición de salida |
| --- | ------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ | ------------------- | ------------------------------------------------------------ | ------- | -------------------- |
| 1   | **El anillo** (`ring`)    | 1.4 pantallas, fijada | El anillo de fotos gira con el scroll y crece hasta salirse de la pantalla; debajo, la palabra gigante | `Pinned`, `BigWord` | Nombres arriba, anillo a sangre, "El álbum" enorme al pie    | pico    | `brush` → lino       |
| 2   | La ceremonia (`ceremony`) | flujo (tira de lado)  | El título llega pintado a toda la pantalla; la pared se recorre de lado                                | `BigWord`           | Título gigante a la izquierda; cuadros colgados              | pausa   | `brush` → tinta      |
| 3   | La fiesta (`party`)       | flujo (tira de lado)  | Igual, en oscuro                                                                                       | `BigWord`           | Título gigante a la derecha                                  | pico    | `brush` → pintura    |
| 4   | Retratos (`portraits`)    | flujo (tira de lado)  | Igual                                                                                                  | `BigWord`           | Título gigante centrado                                      | pausa   | `brush` → marfil     |
| 5   | **Última foto** (`last`)  | 1 pantalla, fijada    | Un cuadro crece desde su marco hasta ocupar toda la pantalla, con sus tres capas en parallax           | `Pinned`            | Imagen a sangre con el aviso de muestra y el botón de volver | pico    | —                    |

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

- [x] **R1** Invitación: 5 escenas con scroll propio (1, 2, 3, 4, 5). Página: 7 (1, 2, 3, 4, 5, 6, 11).
- [x] **R2** Todos los cambios de capítulo llevan el brochazo (`Cut`); cada sección trae el suyo.
- [x] **R3** Dos momentos a pantalla completa por pieza (tres en la página).
- [x] **R4** El velo aparece en todos los capítulos y cambia en cada uno (se retira solo cuando una imagen ocupa toda la pantalla).
- [x] **R5** Tres picos o más por pieza; las pausas son una frase, un renglón o una lista con aire.
- [x] **R6** Lista anti-IA revisada capítulo por capítulo (abajo).

## Chequeo anti-IA, capítulo por capítulo

Una marca (✗) es un incumplimiento. Ningún capítulo tiene dos.

| Capítulo            | Pila mono→serif→párrafo | Tres tarjetas iguales | Icono en tarjeta | Todo a la izquierda   | Cuenta en cajitas | Medios vacíos | Movimiento genérico | Superficie plana | Sin solape | Texto de relleno |
| ------------------- | ----------------------- | --------------------- | ---------------- | --------------------- | ----------------- | ------------- | ------------------- | ---------------- | ---------- | ---------------- |
| Inv · portada/fecha |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Inv · carta         |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Inv · el día        |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Inv · el lugar      |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Inv · confirmación  |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · portada       |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · fecha/cuenta  |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · sedes         |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · historia      |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · itinerario    |                         |                       |                  | ✗ (columna de horas)  |                   |               |                     |                  |            |                  |
| Pág · vestimenta    |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · hospedaje     |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · regalos       |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Pág · notas         |                         |                       |                  | ✗ (lista que se abre) |                   |               |                     |                  |            |                  |
| Pág · cierre        |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Álbum · anillo      |                         |                       |                  |                       |                   |               |                     |                  |            |                  |
| Álbum · paredes     |                         |                       |                  |                       |                   |               |                     |                  |            |                  |

Cómo se evita cada punto: los títulos de capítulo viven dentro del brochazo (número sobre
una pincelada + título, cada uno con su alineación), así ninguna sección abre con la pila
etiqueta → título → párrafo; las sedes son dos planchas desiguales con arco, no tarjetas;
la cuenta son hojas de calendario ladeadas con la cifra de días gigante; todos los medios
de la demo llevan arte propio grande (portada, arcos, cuadros de tres capas); las entradas
usan las tres curvas propias; el papel y la aguada dan textura; cada brochazo se monta
sobre la última pantalla del capítulo anterior.

## Rendimiento

- JavaScript inicial por pieza ≤ 200 KB; LCP ≤ 2.5 s. En la invitación el LCP es la llegada
  (texto). En la página es la frase de entrada, que está en el HTML desde el primer pintado:
  la foto de portada espera bajo su velo y no se pinta hasta el primer gesto de scroll, así
  una imagen que llega después nunca retrasa el primer pintado.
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
4. **Página, la historia:** los tres cuadros pasando de lado en oscuro, con el año gigante
   cruzando por detrás.
