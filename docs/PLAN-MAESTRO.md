# Plan maestro del MVP

Encargo original de Marcus (22 de diciembre de 2026), **actualizado ese mismo día con el
cambio de modelo de negocio**: un solo producto de pago único, Estados Unidos como mercado
principal e inglés como idioma por defecto. Es la referencia de producto. Si algo aquí
choca con `docs/DECISIONES.md`, gana la decisión más reciente anotada ahí.

## 1. Cómo trabajar con Marcus

Marcus es el dueño del producto y no programa de forma tradicional. Claude Code escribe
todo el código, lo prueba y lo sube.

- Hablarle siempre en español, con frases cortas y sin tecnicismos. Si necesita hacer algo
  (crear una cuenta, copiar una clave, aprobar un pull request): pasos numerados, clic por clic.
- Nunca pedirle editar código ni correr comandos. Si algo requiere una acción suya,
  detenerse en ese punto, explicarla y avanzar en todo lo que no dependa de eso.
- Trabajar etapa por etapa (sección 14). No pasar a la siguiente hasta cumplir los
  criterios de terminado. Al cerrar cada etapa: pruebas en verde, commit, push y un
  resumen de 5 líneas con lo que ya funciona y cómo verlo.
- Si la sesión trabaja en una rama, abrir un pull request por etapa y decirle qué botón apretar.
- Decisiones técnicas pequeñas: tomarlas y anotarlas en `docs/DECISIONES.md`. Preguntar
  solo decisiones de producto que este plan no resuelva.
- Mantener `docs/ESTADO.md` al día.
- Nunca pedirle pegar contraseñas ni claves secretas en el chat. Las claves van en
  "Environment Variables" de Vercel y en los secretos del entorno de Claude Code.

Cuentas que Marcus creará cuando toque (todas con plan gratis para empezar):

| Cuenta   | Para qué                                                      | Etapa |
| -------- | ------------------------------------------------------------- | ----- |
| Supabase | Cuentas de usuario, base de datos, fotos                      | 3     |
| Vercel   | Publicar la página (entra con GitHub)                         | 3     |
| Stripe   | Cobros en USD y MXN, en modo de prueba                        | 5     |
| Resend   | Correos. Para invitados reales necesita un dominio verificado | 7     |

## 2. Objetivo y contexto del negocio

Construir el MVP de una plataforma de **invitaciones digitales cinematográficas**,
automática y basada en plantillas, en inglés y español.

- **Mercado principal: Estados Unidos.** El inglés es el idioma por defecto y el español
  es el segundo. El público latino (bodas latinas, XV años) sigue siendo parte central.
- **No competimos de frente** con Zola, The Knot, Joy o Minted, que en EE. UU. regalan la
  página de boda, el RSVP y la lista de regalos y ganan con lo impreso. La ventaja es la
  calidad visual (nivel Webby Awards), la invitación personal por invitado, lo bilingüe y
  la cultura latina (padrinos, chambelanes, misa, vals) como campos propios.
- **El producto:** el cliente elige una **colección** (un diseño cinematográfico) que se
  aplica a tres piezas: (1) invitación animada personal por invitado, (2) página web
  completa del evento, (3) álbum compartido interactivo. Puede mezclar piezas de
  colecciones distintas. La versión impresa queda fuera de esta versión.
- **Colecciones de esta versión:** **Contraluz** (bodas) es la principal y **Quince
  Vueltas** (XV años y Sweet 16) es la segunda. No se suman más en esta versión.
- **Datos una sola vez:** el anfitrión llena nombres, fecha, lugares, fotos, historia,
  música y colores una vez y eso alimenta todas las piezas.
- **Invitados:** sube su lista (CSV, Excel o a mano: nombre, correo o teléfono, pases).
  Cada invitado recibe un link personal con su nombre.
- **Un solo producto, pago único por evento, con todo incluido:** invitación animada
  personal por invitado, página web del evento, confirmaciones y lista de invitados, y
  álbum compartido guardado 6 meses. **Precio de lanzamiento: USD 59 o MXN 790. Precio
  normal: USD 79 o MXN 990.** No hay planes, niveles ni suscripciones.
- **Se diseña y se previsualiza gratis. Se paga al publicar.**
- **Cada invitación termina con un enlace discreto "Create yours"** ("Crea la tuya" en
  español) que lleva a la plataforma.

## 3. Stack (última versión estable de cada uno)

