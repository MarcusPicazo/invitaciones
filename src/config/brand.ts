/**
 * Marca de la plataforma.
 *
 * El nombre y el dominio todavía no están decididos. Todo lo que dependa de la
 * marca debe leerse de este archivo para poder cambiarlo en un minuto.
 */

export type BrandLocale = 'en' | 'es';

export const brand = {
  /** Nombre provisional. Cámbialo aquí y cambia en toda la plataforma. */
  name: 'Convite',
  /** Eslogan corto por idioma. */
  tagline: {
    es: 'Invitaciones que se sienten como cine',
    en: 'Invitations that feel like cinema',
  },
  /** Descripción para buscadores y vistas previas al compartir. */
  description: {
    es: 'Invitaciones digitales cinematográficas para bodas, XV años y Sweet 16: invitación personal por invitado, página del evento y álbum compartido, en inglés y español.',
    en: 'Cinematic digital invitations for weddings, quinceañeras and Sweet 16s: a personal invitation for every guest, an event website and a shared album, in English and Spanish.',
  },
  /** Correo de contacto provisional (dominio de ejemplo hasta tener el real). */
  contactEmail: 'hola@convite.example',
} as const satisfies {
  name: string;
  tagline: Record<BrandLocale, string>;
  description: Record<BrandLocale, string>;
  contactEmail: string;
};

/**
 * URL pública del sitio, sin diagonal final.
 *
 * Orden: variable propia → dominio de producción de Vercel → URL de la vista
 * previa de Vercel → servidor local.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, '');

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (production) return `https://${production}`;

  const preview = process.env.VERCEL_URL;
  if (preview) return `https://${preview}`;

  return 'http://localhost:3000';
}
