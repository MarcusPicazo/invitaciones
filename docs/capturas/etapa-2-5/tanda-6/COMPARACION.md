# Tanda 6 — el sitio antes y después

`antes/` son las cuatro páginas tal como estaban al empezar la tanda (página completa, en
celular de 390 px y escritorio de 1280 px). `despues/` es el sitio nuevo, capítulo por
capítulo: las capturas `a-` son los cimientos y el hero, las `b-` los capítulos de la
portada y las `c-` el catálogo, la página de colección y precios.

## Portada

| Capítulo               | Antes (`antes/portada-*.jpg`)             | Después                                     | Qué se mueve                                                                                        |
| ---------------------- | ----------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Obertura               | No existía                                | `a-obertura-*`                              | El nombre se escribe en línea y ofrece entrar con o sin sonido; se salta con un toque               |
| Hero                   | Titular fijo y dos teléfonos con una foto | `a-hero-*`                                  | Titular gigante que engorda palabra por palabra; el teléfono rota entre colecciones y tiñe el fondo |
| El reel                | Cuadrícula de tarjetas                    | `b-*-reel*`                                 | Banda horizontal con las 12 colecciones; la del centro se reproduce y re-tiñe la página             |
| Escribe una vez        | Tres pasos de texto                       | `b-*-como-1-escribe`                        | El formulario se teclea solo con el scroll y la invitación lo recibe                                |
| Hazla tuya             | —                                         | `b-*-como-2-elige*`                         | El scroll pulsa paletas y tipografías y la pieza real cambia en el teléfono                         |
| Un enlace por invitado | —                                         | `b-*-como-3-envia*`                         | Los invitados de muestra caen en cascada, cada uno con su invitación                                |
| Tres piezas            | Tres columnas de texto                    | `b-*-piezas*`                               | Una tarjeta se despliega como libro: invitación, página y álbum                                     |
| Nuestras fiestas       | Lista de texto                            | `b-*-pincel`, `b-*-fiestas`, `b-*-bilingue` | Pincelada que pasa de tinta a papel; ilustraciones que se dibujan; teléfono que cambia de idioma    |
| Precio                 | Tarjeta de precio                         | `b-*-precio`                                | El numeral llega girando hasta el precio; conmutador USD/MXN                                        |
| Cierre                 | Pie con enlaces                           | `b-*-telon`, `b-*-cierre*`                  | Telón de vuelta a tinta, nombre gigante en línea y sorpresa al mantener presionado                  |
| Navegación             | Encabezado fijo                           | `a-pildora-*`, `a-cortina-entre-rutas-*`    | Una píldora flotante que cambia de función; cortina del color en foco entre páginas                 |

Página completa después: `despues/b-390-portada-completa.jpg` y
`despues/b-1280-portada-completa.jpg` (tomadas con las animaciones apagadas, para que no
queden huecos de las escenas fijadas).

## Catálogo, colección y precios

| Página    | Antes                   | Después         | Qué se mueve                                                                                                 |
| --------- | ----------------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| Catálogo  | `antes/catalogo-*.jpg`  | `c-catalogo-*`  | Tarjetas en arco que se reordenan al filtrar; teléfono vivo al acercarse; puntos de paleta que re-tiñen      |
| Colección | `antes/coleccion-*.jpg` | `c-coleccion-*` | Capítulos que cambian la pieza del teléfono; selector de paleta y tipografía; historias con toque en celular |
| Precios   | `antes/precios-*.jpg`   | `c-precios-*`   | La escena del precio de la portada, "qué te llevas" y preguntas en acordeón, sobre papel                     |

## Demos y Estudio, sin cambios

`demos-antes.sha256` guarda la huella de 40 capturas de las demos (Contraluz, Quince
Vueltas con su Sweet 16, Velo y Neón Dulce; invitación y página, inglés y español, celular
y escritorio) tomadas antes de la tanda con `scripts/visual-compare.mjs`. Al cerrar la
tanda se repitieron: el resultado está en `DEMOS.md`. Además, la tanda no modifica ningún
archivo de `src/collections/` (salvo las miniaturas de Constelación, que estaban cruzadas
con las de Marea), de `src/app/(pieces)/`, ni del Estudio.
