# Inspiración Webby Awards 2025–2026 · Websites and Mobile Sites

Barrido de los sitios ganadores (Webby Winner y People's Voice) y nominados destacados, hecho el 22 de diciembre de 2026 para la plataforma de invitaciones. Una ficha por sitio: apertura, scroll, transiciones, tipografía en movimiento, cursor y toque, WebGL, color, sonido, móvil, efecto "wow" y cómo aplicarlo a una invitación.

| Archivo                 | Tramo                                                | Fichas                    | Leídos en vivo | Secciones finales                                             |
| ----------------------- | ---------------------------------------------------- | ------------------------- | -------------- | ------------------------------------------------------------- |
| `01-features-design.md` | Features & Design + Mobile Features & Design         | 49 completas + ~15 breves | 8 parciales    | Patrones (25), Top 15 para invitaciones, Paletas y tipografía |
| `02-generales-a-f.md`   | General: Activism … Food & Drink                     | 57                        | 16             | Patrones (15), Top 10, Paletas y tipografía                   |
| `03-generales-g-z.md`   | General: Government … Weird + Responsible Technology | 76                        | 8              | Patrones (18), Top 10, Paletas y tipografía                   |

**Cómo se hizo y qué le falta.** Cada ficha cita sus fuentes: el sitio en vivo cuando se pudo leer, y si no, la página del sitio en Awwwards (tecnologías y etiquetas), case studies en Codrops o del propio estudio, y las entrevistas "Crafted with Code" de los Webby. Casi todos los ganadores son aplicaciones de una sola página con WebGL, así que la mayoría se documentó por esas fuentes. Lo que no se pudo verificar está marcado como tal; no se inventó ninguna técnica. Quedaron sin identificar algunos ganadores de Mobile 2026 (Mobile UX, Mobile Innovation y los Webby de Mobile Function/Responsive) y los rosters de Events, Blog/Website y Charitable National & Global.

## Lo que se repite en los tres tramos (el estándar del jurado)

1. **GSAP + ScrollTrigger + SplitText con Lenis** es la columna vertebral; Webflow o Next.js como base. Nadie documenta ya Locomotive Scroll.
2. **Un solo gesto WebGL memorable**, no diez; y **secuencias de cuadros por scroll** cuando hay que correr suave en iPhone (Apple, Ribbit).
3. **El preloader es el primer acto** y a la vez el permiso para el audio (botón "Entrar").
4. **Sonido siempre opt-in**, con cues cortos y filtro low-pass al pasar el cursor.
5. **Scroll por capítulos** con anclas suaves, barra de progreso con capítulos y arco narrativo (frío → cálido).
6. **Transiciones con máscara textural** (pincelada, escarcha, arena, píxeles) en lugar de fundidos.
7. **Cursor con personalidad en escritorio; giroscopio o arrastre en móvil.**
8. **Personalización que persiste** y re-tiñe la escena en vivo (Noomo, Apple iMac, Dropbox).
9. **Presets automáticos de calidad** y compresión agresiva: degradar sin que se note; 60 fps en iPhone SE.
10. **Interruptor visible de animaciones** y respeto a movimiento reducido.
11. **Easter eggs** que premian la exploración.
12. **Paletas:** marfil o crema + negro cálido, chocolate + crema, crema + azul profundo, oscuro + un acento (oro, lima, burdeos); **tipografía:** serif con carácter para lo emocional + grotesca neutra + un acento mono para fecha y hora; titulares de una sola palabra gigante.

## Dónde se usa cada hallazgo

El prompt de la etapa 2.5 (`docs/ETAPA-2-5-PROMPT.md`) traduce estas fichas en la biblioteca de movimiento (`motion-kit`), el menú de personalización (Estudio) y las 10 colecciones nuevas, con la referencia exacta de cada técnica.
