# Capturas de la etapa 1: demo original junto a la versión nueva

Cada imagen pone a la izquierda el demo HTML original (carpeta `referencias/`, que no se
toca) y a la derecha la misma sección ya convertida en colección. Las dos se tomaron con
el mismo tamaño de pantalla: 390 px de ancho para celular y 1440 px para escritorio.

| Archivo                                  | Qué muestra                                         |
| ---------------------------------------- | --------------------------------------------------- |
| `contraluz-invitacion-celular.jpg`       | Entrada, cuenta regresiva y confirmación de la boda |
| `contraluz-pagina-escritorio-1.jpg`      | Portada de la página del evento                     |
| `contraluz-pagina-escritorio-2.jpg`      | Inicio de "Nuestra historia"                        |
| `contraluz-pagina-escritorio-3.jpg`      | Línea de tiempo de la historia                      |
| `quince-vueltas-invitacion-celular.jpg`  | Entrada, cuenta regresiva y confirmación de los XV  |
| `quince-vueltas-pagina-escritorio-1.jpg` | Portada de la página del evento                     |
| `quince-vueltas-pagina-escritorio-2.jpg` | Familia y corte de honor                            |

## Diferencias a propósito

- **La pastilla de arriba dice el nombre del evento**, no el de la colección. En el demo
  decía "CONTRALUZ"; una invitación real debe decir "Sofía & Mateo".
- **Las fechas las escribe el sistema** según el idioma (`Intl`), por eso llevan coma o
  cambian de orden entre español e inglés.
- **Los textos de ejemplo cambian un poco** porque ahora salen de los datos del evento y
  de los textos de la colección, no de un archivo fijo.
- **Al final de la invitación** aparece el enlace discreto "Create yours" ("Crea la tuya"
  en español).
- **Quince Vueltas también sirve para Sweet 16.** Las capturas muestran los XV, que es
  lo que traía el demo.
- **En Quince Vueltas el control de idioma muestra "EN ES"**, en el orden de los idiomas
  de la plataforma (inglés primero).
- **La corte de honor** se recorre de lado al bajar, igual que en el demo; la captura nueva
  está tomada al inicio del recorrido.

Para volver a ver cualquiera en vivo: `/demo/es/contraluz/invitation`,
`/demo/es/contraluz/site`, `/demo/es/quince-vueltas/invitation` y
`/demo/es/quince-vueltas/site`.
