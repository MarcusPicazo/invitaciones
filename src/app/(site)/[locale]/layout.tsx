import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { Fraunces, Geist } from 'next/font/google';

import { brand, siteUrl } from '@/config/brand';
import { openGraphLocales, toLocale } from '@/i18n/locales';
import { routing } from '@/i18n/routing';

import '@/styles/site.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz', 'SOFT'],
  variable: '--font-fraunces',
  display: 'swap',
});

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Meta');
  const tagline = brand.tagline[locale];

  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: t('homeTitle', { brand: brand.name, tagline }),
      template: t('titleTemplate', { brand: brand.name }),
    },
    description: brand.description[locale],
    applicationName: brand.name,
    openGraph: {
      type: 'website',
      siteName: brand.name,
      locale: openGraphLocales[locale],
      title: t('homeTitle', { brand: brand.name, tagline }),
      description: brand.description[locale],
    },
    twitter: { card: 'summary_large_image' },
  };
}

export const viewport: Viewport = {
  themeColor: '#0c0a09',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

/**
 * Layout raíz de la plataforma: idioma, tipografías y estilos. El encabezado y
 * el pie viven un nivel más abajo, en `(web)/layout.tsx`, porque el Estudio
 * (`estudio/`) es una aplicación a pantalla completa con su propio encabezado.
 */
export default async function LocaleLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${fraunces.variable} ${geist.variable}`}>
      <body className="flex min-h-svh flex-col">
        <NextIntlClientProvider messages={null}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