| Pieza                                | Elección                                                                                | Por qué                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Framework                            | Next.js (App Router) + React + TypeScript estricto                                      | Páginas rápidas renderizadas en servidor, vista previa bonita al compartir el link y un solo proyecto para todo. |
| Estilos                              | Tailwind CSS + variables CSS por colección                                              | Cada colección define su paleta y tipografía como variables sin pelearse con las demás.                          |
| Animación                            | Motion (antes Framer Motion) + CSS; GSAP con ScrollTrigger solo si las demos ya lo usan | Calidad cinematográfica con poco peso.                                                                           |
| Validación                           | Zod                                                                                     | Un solo esquema tipado valida los datos del evento en el editor, el servidor y las colecciones.                  |
| Base de datos, cuentas y tiempo real | Supabase (Postgres, Auth, RLS)                                                          | Un solo proveedor con seguridad por fila.                                                                        |
| Fotos y video                        | Supabase Storage detrás de `src/lib/storage`                                            | La interfaz permite pasar a Cloudflare R2 después.                                                               |
| Pagos                                | Stripe Checkout detrás de `src/lib/payments`                                            | USD y MXN; la interfaz deja agregar Mercado Pago después.                                                        |
| Correo                               | Resend + React Email                                                                    | Plantillas en React, envío por lotes, avisos de entrega o rebote.                                                |
| Idiomas                              | next-intl                                                                               | Rutas por idioma y textos en JSON.                                                                               |
| Hosting                              | Vercel                                                                                  | Despliegue automático por push y vista previa por rama.                                                          |
| Tareas programadas                   | Vercel Cron llamando rutas protegidas                                                   | Borrado a 90 días y caducidad del álbum.                                                                         |
| Pruebas                              | Vitest (unidad) + Playwright (flujo completo en móvil)                                  | Cada etapa se cierra con pruebas automáticas.                                                                    |
| Utilidades                           | papaparse, read-excel-file, libphonenumber-js, qrcode, `crypto.randomBytes`             | Librerías pequeñas y probadas.                                                                                   |

Si hay mejor criterio para alguna pieza, se cambia y se anota el motivo en
`docs/DECISIONES.md`. No agregar dependencias pesadas sin necesidad.

## 4. Las demos de `/referencias` son la referencia visual

En `/referencias` hay dos demos HTML: `referencias/boda/` (colección Contraluz) y
`referencias/xv/` (colección Quince Vueltas). Cada una tiene `index.html` (portada de la
colección), `invitacion.html` (invitación personal, invitado elegido por el hash),
`evento.html` (página del evento) y `album.html` (álbum con modo pantalla en vivo). Son
el estándar de calidad y **son las dos primeras colecciones** del catálogo.

- Convertirlas a React **sin perder calidad visual**. Comparar lado a lado con la demo
  original a 390 px y en escritorio. La versión React debe verse y moverse igual o mejor.
- Todo texto, foto, fecha y lugar fijo de la demo viene del esquema de datos del evento.
- Para la página del evento y el álbum, usar el mismo lenguaje visual de cada colección.
- Proponer dos nombres por colección en `docs/DECISIONES.md`.
- No borrar ni modificar `/referencias`.

## 5. Arquitectura de colecciones

Una colección es un conjunto de componentes React que reciben **el mismo esquema de datos
tipado**. Cualquier evento puede cambiar de colección o mezclar piezas sin volver a capturar.

```
src/collections/
  _contract/
    schema.ts        # esquema Zod de EventData (común a todas)
    types.ts         # CollectionManifest, PieceProps
    registry.ts      # lista de colecciones registradas
    check.ts         # verificador automático
  <slug-de-la-coleccion>/
    manifest.ts      # nombre, tipos de evento, piezas, paletas, fuentes
    Invitation.tsx   # pieza 1: invitación animada personal
    EventSite.tsx    # pieza 2: página web del evento
    Album.tsx        # pieza 3: álbum (subida, galería y pantalla en vivo)
    theme.css        # variables CSS de la colección
    sample-data.ts   # datos de ejemplo en español e inglés
    messages/es.json, en.json   # textos fijos de la colección
    preview/         # miniaturas para el catálogo
```

**Esquema común `EventData` (Zod):**

- Base: tipo de evento (`wedding`, `quince`, y preparado para `sweet16`, `graduation`,
  `other`), título, fecha y hora con zona horaria IANA, idiomas activos (`es`, `en` o
  ambos), idioma principal, país.
- Protagonistas: para boda, dos personas con nombre; para XV, la quinceañera. Padres,
  padrinos, damas y chambelanes como listas con nombre y rol (campos propios, no texto libre).
- Lugares: lista de sedes con tipo (ceremonia religiosa, ceremonia civil, recepción,
  otro), nombre, dirección, hora, link de mapa.
- Secciones opcionales, cada una con un interruptor: cuenta regresiva, historia (texto y
  fotos), itinerario, código de vestimenta, mesa de regalos (links), hospedaje, notas
  (por ejemplo "solo adultos"), galería, música (archivo o link, nunca con reproducción
  automática), mensaje final.
- Apariencia: paleta elegida entre las que ofrece la colección, foto de portada, fotos adicionales.
- Textos que el anfitrión escribe: cada campo acepta versión por idioma (`{ es, en }`).
  Si falta un idioma se muestra el principal.
- Cada pieza recibe además su contexto: `guest` (nombre, pases, token) en la invitación;
  `album` en el álbum; `mode` (`live`, `preview`, `demo`); `locale`; `reducedMotion`.

**`CollectionManifest`:** `slug`, nombre por idioma, descripción, tipos de evento que
soporta, piezas que implementa, paletas disponibles, fuentes, miniaturas, versión.

