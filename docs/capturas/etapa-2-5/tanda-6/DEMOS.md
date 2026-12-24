# Tanda 6 — las demos y el Estudio no cambiaron

**Por el código:** entre `main` antes de la tanda y el cierre de la tanda no hay ningún
cambio en `src/collections/` (salvo las seis miniaturas de Constelación, que solo se ven
en el catálogo), `src/app/(pieces)/`, `src/styles/pieces.css`, `src/styles/studio.css`,
`src/components/studio/`, `src/lib/studio/` ni en las páginas del Estudio.
`src/styles/site.css`, que el Estudio comparte, solo ganó líneas: no se cambió ni se quitó
ningún color o clase de los que usa.

**Por las capturas** (`scripts/visual-compare.mjs`, reloj congelado y movimiento reducido;
huellas de antes en `demos-antes.sha256`):

| Demo                                    | Capturas | Resultado                        |
| --------------------------------------- | -------- | -------------------------------- |
| Contraluz (invitación y página)         | 8        | 8 idénticas píxel por píxel      |
| Quince Vueltas, XV (invitación, página) | 8        | 8 idénticas                      |
| Quince Vueltas, Sweet 16                | 8        | 8 idénticas                      |
| Neón Dulce                              | 8        | 8 idénticas                      |
| Velo                                    | 8        | 3 idénticas; 5 varían (ver nota) |

Nota sobre Velo: sus capturas tampoco coinciden entre dos corridas seguidas **del mismo
código** (se comprobó repitiendo la captura al cierre: la página del evento da una huella
distinta cada vez). Es una diferencia de fracción de píxel en algo que Velo pinta con el
scroll, no un cambio de esta tanda. Queda anotado para el pulido de la tanda 7: Velo no
sirve hoy para comparaciones píxel por píxel.

**Estudio:** 22 capturas de sus pasos con Velo (inglés, celular y escritorio) antes y
después: 15 idénticas byte por byte y 7 que solo difieren en la vista previa viva de Velo
(lo mismo de la nota); a la vista son iguales. Las pruebas del Estudio
(`estudio.spec.ts`, `estudio-personalizar.spec.ts`) pasan sin cambios.
