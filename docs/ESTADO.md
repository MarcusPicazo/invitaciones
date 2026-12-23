# Estado del proyecto

Última actualización: 23 de diciembre de 2026.

Una sesión nueva debe poder leer este archivo y continuar. El plan completo está en
[`PLAN-MAESTRO.md`](PLAN-MAESTRO.md) y las decisiones en [`DECISIONES.md`](DECISIONES.md).

## Etapa actual

**Etapa 2.5 — Biblioteca de movimiento, colecciones nuevas y Estudio** (encargo completo
en [`ETAPA-2-5-PROMPT.md`](ETAPA-2-5-PROMPT.md)). Las etapas 3 a 9 están en pausa hasta
terminarla. Todo funciona sin servidor.

| Tanda | Qué es                                              | Estado    |
| ----- | --------------------------------------------------- | --------- |
| 1     | Cimientos: motion-kit, paletas, tipografías, medios | Terminada |
| 2     | Estudio (menú de personalización)                   | Pendiente |
| 3     | Velo, Jardín Nocturno, Carta, Marea                 | Pendiente |
| 4     | Constelación, Pétalos, Piedra, Corona de Luz        | Pendiente |
| 5     | Neón Dulce, Promoción, catálogo y portada           | Pendiente |
| 6     | Cierre: documentación e informe final               | Pendiente |

**Sigue la tanda 2.** Una rama `etapa25/<tanda>` y un PR por tanda.

### Qué dejó la tanda 1

- `src/collections/_runtime/motion-kit/`: los 19 módulos de movimiento con su `README.md`
  (la guía para construir colecciones), y la página interna `/dev/motion-kit`.
- `src/collections/_contract/`: 23 paletas (`palettes.ts`), 7 pares tipográficos
  (`fontPairs.ts`), espacios de medios (`media.ts`), secciones (`appearance.ts`), niveles
  de movimiento (`motion-level.ts`) y el manifiesto y el esquema ampliados.
- Contraluz suma 5 paletas y Quince Vueltas 4, sin ningún cambio visible con su paleta
  original (24 capturas idénticas: `docs/capturas/etapa-2-5/tanda-1/comparativa/`).
- Las demos aceptan `?palette=`, `?accent=`, `?font=`, `?intro=` y `?motion=`.
- En la nube de Claude Code se compila con `node scripts/fuentes-sin-red.mjs npm run build`
  (y lo mismo para `npm run test:e2e`), porque no hay acceso a Google Fonts.

## Cambio de modelo de negocio (22 de diciembre de 2026)

Marcus reemplazó los cuatro planes por **un solo producto de pago único por evento**, con
todo incluido. Precio de lanzamiento USD 59 / MXN 790; precio normal USD 79 / MXN 990.
Se diseña y se previsualiza gratis; se paga al publicar. El mercado principal es Estados
Unidos: inglés por defecto, español segundo. Ya está aplicado en el plan, en el código y
en las páginas. Detalle en la sección 2 de `PLAN-MAESTRO.md`.

## Resumen por etapa

| Etapa | Nombre                              | Estado                                            |
| ----- | ----------------------------------- | ------------------------------------------------- |
| 0     | Cimientos                           | Terminada                                         |
| 1     | Contrato y dos primeras colecciones | Terminada                                         |
| 2     | Página de inicio, catálogo y precio | Terminada                                         |
| 3     | Supabase, cuentas y despliegue      | Pendiente (necesita cuentas de Supabase y Vercel) |
| 4     | Editor por pasos con vista previa   | Pendiente                                         |
| 5     | Pagos al publicar                   | Pendiente (necesita cuenta de Stripe)             |
| 6     | Invitados, link personal y RSVP     | Pendiente                                         |
| 7     | Envío                               | Pendiente (necesita cuenta de Resend)             |
| 8     | Álbum compartido                    | Pendiente                                         |
| 9     | Privacidad, pulido y lanzamiento    | Pendiente                                         |

## Qué está terminado

### Etapa 0 — Cimientos

