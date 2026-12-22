import { brand } from '@/config/brand';
import { toLocale } from '@/i18n/locales';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og/render';

export const alt = brand.name;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Imagen al compartir la página de inicio (y cualquier página sin imagen propia). */
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  return renderOgImage({
    kicker: locale === 'es' ? 'Bodas · XV años' : 'Weddings · Quinceañeras',
    title: brand.tagline[locale],
  });
}
