import { brand } from '@/config/brand';
import { locales, toLocale } from '@/i18n/locales';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og/render';

export const alt = brand.name;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Una imagen por idioma, generada al compilar. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** Imagen al compartir la página de inicio (y cualquier página sin imagen propia). */
export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const locale = toLocale((await params).locale);
  return renderOgImage({
    kicker: locale === 'es' ? 'Bodas · XV años' : 'Weddings · Quinceañeras',
    title: brand.tagline[locale],
  });
}
