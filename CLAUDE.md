# Plataforma de invitaciones cinematográficas

MVP de una plataforma de invitaciones digitales por plantillas (bodas, XV años y Sweet
16). El mercado principal es Estados Unidos: el inglés es el idioma por defecto y el
español el segundo. Se vende un solo producto de pago único por evento. El dueño del
producto es Marcus: no programa. Claude Code escribe, prueba y sube todo el código.

**Antes de trabajar, lee `docs/ESTADO.md`** (qué etapa va, qué falta, qué espera a
Marcus) y `docs/DECISIONES.md` (decisiones técnicas ya tomadas). El plan completo por
etapas está en `docs/PLAN-MAESTRO.md`.

## Cómo trabajar con Marcus

- Háblale en español, con frases cortas y sin tecnicismos.
- Nunca le pidas editar código ni correr comandos. Si hace falta una acción suya
  (crear una cuenta, copiar una clave, aprobar un pull request), dale pasos numerados,
  clic por clic, y mientras tanto avanza en lo que no dependa de eso.
- Nunca le pidas pegar claves secretas en el chat.
- Trabaja etapa por etapa. Al cerrar una: pruebas en verde, commit, push, `docs/ESTADO.md`
  al día y un resumen de 5 líneas con lo que ya funciona y cómo verlo.
- Decisiones técnicas pequeñas: tómalas y anótalas en `docs/DECISIONES.md` (una línea).
  Pregunta solo decisiones de producto que el plan no resuelva.

## Comandos

| Comando                        | Qué hace                                                         |
| ------------------------------ | ---------------------------------------------------------------- |
| `npm run dev`                  | Servidor de desarrollo en `http://localhost:3000`                |
| `npm run build`                | Compila la versión de producción                                 |
| `npm run build:offline`        | Igual, sin salida a Google Fonts (nube de Claude Code)           |
| `npm run dev:offline`          | Servidor de desarrollo sin salida a Google Fonts                 |
| `npm run lint`                 | ESLint                                                           |
| `npm run format`               | Aplica Prettier (`format:check` solo revisa)                     |
| `npm run typecheck`            | Genera tipos de rutas y corre TypeScript                         |
| `npm run test`                 | Pruebas unitarias (Vitest)                                       |
| `npm run test:e2e`             | Pruebas de flujo completo en celular y escritorio (Playwright)   |
| `npm run collections:check`    | Verifica todas las colecciones (contrato, textos y peso)         |
| `npm run collections:previews` | Regenera las miniaturas del catálogo (con el servidor encendido) |
| `npm run lighthouse`           | Mide rendimiento y accesibilidad en celular (después de `build`) |
| `npm run check`                | Lint + tipos + pruebas unitarias + colecciones                   |

En la nube de Claude Code ya hay un Chromium instalado. Para usarlo con Playwright:

```bash
PLAYWRIGHT_BUILD_SCRIPT=build:offline \
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium npm run test:e2e
```

La nube no deja bajar las fuentes de Google al compilar: ahí usa siempre `build:offline` y
`dev:offline` (copias locales de las fuentes; ver `scripts/offline-fonts/`). En desarrollo
abre `http://localhost:…`, no `127.0.0.1` (Next.js no hidrata desde ese origen).

## Stack

Next.js 16 (App Router, Turbopack, `cacheComponents`) · React 19 · TypeScript estricto ·
Tailwind CSS 4 · next-intl 4 · Zod 4 · GSAP + ScrollTrigger (solo dentro de las
colecciones) · Lenis · Vitest · Playwright. Más adelante: Supabase, Stripe, Resend, Vercel.

**Esta versión de Next.js cambió mucho.** Antes de escribir código que use sus APIs, lee
la guía correspondiente en `node_modules/next/dist/docs/` (ver `AGENTS.md`). Puntos que
ya nos mordieron:

- El archivo de "middleware" ahora se llama `src/proxy.ts`.
- `cacheComponents: true`: todo lo que lea datos de la petición (`params`, `cookies()`,
  `headers()`, base de datos) debe ir dentro de `<Suspense>` o con `'use cache'`.
- El idioma se lee con `next/root-params`, por eso el layout raíz vive en
  `src/app/(site)/[locale]/layout.tsx` y no existe `src/app/layout.tsx`.