- Proyecto Next.js 16 con TypeScript estricto, Tailwind 4 y next-intl (inglés y español).
- ESLint, Prettier, Vitest y Playwright (celular y escritorio) configurados.
- Revisión automática en GitHub Actions: `.github/workflows/ci.yml`.
- `src/config/brand.ts` (marca provisional "Convite") y `src/config/pricing.ts` (producto
  único y precios, con pruebas).
- Prueba que falla si falta una traducción en algún idioma.

### Etapa 1 — Contrato y dos primeras colecciones

- Contrato en `src/collections/_contract/`: esquema `EventData` (Zod), tipos, registro,
  carga diferida de piezas y anfitrión de demos.
- Plantilla en `src/collections/_template/` y guía `COMO-AGREGAR-UNA-COLECCION.md`.
- **Contraluz** (bodas, la principal): invitación personal y página del evento.
- **Quince Vueltas** (XV años y Sweet 16): invitación personal y página del evento, con
  dos paletas.
- Cada pieza: inglés y español sin recargar, movimiento reducido, modo ligero, datos
  largos y datos mínimos sin romperse.
- Al final de cada invitación, el enlace discreto "Create yours" ("Crea la tuya").
- `npm run collections:check` revisa contrato, textos, datos de ejemplo y peso.
- Capturas del demo original junto a la versión nueva: `docs/capturas/etapa-1/`.

### Etapa 2 — Página de inicio, catálogo y precio

- Inicio (`/en`, `/es`) con las dos colecciones y el precio.
- Catálogo (`/en/collections`, `/es/colecciones`) con filtro por tipo de evento, y página
  de cada colección con su demo en vivo dentro de un marco de teléfono.
- Página de precio (`/en/pricing`, `/es/precios`): un solo producto, precio de lanzamiento
  y precio normal, las cuatro cosas incluidas, cómo se paga y preguntas frecuentes.
- Aviso de privacidad y términos en borrador (falta revisión de un abogado, etapa 9).
- Imágenes para compartir, `sitemap.xml`, `robots.txt` y `hreflang`.
- `npm run lighthouse` mide rendimiento y accesibilidad en celular.

## Qué espera una acción de Marcus

- **Crear las cuentas de Supabase y Vercel** con los pasos de
  [`CUENTAS-SUPABASE-Y-VERCEL.md`](CUENTAS-SUPABASE-Y-VERCEL.md). No urge: la etapa 3
  espera a que termine la etapa 2.5.
- **Decir si Contraluz y Quince Vueltas también deben mostrar el interruptor
  "Animaciones ON/OFF"** (hoy no, para no cambiarlas a la vista).
- **Confirmar decisiones provisionales** (no bloquean):
  - Nombre de marca "Convite" (el mercado principal ahora es Estados Unidos).
  - "Create yours" aparece solo en la invitación personal, no en la página del evento.
    En español dice "Crea la tuya".
  - Los pagos pasaron a la etapa 5 y los invitados a la 6.
  - Los eventos de ejemplo de las demos ocurren en México y su primer idioma es español.

## Qué falta para la etapa 3

Ver la sección 14 de `PLAN-MAESTRO.md`. Al arrancar hay que:

- Pedir las claves con la tarjeta segura (nunca en el chat) y permitir en el entorno el
  host del proyecto de Supabase.
- Crear las tablas con RLS activado en todas, sin excepción.
- Guardar `events.wants_print` desde el inicio: lo usa la casilla "Would you also like
  printed invitations?" de la etapa 4.

## Cómo ver lo que hay

- En la nube de Claude Code o en una computadora: `npm install` y `npm run dev`, y abrir
  `http://localhost:3000`.
- Páginas: `/en`, `/en/collections`, `/en/pricing` y sus versiones en `/es`.
- Demos a pantalla completa: `/demo/en/contraluz/invitation`,
  `/demo/en/quince-vueltas/invitation` y `/demo/en/quince-vueltas/invitation/sweet16`.
- Desde la etapa 3 habrá una dirección pública en Vercel.
