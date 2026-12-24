# Guion de escenas · <Colección>

> Plantilla. Cópiala a `src/collections/<colección>/GUION.md` y llénala **antes de tocar
> código**. Se comprueba contra las reglas R1–R6 y la lista anti-IA de
> `docs/ETAPA-2-5-PULIDO.md`, y es lo que recibe el jurado junto con las tiras
> (`docs/JURADO.md`). Borra estas notas al terminar.

## La idea en una línea

<La metáfora de la colección y qué le pasa mientras el invitado baja. Ejemplo: "El sol baja
durante toda la pieza y con él cambia la temperatura de cada capítulo.">

## Vocabulario

| Pieza del vocabulario       | En esta colección                                                   |
| --------------------------- | ------------------------------------------------------------------- |
| Elemento persistente (R4)   | <el sol, el sello, la luciérnaga…>                                  |
| Transición entre capítulos  | `<preset de SceneTransition>` · `scrub` o `play` · colores          |
| Textura de fondo            | `<grain / paper / ink / noise>` · color · intensidad                |
| Curvas propias              | <dos o tres `CustomEase` con nombre y para qué se usa cada una>     |
| Piel de la cuenta regresiva | `<constellation / sand / petals / neon / pages / flip>`             |
| Tipografía gigante          | <familia, pesos `[desde, hasta]`, si es variable o va en dos capas> |

## Invitación personal

Mínimo **4 escenas con scroll propio** y **2 momentos a pantalla completa**.

| #   | Escena / capítulo | Tramo de scroll      | Qué se transforma con el scroll | Módulos   | Composición | Energía    | Transición de salida |
| --- | ----------------- | -------------------- | ------------------------------- | --------- | ----------- | ---------- | -------------------- |
| 1   | Apertura          | 1 pantalla           | <…>                             | `Intro`   | <centrado…> | pico       | `<preset>`           |
| 2   | <…>               | <2 pantallas fijada> | <la foto crece a sangre>        | `Pinned`  | <a sangre>  | pausa      | `<preset>`           |
| 3   | <…>               | <…>                  | <…>                             | <…>       | <…>         | pico       | `<preset>`           |
| 4   | <…>               | <…>                  | <…>                             | <…>       | <…>         | pausa      | `<preset>`           |
| 5   | RSVP              | <…>                  | <…>                             | `Confirm` | <…>         | pico final | —                    |

- **Columna "Tramo de scroll":** cuántas pantallas dura y si la escena va fijada.
- **"Qué se transforma":** algo continuo (una máscara que se abre, una cámara que avanza, un
  objeto que viaja). Un fundido al entrar **no** cuenta como scroll propio.
- **"Composición":** cada capítulo distinta (centrado, a la derecha, a sangre, dos columnas
  desiguales, rotado 2–6°…).

**Elemento persistente, estado por capítulo:**

| Capítulo (`data-chapter`) | Posición (x, y en %) | Escala | Giro | Color | Qué cuenta |
| ------------------------- | -------------------- | ------ | ---- | ----- | ---------- |
| <cover>                   | <50, 34>             | <1>    | <0>  | <…>   | <…>        |

**Momentos a pantalla completa (R3):**

1. <Escena n: la palabra o cifra, o la imagen a sangre con su texto.>
2. <Escena n: …>

**Curva de energía (R5):** <apertura (pico) → datos (pausa) → historia (pico) → logística
(pausa) → RSVP (pico final)>. Cómo se diseña cada pausa: <aire, una línea sola, silencio>.

## Página del evento

Mínimo **6 escenas con scroll propio** y **2 momentos a pantalla completa**.

(la misma tabla de escenas, la del elemento persistente, los dos momentos y la curva)

## Álbum

Mínimo **2 momentos a pantalla completa**.

(la misma tabla de escenas, la del elemento persistente, los dos momentos y la curva)

## Niveles

| Nivel    | Qué cambia                                                                                           |
| -------- | ---------------------------------------------------------------------------------------------------- |
| `cine`   | Todo.                                                                                                |
| `suave`  | <qué se aligera: menos partículas, sin profundidad…>. Las escenas fijadas y las transiciones siguen. |
| `minimo` | Nada se fija: cada escena en flujo normal y en su estado final; fundidos de 200 ms.                  |

## Chequeo de las reglas

- [ ] **R1** Invitación: ≥ 4 escenas con scroll propio (escenas: <n, n, n, n>). Página: ≥ 6 (<…>).
- [ ] **R2** Todos los cambios de capítulo llevan la transición de la colección (ninguno sin ella).
- [ ] **R3** Dos momentos a pantalla completa por pieza.
- [ ] **R4** El elemento persistente aparece en todos los capítulos y cambia en cada uno.
- [ ] **R5** La curva de energía tiene al menos tres picos y las pausas están diseñadas.
- [ ] **R6** Lista anti-IA revisada capítulo por capítulo (abajo).

## Chequeo anti-IA, capítulo por capítulo

Marca lo que **incumple** cada capítulo. Dos marcas en un mismo capítulo: se rehace.

| Capítulo | Pila mono→serif→párrafo (> 2 seguidas) | Tres tarjetas iguales | Icono en tarjeta | Todo a la izquierda, mismo ancho | Cuenta en cajitas | Medios vacíos | Movimiento genérico | Superficie plana | Sin solape con el siguiente | Texto de relleno |
| -------- | -------------------------------------- | --------------------- | ---------------- | -------------------------------- | ----------------- | ------------- | ------------------- | ---------------- | --------------------------- | ---------------- |
| <1>      |                                        |                       |                  |                                  |                   |               |                     |                  |                             |                  |

## Rendimiento

- JavaScript inicial por pieza ≤ 200 KB; LCP ≤ 2.5 s: <qué es el LCP y por qué no parte de invisible>.
- Solo `transform`, `opacity` y `clip-path`. Lo que no cabe se aligera en `suave` y se apaga en `minimo`.
- <Medios de muestra: de dónde salen (arte procedural o `public/muestras/<colección>/`).>

## Qué grabar con el celular

<Tres o cuatro momentos que Marcus debe grabar para enseñar la colección.>