- TypeScript se queda en 6.x: la 7 todavía rompe `typescript-eslint`.

## Arquitectura

```
messages/                 Textos de la plataforma (en.json, es.json)
referencias/              Demos HTML originales. NO se modifican ni se borran.
docs/                     Estado, decisiones, plan y guías
src/
  app/
    (site)/[locale]/      Plataforma: inicio, catálogo, panel (con Tailwind)
    (pieces)/             Piezas públicas a pantalla completa: /e, /i, /a, /vivo y demos
  assets/fonts/           Tipografías TTF para las imágenes Open Graph
  collections/            Colecciones (diseños). Ver "Colecciones" abajo.
  components/site/        Componentes de la plataforma
  config/brand.ts         Nombre, eslogan, correo y URL de la marca (provisional)
  config/pricing.ts       Producto único y precios. Fuente única de verdad.
  content/legal/          Aviso de privacidad y términos (borrador), por idioma
  i18n/                   Idiomas, rutas traducidas y navegación (next-intl)
  lib/                    Lógica de negocio con pruebas unitarias
  proxy.ts                Detección de idioma
  styles/site.css         Estilos de la plataforma (Tailwind)
scripts/                  Miniaturas de colecciones y medición de Lighthouse
tests/collections/        Verificador de colecciones (`collections:check`)
tests/e2e/                Pruebas de Playwright
tests/unit/               Pruebas de Vitest que cruzan varios módulos
```

### Colecciones

Una colección es un conjunto de componentes React que reciben **el mismo esquema de datos**
(`EventData`, validado con Zod) y lo pintan. No leen la base de datos ni llaman servicios.
Cada evento guarda una colección por pieza (invitación, página, álbum), así que
se pueden mezclar. El contrato vive en `src/collections/_contract/` y la guía para sumar
una colección nueva en `docs/COMO-AGREGAR-UNA-COLECCION.md`.

Las colecciones comparten la **biblioteca de movimiento** (`src/collections/_runtime/motion-kit/`,
con su `README.md`): aperturas, transiciones, partículas, medios y sonido con tres niveles
(`cine`, `suave`, `minimo`). Las **paletas** (`_contract/palettes.ts`), los **pares
tipográficos** (`_contract/fontPairs.ts`) y los ayudantes de apariencia
(`_contract/appearance.ts`) también son comunes. Se prueba en `/dev/motion-kit`.

## Convenciones

- Nombres de código en inglés. Comentarios, documentación y commits en español.
- Commits pequeños con mensaje claro en español, en imperativo ("Agrega…", "Corrige…").
- Ningún texto visible escrito directo en un componente: todo sale de `messages/*.json`,
  de los textos de la colección o de los datos del evento.
- Inglés de EE. UU. (por defecto) y español de México neutro. "XV años" en México;
  "quinceañera" o "quince" en EE. UU.; "Sweet 16" en ambos.
- Componentes de servidor por defecto; de cliente solo con interacción o animación.
- Sin `any` sin justificar. Lógica de negocio en `src/lib` con pruebas.
- El precio que se cobra lo calcula siempre el servidor con `src/config/pricing.ts`.
- Los textos de `messages/en.json` están tipados: una clave que no existe es un error de
  TypeScript. Al agregar un texto, agrégalo en `en.json` y en `es.json`.
- Cada página de la plataforma define sus metadatos con `pageMetadata` (`src/lib/seo`),
  que agrega `hreflang` y conserva la imagen para compartir.
- Nada a medias: lo que no entra en la etapa no se deja con botones que no hacen nada.
- Secretos solo en variables de entorno (ver `.env.example`). Nunca un `.env` real en el repo.
- Fechas, horas y números con `Intl` según el idioma.
- Movimiento reducido (`prefers-reduced-motion`) obligatorio en cada pieza.
- Rutas con token (`/i`, `/a`, `/vivo`): `noindex`, sin analítica de terceros.

## Ramas y pull requests

Se trabaja en la rama que asigne la sesión, con un pull request por etapa hacia `main`.
Claude Code no aprueba ni fusiona: eso lo hace Marcus con el botón verde.
