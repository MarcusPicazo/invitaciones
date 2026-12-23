# Comparativa antes / después — Contraluz y Quince Vueltas

Prueba de que la tanda 1 no cambió nada visible en las dos colecciones existentes con su
paleta por defecto.

- Se tomaron 24 capturas de página completa de `main` (antes) y 24 de la rama de la tanda
  (después): invitación y página del evento, en inglés y español, en celular (390 px) y
  escritorio (1280 px), incluida la demo de Sweet 16. Reloj detenido, azar con semilla y
  movimiento reducido, para que el mismo código dé siempre la misma imagen.
- Resultado: **las 24 son idénticas byte a byte** a una captura de `main`.
- Aviso: la página del evento de Quince Vueltas en celular ya tenía en `main` una
  intermitencia (a veces el nombre de la portada tarda en pintarse en la captura de página
  completa). Por eso esas cuatro imágenes se compararon contra dos tomas de `main`; cada
  una coincide con alguna de las dos.

Aquí se guardan cuatro pares de muestra. Para repetir la prueba:

```bash
node scripts/capturas-comparativas.mjs tomar <carpeta>
node scripts/capturas-comparativas.mjs comparar <antes> <después>
```