**Mezcla de piezas:** el evento guarda una colección por pieza (`invitation_collection`,
`site_collection`, `album_collection`). Por defecto las tres son la misma.

**Cómo se registra una colección nueva** (documentado en
`docs/COMO-AGREGAR-UNA-COLECCION.md`):

1. Copiar la carpeta plantilla `src/collections/_template` con el slug nuevo.
2. Implementar las piezas con el contrato `PieceProps`; nada de datos fijos.
3. Llenar `manifest.ts`, `sample-data.ts` y los textos en `es` y `en`.
4. Agregar una línea en `registry.ts` (con carga diferida).
5. Correr `npm run collections:check`: valida el manifiesto, renderiza cada pieza con los
   datos de ejemplo en ambos idiomas, con y sin movimiento reducido, con campos opcionales
   vacíos, con nombres muy largos, y revisa el peso de cada pieza.
6. Generar las miniaturas y verla en `/[locale]/colecciones/<slug>`.

Las colecciones no leen la base de datos ni llaman servicios: solo reciben datos y los pintan.

## 6. Modelo de datos (Supabase / Postgres)

Todas las tablas con `id uuid`, `created_at`, `updated_at`. Migraciones SQL versionadas
en `supabase/migrations`. Tipos de TypeScript generados desde el esquema.

- **`profiles`**: `id` (igual al usuario de Auth), nombre, correo, idioma preferido, país,
  `role` (`host`, `admin`).
- **`collections`**: espejo del registro en código para el catálogo: `slug`, estado
  (`draft`, `published`, `retired`), tipos de evento, orden.
  La fuente de verdad del diseño es el código; un script lo sincroniza.
