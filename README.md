# Invitaciones cinematográficas

Plataforma de invitaciones digitales por plantillas para bodas, XV años y Sweet 16, en
inglés y español. Cada evento usa una **colección** (un diseño) en tres piezas: invitación
personal por invitado, página del evento y álbum compartido. Un solo producto de pago
único por evento.

- **Estado del proyecto:** [`docs/ESTADO.md`](docs/ESTADO.md)
- **Plan completo por etapas:** [`docs/PLAN-MAESTRO.md`](docs/PLAN-MAESTRO.md)
- **Decisiones técnicas:** [`docs/DECISIONES.md`](docs/DECISIONES.md)
- **Guía para sesiones de Claude Code:** [`CLAUDE.md`](CLAUDE.md)

## Para desarrollar

Requiere Node.js 22 o más reciente.

```bash
npm install
```

```bash
npm run dev
```

Abre `http://localhost:3000`. Las variables de entorno se explican en
[`.env.example`](.env.example).

## Revisiones

```bash
npm run check
```

```bash
npm run test:e2e
```

Rendimiento y accesibilidad en celular (necesita `npm run build` antes):

```bash
npm run lighthouse
```

Las demos originales en [`referencias/`](referencias/) son el estándar visual y no se
modifican.
