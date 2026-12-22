# Informe de las demos en `/referencias`

Fecha: 22 de diciembre de 2026. Las demos no se modifican; son el estándar visual.

## Qué hay

| Carpeta             | Colección      | Evento  | Páginas                                                      |
| ------------------- | -------------- | ------- | ------------------------------------------------------------ |
| `referencias/boda/` | Contraluz      | Boda    | `index.html`, `invitacion.html`, `evento.html`, `album.html` |
| `referencias/xv/`   | Quince Vueltas | XV años | `index.html`, `invitacion.html`, `evento.html`, `album.html` |

Las ocho páginas están completas. Cada una es un solo archivo HTML con su CSS y su
JavaScript dentro. Cargan GSAP 3.12.5 y ScrollTrigger desde un CDN y las tipografías
desde Google Fonts.

## Contraluz (boda)

- **Idea:** un sol que recorta el texto a contraluz. Hay dos capas idénticas del
  título: una en tinta y otra en naranja; un círculo (`clip-path`) que sigue al dedo
  deja ver la segunda.
- **Paleta:** tinta `#0A1210`, pino `#12221C` y `#1D362C`, bruma `#E7EEE8` y
  `#AEBFB6`, sol `#FF5A36`, rosa `#FFC4B0`, agua `#8DB9B0`.
- **Tipografías:** Bodoni Moda (títulos, muchas cursivas), Hanken Grotesk (texto),
  DM Mono (etiquetas en mayúsculas).
- **Apertura de la invitación:** amanecer. Sube el sol, se dibujan la línea del
  horizonte y los reflejos en el lago, aparece el nombre del invitado. A los 3.2 s el
  sol inunda la pantalla y se encoge hasta volverse la lente del título.
- **Invitación:** portada con los nombres, carta con el nombre del invitado en grande
  y sus lugares, cuenta regresiva, lo esencial (fecha, ceremonia, recepción,
  vestimenta), confirmación con sí o no, pases, restricciones y mensaje, y enlaces a
  las otras piezas.
- **Evento:** portada con cerros, lago y estrellas que aparecen al bajar; historia en
  línea de tiempo con años; itinerario horizontal fijado; lugares con ilustración;
  vestimenta con figuras y colores; hospedaje; mesa de regalos; preguntas frecuentes.
- **Movimiento:** letras que se arman y se deshacen con el scroll, secciones que nacen
  de un círculo ("iris"), revelados con recorte, botón magnético, cursor propio en
  escritorio, cortina de cinco franjas entre páginas.

## Quince Vueltas (XV)

- **Idea:** quince anillos que giran, uno por cada vuelta al sol. Se dibujan en un
  `canvas` y se pueden arrastrar.
- **Paleta:** tinta `#1A0610`, vino `#3A0B20`, rosa mexicano `#E4007C` y `#FF5CA8`,
  bermellón `#FF4A1C`, durazno `#FFB89E`, crema `#F7EDDF`.
- **Tipografías:** Gloock (títulos), Instrument Serif cursiva (acentos), Unbounded
  (etiquetas y números), Figtree (texto).
- **Apertura de la invitación:** los anillos se dibujan uno por uno mientras un
  contador va del 01 al 15; luego giran rápido y la pantalla se cierra en círculo.
- **Invitación:** portada con el nombre ajustado al ancho y letras que huyen del dedo,
  tarjeta del invitado con sus pases y una nota personal, manifiesto, cuenta
  regresiva gigante, marquesina, lo esencial en cuatro puntos, confirmación con
  opciones de alimentación, y un "pase de pista" con sello y confeti al confirmar.
- **Evento:** portada con "XV" gigante, la festejada con un vinilo que gira, corte de
  honor en scroll horizontal, itinerario con una "sorpresa", lugares, vestimenta,
  lluvia de sobres, playlist, preguntas frecuentes y llamada a confirmar.

## Lo que las dos comparten

- Español e inglés completos con un botón que cambia todo sin recargar.
- Versión de movimiento reducido (`prefers-reduced-motion`).
- Invitado elegido por el `#hash` de la URL, con cuatro invitados de ejemplo.
- La confirmación se guarda solo en el dispositivo (son demos).
- Ninguna usa fotos: todo el arte es vectorial o generado.
- Datos de muestra ficticios (personas, lugares, mesa de regalos).

## Cómo se convierten en colecciones

1. Todo texto, fecha, lugar y persona pasa al esquema `EventData`.
2. Los títulos creativos ("Dos lugares, un lago") quedan como textos del anfitrión en
   los datos de ejemplo; la colección trae un título genérico por defecto.
3. El arte vectorial se conserva. Cuando el anfitrión suba fotos, la colección las
   muestra en los mismos marcos.
4. Se conserva GSAP con ScrollTrigger para el movimiento con scroll. Las secuencias de
   entrada se pasan a CSS para que arranquen desde el primer pintado.
5. `index.html` (portada de la colección) se vuelve la página del catálogo en
   `/[locale]/colecciones/<slug>`.
6. `album.html` se convierte en la pieza Álbum en la etapa 8.
