# Jurado del pulido cinematográfico

Rúbrica para calificar una colección pulida (tanda 7 de la etapa 2.5). El encargo completo
está en `docs/ETAPA-2-5-PULIDO.md`; aquí está solo lo que el jurado necesita.

## Quién califica

Un ayudante que **no construyó la colección**. No mira el código: mira lo que vería un
invitado. Recibe tres cosas:

1. Las **tiras de capturas** de cada pieza (invitación, página del evento y álbum), en celular
   y escritorio, más las de movimiento reducido.
2. El **guion** de la colección (`src/collections/<colección>/GUION.md`).
3. Esta rúbrica.

## Cómo se generan las tiras

Con la app corriendo (`npm run build:offline && npm run start -- --port 3100`):

```bash
npm run filmstrip -- <colección> invitation
npm run filmstrip -- <colección> site
npm run filmstrip -- <colección> album
npm run filmstrip -- <colección> invitation --motion=reduced
npm run filmstrip -- <colección> site --motion=reduced
```

Quedan en `docs/capturas/etapa-2-5/tanda-7/<colección>/`:
`<pieza>-movil.jpg`, `<pieza>-escritorio.jpg` y, con `--motion=reduced`,
`<pieza>-movil-reducido.jpg` y `<pieza>-escritorio-reducido.jpg`. Otras opciones:
`--base=<url>`, `--level=suave`, `--palette=<id>`, `--lang=es`, `--event=<variante>`,
`--out=<carpeta>`.

## Cómo leer una tira

- Una tira es **una sola imagen** con los cuadros en rejilla, numerados: 12 en celular
  (6 × 2, de 390 × 844) y 8 en escritorio (4 × 2, de 1280 × 800). Se leen de izquierda a
  derecha y de arriba abajo.
- El cuadro 1 es la pieza ya abierta (después de "Entrar sin sonido") con el scroll arriba;
  el último es el final de la página. Junto al número va el porcentaje de scroll.
- Los cuadros están repartidos por igual: entre dos cuadros hay el mismo tramo de scroll. Si
  dos cuadros seguidos muestran **la misma escena transformada** (una foto más grande, una
  máscara más abierta, un objeto en otro sitio), ahí hay scroll propio. Si muestran **el
  mismo tipo de bloque con otro texto**, ahí hay documento.
- Una transición entre capítulos casi nunca cae justo en un cuadro. Se reconoce porque un
  cuadro muestra dos capítulos a la vez separados por una forma (pincelada, ola, iris…) y no
  por una línea recta. Si en toda la tira no aparece ninguna, pide una tira del tramo o
  califica "Transiciones" con lo que se ve.
- El elemento persistente debe aparecer en casi todos los cuadros, en un sitio, tamaño o
  color distinto.
- La tira de movimiento reducido debe verse completa y cuidada: mismo contenido, sin huecos,
  sin textos encimados y sin pantallas vacías.
- Una tira no enseña fluidez. Para el criterio 8 se juzga lo que sí se ve: cortes, textos
  tapados, cosas que se salen de la pantalla, escenas que solo funcionan en escritorio. La
  fluidez real la confirma Marcus en su celular.

## Las seis reglas (para tenerlas a mano)

- **R1** Cada sección es una escena: mínimo 4 con scroll propio en la invitación y 6 en la
  página del evento.
- **R2** Entre dos capítulos siempre hay una transición de la colección.
- **R3** Dos momentos a pantalla completa por pieza (una palabra o cifra gigante, o una
  imagen a sangre con texto encima).
- **R4** Un elemento persistente que viaja por toda la pieza.
- **R5** Ritmo con picos y pausas declarados.
- **R6** La lista anti-IA se revisa capítulo por capítulo.

## Lista anti-IA

Cada punto incumplido en un capítulo cuenta. **Dos en el mismo capítulo: reprobado.**

1. La pila etiqueta mono → título serif → párrafo, más de dos veces seguidas.
2. Tres tarjetas iguales en fila o en columna.
3. Un icono dentro de una tarjeta como ilustración.
4. Todo alineado a la izquierda y del mismo ancho.
5. Cuenta regresiva en cajitas.
6. Espacios de medios vacíos en la demo.
7. Movimiento genérico (todo entra igual, con el mismo fundido hacia arriba).
8. Superficies planas, sin textura.
9. Secciones que terminan antes de que empiece la siguiente (sin solape).
10. Textos de relleno simétricos, sin voz.

## Criterios (0 a 10 cada uno)

