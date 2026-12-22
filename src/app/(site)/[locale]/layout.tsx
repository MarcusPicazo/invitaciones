import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { Fraunces, Geist } from 'next/font/google';

import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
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

export default async function LocaleLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const t = await getTranslations('Common');

  return (
    <html lang={locale} className={`${fraunces.variable} ${geist.variable}`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#contenido"
          className="bg-paper text-ink sr-only z-50 rounded-full px-5 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t('skipToContent')}
        </a>
        <NextIntlClientProvider messages={null}>
          <SiteHeader />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