- **`events`**: `owner_id`, `slug` público único, tipo de evento, `data jsonb` (el
  `EventData` validado con Zod), `data_version`, fecha del evento, zona horaria, idiomas,
  una columna de colección por pieza, `status` (`draft`, `published`, `archived`),
  `published_at`, `wants_print` (la respuesta a "Would you also like printed
  invitations?"; solo se guarda), `guest_data_purge_at` (fecha del evento + 90 días),
  `purged_at`. Un evento en `draft` solo lo ve su anfitrión.
- **`event_assets`**: fotos y música del anfitrión: `event_id`, ruta en almacenamiento,
  tipo, ancho, alto, peso, orden.
- **`guests`**: `event_id`, nombre a mostrar, correo, teléfono en formato E.164, `passes`,
  grupo o mesa (opcional), idioma, `token` único (sección 11), notas del anfitrión,
  `invite_status` (`not_sent`, `sent`, `delivered`, `bounced`, `opened`), `sent_via`
  (`email`, `whatsapp`, `sms`, `link`), `sent_at`, `first_opened_at`.
- **`rsvps`**: `guest_id` (único por invitado; se actualiza si cambia de opinión),
  `event_id`, `status` (`yes`, `no`, `maybe`), `attending_count` (no mayor que los pases),
  nombres de acompañantes, restricciones de comida, mensaje para los anfitriones, `responded_at`.
- **`albums`**: `event_id` (uno por evento), `upload_token`, `screen_token`,
  `moderation_mode` (`approve_first` por defecto, o `show_then_review`), `uploads_open`,
  `opens_at`, `expires_at` (fecha del evento + 6 meses), límite de almacenamiento.
- **`album_tables`**: `album_id`, etiqueta (por ejemplo "Mesa 7"), código corto para el QR.
- **`album_media`**: `album_id`, `table_id` (opcional), nombre de quien subió (opcional),
  tipo (`photo`, `video`), ruta del original, ruta de la miniatura, ancho, alto, duración,
  peso, `status` de moderación (`pending`, `approved`, `rejected`), `moderated_by`,
  `moderated_at`, `reported` (booleano), huella del dispositivo para límites.
- **`orders`**: `event_id`, `user_id`, precio aplicado (`launch` o `regular`), moneda
  (`usd`, `mxn`), monto en centavos, proveedor, id de sesión de pago, id del pago,
  `status` (`pending`, `paid`, `failed`, `refunded`), `paid_at`. Un pago acreditado es lo
  único que publica un evento.
- **`email_log`**: `guest_id`, tipo (`invitation`, `reminder`, `rsvp_confirmation`), id
  del proveedor, estado, fecha.
- **`audit_log`**: acciones sensibles (publicar, exportar, borrar, moderar).

**Producto y precios en un solo archivo** (`src/config/pricing.ts`):

| Precio                | USD | MXN |
| --------------------- | --- | --- |
| Lanzamiento (vigente) | 59  | 790 |
| Normal                | 79  | 990 |

Un solo producto por evento que incluye todo: invitación personal por invitado, página del
evento, lista de invitados y confirmaciones, y álbum compartido guardado 6 meses. Cambiar
un precio, o pasar del precio de lanzamiento al normal, es editar ese archivo. El monto
que se cobra lo calcula siempre el servidor desde ahí, nunca el navegador.

## 7. Rutas

- `/[locale]` — página de inicio de la marca con el catálogo.
- `/[locale]/colecciones` y `/[locale]/colecciones/[slug]` — catálogo y demo en vivo de
  cada colección con datos de ejemplo (las cuatro piezas).
- `/[locale]/crear` — arranque del editor.
- `/[locale]/panel` — mis eventos. Dentro de cada evento: `editor`, `invitados`,
  `enviar`, `confirmaciones`, `album`, `ajustes`.
- `/e/[slug]` — página pública del evento.
- `/i/[token]` — invitación personal del invitado (con RSVP).
- `/a/[uploadToken]` — subida al álbum (acepta `?m=<código de mesa>`).
- `/vivo/[screenToken]` — pantalla en vivo para proyectar.
- `/[locale]/privacidad`, `/[locale]/terminos`.
- `/api/webhooks/stripe`, `/api/webhooks/resend`, `/api/cron/*`.

Las rutas de invitado, álbum y pantalla detectan el idioma por el invitado o el evento y
ofrecen un botón para cambiarlo. Llevan `noindex`.

## 8. Flujos

### 8.1 Crear evento (editor por pasos con vista previa en vivo)

1. Elegir tipo de evento y colección desde el catálogo (se puede empezar sin cuenta).
2. Pasos del editor: (a) lo básico: nombres, fecha, hora, zona horaria, idiomas; (b)
   lugares; (c) personas: padres, padrinos, damas, chambelanes; (d) historia y fotos; (e)
   secciones opcionales con interruptores; (f) apariencia: paleta, portada, música; (g)
   piezas: cambiar la colección de cada pieza; (h) revisar.
3. Vista previa en vivo al lado (escritorio) o en pestaña inferior (móvil), dentro de un
   marco de teléfono, con selector de pieza e idioma. Usa los mismos componentes de la
   colección en modo `preview`.
4. Guardado automático. Antes de tener cuenta, el borrador vive en el navegador; al
   guardar o publicar se pide entrar con link mágico por correo o con Google, y el
   borrador pasa a su cuenta.
5. Validación con el mismo esquema Zod en navegador y servidor. Mensajes de error claros
   y en el idioma del usuario.
6. Las fotos se reducen en el navegador antes de subir (lado mayor de 2,400 px) y se les
   quita la ubicación GPS.

### 8.2 Publicar y pagar

1. Diseñar, guardar y ver la vista previa es gratis y sin límite de tiempo. Un evento sin
   pagar es un borrador: solo lo ve su anfitrión.
2. "Publicar" muestra el precio vigente (sección 6) y abre Stripe Checkout con la moneda
   según el país (MXN en México, USD en el resto), con opción de cambiarla.
3. El webhook `checkout.session.completed`, con firma verificada e idempotente, marca el
   pedido como pagado y publica el evento. La pantalla de regreso nunca activa nada por
   sí sola.
4. Es un pago único por evento: no hay planes, mejoras ni cobros posteriores.
5. Todo en modo de prueba de Stripe hasta que Marcus diga lo contrario. Documentar en
   `docs/LANZAMIENTO.md` cómo pasar a modo real.

### 8.3 Invitados

1. Tres formas de cargar: archivo CSV o XLSX, pegar desde una hoja de cálculo, o a mano.
2. Importación con mapeo de columnas (nombre, correo, teléfono, pases, grupo o mesa,
   idioma), detección de encabezados en español e inglés, vista previa de las primeras
   filas, aviso de duplicados y de filas con error, y plantilla CSV descargable.
3. Teléfonos normalizados a E.164 con el país del evento por defecto. Correos validados.
4. Cada invitado recibe un token y un link personal al crearse. El anfitrión puede
   regenerar el link de un invitado (el anterior deja de funcionar).
5. Tabla de invitados con búsqueda, filtros por estado, edición en línea y acciones en lote.

### 8.4 Enviar

- **Correo (automático):** envío por lotes con Resend, en el idioma de cada invitado, con
  asunto y mensaje editables, nombre del invitado, botón al link personal, respuesta
  dirigida al correo del anfitrión y pie que explica quién invita y cómo pedir que borren
  sus datos. Estado por invitado mediante el webhook de Resend (entregado, rebotado). Un
  recordatorio como máximo a quienes no han respondido. Antes del envío real, botón
  "enviarme una prueba".
- **WhatsApp (manual, un toque):** botón por invitado que abre
  `https://wa.me/<teléfono sin +>?text=<mensaje con el link>`. Si no hay teléfono,
  `https://wa.me/?text=...`. Modo "enviar uno tras otro" que avanza al siguiente invitado
  y marca el anterior como enviado.
- **Mensajes / iMessage / SMS:** botón que abre `sms:<teléfono>?&body=<mensaje con el link>`.
  Probar el formato en iOS y Android.
- **Copiar link:** botón por invitado y botón de compartir nativo (`navigator.share`).
- El mensaje sugerido es editable y existe en español e inglés. Al usar un botón manual,
  el invitado queda como "enviado" con el canal, y el anfitrión puede corregirlo.
- **Vista previa al compartir:** cada link personal genera su imagen Open Graph con el
  diseño de la colección y los nombres del evento, ligera y de 1200 × 630.

### 8.5 Invitación personal y RSVP

1. `/i/[token]` abre la invitación de la colección con el nombre del invitado y sus pases.
2. RSVP en dos toques: sí o no, cuántos asisten (hasta sus pases), nombres de
   acompañantes, restricciones de comida y mensaje, estos tres opcionales.
3. El invitado puede cambiar su respuesta hasta la fecha límite que fije el anfitrión.
4. Después de confirmar: botón "agregar al calendario" (archivo .ics y Google Calendar),
   link a la página del evento y, si hay álbum, link al álbum.
5. Se registra la primera apertura del link.
6. Si el token no existe o el evento no está publicado: página amable sin revelar nada.
7. Al final de cada invitación va un enlace discreto "Create yours" ("Crea la tuya" en
   español) hacia la plataforma.

### 8.6 Panel del anfitrión

- Resumen: invitados, enviados, abiertos, confirmados, pases confirmados contra pases
  dados, pendientes.
- Lista de confirmaciones con filtros y mensajes de los invitados.
- **Exportación** a CSV y XLSX de invitados y confirmaciones. Protege contra fórmulas
  maliciosas: antepone un apóstrofo a las celdas que empiecen con `=`, `+`, `-` o `@`.
- Ajustes del evento: fecha límite de RSVP, idioma, cerrar confirmaciones, archivar,
  borrar evento y todos sus datos.
- Casilla **"Would you also like printed invitations?"** ("¿También te gustaría tener
  invitaciones impresas?"). Solo guarda la respuesta para medir el interés: no pide datos
  de envío ni conecta ninguna imprenta.

### 8.7 Álbum compartido

1. El anfitrión activa el álbum, define las mesas y descarga los **QR por mesa** en un PDF
   listo para imprimir con el diseño de la colección, más un QR general.
2. El invitado escanea y llega a `/a/[uploadToken]?m=<mesa>`. **Sin app y sin cuenta:**
   escribe su nombre (opcional), elige fotos o video y sube. Varias a la vez, con barra de
   avance y reintento si falla la señal.
3. Las fotos se reducen en el navegador y pierden la ubicación GPS. Video: máximo 60
   segundos y 100 MB. Subida directa al almacenamiento con URL firmada que emite el
   servidor tras validar el token, el tipo y el peso.
4. Límites por dispositivo y por álbum para frenar abusos. Botón "reportar" en cada foto.
5. **Moderación:** "aprobar antes de mostrar" (por defecto) o "mostrar y revisar después".
   Cola de pendientes con aprobar o rechazar a un toque y en lote, cómoda desde el
   celular. Puede invitar a un comoderador con un link.
6. **Galería** con el diseño de la colección: solo lo aprobado, descarga individual y
   descarga de todo en ZIP para el anfitrión.
7. **Pantalla en vivo** `/vivo/[screenToken]`: pantalla completa para proyector o tele,
   muestra lo aprobado en rotación con el estilo de la colección, mete lo nuevo en pocos
   segundos (consulta cada 5 segundos o Supabase Realtime) y enseña el QR en una esquina.
8. **Guardado de 6 meses:** `expires_at` es la fecha del evento más 6 meses. Avisos por
   correo al anfitrión 14 y 3 días antes de borrar.

## 9. Idiomas (i18n) desde el inicio

- Inglés y español completos desde la etapa 0, con next-intl. **El inglés es el idioma
  por defecto** y el español el segundo. Ningún texto visible escrito directo en los
  componentes.
- Inglés de EE. UU. y español de México neutro. Fechas, horas y números con `Intl`.
- Tres capas: textos de la plataforma (`messages/en.json`, `es.json`), textos fijos de
  cada colección y textos del anfitrión con versión por idioma.
- Las invitaciones bilingües tienen un botón que cambia todo el contenido sin recargar.
- Prueba automática que falla si una clave existe en un idioma y no en el otro.
- Estructura lista para sumar idiomas agregando un archivo.
- Vocabulario cultural correcto: "XV años" en México, "quinceañera" o "quince" en EE. UU.;
  "Sweet 16" en ambos idiomas; padrinos, chambelanes, damas, misa, vals.

## 10. Rendimiento en móvil y accesibilidad

La mayoría abrirá el link desde WhatsApp en un celular de gama media con datos móviles.
Metas medidas en `/i/[token]`, `/e/[slug]` y `/a/[token]`:

- **LCP de 2.5 segundos o menos** en 4G con un celular de gama media; CLS menor de 0.1;
  INP menor de 200 ms.
- **JavaScript inicial de la invitación: 200 KB comprimidos o menos.** Lo pesado (3D,
  video, galería) se carga después del primer pintado y solo si se usa.
- Lighthouse móvil: rendimiento de 85 o más, accesibilidad de 95 o más. Presupuesto de
  rendimiento que haga fallar la revisión automática si se rompe.
- **Imágenes:** `next/image` con AVIF y WebP, tamaños adaptables, marcador borroso, carga
  diferida bajo el primer pliegue, portada con prioridad. Las fotos del anfitrión se
  sirven redimensionadas, nunca el original.
- **Fuentes:** `next/font`, subconjuntos, `font-display: swap`, máximo dos familias por colección.
- **Video y música:** nunca con reproducción automática con sonido; la música empieza con
  un toque del invitado. Video con póster.
- **`prefers-reduced-motion`:** cada pieza tiene una versión de movimiento reducido
  (fundidos suaves, sin parallax ni 3D). Es obligatoria y `collections:check` la verifica.
- **Modo ligero automático** cuando el dispositivo pide ahorro de datos o tiene poca
  memoria: sin 3D ni video de fondo.
- Colecciones cargadas de forma diferida: abrir una no descarga las otras.
- Páginas del evento y de la invitación renderizadas en servidor con caché; el nombre del
  invitado se resuelve en el servidor.
- Accesibilidad: contraste AA, navegación por teclado, etiquetas en formularios, texto
  alternativo, objetivos táctiles de 44 px, el RSVP funciona sin animaciones.

## 11. Seguridad

- **Links con token no adivinable:** tokens de invitado, de subida al álbum y de pantalla
  generados con `crypto.randomBytes` (128 bits o más, en base64url). Nunca ids
  consecutivos ni derivados del nombre. Comparación en tiempo constante. Regenerables.
- **RLS activado en todas las tablas** de Supabase, sin excepción. Un anfitrión solo ve y
  modifica sus eventos y lo que cuelga de ellos. Las tablas `guests`, `rsvps` y
  `album_media` **no** son accesibles con la clave pública: el acceso de invitados pasa
  por rutas del servidor que validan el token y devuelven solo lo necesario.
- La clave `service_role` solo existe en el servidor.
- Pruebas automáticas de RLS: un usuario no puede leer ni escribir eventos, invitados o
  fotos de otro; un visitante anónimo no puede listar nada.
- Almacenamiento privado con URLs firmadas de corta duración. Validación de tipo real del
  archivo y de peso en el servidor.
- Límite de intentos por IP y por token en RSVP, subida al álbum, envío de correos y login.
- Webhooks de Stripe y Resend con verificación de firma. Rutas de cron protegidas con secreto.
- Todo texto del usuario se muestra escapado; nada de HTML libre.
- Cabeceras de seguridad (CSP razonable, `X-Content-Type-Options`, `Referrer-Policy`,
  `frame-ancestors`).
- Secretos solo en variables de entorno. `.env.example` con los nombres y una explicación
  en español. Nunca un `.env` real en el repo.
- Páginas con token: `noindex`, sin datos personales en la URL más allá del token, sin
  scripts de terceros de analítica.

## 12. Privacidad

- **Aviso de privacidad** en español (pensado para la ley mexicana de protección de datos
  personales) y **Privacy Policy** en inglés, más términos de uso. Borrador claro;
  `docs/LANZAMIENTO.md` marca que debe revisarlos un abogado antes de vender.
- Al cargar invitados, el anfitrión confirma con una casilla que tiene permiso para
  compartir esos contactos y que solo se usarán para este evento.
- **Borrado automático 90 días después del evento:** una tarea diaria anonimiza a los
  invitados de eventos con `guest_data_purge_at` vencido (borra nombre, correo, teléfono,
  notas, mensajes y tokens; conserva solo los totales) y registra `purged_at`. Aviso por
  correo al anfitrión 7 días antes, con recordatorio de exportar su lista.
- Fotos y video del álbum se borran al llegar `expires_at`.
- El invitado puede pedir que borren sus datos desde un link en el correo y en la
  invitación; el anfitrión puede borrar un invitado o el evento entero en cualquier
  momento, con borrado real en base de datos y almacenamiento.
- Los datos de invitados no se usan para publicidad ni se comparten.
- En los XV hay menores de edad: el álbum nunca es público ni indexable, y la moderación
  previa es el valor por defecto.
- Mínimos datos: no pedir a los invitados nada que el evento no necesite.

## 13. Qué queda FUERA de esta versión

No se construye.

- **Impresos** y cualquier pedido de impresión. Solo se guarda la respuesta a la casilla
  "Would you also like printed invitations?" del panel.
- **WhatsApp automático** (API de WhatsApp Business). Queda el botón manual de un toque
  (sección 8.4), el teléfono en E.164 y el canal `whatsapp` en el modelo.
- **Dominio propio.**
- ~~Más colecciones~~: **cancelado el 22 de diciembre de 2026.** La etapa 2.5 agrega 10
  colecciones (ver sección 14, etapa 2.5). Todas entran en el precio único.
- **Planes, niveles de colección y cuentas o suscripciones de organizador.** Se
  eliminaron: no quedan tablas ni huecos en el código.
- **Película de recuerdo automática** del álbum.
- Extensión de pago del álbum, QR de entrada al evento, mesa de regalos con pagos,
  recordatorios programados múltiples, graduaciones como tipo con campos propios, más
  idiomas, app móvil, Mercado Pago, panel de administración completo (basta un script o
  una vista mínima protegida para ver pedidos y eventos).

Si algo de esta lista parece necesario para cerrar una etapa, preguntar antes a Marcus.

## 14. Plan por etapas

Regla para todas: al terminar, `npm run lint`, `npm run typecheck`, `npm run test` y las
pruebas de Playwright de la etapa pasan; hay commits pequeños con mensajes claros en
español; se hizo push; `docs/ESTADO.md` está al día; Marcus recibe el resumen y cómo
verlo. Las etapas 0 a 2 no necesitan ninguna cuenta.

**Etapa 0 — Cimientos.** Proyecto Next.js con TypeScript estricto, Tailwind, next-intl
con `es` y `en`, ESLint, Prettier, Vitest, Playwright, revisión automática en GitHub
Actions, `CLAUDE.md`, `docs/ESTADO.md`, `docs/DECISIONES.md`, `.env.example`,
`src/config/brand.ts` y `src/config/pricing.ts`. Informe corto de `/referencias`.
_Terminado cuando:_ la app arranca, la página de inicio existe en ambos idiomas, la
revisión automática pasa en GitHub.

**Etapa 1 — Contrato de colecciones y las dos colecciones.** Esquema `EventData`, tipos,
registro, carpeta `_template`, `collections:check` y las colecciones convertidas desde las
demos: **Contraluz** (bodas, la principal) y **Quince Vueltas** (XV años y Sweet 16), con
sus piezas Invitación y Página del evento, datos de ejemplo en los dos idiomas, movimiento
reducido y modo ligero. Cada invitación termina con el enlace "Create yours". Rutas de
demo en `/[locale]/colecciones/[slug]`.
_Terminado cuando:_ las dos colecciones se ven y se mueven como sus demos en 390 px y en
escritorio; `collections:check` pasa; cumplen las metas de la sección 10 con datos de
ejemplo; existe `docs/COMO-AGREGAR-UNA-COLECCION.md`; hay capturas comparando demo
original y versión nueva.

**Etapa 2 — Página de inicio y catálogo.** Página de inicio de la marca con propuesta de
valor (inglés por defecto), catálogo con filtro por tipo de evento, demo en vivo, página
de precio único desde `pricing.ts` (precio de lanzamiento y precio normal, en USD y MXN),
páginas de privacidad y términos en borrador, imágenes Open Graph.
_Terminado cuando:_ todo existe en inglés y español, sin claves de traducción faltantes,
y Lighthouse móvil cumple las metas.

**Etapa 3 — Supabase, cuentas y despliegue** (aquí se piden las cuentas de Supabase y
Vercel). Migraciones de todas las tablas de la sección 6, políticas RLS, tipos generados,
login con link mágico y Google, perfil, sincronización del catálogo, capa
`src/lib/storage`, despliegue en Vercel con variables de entorno.
_Terminado cuando:_ Marcus puede crear cuenta y entrar en la URL de Vercel; las pruebas
de RLS pasan; ninguna clave secreta está en el repo.

**Etapa 4 — Editor por pasos con vista previa en vivo.** Flujo 8.1 completo, borrador sin
cuenta que pasa a la cuenta al entrar, subida de fotos optimizada, mezcla de piezas, panel
"mis eventos" con la casilla "Would you also like printed invitations?" (solo guarda la
respuesta) y vista previa privada y gratuita del evento completo.
_Terminado cuando:_ una prueba de Playwright en móvil crea un evento de boda y uno de XV
de principio a fin y la vista previa muestra los datos capturados en ambos idiomas; sin
pagar, la dirección pública del evento no muestra nada.

**Etapa 5 — Pagos al publicar** (aquí se pide la cuenta de Stripe). Flujo 8.2: Stripe
Checkout en USD y MXN con el precio vigente de `pricing.ts`, webhook, pedidos,
publicación en `/e/[slug]`, recibo por correo de Stripe.
_Terminado cuando:_ con tarjetas de prueba, pagar publica el evento en ambas monedas y la
página pública muestra los datos; un pago fallido o cancelado no publica nada; repetir el
webhook no duplica pedidos; no se puede publicar sin pagar aunque se intente desde el
navegador; cambiar un precio en `pricing.ts` cambia lo que se cobra.

**Etapa 6 — Invitados, link personal y RSVP.** Flujos 8.3, 8.5 y 8.6: importación CSV y
XLSX, tokens, `/i/[token]`, RSVP con pases, panel con resumen, filtros y exportación.
_Terminado cuando:_ se importa un CSV de 300 invitados con errores y duplicados y el
sistema los reporta bien; cada link muestra el nombre correcto; el RSVP respeta los
pases; la exportación abre bien en Excel y está protegida contra fórmulas; un token
inventado no revela nada.

**Etapa 7 — Envío** (aquí se pide la cuenta de Resend y, si ya existe, el dominio). Flujo
8.4: correo por lotes con plantillas React Email en dos idiomas, webhook de estados,
envío de prueba, recordatorio único, botones de WhatsApp, Mensajes, copiar link y
compartir nativo, modo "enviar uno tras otro", imagen Open Graph por invitado.
_Terminado cuando:_ Marcus recibe en su correo una invitación de prueba en cada idioma
con su nombre y su link; los botones abren WhatsApp y Mensajes con el texto listo en
iPhone y Android; los estados de envío se actualizan en la tabla; la vista previa del
link se ve bien al pegarlo en WhatsApp.

**Etapa 8 — Álbum compartido.** Flujo 8.7: pieza Álbum de las dos colecciones, mesas y
PDF de QR, subida sin cuenta con URL firmada, moderación, galería, descarga en ZIP,
pantalla en vivo, caducidad.
_Terminado cuando:_ desde un celular se suben 20 fotos y un video con mala señal simulada
sin perder ninguno; nada aparece sin aprobar en modo "aprobar antes"; la pantalla en vivo
muestra una foto recién aprobada en menos de 10 segundos; un token inválido no sube ni ve
nada; lo vencido se borra de verdad del almacenamiento.

**Etapa 9 — Privacidad, pulido y lanzamiento.** Tareas programadas de borrado a 90 días y
caducidad del álbum con sus avisos, borrado a petición, registro de auditoría, cabeceras
de seguridad, límites de intentos, repaso de accesibilidad y rendimiento en todas las
rutas públicas, páginas de error amables, vista mínima de administración,
`docs/LANZAMIENTO.md` con la lista para pasar a producción (Stripe en modo real, dominio,
verificación de correo, revisión legal, respaldo de la base de datos).
_Terminado cuando:_ una prueba adelanta la fecha y confirma que los datos de invitados
quedan anonimizados; la prueba completa de punta a punta (crear, pagar, importar, enviar,
confirmar, subir al álbum, moderar, proyectar, exportar) pasa en móvil; se cumplen todas
las metas de las secciones 10 y 11; Marcus recibe la lista de lo que falta para vender al
primer cliente real.

### Etapa 2.5 — Biblioteca de movimiento, colecciones nuevas y Estudio (va antes de la 3)

Desde el 22 de diciembre de 2026 **las etapas 3 a 9 están en pausa** hasta terminar esta.
El encargo completo está en [`ETAPA-2-5-PROMPT.md`](ETAPA-2-5-PROMPT.md) y la inspiración
(sitios ganadores de los Webby 2025–2026) en `docs/inspiracion/webby/`. Todo funciona sin
servidor: los borradores viven en el navegador.

Qué se construye:

- **Biblioteca de movimiento** (`src/collections/_runtime/motion-kit/`): 16 módulos de
  apertura, scroll, transición, texto, cursor, partículas, medios y sonido, con tres
  niveles (`cine`, `suave`, `minimo`), interruptor visible "Animaciones" y sonido siempre
  opt-in.
- **Paletas, tipografías y espacios de medios** (`src/collections/_contract/`): 23 paletas
  con contraste AA comprobado, "Mi color", 7 pares tipográficos y, por colección, dónde va
  una foto o un video y si es obligatorio.
- **Estudio** (`/en/studio`, `/es/estudio`): el menú donde el cliente elige colección,
  paleta, tipografía, apertura, movimiento, secciones, fotos y textos, con vista previa.
- **10 colecciones nuevas:** Velo, Jardín Nocturno, Carta, Marea, Constelación, Pétalos,
  Piedra (bodas), Corona de Luz, Neón Dulce (XV y Sweet 16) y Promoción (graduación).
- **Sitio público rediseñado** (portada, catálogo, página de colección y precios): la
  portada es la primera invitación que recibe el cliente.

Reglas fijas: Contraluz y Quince Vueltas no cambian en nada visible; LCP ≤ 2.5 s y
≤ 200 KB de JavaScript inicial por pieza; solo se animan `transform`, `opacity` y
`clip-path`; nada de contenido real de terceros.

| Tanda | Qué entrega                                                                      |
| ----- | -------------------------------------------------------------------------------- |
| 1     | Cimientos: biblioteca de movimiento, paletas, tipografías, esquema               |
| 2     | Estudio con las dos colecciones existentes                                       |
| 3     | Velo, Jardín Nocturno, Carta, Marea                                              |
| 4     | Constelación, Pétalos, Piedra, Corona de Luz                                     |
| 5     | Neón Dulce y Promoción                                                           |
| 6     | Rediseño completo del sitio público ([`ETAPA-2-5-SITIO.md`](ETAPA-2-5-SITIO.md)) |
| 7     | Cierre: documentación e informe para Marcus. Luego se retoma la etapa 3.         |

El avance de cada tanda está en [`ESTADO.md`](ESTADO.md).

## 15. Calidad del código

- TypeScript estricto, sin `any` sin justificar. Componentes de servidor por defecto;
  componentes de cliente solo donde haya interacción o animación.
- Lógica de negocio en `src/lib` con pruebas unitarias (precios, tokens,
  importación, normalización de teléfonos, exportación, borrado).
- Mutaciones con Server Actions o rutas de API validadas con Zod. Errores con mensajes
  útiles en el idioma del usuario.
- Nombres de código en inglés; comentarios, documentación y commits en español.
- Datos de ejemplo y un script de siembra para tener un evento de boda y uno de XV listos
  para demostrar.
- Sin funciones a medias: lo que no entra en la etapa no se deja con botones que no hacen nada.