| #   | Criterio                                | La pregunta                                                                                          |
| --- | --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Apertura                                | ¿Da el "wow" en los primeros 3 segundos y ya cuenta de qué va la pieza?                              |
| 2   | Scroll                                  | ¿Hay al menos 4 (invitación) o 6 (página) escenas donde el scroll transforma algo de forma continua? |
| 3   | Transiciones                            | ¿Cada cambio de capítulo tiene la transición de la colección y se nota?                              |
| 4   | Ritmo                                   | ¿Hay picos y pausas diseñados? ¿Hay un segundo y un tercer clímax?                                   |
| 5   | Composición                             | ¿Cada capítulo tiene una composición distinta? ¿Hay dos momentos a pantalla completa?                |
| 6   | Anti-IA                                 | ¿Cuántos puntos de la lista incumple?                                                                |
| 7   | Vocabulario propio                      | ¿Todo lo que se mueve pertenece a la metáfora de la colección? ¿Se distingue de las otras once?      |
| 8   | Móvil                                   | ¿Nada se tapa, nada se corta, nada exige escritorio? ¿Se ve hecho para el celular?                   |
| 9   | Texto y datos                           | ¿Los datos de muestra tienen voz? ¿Inglés y español cuidan igual la tipografía?                      |
| 10  | Accesibilidad y reducción de movimiento | ¿La versión sin movimiento sigue siendo bella y completa?                                            |

### Escala

| Nota | Qué significa                                                                           |
| ---- | --------------------------------------------------------------------------------------- |
| 10   | Podría estar en la galería de los Webby. No cambiaría nada.                             |
| 9    | Excelente; un detalle menor que no afecta la impresión.                                 |
| 8    | Cumple con oficio. **Es el mínimo para pasar.**                                         |
| 6–7  | Cumple a medias: la idea está, la ejecución todavía se ve genérica en uno o dos tramos. |
| 4–5  | Incumple en varios tramos; se lee como documento con adornos.                           |
| 0–3  | No se cumple.                                                                           |

Topes que no se discuten:

- Criterio 2: menos escenas de scroll propio que el mínimo → máximo 6.
- Criterio 3: un cambio de capítulo sin transición → máximo 7; dos o más → máximo 5.
- Criterio 5: menos de dos momentos a pantalla completa → máximo 6.
- Criterio 6: dos puntos de la lista en un mismo capítulo → máximo 5.
- Criterio 10: contenido que falta o se encima con movimiento reducido → máximo 5.

## Regla para pasar

**Pasa con 8 o más en los diez criterios**, en cada pieza. No hay promedio: un 7 reprueba.

Si algo queda por debajo de 8, el jurado devuelve **correcciones concretas por escena**
(qué cuadro, qué se ve, qué debería verse). Quien construyó corrige, vuelve a generar las
tiras y el jurado califica otra vez.

**Máximo tres rondas.** Si después de la tercera no pasa, se anota en `docs/DECISIONES.md`
qué falta y por qué, y se sigue.

## El acta

Se guarda en `docs/capturas/etapa-2-5/tanda-7/<colección>/JURADO.md`. Una sección por ronda;
las rondas anteriores no se borran.

```markdown
# Jurado · <Colección>

## Ronda 1 · <fecha>

Tiras: invitation-movil.jpg, invitation-escritorio.jpg, site-movil.jpg, …
Veredicto: **No pasa** (invitación: Scroll 6, Anti-IA 7)

### Invitación

| Criterio             | Nota | Por qué (cuadros)                                      |
| -------------------- | ---- | ------------------------------------------------------ |
| 1 Apertura           | 9    | El velo ya cuenta la boda en el cuadro 1               |
| 2 Scroll             | 6    | Solo 3 escenas con scroll propio (cuadros 2–3, 5–6, 9) |
| 3 Transiciones       | 8    | Pincelada en los cuatro cambios (se ve en 4 y 8)       |
| 4 Ritmo              | 8    | …                                                      |
| 5 Composición        | 8    | …                                                      |
| 6 Anti-IA            | 7    | Capítulo "Detalles": tres tarjetas iguales (cuadro 7)  |
| 7 Vocabulario propio | 9    | …                                                      |
| 8 Móvil              | 8    | …                                                      |
| 9 Texto y datos      | 8    | …                                                      |
| 10 Accesibilidad     | 8    | …                                                      |

Correcciones por escena:

- **Escena 4 · Detalles (cuadro 7):** las tres tarjetas iguales → una cinta horizontal
  (`Track`) con tamaños distintos.
- **Escena 6 · Lugar (cuadros 9–10):** la foto solo aparece → que crezca a sangre con el
  scroll (`Pinned`).

### Página del evento

(la misma tabla y sus correcciones)

### Álbum

(la misma tabla y sus correcciones)

## Ronda 2 · <fecha>

…
```
