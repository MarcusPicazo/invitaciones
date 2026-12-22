# Estado del proyecto

Última actualización: 22 de diciembre de 2026.

Una sesión nueva debe poder leer este archivo y continuar. El plan completo está en
[`PLAN-MAESTRO.md`](PLAN-MAESTRO.md) y las decisiones en [`DECISIONES.md`](DECISIONES.md).

## Etapa actual

**Etapa 1 — Contrato de colecciones y las dos primeras colecciones** (en curso).

## Resumen por etapa

| Etapa | Nombre                              | Estado                                            |
| ----- | ----------------------------------- | ------------------------------------------------- |
| 0     | Cimientos                           | Terminada                                         |
| 1     | Contrato y dos primeras colecciones | En curso                                          |
| 2     | Página de inicio y catálogo         | Pendiente                                         |
| 3     | Supabase, cuentas y despliegue      | Pendiente (necesita cuentas de Supabase y Vercel) |
| 4     | Editor por pasos con vista previa   | Pendiente                                         |
| 5     | Invitados, link personal y RSVP     | Pendiente                                         |
| 6     | Pagos al publicar                   | Pendiente (necesita cuenta de Stripe)             |
| 7     | Envío                               | Pendiente (necesita cuenta de Resend)             |
| 8     | Álbum compartido                    | Pendiente                                         |
| 9     | Privacidad, pulido y lanzamiento    | Pendiente                                         |

## Qué está terminado

### Etapa 0 — Cimientos

- Proyecto Next.js 16 con TypeScript estricto, Tailwind 4 y next-intl (español e inglés).
- Página de inicio mínima en `/es` y `/en`, con selector de idioma y página 404 traducida.
- ESLint, Prettier, Vitest y Playwright (celular y escritorio) configurados.
- Revisión automática en GitHub Actions: `.github/workflows/ci.yml`.
- `src/config/brand.ts` (marca provisional "Convite") y `src/config/plans.ts` (planes,
  precios y límites, con pruebas).
- Prueba que falla si falta una traducción en algún idioma.
- `CLAUDE.md`, `docs/PLAN-MAESTRO.md`, `docs/DECISIONES.md`, `docs/INFORME-REFERENCIAS.md`
  y `.env.example`.

## Qué falta de la etapa en curso

Ver la sección 14 de `PLAN-MAESTRO.md`. Al cerrar la etapa 1 debe existir:

- [ ] `src/collections/_contract/` (esquema `EventData`, tipos, registro, verificador)
- [ ] `src/collections/_template/`
- [ ] Colección Contraluz (boda): Invitación y Página del evento
- [ ] Colección Quince Vueltas (XV): Invitación y Página del evento
- [ ] Rutas de demo en `/[locale]/colecciones/[slug]`
- [ ] `npm run collections:check` en verde
- [ ] `docs/COMO-AGREGAR-UNA-COLECCION.md`
- [ ] Capturas comparando demo original y versión nueva

## Qué espera una acción de Marcus

- **Aprobar el pull request de la etapa 0** (botón verde "Merge pull request").
- **Antes de la etapa 3:** crear las cuentas de Supabase y Vercel. Los pasos exactos se
  darán al cerrar la etapa 2.
- **Confirmar decisiones provisionales** (no bloquean): nombre de marca "Convite"; las
  dos colecciones disponibles para todos los planes.

## Cómo ver lo que hay

- En la nube de Claude Code o en una computadora: `npm install` y `npm run dev`, y abrir
  `http://localhost:3000`.
- Desde la etapa 3 habrá una dirección pública en Vercel.
