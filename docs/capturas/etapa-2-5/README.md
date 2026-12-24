# Capturas de la etapa 2.5

## Tanda 1 — cimientos

- `tanda-1/COMPARACION.md`: Contraluz y Quince Vueltas antes y después de la tanda, con
  la huella de cada captura. Las 24 son idénticas píxel por píxel.
- `tanda-1/colecciones-sin-cambios/`: copia ligera de esas capturas (en español).
- `tanda-1/paletas/`: las paletas nuevas lado a lado. La primera columna es la original.
- `tanda-1/motion-kit/`: cada módulo de la biblioteca de movimiento en `/dev/motion-kit`,
  en celular (390 px) y escritorio (1280 px).

Para repetir la comparación: `node scripts/visual-compare.mjs capture <carpeta>` con la
app corriendo, antes y después del cambio, y luego `compare <antes> <después>`.

## Tanda 2 — Estudio

- `tanda-2/<colección>-vista-<pantalla>.png`: el Estudio recién abierto, con la vista
  previa.
- `tanda-2/<colección>-<n>-<paso>-<pantalla>.png`: cada paso del panel (0 Guíame …
  9 Revisar), en celular (390 px) y escritorio (1280 px). Contraluz está en español y
  Quince Vueltas en inglés.

Para repetirlas: `node scripts/studio-captures.mjs <carpeta> <colección> <idioma>` con la
app corriendo en el puerto 3100.

## Tanda 3 — Velo, Jardín Nocturno, Carta y Marea

`tanda-3/<colección>/`: invitación (llegada, apertura y ya abierta), página del evento y
álbum, en celular (390 px) y escritorio (1280 px), más alguna con otra paleta.

## Tanda 4 — Constelación, Pétalos, Piedra y Corona de Luz

`tanda-4/<colección>/`: lo mismo que en la tanda 3. Las de Piedra y Corona de Luz se
tomaron con `?level=cine`; Corona de Luz incluye su demo de Sweet 16 y la apertura de
cúpula.

Para repetir las estándar: `node scripts/collection-captures.mjs <slug> <carpeta> [paleta]`
con la app corriendo en el puerto 3100.

## Tanda 5 — Neón Dulce y Promoción

`tanda-5/<colección>/`: lo mismo que en las tandas 3 y 4, más las capturas propias de cada
una (stickers, muro y lámina secreta; birrete, confeti, historias, nombres largos, datos
mínimos, movimiento reducido).

## Tanda 6 — el sitio

`tanda-6/antes/` y `tanda-6/despues/` con su `COMPARACION.md` (qué se mueve en cada
capítulo) y `DEMOS.md` (las demos no cambiaron).

## Tanda 7 — pulido cinematográfico

- `tanda-7/herramientas/`: las herramientas del pulido en `/dev/motion-kit`, en celular
  (390 px) y escritorio (1280 px): las doce transiciones de `SceneTransition` a medio
  camino (`scrub`) y arrancando solas (`play`), `Pinned` (también con una transición `hold`
  encima), `BigWord`, las seis pieles de `Countdown`, `Persistent` y `Texture`.
- `tanda-7/_antes/<colección>/`: tiras de Velo (invitación) y Piedra (página) antes del
  pulido, para comparar.
- `tanda-7/<colección>/`: las tiras de cada pieza (`<pieza>-movil.jpg`,
  `<pieza>-escritorio.jpg`, y `-reducido`) y el acta del jurado (`JURADO.md`).

Para generar una tira: `npm run filmstrip -- <colección> <invitation|site|album>` con la app
corriendo en el puerto 3100 (o `--base=<url>`). Cómo leerla y calificarla: `docs/JURADO.md`.
